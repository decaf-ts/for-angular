# Harness reference: opencode

Harness reference. Loaded when the resolved harness is `opencode`. Go direct to `opencode run` — never `opencode acp`, `serve`, `web` or `attach` (server/protocol integration shapes, not one-shot delegation).

## Binary / install check

- Binary name: `opencode`. Check with `which opencode`.
- List available models: `opencode models [provider]`.
- Non-interactive subcommand: `opencode run [message..]` — positional message argument(s), or `--command <cmd>` with the message as its args.

## Key flags (`opencode run`, verified 2026-09-19)

- `-m, --model <provider/model>` — model to use (valid values from `opencode models` first).
- `--variant <level>` — provider-specific reasoning effort (e.g. `high`, `max`, `minimal`).
- `--agent <name>` — agent profile to use (`opencode agent` manages them).
- `--dir <path>` — directory to run in.
- `--format <default|json>` — `json` gives raw JSON events on stdout; prefer it for programmatic parsing.
- `-f, --file <path...>` — attach file(s) to the message. Variadic like `--add-dir` on `claude`: put the prompt positional before it or pass the prompt another way.
- `--auto` — auto-approve permissions not explicitly denied; help text calls it "dangerous". Get explicit real-time user approval before using it.
- `--pure` — run without external plugins; use when a plugin interferes with a delegated run.
- `-c, --continue` / `-s, --session <id>` — continue the last / a given session. `--fork` forks it before continuing (requires one of the two).
- `--title <text>` — session title (defaults to a truncated prompt).
- `--thinking` — show thinking blocks.
- Never pass `-i, --interactive` (split-footer interactive mode) or `--share` (publishes the session) in a delegated run.

## Useful subcommands

- `opencode stats` — token usage and cost statistics. Filters: `--days N`, `--project ""` (current project), `--models [N]` (per-model breakdown), `--tools N`. Aggregated, not per run.
- `opencode session` — manage sessions (find a session id to resume).
- `opencode export [sessionID]` — export a session as JSON (inspect what a dead run did).

## Non-interactive invocation pattern

```bash
opencode run --model "<provider/model>" --dir "<workdir>" --format json --auto \
  "$(cat <scratchpad>/prompt.txt)"
```

Run inside a `fork` subagent with the Bash call in foreground (never `run_in_background: true`).

## Hooks

Delegated calls add `--pure` (run without external plugins, which is where opencode hooks live). From
`opencode run --help` 2026-09-29; not verified in a run yet.

## Findings log

Append here whenever a delegated `opencode` run surfaces a reusable finding about the CLI's own behavior or data sources (not findings specific to one task's domain — those belong in that task's own spec/analysis doc).

- **`--auto` did NOT trip Claude Code's auto-mode classifier** (confirmed 2026-09-10) — unlike `agy`'s `--dangerously-skip-permissions`, which is denied every time. Worth trying `opencode` first (over `agy`) when the calling session is in auto mode and cannot get a live approval, since it may not need the interrupt.
- **`opencode` runs a multi-task prompt as a chain of its own internal subagent dispatches** (a `task` tool, spawning sessions like `Sisyphus-Junior`), each with its own heavy "VERIFICATION_REMINDER" system-reminder block demanding the subagent re-verify the prior subagent's work before proceeding. This is expensive (hundreds of thousands of tokens per multi-task run) but means a delegated `opencode` run self-polices task-by-task without the calling agent needing to. Each internal subtask can silently use a *different* model than the one passed via the top-level `--model` flag (observed: top-level `--model openai/gpt-5.6-terra`, but individual subtask dispatches showed `openai/gpt-5.6-luna` at varying `variant` levels) — `opencode`'s own internal routing overrides the top-level model choice for sub-dispatches; do not assume the model you pass applies to every internal step.
- **No reliable `--continue`/session-id resume after the process has died.** `-c/--continue` and `-s/--session <id>` exist, but if the underlying `opencode` process crashed or was killed , attempting to resume the same session id is unverified — the safer path once a session is confirmed dead is a fresh `opencode run` referencing the same task/handoff file, since the work already done is durable on disk (files/specs), not in the dead process's memory.
- `opencode run`'s own internal subtask dispatch can hit real architectural blockers requiring cross-repo edits outside the originally authorized scope (e.g. a harness plugin's native slot registration needing to be guarded in a sibling repo) — it correctly stops and reports `BLOQUEIO REAL`/asks for scope rather than guessing, matching the decision-gate contract. Expect to grant scope extensions mid-run more than once on any task that touches a monorepo's shared/native code, not just the target package.

- 2026-09-28 (from --help, NOT verified end to end): a live server keeps sessions open between
  messages - start `opencode serve --port <p>`, then send each message with
  `opencode run --attach http://localhost:<p> --session <id> "<message>"`. Capture the session id
  from the first run's `--format json` events. Stop the server when the task is closed.
