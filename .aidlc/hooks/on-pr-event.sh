#!/usr/bin/env bash
set -euo pipefail

# Shared local post-PR hook runner for MyConstructionManager.
# Invokes AIDLC agents on PR raise, PR edit, or push to an open PR branch.
#
# Usage:
#   .aidlc/hooks/on-pr-event.sh [--pr <NUMBER>] [--event <push|pr-create|pr-edit>] [--dry-run]

PR_NUMBER=""
EVENT="push"
DRY_RUN=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    --pr)
      PR_NUMBER="${2:-}"
      shift 2
      ;;
    --event)
      EVENT="${2:-push}"
      shift 2
      ;;
    --dry-run)
      DRY_RUN=true
      shift
      ;;
    -h|--help)
      sed -n '3,8p' "$0"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

REPO_ROOT="$(git rev-parse --show-toplevel)"
cd "$REPO_ROOT"

BRANCH="$(git branch --show-current)"
if [[ -z "$BRANCH" || "$BRANCH" == "master" || "$BRANCH" == "main" ]]; then
  echo "[post-pr-hook] Skipping: branch is '${BRANCH:-detached}'."
  exit 0
fi

# Resolve PR number if not provided explicitly
if [[ -z "$PR_NUMBER" ]]; then
  if ! command -v gh >/dev/null 2>&1; then
    echo "[post-pr-hook] gh CLI not found; skipping."
    exit 0
  fi
  PR_NUMBER="$(gh pr view "$BRANCH" --json number -q .number 2>/dev/null || true)"
fi

if [[ -z "$PR_NUMBER" ]]; then
  echo "[post-pr-hook] No open PR found for branch '$BRANCH' (event=$EVENT); skipping."
  exit 0
fi

# Detect whether frontend/ changed relative to master
FRONTEND_CHANGED=false
if git rev-parse --verify origin/master >/dev/null 2>&1; then
  if git diff --name-only origin/master...HEAD | grep -q '^frontend/'; then
    FRONTEND_CHANGED=true
  fi
elif git diff --name-only HEAD~1...HEAD 2>/dev/null | grep -q '^frontend/'; then
  FRONTEND_CHANGED=true
fi

if ! command -v aidlc >/dev/null 2>&1; then
  echo "[post-pr-hook] aidlc CLI not found; skipping."
  exit 0
fi

CONTEXT="pr=${PR_NUMBER},event=${EVENT},branch=${BRANCH},frontend_changed=${FRONTEND_CHANGED}"
EXTRA_FLAGS=()
if [[ "$DRY_RUN" == true ]]; then
  EXTRA_FLAGS+=(--dry-run)
fi

run_agent() {
  local agent_id="$1"
  local message="$2"
  echo "[post-pr-hook] Running agent '$agent_id' (PR #$PR_NUMBER, event=$EVENT, frontend_changed=$FRONTEND_CHANGED)..."
  aidlc agent run "$agent_id" \
    --message "$message" \
    --context "$CONTEXT" \
    ${EXTRA_FLAGS[@]+"${EXTRA_FLAGS[@]}"}
}

echo "[post-pr-hook] Triggered at $(date -u +%Y-%m-%dT%H:%M:%SZ) — PR #$PR_NUMBER ($BRANCH), event=$EVENT, frontend_changed=$FRONTEND_CHANGED"

run_agent "ci-monitor" \
  "Monitor CI workflow (.github/workflows/ci.yml) checks for PR #${PR_NUMBER} on branch ${BRANCH} (event: ${EVENT}) and post status."

run_agent "pr-reviewer" \
  "Review PR #${PR_NUMBER} on branch ${BRANCH} after event '${EVENT}' against PRD, feature specs, and DOD."

if [[ "$FRONTEND_CHANGED" == true ]]; then
  run_agent "ui-screenshot-verification" \
    "Frontend files changed in PR #${PR_NUMBER} on branch ${BRANCH}. Verify UI screenshots against ADR/UOW and post results to PR #${PR_NUMBER}."
else
  echo "[post-pr-hook] No frontend/ changes detected; skipping ui-screenshot-verification."
fi

echo "[post-pr-hook] Done for PR #$PR_NUMBER."
