# Harness reference: codex (OpenAI Codex CLI)

Harness reference. Loaded when the resolved harness is `codex`.

## Binary / install check

- Binary name: `codex`. Check with `which codex`.
- List cached models: `grep -o '"slug": "[^"]*"' ~/.codex/models_cache.json | sort -u`.
- Default configuration: `~/.codex/config.toml` (default model there: `gpt-6-luna`). "codex luna" = `gpt-6-luna`.
- `gpt-6.2-sol` (released 2026-11-17, scored in `models.json`) was not yet in `models_cache.json` at codex-cli 0.172 - update the CLI if `-m gpt-6.2-sol` is rejected.

## Invocation - the ONLY patterns (changed 2026-10-14, user decision: no fork, detached + Monitor)

NO `fork` subagent for codex (user decision 2026-10-14, repeated): a subagent that only relays one CLI call burns
tokens (about 64k on a real run) for nothing. Launch codex detached from a foreground Bash that returns at once,
keep the real codex PID, and arm a `Monitor` until-loop on it in the same turn so its exit always wakes the
caller. Same shape as `references/agy.md` and Simple mode step 3 in `SKILL.md`. `setsid nohup ... < /dev/null &`
is what avoids the memory-monitor false positive that kills a plain Bash `run_in_background`. Codex edits
whatever directory it is given with `-C`: by default the repository root (main checkout, in place). A git
worktree is used only when the user explicitly asks for one (see SKILL.md, "Isolated worktree"); then land the
diff and remove the worktree after review.

**First run:**

```bash
S=<scratchpad>; : > "$S/codex-run.log"; which codex && cd "<repo-root>" && \
setsid nohup codex exec --disable hooks -m <model-slug> -c model_reasoning_effort=medium \
  -c approval_policy=never -c sandbox_mode=danger-full-access \
  -C "<repo-root>" --add-dir "<repo-root>" --skip-git-repo-check \
  -o "$S/codex-last-message.txt" \
  "$(cat $S/prompts/<phase>.md)" > "$S/codex-run.log" 2>&1 < /dev/null &
sleep 3; pgrep -af '^codex exec'     # the real codex PID; $! is only the bash wrapper
```

then, in the same turn, a `Monitor` (`persistent: false`, timeout up to 3600000; re-arm on expiry while codex is alive):

```bash
while kill -0 <codex-pid> 2>/dev/null; do sleep 30; done; echo codex-exited
```

- `--disable hooks` (both commands) keeps the user's codex hooks - ai-memory capture, the session-end
  lesson sweep - out of delegated runs. Never drop it.
- `< /dev/null` is mandatory: a backgrounded `codex exec` otherwise blocks on `Reading additional input from stdin...`.
- The session id is printed in the log header as `session id: <uuid>` - keep it for fix rounds.
- Full permission is the default (owner decision 2026-11-11): the `workspace-write` sandbox of
  `--approve-for-me` blocks process spawn, loopback and some writes, so a delegated `pnpm test` reported 241 false
  failures. Always still pass `-C "<repo-root>" --add-dir "<repo-root>"` and state the allowed folder in the prompt:
  that is the scope restriction now. One more `--add-dir` per extra directory.
- Liveness = the PID plus the log mtime, never the launcher's own completion notice.

**Fix round (same session):** same detached launch and `Monitor` as the first run.

```bash
S=<scratchpad>; : > "$S/codex-fix.log"; cd "<repo-root>" && \
setsid nohup codex exec resume <session-id> --disable hooks -m <model-slug> \
  -c model_reasoning_effort=medium -c approval_policy=never -c sandbox_mode=danger-full-access \
  --skip-git-repo-check -o "$S/codex-last-message.txt" \
  "$(cat $S/prompts/<fix>.md)" > "$S/codex-fix.log" 2>&1 < /dev/null &
sleep 3; pgrep -af '^codex exec resume'
```

- `resume` takes a DIFFERENT flag set: `--approve-for-me`, `-C/--cd` and `--add-dir` do not exist there and
  abort the run. The `cd` replaces `-C`; `-c approval_policy=never` replaces `--approve-for-me` (otherwise
  the `on-request` default stalls a non-interactive run).
- Always pass `-m`: without it the resumed turn runs on the config default model, not the session's.
- **Wait for the session-end lesson sweep first.** When an exec ends, the user's `learn` hook resumes the
  same thread (`codex exec resume <id> --disable hooks ... "Sweep this whole session for lessons..."`) for
  a minute or more. A resume launched meanwhile fails in ~1 s with `thread ... already has an active writer
  (code -32600)`. Before resuming: `pgrep -af '^codex exec resume <id-prefix>'`; if found, wait on its PID
  (`until ! kill -0 <pid>; do sleep 5; done`), then resume. Anchor the pattern with `^`: an unanchored
  `pgrep -f "codex exec resume <id>"` matches the waiting shell's own command line and never ends.
  (With `--disable hooks` on every delegated call, the sweep no longer runs on delegated sessions.)

**After the run:** read `codex-last-message.txt` (a failed run leaves the PREVIOUS message there — check
the log tail before trusting it), verify the diff and the checks yourself, then delete the scratch prompt,
log and last-message files.

## Findings log

- Codex has no live-session messaging: `codex queue --thread` accepts a message but an exec thread never
  processes it after exit. Fix rounds use `exec resume` (above).
- The delegate cannot report its own token cost (no usage counter in its tools); the log's
  `tokens used <n>` line is the only figure.
- 2026-09-29: a run can stop mid-task on the account quota (`You've hit your usage limit ... try again at
  <date>`), exit 1, with edits applied but no verification and no final message. Treat the tree as
  unverified and verify it yourself.
- 2026-10-14: the fork-subagent pattern was dropped for codex (token cost, user decision); detached launch plus
  `Monitor` is the only pattern, for Claude Code and ZCode callers alike.

Append here whenever a delegated `codex` run surfaces a reusable finding about the CLI's behavior.
- 2026-10-06: launched from Claude Code with Bash `run_in_background` (no TTY on stdin), `codex exec`
  blocks forever on `Reading additional input from stdin...`. Always append `< /dev/null` to a
  backgrounded `codex exec` call.
- 2026-11-04: `exec resume` does NOT always abort on the flags it lacks. A resume launched without
  `--add-dir` (which resume does not accept) started normally and ran with a NARROWER sandbox than
  the original exec - the extra directory was silently absent from the `sandbox:` header. A
  delegated task that writes into a second directory therefore fails late, mid-task, instead of
  failing at launch. For any multi-directory task, do not resume: launch a fresh `codex exec` with
  every `--add-dir` repeated, and read the `sandbox:` line in the log header before trusting the run.
- 2026-11-07 (sidebar upstream port, gpt-6-luna): a new `useSyncExternalStore(props.store.subscribe, props.store.getSnapshot)` passed unbound class methods, so every file open crashed the editor (`reading 'snapshot'`). The existing unit test only passed because the delegate rewrote its store fixture to arrow functions that do not use `this`, hiding the bug; the delegate reported the fixture change but not the risk. Tell codex: when a test fixture must change to make a test pass, say whether the real object behaves the same, and never pass class methods unbound. Also: the codex run died silently 4 times (no final message, no error) and resuming the same session recovered each time.
- 2026-11-28: prompt delivery through an ai-memory page works with `codex exec --disable hooks` (`gpt-6-luna`): the
  MCP server stays available, the delegate confirmed `page_id` and `truncated: false`, and echoed the sentinel token.
- 2026-11-28: codex loads only `project_doc_max_bytes` (32768) of a repository `AGENTS.md` and warns in the log
  header. Rules past the cut are missing from the delegate: restate them in the prompt or raise the budget.
