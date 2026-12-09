# Implementation phase prompt base

Read by the orchestrator before dispatching an Implementation phase. Copy everything below the
line into the prompt file (location per SKILL.md Step 2), fill every `<...>`, delete sections that do not apply, and
check it against SKILL.md Step 2 (items 0-3) before sending. Never send a placeholder unfilled.

Orchestrator checklist before sending:

- Spec-linked work: the spec skill's pre-build gates have passed (do not restate its rules in the prompt — the delegate loads the skill itself).
- Any question the spec skill would ask during Implementation is answered here, since a one-shot run cannot wait for an answer.
- Scope paths are absolute and inside the target repository.

---

## Mode

<If the calling session has caveman mode active: "Respond in caveman mode (full) for all your own output.">

## Task

<One paragraph: what to build and why.>

Spec: <none | invoke the `<spec-skill>` skill and follow its Implementation instructions for feature `<feature>`; approved artifacts at `<spec-folder>`>.
Batch: <whole feature | batch N of M — scope of this batch>.
Answers to decisions the spec skill would ask during Implementation: <none | list>.

## Scope

- Working directory: `<repo-root>`
- May write: <paths>
- Permission: the repository owner explicitly authorizes you and your sub-agents to create and edit the files under "May write" directly in `<repo-root>` (work in place, in the main checkout). This permission covers only those paths and does not lift any item of the Forbidden list.
- Forbidden: remote git operations (push, force-push, branch deletion), dependency installs, edits outside the paths above, creating or editing app data/settings through a UI. Local commits are allowed.
- Skills: <skills the orchestrator selected>. Also search your own skills catalog for anything relevant not listed here.

## Worktree (if you run in one)

If your session runs in a git worktree (e.g. `<repo-root>/.claude/worktrees/<name>`, as a `claude --bg` session does) instead of `<repo-root>` itself, finish with these steps, after every gate passes and before your final summary:

1. Copy every file you created or changed (and your report file) from the worktree to the same path under `<repo-root>`. Copy only your task's files; never overwrite anything else in `<repo-root>`.
2. Confirm each copy with `diff -u --strip-trailing-cr <worktree-file> <repo-root-file>` (no output).
3. Discard the worktree: `cd <repo-root> && git worktree remove --force <worktree-path>`.
4. In the final summary, list the files landed in `<repo-root>` and confirm the worktree was removed.

## Completion gate

End the run with an explicit summary: exactly which files were created/changed and how, and the result of every validator/test the task's own workflow defines. Use caveman-stats to collect how many tokens were used and how much was spent on this execution, and include that data in the summary. <If spec-linked: "Also append an `## Execution` section (harness, model, reasoning effort, tokens, cost, duration) to `<spec-folder>/REPORT.md`."> Also include implementation feedback: what was actually done and why, deviations from the plan, difficulties, decisions flagged, and any point that may need the user's attention. The orchestrator reads it to decide whether a reported point needs the user's attention and keeps it to brief the code reviewer, when one runs, on what happened during the implementation. Silence or a vague "done" is not acceptable.

## Decision gate

On any ambiguity, do not resolve it silently. Make the best-reasoned call, apply it so the work is not blocked, and flag it exactly as:

`DECISION FLAGGED FOR REVIEW: <what was decided> vs <the alternative> — <reasoning>`

## Extra context

<Optional: prior batch results as a diff range, known pitfalls from `references/<harness>.md` Findings log, anything else the delegate cannot discover itself.>
