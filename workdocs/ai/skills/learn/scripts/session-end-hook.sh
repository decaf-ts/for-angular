#!/bin/sh
# session-end-hook.sh - SessionEnd lifecycle hook adapter for the `learn` skill.
#
# Reads the harness's own SessionEnd event JSON from stdin, pulls session_id
# and cwd out of it, resolves the repo root, and - only when that repo
# already has a lessons store (workdocs/ai/lessons.json) - hands off to
# session-lessons-sweep.sh to resume the session headless and do the sweep.
#
# Usage (as the hook command): session-end-hook.sh --cli <claude|codex|...>
#
# Deliberately conservative: a repo that has never used the `learn` skill
# gets no sweep at all, rather than silently creating workdocs/ai/ (and
# spending a headless resume) everywhere a session happens to end. Widen
# this gate later if that turns out too narrow.

set -eu

CLI=""
while [ $# -gt 0 ]; do
    case "$1" in
        --cli) CLI="$2"; shift 2 ;;
        *) shift ;;
    esac
done

PAYLOAD=$(cat)

# Minimal, dependency-free JSON string field extraction (no jq). Takes the
# first `"key": "value"` match. Good enough for the flat top-level fields
# harness hook payloads actually send.
_json_field() {
    key="$1"
    rest=${PAYLOAD#*\"$key\"}
    [ "$rest" != "$PAYLOAD" ] || return 0
    printf '%s' "$rest" | sed -n -E 's/^[[:space:]]*:[[:space:]]*"([^"]*)".*/\1/p' | head -n 1
}

SESSION_ID=$(_json_field session_id)
[ -n "$SESSION_ID" ] || SESSION_ID=$(_json_field conversation_id)
[ -n "$SESSION_ID" ] || SESSION_ID=$(_json_field thread_id)
CWD=$(_json_field cwd)
[ -n "$CWD" ] || CWD=$(pwd)

# Always print {} so a harness that expects JSON on stdout does not log a
# "not valid JSON" warning - this hook never blocks or injects context.
printf '{}\n'

[ -n "$CLI" ] && [ -n "$SESSION_ID" ] || exit 0

# This session IS a sweep (set by session-lessons-sweep.sh): never sweep a sweep.
[ -z "${LESSONS_SWEEP_ACTIVE:-}" ] || exit 0

ROOT=$(git -C "$CWD" rev-parse --show-toplevel 2>/dev/null) || ROOT="$CWD"

# The gate: only sweep a project that already opted into the `learn` skill.
[ -f "$ROOT/workdocs/ai/lessons.json" ] || exit 0

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
"$SCRIPT_DIR/session-lessons-sweep.sh" --cli "$CLI" --session-id "$SESSION_ID" --root "$ROOT" \
    >/dev/null 2>&1 &

exit 0
