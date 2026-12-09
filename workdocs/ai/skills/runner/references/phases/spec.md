# Spec phase prompt base

Read by the orchestrator before dispatching a Specification phase. Copy everything below the
line into the scratchpad prompt file, fill every `<...>`, delete sections that do not apply, and
check it against SKILL.md Step 2 (items 0-3) before sending. Never send a placeholder unfilled.

Orchestrator checklist before sending:

- The spec skill (e.g. `spec-lean`) is named; the delegate loads it itself.
- Scope paths are absolute and inside the target repository.
- After this phase completes, continue at SKILL.md "Q2-R" before any Implementation phase.

---

## Mode

<If the calling session has caveman mode active: "Respond in caveman mode (full) for all your own output.">

## Task

Invoke the `<spec-skill>` skill and produce the spec artifacts for feature `<feature>` at `<spec-folder>`.

## Scope

- Working directory: `<repo-root>`
- May write: `<spec-folder>/**` and the REPORT.md rule below. Spec authoring never edits source files.
- Forbidden: remote git operations (push, force-push, branch deletion), dependency installs, edits outside `<spec-folder>/**`. Local commits are allowed.

## REPORT.md — complexity report (mandatory)

When the spec artifacts are finished, create `<spec-folder>/REPORT.md` with a `## Complexity` section holding a score from 1 to 10 for execution complexity, grounded strictly in the artifacts the spec skill produced, on this scale:

- **1 to 3 (Low/Trivial):** up to 3 files, 0 one-way doors, fewer than 5 checks, context < 30k tokens.
- **4 to 6 (Medium/Standard):** multiple files, fits comfortably in the 150k-token budget (a single builder), at most 1 one-way door, isolated surfaces.
- **7 to 8 (High/Dense):** exceeds the budget, requiring a handoff strategy between agents; multiple one-way doors; impacts concurrency/data migration, or has > 15 checks.
- **9 to 10 (Critical/Systemic):** high risk of broad regression, multiple subsystems, several irreversible decisions, and a high volume of required mutations.

Present the score with a one-line justification citing those data points (e.g. forecast tokens, number of checks, one-way doors):

```markdown
## Complexity
- Score: <1-10>
- Justification: <one line citing forecast tokens, checks count, one-way doors>
```

## Worktree (if you run in one)

If your session runs in a git worktree (e.g. `<repo-root>/.claude/worktrees/<name>`, as a `claude --bg` session does) instead of `<repo-root>` itself, finish with these steps, after every gate passes and before your final summary:

1. Copy every file you created or changed (and your report file) from the worktree to the same path under `<repo-root>`. Copy only your task's files; never overwrite anything else in `<repo-root>`.
2. Confirm each copy with `diff -u --strip-trailing-cr <worktree-file> <repo-root-file>` (no output).
3. Discard the worktree: `cd <repo-root> && git worktree remove --force <worktree-path>`.
4. In the final summary, list the files landed in `<repo-root>` and confirm the worktree was removed.

## Completion gate

End the run with an explicit summary: exactly which spec artifacts were created/changed and how, and the REPORT.md path with its score. Silence or a vague "done" is not acceptable.

## Decision gate

On any ambiguity, do not resolve it silently. Make the best-reasoned call, apply it so the work is not blocked, and flag it exactly as:

`DECISION FLAGGED FOR REVIEW: <what was decided> vs <the alternative> — <reasoning>`

## Extra context

<Optional: known pitfalls from `references/<harness>.md` Findings log, feature context the delegate cannot discover itself.>
