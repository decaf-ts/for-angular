# Harness reference: claude (Claude Code CLI)

Harness reference. Loaded when the resolved harness is `claude`.

## Binary / install check

- Binary name: `claude`. Check with `which claude`.
- No plain "list available models" subcommand was found on this CLI as of this writing — verify with `claude --help` on the machine in use; if still absent, ask the user for the model alias/id directly (e.g. `sonnet`, `opus`, or a full model name) rather than guessing.

## Key flags

- `-p, --print` — print response and exit (non-interactive mode). This is the flag to use for a delegated one-shot run.
- `--model <model>` — model for the session; accepts a short alias (e.g. `sonnet`) or a full model name.
- `--output-format <format>` — only applies with `--print`; supports at least `stream-json` for structured event output.
- `--dangerously-skip-permissions` — bypass all permission checks. Expect it to trip the calling agent's own auto-mode classifier if this delegation is itself running from inside Claude Code; get explicit real-time user approval before using it.
- `--add-dir <dir>` — additional directories the session may access (repeatable).

## Non-interactive invocation pattern

```bash
claude --settings '{"disableAllHooks":true}' --print --model "<model>" --add-dir "<workdir>" --dangerously-skip-permissions \
  < <scratchpad>/prompt.txt
```

Run inside a `fork` subagent with the Bash call in foreground (never `run_in_background: true`).

## Hooks

Every delegated call carries `--settings '{"disableAllHooks":true}'` (it merges with any provider
`--settings` file) so the user's hooks never run inside a delegated session. Verified on claudez 2026-09-29.

## Findings log

- 2026-09-18 (verified): **Detach with `--bg`, never `nohup`/`setsid`.** From the sandboxed Bash tool, `nohup ... &` and `setsid nohup ... & disown` both produced no output — the sandbox tears down what the command spawned when it returns. `claude --bg` hands the session to Claude Code's own background manager and survives: it returns immediately with a short id (e.g. `backgrounded · ac30c771 · <name>`).
  - `--bg` and `--print` CONFLICT (`--print never starts the interactive session that claude agents attaches to`). Drop `--print`; the prompt is the positional argument: `claude --settings <file> --bg --model <alias> -n <name> "<prompt>"`. Name it with `-n` so it is recognisable in the list.
  - Liveness: `claude agents --json` (plain `claude agents` refuses without a TTY). Each entry has `id`, `name`, `status` (`idle`/`busy`) and `state` (`working`/`blocked`). Filter by the id you got back. Other sessions in the list belong to the user — never stop or remove them.
  - Output: `claude logs <id>` returns the raw TUI screen, full of ANSI escape codes — unusable as a report. Instead, instruct the delegate in the prompt to WRITE its final report to a named file, and poll for that file.
  - Cleanup when done: `claude stop <id>` then `claude rm <id>`. The conversation survives `stop` (`claude attach <id>` or `--resume` reopens it), so remove only after the report is safe.
  - A background session starts in `auto` permission mode with the settings file's effort; pass `--permission-mode` / `--effort` explicitly when that matters.
- 2026-09-18: Flags worth knowing for delegated runs: `--permission-prompts none` (with `--print`, anything that would prompt is denied instead of hanging); `--permission-mode` choices are `acceptEdits`, `auto`, `bypassPermissions`, `manual`, `dontAsk`, `plan`; `--output-format json` returns a single structured result; `--no-session-persistence`; `--max-budget-usd` (print only); `--effort low|medium|high|xhigh|max`; `--disallowedTools`/`--allowedTools` accept comma- or space-separated lists. Check `claude --help` before assuming a flag is missing.

Append here whenever a delegated `claude` run surfaces a reusable finding about the CLI's own behavior or data sources (not findings specific to one task's domain — those belong in that task's own spec/analysis doc).

- 2026-09-16: `--add-dir <directories...>` is variadic and swallows a positional prompt placed after it. Always pass the prompt via stdin (`< prompt.txt`).

- 2026-09-28 (verified from --help + `claude agents --json`): **live session that waits for more
  messages** (applies to claudez/claudex too, with their `--settings`). Launch with `--bg -n <name>`;
  `claude agents --json` gives each entry's full `sessionId` and `state`. Send the next message to
  the SAME session with `claude --bg --resume <sessionId> "<message>"` - only when the session is
  idle, otherwise it "starts a copy and says so". The session stays alive in the background manager
  between messages until `claude stop <id>` + `claude rm <id>`.
