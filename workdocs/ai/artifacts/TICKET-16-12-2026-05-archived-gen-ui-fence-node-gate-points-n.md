---
author: claude-code/neutron
session: 03e7ee97-7970-4b28-824e-1011a51dd01d
date: 2026-12-16
---

# Archived gen-ui fence-node gate points NEIGHBOUR_GATE at a moved spec folder

## Context

Found on 2026-12-16 during the gen-ui primitive-reuse wave review, while checking that the archived
entry-component contract gates still reproduce their historical result.

Commit `1ba4089c` ("DECAF-26 chore(specs): archive the gen-ui and harness-ui port specs") moved
`workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/` to
`workdocs/ai/specs/.history/`. The archived fence-node gate still points at the old, active path.

## Evidence

[check-genui-fence-node-contract.mjs:137](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/specs/.history/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs#L137)
declares:

```js
const NEIGHBOUR_GATE =
  'workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs';
```

The existence check at line 250 fails because the folder exists only under `.history/`:

```text
$ ls workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block
ls: cannot access '...': No such file or directory
$ ls workdocs/ai/specs/.history/entry-component-contract-port-genui-action-provenance-block
evidence/  IMPLEMENTER-PROMPT.md  REPORT.md  REVIEWER-PROMPT.md  check-genui-action-provenance-block-contract.mjs
```

Running the archived gate from the repository root:

```text
$ node workdocs/ai/specs/.history/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs
ERROR roadmap row 119 status is 'done 7584bbed', expected 'in spec entry-component-contract-port-genui-fence-node'
ERROR inventory row 119 status is 'done 7584bbed', expected 'in spec entry-component-contract-port-genui-fence-node'
ERROR roadmap row 120 status is 'done 88713f28', expected 'in spec entry-component-contract-port-genui-fence-node'
ERROR inventory row 120 status is 'done 88713f28', expected 'in spec entry-component-contract-port-genui-fence-node'
ERROR relaxed neighbour gate workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs is missing

check-genui-fence-node-contract: 5 error(s)
exit=1
```

Of the 5 errors, **one is structural** (the stale `NEIGHBOUR_GATE` path, above). The other four are
the expected content drift of any archived gate: roadmap rows 119 and 120 are now `done <sha>`,
while the archive asserts the historical `in spec ...` state. Fixing the path does not change the
historical intent of the gate; it only removes the false "missing" signal.

The referenced file under `.history/` is the correct relaxed neighbour gate: its
`const outside = [102, ... 116]` no longer lists 119, so the fence-node gate's relaxation check
would pass once the path resolves.

Note for scope: many other archived gates still name their own former
`workdocs/ai/specs/features/<spec>/` path in docstring/header comments. Those are text, not runtime
lookups, and do not fail. Only this `NEIGHBOUR_GATE` constant is dereferenced at run time.

## What currently stands in its place

Nothing: the referenced path is absent, so the relaxed-neighbour assertion can never be evaluated.
The archive therefore reports a failure that is about location, not about the contract it recorded.

## Suggested resolution (owner decides)

`POLICY.md` (2026-12-16) says archived specs keep their historical content and "Do not edit the
archives", so the fix requires an explicit owner decision:

1. Update `NEIGHBOUR_GATE` in the archived gate to the `.history/` path (smallest change, but it
   edits an archive).
2. Make the constant resolve either location (active first, `.history/` fallback) and record the
   resolution rule in `POLICY.md` so future archivals do not reintroduce the defect.
3. Accept the archive as-is and document that archived gates are not expected to run green after
   their roadmap rows close.

No consumer or product code depends on this; it affects only reproduction of a historical gate.

## Scope

Deferred. Pre-existing archival hygiene defect, unrelated to the gen-ui primitive-reuse wave that
surfaced it. No code change made while authoring this ticket.

The agent that resolves this MUST move this file to
`workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the
orchestrator's closing commit does it, after the reviewer approves.
