# Harness reference: hermes

Harness reference. Loaded when the resolved harness is `hermes`. Go direct to the CLI's own one-shot flag — no ACP intermediary (hermes also has a native `hermes acp` subcommand, but that's for a different integration shape, not this one-shot delegation flow).

## Binary / install check

- Binary name: `hermes`. Check with `which hermes`.
- Model selection is normally interactive: `hermes model` opens a picker (`--refresh` wipes its disk cache and re-fetches every provider's live `/v1/models` list first). No plain scriptable "list models as text/JSON" output was found as of this writing — verify with `hermes model --help` / `hermes --help` on the machine in use; if there's still no clean listing path, ask the user for the model id directly (e.g. `anthropic/claude-sonnet-4.6`) rather than guessing, or fall back to whatever `hermes`'s already-configured default model is (omit `-m`).

## Key flags (top-level, not a subcommand)

- `-z PROMPT`, `--oneshot PROMPT` — one-shot mode: sends a single prompt and prints ONLY the final response text to stdout (no banner/spinner/tool-preview noise). This is hermes's non-interactive mode — equivalent to `agy --print`/`codex exec`/`opencode run`.
- `-m MODEL`, `--model MODEL` — model override for this invocation, format `provider/model` (e.g. `anthropic/claude-sonnet-4.6`). Also settable via the `HERMES_INFERENCE_MODEL` env var.
- `--reasoning LEVEL` — one of `none, minimal, low, medium, high, xhigh, max, ultra`.
- `--yolo` — bypass all dangerous-command approval prompts. This is hermes's equivalent of `agy`'s `--dangerously-skip-permissions` — expect it to trip the calling agent's own auto-mode classifier; get explicit real-time user approval before using it.
- `--in DIR` — working directory.
- `-t TOOLSETS` — restrict/select toolsets available to the run.

## Non-interactive invocation pattern

```bash
hermes -z "$(cat <scratchpad>/prompt.txt)" -m "<provider/model>" --in "<workdir>" --yolo
```

Run inside a `fork` subagent with the Bash call in foreground (never `run_in_background: true`). `-z` prints ONLY the final response text with no structure, so the prompt's completion-summary requirement is the only thing standing between "done" and silence — be extra explicit about it.

## Hooks

hermes runs hooks only with `--accept-hooks`; never pass it on delegated calls. From `hermes --help`
2026-09-29; not verified in a run yet.

## Findings log

Append here whenever a delegated `hermes` run surfaces a reusable finding about the CLI's own behavior or data sources (not findings specific to one task's domain — those belong in that task's own spec/analysis doc).

- 2026-09-28 (from --help, NOT verified): hermes does support continuing a session -
  `--resume SESSION` and `--continue [SESSION_NAME]`, with `--pass-session-id` to expose the id.
  `-z/--oneshot` prints no session_id line, so capture the id another way (`hermes sessions`) or
  name the session and use `--continue <name>`.
