---
author: claude-code/planner
session: f9d05c5b-0884-4bf4-9c9a-1999a87ab369
date: 2026-12-16
---

# An archived gate dereferences a sibling `IMPLEMENTER-PROMPT.md` that no longer exists anywhere

## Context

Found on 2026-12-16 while resolving `TICKET-16-12-2026-05` (the archived gen-ui fence-node gate
pointing `NEIGHBOUR_GATE` at a moved spec folder). The same defect class has three instances, not
one. Two are fixable by resolving the path against `specs/.history/`; this one is not.

## Evidence

The block-palette gate hard-codes a path into the still-active root for a sibling spec that has
been archived:

[check-harness-block-palette-contract.mjs:32](../specs/.history/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs)
declares:

```js
const CANVAS_PROMPT =
  'workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/IMPLEMENTER-PROMPT.md';
```

and line 267 dereferences it:

```text
$ node workdocs/ai/specs/.history/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs --contract
ERROR contract: workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/IMPLEMENTER-PROMPT.md is missing
check-harness-block-palette-contract: 2 error(s)
```

The sibling folder is archived at
`workdocs/ai/specs/.history/entry-component-contract-port-harness-workflow-canvas/`, and it holds
`plan.md`, `checks.md`, `prompt-frontend.md`, `REPORT.md` and the gate — but **not**
`IMPLEMENTER-PROMPT.md`: that file name is git-ignored (`.gitignore:298`,
`workdocs/ai/**/IMPLEMENTER-PROMPT.md`) and was never committed, so no checkout has it under either
root.

```text
$ git ls-files workdocs/ai/specs/.history/entry-component-contract-port-harness-workflow-canvas/
workdocs/ai/specs/.history/entry-component-contract-port-harness-workflow-canvas/REPORT.md
workdocs/ai/specs/.history/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs
workdocs/ai/specs/.history/entry-component-contract-port-harness-workflow-canvas/checks.md
workdocs/ai/specs/.history/entry-component-contract-port-harness-workflow-canvas/evidence/index.md
workdocs/ai/specs/.history/entry-component-contract-port-harness-workflow-canvas/evidence/verification.md
workdocs/ai/specs/.history/entry-component-contract-port-harness-workflow-canvas/plan.md
workdocs/ai/specs/.history/entry-component-contract-port-harness-workflow-canvas/prompt-frontend.md
```

The default mode does not reach it (the check lives inside the `--contract` branch), so the defect
is invisible unless that mode is run.

## What currently stands in its place

Nothing can stand in its place. The assertion is
`read(CANVAS_PROMPT).includes('harness-block-palette/harness-block-palette.component')` — it looks
for the block-palette component path inside the *workflow-canvas implementer prompt*. Pointing it at
`plan.md` or `checks.md` would change what the gate asserts, not repair it.

## Suggested resolution (owner decides)

1. Retire the assertion: delete the `CANVAS_PROMPT` check from
   `check-harness-block-palette-contract.mjs` and record in `POLICY.md` that a gate may not assert
   on a git-ignored prompt file, because no checkout carries one.
2. Point the assertion at a committed artifact of the same sibling spec (`plan.md` or `checks.md`)
   and restate what it proves.

Option 1 is the honest one: the file it asserts on is structurally unshippable. Option 2 keeps a
relaxation check at the cost of asserting something weaker.

Note for the same class: `check-harness-workspaces-page-contract.mjs` had the resolvable variant and
now resolves `specs/features` then `specs/.history` (`POLICY.md`, "Archived gates"); `check-genui-fence-node-contract.mjs`
(the fence-node `NEIGHBOUR_GATE` of `TICKET-16-12-2026-05`) likewise.

## Scope

Deferred. No consumer or product code depends on it; it affects only the reproduction of a
historical `--contract` gate run. No code change made while authoring this ticket.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.

## Resolution

Resolved 2026-12-18 (commit `285cc7fa`) with the ticket's option 2: the assertion now points at a
committed artifact of the same sibling spec.

- `workdocs/ai/specs/.history/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs`
  resolves the sibling `entry-component-contract-port-harness-workflow-canvas` `REPORT.md` from
  `workdocs/ai/specs/features/<spec>/` first and `workdocs/ai/specs/.history/<spec>/` second
  (`POLICY.md`, "Archived gates") and asserts the report names the moved palette folder path
  (`harness-block-palette/harness-block-palette.component`), as it does at `REPORT.md:258`.
- The git-ignored `IMPLEMENTER-PROMPT.md` reference is removed; `POLICY.md` already records that a
  sibling artifact absent under both roots is filed as a ticket (this one).
- The two other instances named in the ticket (`check-harness-workspaces-page-contract.mjs` and
  `check-genui-fence-node-contract.mjs`) were already fixed by `TICKET-16-12-2026-05` and keep
  resolving their siblings through the same helper.
- Option 1 (delete the assertion and add a no-prompt-assertion rule to `POLICY.md`) was not
  applied: `POLICY.md` is outside this task's write scope, and the suggestion left the choice to
  the owner.

### Verification

```text
$ node workdocs/ai/specs/.history/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs --contract
(before)
ERROR roadmap row 80 status is 'done 7069deb2', expected 'in spec entry-component-contract-port-harness-block-palette'
ERROR inventory row 80 status is 'done 7069deb2', expected 'in spec entry-component-contract-port-harness-block-palette'
ERROR contract: workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/IMPLEMENTER-PROMPT.md is missing

check-harness-block-palette-contract: 3 error(s)

(after)
ERROR roadmap row 80 status is 'done 7069deb2', expected 'in spec entry-component-contract-port-harness-block-palette'
ERROR inventory row 80 status is 'done 7069deb2', expected 'in spec entry-component-contract-port-harness-block-palette'

check-harness-block-palette-contract: 2 error(s)
```

The remaining two errors are the stale roadmap/inventory status assertions every archived gate
reports after its rows close; the contract error is gone.
