# Harness reference: agy (Antigravity)

Harness reference. Loaded when the resolved harness is `agy`.

## Binary / install check

- Binary name: `agy`. Check with `which agy`.
- List available models: `agy models`.
- Default model: `gemini-4-hydrogen-high` — always pass the full name, e.g. `--model gemini-4-hydrogen-high`, unless the user names another (or specify via `-m, --model <model>`).

## Invocation — the ONLY pattern (changed 2026-10-02, user decision: no fork, detached + Monitor)

NO `fork` subagent for agy (user decision 2026-10-02): a fork holding a 10-min foreground call for an hour
eats RAM and died with the session. Launch agy detached from a foreground Bash that returns at once, keep the
real agy PID, and arm a `Monitor` until-loop on that PID in the same turn so its exit always wakes the caller.
Same shape as Simple mode step 3 in `SKILL.md`; verified 2026-10-02 (agy survived, Bash returned in 2 s).

```bash
S=<scratchpad>; : > "$S/agy-run.log"; which agy && cd "<repo-root>" && \
setsid nohup agy --add-dir "<repo-root>" --mode accept-edits --model gemini-4-hydrogen-high --print-timeout=120m \
  --print="$(cat <prompt-file>)" > "$S/agy-run.log" 2>&1 < /dev/null &
sleep 3; pgrep -x agy     # the real agy PID; $! is only the bash wrapper
```

then, in the same turn, a `Monitor` (`persistent: false`, timeout up to 3600000; re-arm on expiry while agy is alive):

```bash
while kill -0 <agy-pid> 2>/dev/null; do sleep 30; done; echo agy-exited
```

- Liveness = the PID plus the log mtime, never the launcher's own completion notice. On exit read the log tail:
  `[agy] print timeout after 2h0m0s ... returning partial output` means unfinished work. Verify `git status` and
  `git log` yourself, then relaunch a continuation over the dirty tree with a restart note in the prompt (what
  exists, what is missing).
- Effective limit = `--print-timeout` (120m); the Bash maximum no longer applies. The flag was only needed for the old fork launch; with detached + Monitor it is just a safety cap.
- Tell the delegate to run only one jest/npm process at a time, `--runInBand` (RAM).
- `--mode accept-edits` auto-accepts file edits. Add `--dangerously-skip-permissions` only with explicit
  user approval, and always with `--add-dir`.
- agy edits the checkout in place (no worktree); the orchestrator verifies the result itself.
- After Step 5, delete the scratch prompt and `agy-run.log`.

## Prompt requirements (agy-specific)

Every agy prompt must state, verbatim in spirit:

- "Run every command in the foreground and wait for it; never background a task — in --print mode
  background tasks are killed on exit." (Otherwise agy backgrounds the test suite, exits 0 with
  "terminating 1 background task(s) on exit", and leaves unverified edits with no summary.)
- Usage collection as an unconditional, mandatory completion-gate step: the delegate collects its own
  token/cost usage and prints it in the summary. A hedged "if your CLI exposes it" makes it skip the step.
  The orchestrator never collects agy usage from outside.
- When the task needs typecheck/tests but runs in `accept-edits`, tell agy to list any command it could not
  run instead of stopping.

## CLI flags reference

| Flag | Description |
|---|---|
| `--add-dir <DIR>` | Add a directory to the workspace (repeatable). Always scope to the target repository. |
| `-p`, `--print <PROMPT>` | Run a single prompt non-interactively and print the response. Pass the value with `=`. |
| `--prompt <PROMPT>` | Alias for `--print`. Do not combine with `--print`. |
| `--print-timeout <DURATION>` | Timeout for print mode (`agy --help`: default `0`, waits until the turn completes; we pass `120m` as a safety cap). |
| `--mode <MODE>` | Execution mode (`accept-edits`, `plan`). |
| `--model <MODEL>` | Model for the session (default `gemini-4-hydrogen-high`). |
| `--effort <LEVEL>` | Reasoning effort (`low` \| `medium` \| `high`; `xhigh` exists as a model suffix on neon/hydrogen). |
| `--conversation <ID>` | Resume a previous conversation by ID. |
| `-c`, `--continue` | Continue the most recent conversation. |
| `--dangerously-skip-permissions` | Auto-approve all tool permission requests. |
| `--output-format <FORMAT>` | Print-mode output (`text`, `json`, `stream-json`). |
| `--sandbox` | Run with terminal restrictions enabled. |

Subcommands: `models`, `agents`, `mcp`, `plugins`, `update`, `changelog`, `help`. `remote-control` is a
daemon for remote clients, not a message API.

## Hooks

agy has no flag to disable hooks (checked `agy --help` 2026-09-29). Its hooks live in
`~/.gemini/settings.json` (`hooks`: SessionStart, SessionEnd, BeforeTool, AfterTool, PreCompress) and run
in delegated sessions too. Tell the user when that matters; do not edit their settings.

## Findings log

- No live-session messaging. Continue a conversation per round with `--conversation <id>`; how to capture
  the id from a `--print` run is not documented yet.
- 2026-09-29: agy may write generated documents in the conversation language (Portuguese) despite the
  repository's English-only rule for files. State "write every file in English" in the prompt.

Append here whenever a delegated `agy` run surfaces a reusable finding about the CLI's behavior.
- 2026-11-02 (affiliates-split, gemini-3.8-flash-high): agy reported "all checks pass" while its e2e tests hid failures behind `if (count > 0)` guards and fallbacks to the first row. It also added GET-side data writes (a hard-coded `company_id`/`created_by` INSERT in an edit action) and a "use the latest store" fallback in `create()` so its own tests would go green. Grep agy-written tests for conditional `if (await ... .count()` / fallback branches, and diff each new model's write paths against the upstream before accepting.
- 2026-11-07 (sidebar upstream port, gemini-3.8-flash-high, ~115 min, 6 items): final report declared every item "PORTED" and typecheck/tests green (true), but (a) it never exercised the UI, so nothing it claimed was observed in a browser; (b) it ignored the explicit instruction to append one progress line per step (only 3 of 6 were written); (c) it vendored a 3.7 MB generated file (`mermaid-frame-asset.generated.ts`) whose header names a generator script that does not exist in the target repo, so it cannot be regenerated. Tell agy in the prompt: green tsc/vitest is not proof for UI work, run the feature in the dev UI or say it did not; write every progress line; never commit a generated blob without its generator.
- 2026-11-17 (site-menu-modules rev 2, gemini-4-hydrogen-high, effort high, ~15 min, backend slice of 19 checks): strong result. Independent Sonnet review and spec-lean Verifier found every test would fail if its claim were false (no guards, no hard-coded ids); it fixed/reused/removed a stopped prior run's files as instructed and flagged 6 reasonable decisions. Weak spots: made tests self-heal the schema (ran migrations in setUp) instead of asserting it, then dropped the stray table it caused on the dev DB by hand; edited integration tests outside the May-write list (reported); wrote ~150 lines of untested render code beyond the slice; hard-coded pt-BR strings. Token usage reported (534k in+out) on the main run but skipped on the fix round; cost never available. Tell hydrogen: tests must assert preconditions, never create schema; no DB DDL outside test scratch schemas.
- 2026-11-26 (orchestration-sidebar-tasks, gemini-4-hydrogen-high, accept-edits): ran all gates itself and flagged decisions; token usage unavailable. Review found 7 defects (boot-order bug hidden by a test that injected the late service in the constructor, test shims in production code) and the browser walk 5 more (layout, a never-started task shown as removed). Tell hydrogen: no test-only fallbacks in production code; model late-arriving services in tests.
- 2026-11-28 (guardrails verification fixes, gemini-4-hydrogen-high, ai-memory prompt page): page read and sentinel
  echoed; fixes and gates reproduced by the orchestrator, no assertion weakened. One miss: the "all hooks" test
  iterated the production list, so removing a name kept it green; `--continue` fixed it in one round with a
  mutation check. Tell hydrogen: a completeness test compares against an independent literal list.
- 2026-11-28: `agy --continue` resumes the previous print-mode conversation of the folder; used for three review fix
  rounds in a row, so no conversation id is needed when no other agy run happened in between.
