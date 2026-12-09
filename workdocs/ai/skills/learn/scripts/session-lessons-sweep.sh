#!/bin/sh
# session-lessons-sweep.sh - fire-and-forget: resume a just-ended agent session
# headless and have it run two sweeps itself, reusing the live agent (full
# transcript context, own auth, own judgment) instead of a separate LLM API
# call from a bare script:
#
#   1. the `learn` skill's session lesson sweep (always)
#   2. a repo-local skill fix, ONLY for a skill actually used this session
#      that the session found broken or corrected via divergent information
#      (never speculative, never a skill outside workdocs/ai/skills/**, and
#      never <global-ai>/skills - this never touches shared/global skills)
#
# Usage:
#   session-lessons-sweep.sh --cli <claude|codex|opencode|agy> --session-id <id> [--root <repo-root>]
#
# Intended caller: a SessionEnd (or equivalent) lifecycle hook, passing the
# harness name and the session id from its own event payload. Never blocks:
# launches the CLI resume detached and returns immediately. Nothing is
# reported back to the hook - the resumed session records lessons and, when
# applicable, dispatches the skill-author agent, on its own. Silence on
# stdout/stderr is the expected, correct outcome.
#
# Per-harness invocation flags come from <global-ai>/skills/runner/references/
# {claude,codex,opencode,agy}.md - keep this in sync if those change. Notably:
# codex's `exec resume` rejects -C/--add-dir/--approve-for-me outright (it
# aborts the run), so codex scopes via `cd` instead and relies on the prompt
# text - not a CLI flag - to keep edits inside the named skills root.

set -eu

CLI=""
SESSION_ID=""
ROOT="."

while [ $# -gt 0 ]; do
    case "$1" in
        --cli) CLI="$2"; shift 2 ;;
        --session-id) SESSION_ID="$2"; shift 2 ;;
        --root) ROOT="$2"; shift 2 ;;
        *) shift ;;
    esac
done

# Missing input is a silent no-op, not an error: a hook firing before the
# harness gives it a session id (or for an unrecognized --cli) must never
# surface a failure back to the harness that invoked us.
[ -n "$CLI" ] && [ -n "$SESSION_ID" ] || exit 0
command -v "$CLI" >/dev/null 2>&1 || exit 0

# Re-entrancy guard: the resumed sweep session ends too, which would fire its
# own SessionEnd hook and start another sweep, forever. The child inherits
# this variable (and so do the hooks its harness spawns), so a sweep can never
# launch a sweep. The per-harness hook-off flags below are the first layer;
# this is the one that also covers harnesses with no such flag (agy).
[ -z "${LESSONS_SWEEP_ACTIVE:-}" ] || exit 0
export LESSONS_SWEEP_ACTIVE=1

# Child output goes nowhere by default. Set LESSONS_SWEEP_LOG=<file> to debug.
LOG="${LESSONS_SWEEP_LOG:-/dev/null}"

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
LESSONS_PY="$SCRIPT_DIR/lessons.py"
ROOT_ABS=$(CDPATH= cd -- "$ROOT" 2>/dev/null && pwd) || ROOT_ABS="$ROOT"
SKILLS_ROOT="$ROOT_ABS/workdocs/ai/skills"

# No EXIT trap: this script returns before the detached child reads the file,
# so the child consumes and deletes it itself.
PROMPT_FILE=$(mktemp)

{
    printf 'Sweep this whole session for lessons before it fully closes: user corrections, wrong assumptions that cost debugging time, tooling traps, undocumented conventions discovered, root causes of bugs fixed, and repeated-friction moments. '
    printf 'Include lessons already recorded live during the session - verify they landed (%s --root %s list --query <term>), and look for recurrences of confirmed lessons that should be credited, or confirmed guidance that failed and should be penalized. ' "$LESSONS_PY" "$ROOT_ABS"
    printf "If something a confirmed/quarantined lesson tracked is now permanently resolved, retire it (%s --root %s retire --id L-NNN --reason '<why>'). " "$LESSONS_PY" "$ROOT_ABS"
    printf 'Invoke the learn skill and record each candidate through %s --root %s add - one lesson per call, the general rule not the incident, with --signal and --source (mandatory grounding). The skill hard rule applies in full: never write a secret, credential, host, PII or exploit detail into a lesson. Delegate the recording itself to a subagent on the cheapest/smallest model this harness offers, per the skill'"'"'s own rule. ' "$LESSONS_PY" "$ROOT_ABS"
    printf 'On every add, credit, penalize and retire call pass --author "%s/<the model id of THIS session, the one that judged it - not the recording subagent>" --session %s; on add also pass --via sweep. ' "$CLI" "$SESSION_ID"
    printf 'Run %s --root %s prune once at the end so stale candidates drop and abandoned quarantined lessons auto-retire. ' "$LESSONS_PY" "$ROOT_ABS"
    printf '\n\n'
    printf 'Separately, and only if it applies: if this session actually invoked a repo-local skill under %s (not a global skill, not one merely mentioned or considered) and found it broken - wrong instructions, a missing step, guidance that contradicted what you actually observed in this repo - fix that skill now. Conditions, all required: (a) the skill lives under %s, never elsewhere; (b) this session genuinely invoked it, not just read about it; (c) you have a concrete, evidenced divergence (the skill said X, reality was Y, here is where), not a stylistic opinion. ' "$SKILLS_ROOT" "$SKILLS_ROOT"
    printf 'Do not edit the SKILL.md (or its scripts/references) by hand. Dispatch the skill-author agent to apply the fix - it is the review gate for skill changes (structure, triggers, no stale claims), and it runs unattended fine since its checklist is a static rubric, not a live interrogation. If this harness cannot spawn subagents, follow the harness-agnostic fallback in rules/delegation.md: run the same decision inline, do not skip the checklist. Use the cheapest/smallest model this harness offers for that dispatch too. State explicitly in its instructions that its writable scope is %s only - never the global skills root or any path outside the current repository. If none of the three conditions hold, skip this part entirely - do not invent a skill improvement to have something to report. ' "$SKILLS_ROOT"
    printf '\n\n'
    printf 'Do not report back, print a summary, or ask a question - this is an unattended background sweep, nobody is reading the output.'
} > "$PROMPT_FILE"

# LESSONS_SWEEP_FOREGROUND=1 runs the child attached and waits for it - for tests and
# debugging from a sandboxed shell, which kills detached children when it returns.
run_detached() {
    if [ -n "${LESSONS_SWEEP_FOREGROUND:-}" ]; then
        "$@" >>"$LOG" 2>&1 </dev/null
    elif command -v setsid >/dev/null 2>&1; then
        setsid "$@" >>"$LOG" 2>&1 </dev/null &
    else
        nohup "$@" >>"$LOG" 2>&1 </dev/null &
    fi
}

# Hooks are switched off in the sweep session wherever the harness allows it:
# besides breaking the SessionEnd loop, it keeps ai-memory from receiving
# lifecycle events for a session it already saw end.
case "$CLI" in
    claude)
        # --add-dir is variadic and swallows a positional prompt placed after
        # it, so the prompt goes via stdin, never as an argv value. Not --bare:
        # it also drops OAuth and CLAUDE.md discovery, losing rules and skills.
        run_detached sh -c '
            p=$(cat "$3"); rm -f "$3"
            printf "%s" "$p" | claude --resume "$1" --print --add-dir "$2" \
                --settings "{\"disableAllHooks\": true}" --dangerously-skip-permissions
        ' sh "$SESSION_ID" "$SKILLS_ROOT" "$PROMPT_FILE"
        ;;
    codex)
        # `codex exec resume` rejects -C/--add-dir/--approve-for-me outright.
        # `cd` is the only directory lever available on resume; approval_policy
        # must be forced to `never` or a non-interactive resume stalls forever
        # waiting for an approval nobody can give. Resume ignores the original
        # session's model and falls back to the config default, so pin it.
        run_detached sh -c '
            p=$(cat "$3"); rm -f "$3"
            cd "$1" && codex exec resume "$2" --disable hooks \
                -m gpt-6-luna -c model_reasoning_effort=medium \
                -c approval_policy=never -c sandbox_mode=workspace-write \
                --skip-git-repo-check "$p"
        ' sh "$ROOT_ABS" "$SESSION_ID" "$PROMPT_FILE"
        ;;
    opencode)
        # --pure drops external plugins, which is where opencode hooks live.
        run_detached sh -c '
            p=$(cat "$3"); rm -f "$3"
            opencode run --session "$1" --dir "$2" --pure --auto "$p"
        ' sh "$SESSION_ID" "$ROOT_ABS" "$PROMPT_FILE"
        ;;
    agy)
        run_detached sh -c '
            p=$(cat "$3"); rm -f "$3"
            agy --conversation "$1" --add-dir "$2" --mode accept-edits \
                --print-timeout=20m --print="$p"
        ' sh "$SESSION_ID" "$SKILLS_ROOT" "$PROMPT_FILE"
        ;;
    *)
        rm -f "$PROMPT_FILE"
        exit 0
        ;;
esac

exit 0
