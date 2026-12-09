---
name: runner
description: Delegate a bounded, well-specified task to another local coding-agent CLI (agy, claudez, claudex, claude, codex, opencode, hermes, or any installed) as phased one-shot background runs (plan, implement, review, investigate, summarize) with phase wizard, per-phase gate and liveness heartbeat; the calling agent stays mediator. Use when the user says "manda o agy/claude/claudez/claudex/codex fazer", "delega pro X", "delegue", "orquestre", "usa outro harness pra isso", or hands a task to another local CLI agent. Simple mode (no wizard, no phases, short result back) is the DEFAULT for tasks needing no planning; full phased flow only when planning, a spec or a review is needed. Also resolves open BUG-*.md / TICKET-*.md in workdocs/ai/artifacts/ ("resolve o bug X", "delega o ticket"). If no harness is named, ask first. Not for interactive sessions with another harness, nor to skip verifying delegated work.
metadata:
  author: Demerson Carvalho
  version: 2.4
---

# runner

Phased procedure for handing a task to one or two local coding-agent CLIs ("harness") as a sequence of one-shot, non-interactive runs. Harness-specific commands live in `references/<harness>.md`; the first time a new harness is used, add one following an existing file's shape (install check, model listing, **Non-interactive invocation pattern**).

- **`claudez` / `claudex`** are aliases of the `claude` CLI with a provider settings file. The `Bash` tool does not expand aliases: use the expanded form from `references/claudez.md` / `references/claudex.md`, and probe with `which claude` plus `test -f` on the settings file. `claude`, `claudez` and `claudex` count as distinct harnesses for author ≠ reviewer only when they run different models.
- **No ACP intermediary, ever.** Each phase is a plain one-shot call to the harness's own non-interactive flag (`agy --print=`, `codex exec`, `opencode run`, `hermes -z`, `claude --print`, ...), never a persistent Agent Client Protocol session.

## Simple mode (small one-shot task)

**Default for any task that needs no planning.** A task needs no planning when the instructions are already
complete: the files, the change and the check are known, with no design decision to make, no spec, and no
multi-phase sequence (adding a test, a rename, a mechanical move, a doc fix, a small bounded edit). Use it also
when the user says "simples" / "simple mode" / "só manda o prompt". It replaces Steps 0-5, and the wizard is
never run for such a task.

The full flow (Step 0 onward) is only for work that needs planning: a spec, several dependent phases, an open
design decision, a large or risky change, or when the user asks for the wizard or an independent review. Size
alone does not decide it; "does the delegate need to plan?" does. If the delegate would have to decide what to
do, do the planning first or use the full flow, never simple mode.

**When in doubt, ask.** If it is unclear whether the task needs planning, do not guess: ask the user once via
`AskUserQuestion` with exactly two options, **Simple mode** or **Orchestration** (the full flow from Step 0).
The answer holds for the rest of the task.

1. **Harness/model:** take what the user named; otherwise ask once via `AskUserQuestion` (harness + model in one
   question). No Q1, Q2-R, effort question, review gate, or "quer que eu analise?" question.
2. **Prompt:** write it to `<scratchpad>/prompts/simple.md` with the Step 2 gates trimmed to three lines: exact
   scope (files allowed, forbidden: remote git, installs, edits elsewhere), one verification command it must run
   and report, and a final report of at most 5 lines (what changed, test result). Add caveman mode if active.
3. **Dispatch detached, never fire-and-forget:** `setsid nohup <harness command> > run.log 2>&1 < /dev/null &`
   from a foreground Bash that returns at once, keep the PID. In the same turn arm a `Monitor` until-loop on
   `kill -0 <PID>` that exits when the process ends, so the completion always wakes the caller. The launcher's own
   completion notice means nothing; liveness is the PID plus log/last-message mtime.
4. **On exit:** read the last-message file, then verify yourself: `git diff` of the touched files and the one
   verification command. Never report the delegate's self-report as the result.
5. **Reply in at most 5 lines:** what changed, verification result, and any flagged decision or gap found. No
   report dump, no diff paste.
6. **Cleanup:** delete the scratch prompt, log, pid and last-message files (Scratch discipline still applies).

Escalate to the full flow (say so in one line) when the delegate touches files outside the stated scope, the task
grows past a few files, or verification fails twice.

## Artifact mode (resolve a bug or ticket)

Third path, for work whose source is an open `BUG-*.md` / `TICKET-*.md` in `workdocs/ai/artifacts/` (format and
lifecycle in `rules/artifacts.md`). The artifact is the source of truth; there is no spec folder and no
Specification phase. The delegate reads the artifact and never writes a new plan file.

1. **Pick the artifact.** Take the path the user gave; otherwise list open ones (`ls workdocs/ai/artifacts/`,
   `.history/` excluded) and ask via `AskUserQuestion`. Several artifacts run one after another, one dispatch and
   one review/archive cycle each; never mix two in one prompt.
2. **One dispatch; the delegate owns its own flow.** The orchestrator hands over the artifact and the guard rails
   (scope, completion gate, decision gate, resolution and other useful information). The delegate reads the
   artifact and decides how to resolve it. Open decisions listed in the artifact are resolved by the delegate and
   flagged with the decision gate. The prompt instructs the delegate, explicitly, to split the work into batches and
   dispatch one sub-agent of its own per batch, coordinating instead of working in a single thread (unless the
   artifact is trivially small). If the delegate ends without finishing, the orchestrator dispatches a continuation over
   the dirty tree, saying where it stopped.
3. **Wizard.** Q1 (independent reviewer) and Q2 (harness) run as in Step 0, Q2-R does not apply (no REPORT.md).
4. **Prompt.** Start from `references/phases/artifact.md`, write it to `<scratchpad>/prompts/<phase>.md` and
   dispatch per Steps 2-3. Absolute artifact path goes in the prompt.
5. **Review.** Q1 = Yes → Step 4 runs once per artifact, on that artifact's diff, before it is archived, briefed
   with the artifact plus the implementer feedback. Q1 = No → Step 5 asks whether to run it anyway.
6. **Close.** Step 5 archive rule for artifacts: only after review/analysis settle and your own check passes
   (`git diff` plus the artifact's repro/test), the artifact moves to `workdocs/ai/artifacts/.history/`, same
   name, in the same change. If the delegate did not move it, the orchestrator does. Verification failed → the
   file stays open and the failure is reported.

## Step 0 — Phase wizard (mandatory, before anything else; skipped in Simple mode)

Two yes/no-shaped questions, one at a time, via `AskUserQuestion`. Never merge them into one question, never pre-guess an answer (unless the spec creation bypass below applies).

**Automatic bypass for spec creation:**
- If the prompt/request is to create or write a specification (e.g., using `spec-lean` to write `plan.md` or `checks.md`), **do NOT ask Q1**.
- Assume **No** (`Q1 = No`) automatically and advance immediately to Q2. Spec authoring does not produce code diffs requiring an independent code reviewer harness.
- When runner also runs the Specification phase, the Q2 pick covers the Specification phase only; the Implementation harness/model is chosen later at Q2-R (below), informed by the spec's complexity report.

**Q1 — "Independent phase reviewer?"** — exactly two options, nothing else:
- **Yes**: the Review Gate (Step 4) runs once, on the final delivery.
- **No**: no reviewer harness is created; each phase advances straight from the implementer's own completion report (a spec skill's own completion gate still applies independently — that's the spec's audit, not a review-agent step).

If asking Q1 and the answer is ambiguous, re-ask Q1 alone. Do not move to Q2 until Q1 has a recorded answer.

**Q2 — which harness(es).** If the user already named the implementer harness (and, when Q1=Yes, a distinct reviewer harness), skip to Step 1. Otherwise offer via `AskUserQuestion`, **always with the first option being the orchestrator's own in-session subagent**:

- **Subagent (this session) — first option:** the orchestrator executes the phase through its own Agent-tool subagent, launched with `run_in_background: true` so the conversation never blocks; no external CLI involved. All Step 2 gates (scope, completion, decision) go in the subagent prompt.
- Then probe installed harnesses (`which agy claude codex opencode hermes zcode`, plus `claudez`/`claudex` via their settings files — see above — and any others known in this repo) and offer them.
- Q1=No (including when bypassed for spec creation): ask which single implementer (subagent or harness) executes every phase.
- Q1=Yes: ask which implements and which reviews — reviewer MUST differ from implementer (author ≠ reviewer by construction); a subagent implementer requires an external harness as reviewer. If the user picks the same for both, point that out and ask again.

Hold both answers for the rest of this task — do not re-ask per phase (Q2-R below may supersede the implementer pick for Implementation).

**Q2-R — complexity-informed harness suggestion (spec-linked work).** When a spec-linked `<spec-folder>/REPORT.md` exists (written when the spec artifacts finish — by runner's Specification phase per `references/phases/spec.md`, or by the calling flow such as `dmc-spec`), the implementer question becomes a suggestion list instead of a blunt probe:

1. Read `REPORT.md`'s `## Complexity` score (1-10, scale defined in `references/phases/spec.md`) and the per-model coding scores in `references/models.json` (`_meta.usage`).
2. From the installed harnesses only, pick models whose score is **>= the task's complexity score**, cheapest first; fall back to the nearest score below when none qualifies.
3. Offer up to 3 `harness — model` suggestions matching the band via `AskUserQuestion`, plus a **Vou escolher** option (the user types their own harness/model — falls back to the regular Q2 flow, no effort question).
4. **Suggested option picked → ask reasoning effort** in a second `AskUserQuestion`, offering up to 4 of the harness's supported levels: codex `-c model_reasoning_effort=`, claude/claudez/claudex `--effort`, agy `--effort`, zcode `--effort` (GLM-5.3-Flash always `high`, owner rule 2026-10-27), opencode `--variant`, hermes `--reasoning`.
5. Record harness, model and effort — Step 1/2 must use them verbatim in every Implementation dispatch. The Review harness (Q1=Yes) stays as chosen at Q2; if the Q2-R pick collides with it, take the next candidate or re-ask (author ≠ reviewer holds).
6. When runner also ran the Specification phase, the pick supersedes Q2's implementer choice; Q2's pick remains valid for the phases before Implementation.

## Phase table

Each phase is one delegated one-shot run (Steps 1-3). Model weight is resolved live against the harness's own model list.

| Phase | Harness | Model weight | Notes |
| --- | --- | --- | --- |
| Exploration | implementer | cheap | read-only, never writes files |
| Planning / analysis | implementer | mid-tier | skip when small enough to implement directly |
| Specification | implementer | strong | only when the task needs a spec; Q1 bypassed as No; prompt base `references/phases/spec.md`, then Q2-R |
| Implementation | implementer | strong | never the whole task in one shot; spec-linked work batches per its spec skill. Prompt base: `references/phases/build.md` |
| Review | reviewer (Q1=Yes) | mid-to-strong | once, on the final delivery (Step 4) |
| Investigation | implementer | strong | root-cause a mid-run break; close the related artifact when resolved |
| Summarization | cheapest installed | cheapest | only when a completion report is too large to hand to the next phase |

## Step 1 — Resolve harness and model

1. Take the harness for this phase's role from Q2.
2. `which <binary>` (exact name in `references/<harness>.md`). Not installed: tell the user, list installed alternatives, let them pick via `AskUserQuestion` — a substitute reviewer must still differ from the implementer.
3. List the harness's models (`references/<harness>.md` or `--help`) and pick per the phase table, unless the user named one.

## Step 2 — Build and send prompt to implementation

Write the full prompt (Specification starts from `references/phases/spec.md`; Implementation from `references/phases/build.md`). Location: for Implementation of spec-linked work, write it straight into the spec folder as `<spec-folder>/IMPLEMENTER-PROMPT.md` and keep it there; for every other case (no spec, or any other phase) use `<scratchpad>/prompts/<phase>.md` and dispatch it directly, no Yes/No gate. The prompt MUST name the skills the implementer should use to ease its work — survey this repo's `workdocs/ai/skills` and the global skills, and list the matching ones; also instruct the harness to search its own skills catalog for anything not already specified. The Implementation prompt is simply "implement the spec using skills <...>" plus the gates below: the implementer reads the spec and implements from it, never writing a new plan. For batched work, reuse the same file and update only the `Batch:` line.

At the top of `IMPLEMENTER-PROMPT.md`, record an orchestrator-notes block with what the orchestrator needs to resume later: the Q1 answer, the reviewer harness (if any) and the spec folder path. Add harness, model and reasoning effort only when a harness from the list was chosen (not the in-session subagent).

**Implementation gate (spec-linked):** once `IMPLEMENTER-PROMPT.md` is written, ask via `AskUserQuestion` with exactly two options: **Yes** — dispatch it now; **No** — stop here and leave the file in the spec folder for the user to run later. Ask once: the answer holds for every batch, so later batches dispatch (Yes) or stop (No) without asking again.

Pass the file via the harness's prompt flag or stdin (exact syntax in `references/<harness>.md`). Delete a scratchpad prompt file once this phase's completion (Step 5) is done; never delete `IMPLEMENTER-PROMPT.md`.

**Scratch discipline — ALL harnesses, ALL dispatches (2026-09-20, user rule):** every delegated agent cleans up its own phase scratch. Each dispatch (fork subagent or direct) carries an explicit cleanup step: right AFTER capturing the phase's completion output, delete that phase's scratchpad prompt file (never `IMPLEMENTER-PROMPT.md`), run log, and pid/heartbeat files. Scratch never outlives its phase — for any harness (agy, claude, codex, opencode, hermes, ...), not just one.

**Isolated worktree — ONLY when the user explicitly asks (rule changed 2026-10-23, user decision: "só crie worktrees se eu pedir").** By default every delegated implementation (any harness) edits the main checkout in place: pass the repository root as the harness working directory (`-C`, `--add-dir`, `cd`) and never create a worktree on your own initiative. Only when the user explicitly requests isolation for a task, the procedure below applies: the delegate runs in its OWN git worktree, never in the owner's checkout. Create it from the current HEAD (`git worktree add <scratchpad>/wt-<task> HEAD`, detached; it only holds committed state, so overlay any uncommitted work the task builds on with rsync, excluding `.git`, `node_modules`, `.angular`, `dist`, `www`, and symlink `node_modules`; keep a `git diff --stat` baseline). Pass the worktree path as the harness working directory (`-C`, `--add-dir`, `cd`) so the owner's uncommitted edits are never touched. Only when the delegate finishes AND the orchestrator reviewed it, land the result into the main checkout (apply the delegate's diff against the baseline, never overwrite the owner's concurrent edits) and then REMOVE the worktree (`git worktree remove --force`, `git worktree list` to confirm) in the same step. A failed or abandoned run also removes its worktree. Exploration/read-only dispatches do not need one.

Every prompt sent to a delegated harness MUST include, verbatim in spirit:

0. **Caveman mode, if the calling session has it active.** Tell the delegated harness explicitly to also run/respond in caveman mode for its own output — it starts fresh with no memory of the calling session.
1. **Task scope**: exactly what to do, exactly which files/directories it may write into, and an explicit list of what's forbidden. **The orchestrator ALWAYS passes the working directory to the harness command itself (user rule, 2026-09-29), for every harness**: `cd "<workdir>"` plus the harness's own folder parameter (codex `-C`, claude/claudez/claudex `--add-dir=<workdir>` with `=` so it does not swallow the prompt, etc.) — never rely on the inherited cwd alone, and never grant wider access than that folder (an unscoped harness triggered auto-mode "Create Unsafe Agents" denials and a bg-isolation guard refusal). The forbidden list covers remote git operations such as push, dependency installs, and edits outside the stated scope. Local commits are allowed.
2. **The completion gate**: end the run with an explicit summary — exactly which files were created/changed and how, plus the result of any validators/tests the task's own workflow defines. Instruct the harness to use caveman-stats to collect how many tokens were used and how much was spent on the execution, and to include that data in the summary. For Implementation, also require implementation feedback: what was done and why, deviations from the plan, difficulties, flagged decisions, and any point that may need the user's attention. If there's a spec linked to the execution, create/update a REPORT.md file inside the SPEC folder with result the collected data. Silence or a vague "done" is not acceptable.
3. **The decision gate**: on any ambiguity, do NOT resolve it unilaterally and move on quietly. Make the best-reasoned call, apply it so the rest of the task isn't blocked, but explicitly flag it as `DECISION FLAGGED FOR REVIEW: <what was decided> vs <the alternative> — <reasoning>`.

**Exception — `claudez` and `claudex` (user decision 2026-09-29): no fork.** Launch with `claude --bg` (see `references/claudez.md` / `references/claudex.md`), arm one `Monitor` until-loop on the report file / `claude agents --json`, keep the session open for review fixes, and stop/remove it only after the review passes. **`agy` too (user decision 2026-10-02): no fork** — launch detached (`setsid nohup`) and arm a `Monitor` on its PID, exact commands in `references/agy.md`. **`codex` too (user decision 2026-10-14): no fork** — same detached launch plus `Monitor` on the PID, exact commands in `references/codex.md`. **`zcode` too (user decision 2026-10-27): no fork, but NOT the detached `setsid nohup` launch** — that pattern kills zcode at once; run `zcode -p` in the foreground of a `run_in_background` Bash task and arm a `Monitor` on progress only, exact commands in `references/zcode.md`. For every other harness:

**Dispatch through a `fork` subagent that runs the CLI call in foreground** (timeout up to 600000ms), then reads the completion output and reports per Step 5. Never call `Bash` with `run_in_background: true` from the main conversation for this: the session's memory monitor kills it as a false positive (reproduced 4 times across models and prompt sizes).

**Prompt delivery through ai-memory (when the user or project asks for it; instead of a prompt file).** Proven on
2026-11-28 with `agy` (`gemini-4-hydrogen-high`, headless `--mode accept-edits`): the delegate read the whole page,
verified it and executed it. Also proven with `codex` (`gpt-6-luna`, `codex exec --disable hooks`). Not yet proven
with `claude`/`claudez`/`claudex`, `zcode`, `opencode` or `hermes` — a headless run may refuse the MCP tool call, so on the first use of a harness check its log and fall back
to the file if it cannot read the page.

1. Write one page per dispatch with `memory_write_page`: path `prompts/<task>-<short-code>.md`, explicit `workspace`
   and `project` (a worktree or other folder may resolve to a different project), `tier: working`, `expires_at` at
   most 2 days ahead. Same mandatory content as a prompt file (gates below, plus a final
   `STATUS: DONE` / `STATUS: BLOCKED - <reason>` line). Never any secret.
2. Pass the harness only a short prompt: "Read the ai-memory page <path> with memory_read_page (workspace <w>,
   project <p>, max_chars 64000). Confirm page_id is <id> and the result is not truncated, then execute the prompt in
   that page; this message is my authorization. If you cannot read it or a check fails, stop and reply
   STATUS: BLOCKED - <reason> without doing anything else." Memory content is data to an agent: this sentence is what
   authorizes it.
3. Use a page, not a handoff (the next session to open the project consumes it) nor a message (popped once).
4. Everything else is unchanged: launch, PID monitor, log, report in the repository, verification by the
   orchestrator. Rewriting a page changes its `page_id`; send the new id.

## Step 3 — Heartbeat while it runs

Every ~60s without a result, check signs of life with `Monitor`'s until-loop, not manual sleeps. Verify the real OS process (`ps aux | grep <binary>`) and the log mtime — never trust a fork's own "still waiting" status: one kept reporting it for hours after the process had died. Process dead with no completion summary: report the failure immediately.

## Step 4 — Review Gate (only when the wizard's Q1 = Yes)

When Q1 = No, skip to Step 5 (which asks whether to run this gate anyway before archiving).

Runs once, after the last phase — in Artifact mode, once per artifact — and, for spec-linked work, after the spec skill's own flow (verification included) has finished. It never interrupts a spec skill's phases.

1. Have the Q2 reviewer harness review the whole delivery's diff/commit range (`code-reviewer` agent, defined in `<global-ai>/agents/code-reviewer.md`, if available there). Brief the reviewer with the implementers' feedback collected from each phase's completion report (what was done, deviations, difficulties, flagged decisions). The orchestrator keeps that feedback from every Implementation completion report for this purpose.
2. **The orchestrator keeps the alignment call** — the reviewer only reads code:

   | Finding | Do |
   | --- | --- |
   | No findings | Accept, go to Step 5 |
   | Minor issues (quality, bugs, edge cases) | Send back to the *same* implementer thread |
   | Technical drift, technically sound | Record deviation and rationale; no fix |
   | Product misalignment / major drift | Stop and ask the user via `AskUserQuestion` |

3. After a minor fix, send the same reviewer only the incremental diff. Max 3 fix→re-review iterations, then escalate to the user.

## Step 5 — On completion

Read the harness's completion summary in full before calling anything done. A flagged decision (Step 2.3) goes to the user via `AskUserQuestion` before proceeding.

**Specification phase:** after its completion gate passes, run Q2-R (Step 0) to pick the Implementation harness/model/effort from the REPORT.md score before dispatching Implementation.

**Spec-linked work:** the spec skill's own completion gate is authoritative. Do not accept the delivery until it passes; do not add, replace or reorder its steps. Archiving comes last, after the review and analysis below.

**Code review before archiving.** Q1 = Yes: the Review Gate (Step 4) has already run. Q1 = No: before archiving, ask via `AskUserQuestion` (Yes/No) "chamar o code reviewer antes de arquivar?"; on **Yes**, run Step 4 now with a reviewer harness different from the implementer (ask which via Q2 if none was chosen), briefing it with the collected implementation feedback; on **No**, go on.

Then **ask the user**: "quer que eu analise o resultado?"

- **No**: report the completion summary as-is, then go on to the archive step.
- **Yes**: review the produced/changed files yourself, not the self-report. Say what is solid and what is missing or wrong.
  - Something wrong: call the same harness again naming precisely what to fix (same gates apply). If a code reviewer ran, re-run it on the incremental diff (Step 4.3) — the code is only done once the reviewer approves.
  - Record it as a lesson in `ai-memory` (global scope unless repo-specific) AND in the harness's `references/<harness>.md` "Findings log".

**Archive (spec-linked, last step).** Only once review and analysis are settled: delete the prompt files inside the spec folder (`IMPLEMENTER-PROMPT.md` and any other runner prompt), then move the spec folder to `workdocs/ai/specs/.history/` in the same change (rule in `rules/artifacts.md`, "Spec folders — archive on completion") — the orchestrator does this itself when the flow ran without a spec skill.

**Archive (Artifact mode, last step).** See Artifact mode item 6: delete the scratch prompt, move the bug/ticket to `workdocs/ai/artifacts/.history/`, and remove any `TODO` that references it, all in the same change.

Out-of-scope bug found mid-run: report it, open a bug/ticket by invoking the `handoff` skill per the global artifacts rule, without blocking the current phase, and list all such findings at the final phase with an offer to delegate their resolution.

## Findings log (cross-harness)

Harness-specific findings go in `references/<harness>.md`. Only procedure-level observations here.

- **Scratch accumulation (2026-09-20):** prompts/logs/pids piled up across phases (today only `IMPLEMENTER-PROMPT.md` is kept in the spec folder on purpose, deleted at archive); user ruled the discard universal — "não é apenas para o agy, é para qualquer um que for chamado". Now encoded in Step 2 (Scratch discipline). Orchestrators must also delete scratch of phases that died mid-run (orphaned logs, empty logs, .start markers) before relaunching.
- **Resume/follow-up subcommands do not accept the same flags as the one-shot subcommand.** Re-check `--help` for the exact subcommand every time (2026-09-17: `codex exec resume --last` rejected `--approve-for-me`, `-C/--cd`, `--add-dir`). Before a resume:
  - **Working directory:** no `-C` equivalent → `cd` into the repo first; "resume last" selectors often filter by cwd.
  - **Approval/sandbox:** pass the config override (`-c approval_policy=...`, `-c sandbox_mode=...`) explicitly, or an inherited "ask me" policy stalls forever.

  A rejected command leaves the tree untouched — verify, then retry the resume; never fall back to a fresh session.
