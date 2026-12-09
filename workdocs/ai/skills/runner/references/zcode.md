# Harness reference: zcode (ZCode CLI, Z.AI)

Harness reference. Loaded when the resolved harness is `zcode`.

`zcode` is its own binary (npm package `zcode-app-cli`, runtime 0.16.x). It is NOT the `claude` CLI and shares
none of its flags (`--bg`, `--settings`, `--permission-mode`, `--add-dir` do not exist).

## Binary / install check

- Binary name: `zcode`. Check with `which zcode && zcode --version`.
- Sanity of config and MCP: `zcode doctor` (prints which config files were loaded and any schema warning).
- Config the CLI reads: `~/.zcode/cli/setting.json` (user settings, MCP servers, hooks) and
  `~/.zcode/v2/provider_config.json` (providers). `~/.zcode/cli/config.json` is a legacy migration source only.
  Credentials live in `~/.zcode/v2/credentials.json`. Never print or copy these files: they hold tokens.
- Login (interactive, the user runs it): `zcode login zai`. A `401 auth_failed` / `Provider authentication
  failed` in `~/.zcode/cli/log/zcode-<date>.jsonl` (event `model.request.failed`) means the login expired.

## Models

- Flag: `--model <provider/model>`, e.g. `--model "account:zai-individual-coding-plan/GLM-5.3-Flash"`.
- Flag: `--effort <level>`. **Owner rule (2026-10-27): whenever GLM-5.3-Flash is used, run it with
  `--effort high`** (corrected from `max` the same day: the owner confirmed `high` is the level). Both flags were accepted without error.
- Without `--model` the run uses the saved default of the TUI/session.
- `GLM-5.3-Flash` is scored in `models.json` (not full GLM-5.3).
- `GLM-5.4` (released end of November 2026): `--model "account:zai-individual-coding-plan/GLM-5.4"`. Provisional score in `models.json` (no benchmarks yet); the Flash `--effort high` rule does not cover it - pick effort per run.

## Invocation - the ONLY pattern (verified 2026-10-27)

One-shot, non-interactive: `zcode -p "<prompt>"`. Permission mode for `-p` defaults to `yolo`; the valid values
are `build`, `edit`, `guarded`, `yolo` (there is no `plan` mode on the CLI).

**Do NOT launch with `setsid nohup ... &` from a foreground Bash** (the pattern of `codex.md` / `agy.md`):
verified here, zcode then exits within seconds printing only `ZCode Built-in skipped (not-due)` and never does
the work. The same command run in the foreground, in a pipe or redirected to a file works. Use the harness's own
background task instead:

1. **Launch** as a Bash call with `run_in_background: true` (and `timeout` up to 3600000). The command itself runs
   zcode in the FOREGROUND of that task, redirects to a log and prints the exit code:

   ```bash
   cd "<repo-root>" && zcode -p "Read <abs-path-of-prompt-file> and execute it as your task." \
     --cwd "<repo-root>" --mode yolo --no-color \
     --model "account:zai-individual-coding-plan/GLM-5.3-Flash" --effort high \
     > "$S/zcode-run.log" 2>&1 < /dev/null; echo "zcode exit=$?"
   ```

   - The prompt is a pointer to a prompt FILE (short `-p` argument); the file holds the real task, the rules and
     the gates. `--cwd` is always passed (orchestrator rule: the working directory is explicit).
   - The completion notice of the background task is the wake-up; arm a `Monitor` only for progress signals
     (new commits: poll `git rev-parse HEAD` every ~20 s). Never `pgrep`/`kill -0` for liveness.
   - `-p` prints only the final answer; the log shows several `ZCode Built-in skipped (not-due)` banners
     while it works. Real progress is in `~/.zcode/cli/log/zcode-<date>.jsonl` (events `turn.*`, `model.*`,
     `mcp.*`) and in the repository (commits, files).
   - The delegate is told to write a REPORT file; that file plus the commits are the result.

2. **Machine-readable result**: add `--json` to get `sessionId`, `turnId`, `response` and `usage` (token counts)
   in one JSON object (verified). Keep `sessionId` for a fix round.

3. **Fix round**: `zcode -p "<message>" --resume <sessionId> --cwd "<repo-root>" --mode yolo --no-color
   --model ... --effort high` (same background-task launch). `-c/--continue` resumes the latest session of the
   cwd. Not verified end to end.

## After the run

Never trust the self-report: read the commits, run `tsc` and the test suite yourself, and review the diff with a
fresh reviewer. Delete the scratch log. Prompt files placed in the repo root (untracked) are removed by the
owner or on request.

## Findings log

- 2026-10-27: `setsid nohup zcode -p ... &` from a foreground Bash dies at once with no output; the same
  command as a `run_in_background` task runs. Cause not isolated (stdin, mode, cwd, setsid and file redirect
  each work in the foreground).
- 2026-10-27: `--mode plan` is rejected (`Supported modes: build, edit, guarded, yolo`).
- 2026-10-27: a `401` with `businessCode 1000` in `model.client_signing.handshake_failed` is an expired login,
  not a config error; fix with `zcode login zai`.
- 2026-10-27: `zcode doctor` flagged `[mcp.servers.<name>] Unrecognized key "disabled"`: the schema key is
  `enabled`, not `disabled`.
- Observed delivery quality of GLM-5.3-Flash via zcode (clip-factory M1, 2026-10-27): fast and broad on the
  happy path, but it skips explicit security items (it omitted `-protocol_whitelist file` despite the prompt),
  skips mode guards, and its REPORT claims mutations it did not run. Require "failing test first" per item and a
  test name per claimed mutation in every prompt.

Append here whenever a delegated `zcode` run surfaces a reusable finding about the CLI's behavior.
