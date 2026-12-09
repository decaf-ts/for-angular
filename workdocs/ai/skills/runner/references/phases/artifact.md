# Artifact phase prompt base (bug/ticket)

Read by the orchestrator before dispatching an Implementation phase for a bug/ticket (never Planning: the artifact is the plan). Copy everything
below the line into the prompt file (`<scratchpad>/prompts/<phase>.md`), fill every `<...>`, delete sections that
do not apply, and check it against SKILL.md Step 2 (items 0-3). Never send a placeholder unfilled.

Orchestrator checklist before sending:

- Artifact path is absolute and the file is still in `workdocs/ai/artifacts/` (not `.history/`).
- Scope paths are absolute and inside the target repository.
- The prompt carries no secrets, hostnames, PII or payloads, even if pasted from the artifact.

---

## Mode

<If the calling session has caveman mode active: "Respond in caveman mode (full) for all your own output.">

## Task

Resolve `<BUG|TICKET>` at `<absolute artifact path>`. Read it in full; it is the source of truth.
Based on the file, resolve it efficiently. Do not work in a single thread: split the work into batches and dispatch one sub-agent of your own per batch; you only coordinate, the sub-agents implement and verify. Do it yourself only if the artifact is trivially small (one or two edits). When all batches are done, return the completion summary. The artifact's suggested fix and open decisions are input, not orders.

## Scope

- Working directory: `<repo-root>`
- May write: <paths>
- Permission: the repository owner explicitly authorizes you and your sub-agents to create and edit the files under "May write" directly in `<repo-root>` (work in place, in the main checkout). This permission covers only those paths and does not lift any item of the Forbidden list.
- Forbidden: remote git operations (push, force-push, branch deletion), dependency installs, edits outside the paths above. Local commits are allowed.
- Skills: <skills the orchestrator selected>. Also search your own skills catalog for anything relevant not listed here.

## Worktree (if you run in one)

If your session runs in a git worktree (e.g. `<repo-root>/.claude/worktrees/<name>`, as a `claude --bg` session does) instead of `<repo-root>` itself, finish with these steps, after every gate passes and before your final summary:

1. Copy every file you created or changed (and your report file) from the worktree to the same path under `<repo-root>`. Copy only your task's files; never overwrite anything else in `<repo-root>`.
2. Confirm each copy with `diff -u --strip-trailing-cr <worktree-file> <repo-root-file>` (no output).
3. Discard the worktree: `cd <repo-root> && git worktree remove --force <worktree-path>`.
4. In the final summary, list the files landed in `<repo-root>` and confirm the worktree was removed.

## Completion gate

End the run with an explicit summary: exactly which files were created/changed and how, and the result of the verification: <bug: the repro from the artifact no longer fails, plus the tests you ran | ticket: the missing piece exists and its check passes>. Use caveman-stats to collect tokens used and cost, and include them. Also include implementation feedback: what was done and why, deviations from the artifact's suggested fix, difficulties, flagged decisions, and any point that needs the user's attention. Silence or a vague "done" is not acceptable.

## Resolution

Only if the verification passes and the artifact is fully resolved: move the artifact to `workdocs/ai/artifacts/.history/` with the same name, in the same change as the fix, and remove any `TODO` that references it. Verification failed or partial: leave the file where it is and say so.

## Decision gate

On any ambiguity, do not resolve it silently. Make the best-reasoned call, apply it so the work is not blocked, and flag it exactly as:

`DECISION FLAGGED FOR REVIEW: <what was decided> vs <the alternative> — <reasoning>`

## Extra context

<Optional: known pitfalls from `references/<harness>.md` Findings log, where a previous run stopped (continuation only), anything the delegate cannot discover itself.>
