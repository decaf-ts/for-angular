# Harness reference: claudez (Claude Code CLI on Z.ai account)

Harness reference. Loaded when the resolved harness is `claudez`.

`claudez` is not a separate binary: it is the `claude` CLI loaded with an external-provider settings file.

## Binary / install check

- Shell alias (`~/.bashrc`): `claudez="claude --settings ~/.claude/__providers__/zai.json"`.
- Aliases are NOT expanded in the non-interactive `Bash` tool. Always call the expanded form.
- Install check: `which claude && test -f ~/.claude/__providers__/zai.json`.
- Never print or copy the settings file content: it holds the provider token and base URL.

## Models

The alias decides the backing model (checked 2026-12-09 in the provider settings file, model variables only):

| Alias | Backing model | Use |
| --- | --- | --- |
| `sonnet`, `haiku` | `glm-5.3-flash` | The "glm 5.3" the owner asks for. Default for cheap or mechanical work. |
| `opus`, `fable` | `glm-5.4` | Stronger and costlier. Only when the owner asks for 5.4 or the task needs it. |

Pass the alias, never the literal backing name. When the owner says "glm5.3" or "5.3 flash", use
`--model sonnet`; `opus` would silently run 5.4. Default: `sonnet`.

## Invocation — the ONLY pattern (verified 2026-09-29)

Do not use `--print`, `nohup`, `setsid`, `&` or a fork subagent. The Bash tool's sandbox kills detached
children and caps foreground calls at 10 minutes; `--bg` hands the session to Claude Code's own background
manager, which survives both.

1. **Launch** (returns at once with a short id):

   ```bash
   cd "<workdir>" && claude --settings ~/.claude/__providers__/zai.json --settings '{"disableAllHooks":true,"worktree":{"bgIsolation":"none"}}' \
     --bg -n <run-name> --model sonnet --effort medium --permission-mode auto \
     --add-dir="<workdir>" "$(cat <prompt-file>)"
   ```

   - The second `--settings '{"disableAllHooks":true,"worktree":{"bgIsolation":"none"}}'` merges with the provider file and turns every hook
     off (verified 2026-09-29: 20 hook events without it, 0 with it). Never drop it.
   - The prompt is the positional argument (`--bg` conflicts with `--print`; no stdin). No `--add-dir`: it is
     variadic and swallows the positional prompt.
   - `--permission-mode auto` is pre-approved by the user; it runs tests/lint/tsc (`acceptEdits` does not).
   - The prompt MUST tell the delegate to write its final report to a named file — that file is the result.

2. **Watch** with one `Monitor` until-loop that exits when the report file exists, or when the session
   disappears from `claude agents --json` (filter by the id; fields `status` busy/idle, `state`). Never
   `ps`/`pgrep`/`kill -0` (unreliable inside the sandbox); never `claude logs` as a report (raw TUI/ANSI).

3. **Land the work.** A `--bg` session runs in its own git worktree `<workdir>/.claude/worktrees/<run-name>`
   (seeded from the uncommitted checkout). The base prompts (`phases/*.md`, section "Worktree") tell the
   delegate to copy its files and report to the main checkout and remove the worktree itself. Check it did:
   `git worktree list` shows no `<run-name>`; if it is still there, `diff -u --strip-trailing-cr` each touched
   file, copy the task's files over and remove it. Then verify in the main checkout yourself (tsc + tests).
   Never trust the self-report.

4. **Clean up**: `claude stop <id>`, `claude rm <id>` (and the worktree, if step 3 found it left behind).
   Other sessions in `claude agents` belong to the user — never stop or remove them.

5. **Follow-up** in the same session (fix round): `claude --settings ~/.claude/__providers__/zai.json --settings '{"disableAllHooks":true,"worktree":{"bgIsolation":"none"}}' --bg --resume <sessionId> "<message>"`, only while
   the session is idle and before step 4.

## Findings log

- 2026-09-30 (verified): a `--bg` session's sub-agents are blocked from Edit/Write in the shared checkout by a harness guard ("parent bg session hasn't isolated yet ... set worktree.bgIsolation=none"). Passing `"worktree":{"bgIsolation":"none"}` inside the inline `--settings` JSON (merged with the provider file and `disableAllHooks`) fixes it: the delegate wrote with Edit/Write in the main checkout, no worktree created. Never edit `.claude/settings.json` for this. Not verified on omni (claudex).
- 2026-09-30: `--bg --resume <id>` needs the FULL sessionId UUID (`claude agents --json` field `sessionId`), not the short id: the short id left the session "blocked" on "Loading conversations". Each resume starts a copy with a new short id; stop and rm the old one.

- WebFetch fails on this provider (`400 Unknown Model`); WebSearch works. Research runs only see search
  snippets — say so in the prompt; for full-page reading use plain `claude`.
- Test fixture masking trap: when a spec names a model type, the delegate may downgrade it to a primitive
  (`UrlString[]` → `string[]`), masking decorator metadata tests. Require fixtures with the real `Model`
  class and full decorator stack.
- In `auto` mode with browser validation the delegate may create/edit app data through the UI. Say "do not
  create or edit app data/settings through the UI" when that matters.
- `ng test --include='**/<folder>/**'` makes the builder try to bundle `.md`/`.html` files as tests; include
  spec files by exact glob (`**/<name>.spec.ts`).

Append here whenever a delegated `claudez` run surfaces a reusable finding about the CLI's behavior.
