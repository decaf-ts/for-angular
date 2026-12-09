# Harness reference: claudex (Claude Code CLI on Omni account)

Harness reference. Loaded when the resolved harness is `claudex`.

`claudex` is not a separate binary: it is the `claude` CLI loaded with an external-provider settings file. Everything in `references/claude.md` applies; only the settings file and model list differ.

## Binary / install check

- Shell alias (`~/.bashrc`): `claudex="claude --settings ~/.claude/__providers__/omni.json"`.
- Aliases are NOT expanded in the non-interactive `Bash` tool. Always call the expanded form: `claude --settings ~/.claude/__providers__/omni.json ...`.
- Install check: `which claude && test -f ~/.claude/__providers__/omni.json`.
- Never print or copy the settings file content: it holds the provider token, API key and base URL. Read only model keys if needed.

## Models

| Model | Weight hint | Notes |
|---|---|---|
| `Terra` | strongest | `gpt-6.1-terra` (score 8.5). Opus alias. |
| `Sol` | strong | `gpt-6.1-sol` (score 9 - DeepSWE 75.2, above gpt-6-astra; Terra score is unverified). Fable alias. |
| `Luna` | mid-tier | `gpt-6-luna` (score 7). Default (`model` in settings, Sonnet alias). |
| `GLM-5.3-FLASH` | cheapest | Custom model (`ANTHROPIC_CUSTOM_MODEL_OPTION`), no alias: always pass `--model GLM-5.3-FLASH` by name. Use for summarization/context compression. |

Scores come from `models.json` (`claudex` section). Backing models change when the provider is repointed - update this table and that section together.

No model-listing subcommand; the list comes from the user plus `ANTHROPIC_DEFAULT_*_MODEL` / `ANTHROPIC_CUSTOM_MODEL_OPTION` in the settings file. Model names are case-sensitive as written above.

## Non-interactive invocation pattern

Same pattern as `claudez` (2026-09-29, user decision: both harnesses run detached with `--bg` and are watched
with `Monitor`, no fork subagent, no `--print`). Follow `references/claudez.md` steps 2-5 (watch, land the work,
clean up, follow-up) verbatim; only the settings file and the model differ.

```bash
cd "<workdir>" && claude --settings ~/.claude/__providers__/omni.json --settings '{"disableAllHooks":true,"worktree":{"bgIsolation":"none"}}' \
  --bg -n <run-name> --model <Luna|Terra|Sol|GLM-5.3-FLASH> --permission-mode auto \
  --add-dir="<workdir>" "$(cat <prompt-file>)"
```

- The orchestrator always passes the working directory: `cd "<workdir>"` plus `--add-dir="<workdir>"` (with `=`, so the variadic flag does not swallow the positional prompt).
- The prompt is the positional argument (`--bg` conflicts with `--print`). The prompt MUST tell the delegate to write its final report to a named file; `Monitor` waits for that file or for the session to leave `claude agents --json`.
- `--permission-mode auto` runs tests/lint (`acceptEdits` covers file edits only). Never use `bypassPermissions` without explicit real-time user approval.
- Not yet verified on the omni provider (only on claudez): record the first result in the Findings log.

## Hooks

Every delegated call carries `--settings '{"disableAllHooks":true,"worktree":{"bgIsolation":"none"}}'` (it merges with any provider
`--settings` file) so the user's hooks never run inside a delegated session. Verified on claudez 2026-09-29.

## Findings log

- 2026-09-30: the inline `--settings` JSON carries `"worktree":{"bgIsolation":"none"}` like claudez (fixes the bg write guard, verified on claudez only). Resume needs the full sessionId UUID.

- 2026-09-16: `--add-dir <directories...>` is variadic and swallows a positional prompt placed after it (`Error: Input must be provided either through stdin or as a prompt argument when using --print`, exit 1). With `--bg` use `--add-dir="<dir>"` (with `=`) and the positional prompt; with the old `--print` pattern the prompt had to come via stdin.
- 2026-09-16: stderr prints `[claude-code:unrecognized_model]` for the provider model name; harmless, the provider accepts it. An output-style instruction (compressed prose) in the prompt was not honored; do not rely on it.

Append here whenever a delegated `claudex` run surfaces a reusable finding about the CLI's behavior.
