#!/usr/bin/env bash
set -euo pipefail

# Claude Code PostToolUse hook for Bash commands.
# Triggers .aidlc/hooks/on-pr-event.sh when `gh pr create|edit|reopen|ready` succeeds.

INPUT="$(cat)"

CMD="$(printf '%s' "$INPUT" | python3 -c '
import json, sys
try:
    data = json.load(sys.stdin)
    print(data.get("tool_input", {}).get("command", ""))
except Exception:
    print("")
')"

if [[ -z "$CMD" ]]; then
  exit 0
fi

EVENT=""
if printf '%s' "$CMD" | grep -Eq '\bgh[[:space:]]+pr[[:space:]]+create\b'; then
  EVENT="pr-create"
elif printf '%s' "$CMD" | grep -Eq '\bgh[[:space:]]+pr[[:space:]]+(edit|reopen|ready)\b'; then
  EVENT="pr-edit"
fi

if [[ -z "$EVENT" ]]; then
  exit 0
fi

# Extract explicit PR number if present (e.g., `gh pr edit 3 ...`)
PR_NUMBER="$(printf '%s' "$CMD" | sed -nE 's/.*\bgh[[:space:]]+pr[[:space:]]+(edit|reopen|ready)[[:space:]]+#?([0-9]+).*/\2/p' | head -n 1 || true)"

REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
LOG_DIR="$REPO_ROOT/.aidlc/runs"
mkdir -p "$LOG_DIR"

ARGS=(--event "$EVENT")
if [[ -n "$PR_NUMBER" ]]; then
  ARGS+=(--pr "$PR_NUMBER")
fi

"$REPO_ROOT/.aidlc/hooks/on-pr-event.sh" "${ARGS[@]}" >> "$LOG_DIR/post-pr-hook.log" 2>&1 &
echo "[claude-post-pr-hook] Queued on-pr-event.sh ${ARGS[*]} (log: .aidlc/runs/post-pr-hook.log)"
