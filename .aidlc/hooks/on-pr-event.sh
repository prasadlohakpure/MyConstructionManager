#!/usr/bin/env bash
set -euo pipefail

# Shared local post-PR hook runner for MyConstructionManager.
# Runs direct local checks (no LLM): flake8, pytest, esbuild, vite build, and gh pr checks.
# Uses Antigravity CLI (`agy`) as fallback when a check fails (or when --with-agy is passed).
#
# Usage:
#   .aidlc/hooks/on-pr-event.sh [--pr <NUMBER>] [--event <push|pr-create|pr-edit>] [--with-agy] [--dry-run]

PR_NUMBER=""
EVENT="push"
DRY_RUN=false
WITH_AGY=false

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
    --with-agy)
      WITH_AGY=true
      shift
      ;;
    --dry-run)
      DRY_RUN=true
      shift
      ;;
    -h|--help)
      sed -n '3,9p' "$0"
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
  if command -v gh >/dev/null 2>&1; then
    PR_NUMBER="$(gh pr view "$BRANCH" --json number -q .number 2>/dev/null || true)"
  fi
fi

# Locate agy CLI (supports non-interactive shells where ~/.local/bin isn't on PATH)
AGY_BIN=""
if command -v agy >/dev/null 2>&1; then
  AGY_BIN="$(command -v agy)"
elif [[ -x "$HOME/.local/bin/agy" ]]; then
  AGY_BIN="$HOME/.local/bin/agy"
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

echo "[post-pr-hook] Triggered at $(date -u +%Y-%m-%dT%H:%M:%SZ) — branch=$BRANCH, pr=${PR_NUMBER:-none}, event=$EVENT, frontend_changed=$FRONTEND_CHANGED"

FAILURES=0
REPORT_LINES=""

run_check() {
  local label="$1"
  local cmd="$2"
  echo "[post-pr-hook] Running $label..."
  if eval "$cmd"; then
    echo "[post-pr-hook] ✅ $label passed"
    REPORT_LINES="${REPORT_LINES}| ${label} | ✅ PASSED |"$'\n'
  else
    echo "[post-pr-hook] ❌ $label failed"
    REPORT_LINES="${REPORT_LINES}| ${label} | ❌ FAILED |"$'\n'
    FAILURES=$((FAILURES + 1))
  fi
}

# 1. Direct local checks (NO LLM required)
run_check "backend-lint (flake8)" "cd \"$REPO_ROOT/backend\" && flake8 --exclude=.venv,__pycache__,.pytest_cache ."
run_check "backend-test (pytest)" "cd \"$REPO_ROOT/backend\" && pytest"
run_check "frontend-lint (esbuild)" "cd \"$REPO_ROOT/frontend\" && npx esbuild src/main.jsx src/App.jsx src/*.jsx src/components/*.tsx src/lib/*.ts --bundle=false --outdir=/tmp/frontend-lint --loader:.js=jsx --loader:.jsx=jsx --loader:.ts=ts --loader:.tsx=tsx --format=esm >/dev/null"
run_check "frontend-imports (ui check)" "cd \"$REPO_ROOT/frontend\" && node scripts/check-ui-imports.mjs"
run_check "frontend-build (vite)" "cd \"$REPO_ROOT/frontend\" && npm run build >/dev/null"

# 2. Watch remote CI status until checks finish (no LLM)
CI_SUMMARY="Skipped (no open PR or gh unavailable)"
if [[ -n "$PR_NUMBER" ]] && command -v gh >/dev/null 2>&1; then
  echo "[post-pr-hook] Waiting for GitHub CI checks on PR #$PR_NUMBER..."
  if CI_OUT="$(gh pr checks "$PR_NUMBER" --watch --interval 10 2>&1)"; then
    CI_SUMMARY="$CI_OUT"
    REPORT_LINES="${REPORT_LINES}| remote-ci (gh pr checks) | ✅ PASSED |"$'\n'
  else
    CI_SUMMARY="${CI_OUT:-No checks reported yet}"
    REPORT_LINES="${REPORT_LINES}| remote-ci (gh pr checks) | ❌ FAILED |"$'\n'
    FAILURES=$((FAILURES + 1))
  fi
fi

# 3. Frontend screenshot capture & verification
SCREENSHOT_NOTE="No frontend/ changes detected"
if [[ "$FRONTEND_CHANGED" == true ]]; then
  echo "[post-pr-hook] Capturing UI screenshots for frontend/ changes..."
  if (cd "$REPO_ROOT/frontend" && node scripts/capture-screenshots.cjs >/dev/null 2>&1); then
    COUNT="$(find "$REPO_ROOT/frontend/dist/screenshots" -maxdepth 1 -name '*.png' | wc -l | tr -d ' ')"
    SCREENSHOT_NOTE="📸 frontend/ changed — ${COUNT} screenshot(s) captured in \`frontend/dist/screenshots/\` (also uploaded as \`ui-screenshots\` artifact in GitHub Actions)"
  else
    SCREENSHOT_NOTE="⚠️ frontend/ changed — screenshot capture failed locally (check Playwright Chromium)"
  fi
fi

STATUS_HEADER="✅ LOCAL POST-PR CHECKS PASSED"
if [[ "$FAILURES" -gt 0 ]]; then
  STATUS_HEADER="❌ LOCAL POST-PR CHECKS FAILED (${FAILURES} failure(s))"
fi

COMMENT_BODY="${STATUS_HEADER}

- **Event:** \`${EVENT}\`
- **Branch:** \`${BRANCH}\`
- **Screenshots:** ${SCREENSHOT_NOTE}

| Check | Result |
|-------|--------|
${REPORT_LINES}
**GitHub CI checks (\`gh pr checks\`):**
\`\`\`
${CI_SUMMARY}
\`\`\`"

echo ""
echo "$COMMENT_BODY"
echo ""

# 4. Post comment on PR (skip in dry-run)
if [[ "$DRY_RUN" == true ]]; then
  echo "[post-pr-hook] Dry-run: skipping gh pr comment."
elif [[ -n "$PR_NUMBER" ]] && command -v gh >/dev/null 2>&1; then
  gh pr comment "$PR_NUMBER" --body "$COMMENT_BODY" || echo "[post-pr-hook] Warning: failed to post PR comment."
else
  echo "[post-pr-hook] No open PR or gh CLI unavailable; skipping PR comment."
fi

# 5. Fallback to agy CLI only if checks failed or --with-agy was explicitly requested
if [[ "$FAILURES" -gt 0 || "$WITH_AGY" == true ]]; then
  if [[ -n "$AGY_BIN" ]]; then
    echo "[post-pr-hook] Invoking agy fallback ($AGY_BIN)..."
    PROMPT="Local post-PR checks for PR #${PR_NUMBER:-unknown} on branch ${BRANCH} (event: ${EVENT}) finished with ${FAILURES} failure(s). Summary:
${COMMENT_BODY}
Follow .aidlc/skills/ci-monitor.md and .aidlc/skills/pr-reviewer.md (and .aidlc/skills/ui-screenshot-verification.md if frontend changed) to report next steps."
    if [[ "$DRY_RUN" == true ]]; then
      echo "[post-pr-hook] Dry-run: would run: $AGY_BIN -p \"<prompt>\""
    else
      "$AGY_BIN" -p "$PROMPT" || echo "[post-pr-hook] Warning: agy fallback exited non-zero."
    fi
  else
    echo "[post-pr-hook] agy CLI not found; skipping LLM fallback."
  fi
fi

echo "[post-pr-hook] Done (failures=$FAILURES)."
