---
author: claude-code/deepseek-v4.1-flash-2
session: bd1d9f92-8d79-48b1-b8c0-517f3e7dc8f9
date: 2026-12-21
---

# TICKET-21-12-2026-05 - Gantt visual alignment contract gate fails on the renamed Event outputs

## What was being done when it was found

2026-12-21, baseline gate collection for the Gantt bar contrast task
(`BUG-21-12-2026-07`) on branch `DECAF-26_control-size-tokens`, base commit `90e0b4a3`. Running
the existing spec gate from the repository root:

```
node workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs --contract
```

## What is broken / missing

The gate exits 1 at the base commit, before any change of this task:

```
check-gantt-visual-alignment-contract: contract failed
  - contract: output taskSelected removed
  - contract: output taskEditRequested removed
  - contract: output taskDateChanged removed
  - contract: output taskDateChangeRejected removed
  - contract: output taskProgressChanged removed
  - contract: output taskProgressChangeRejected removed
  - contract: output modelIssuesChange removed
  - contract: output retryRequested removed
```

The outputs were renamed with the `Event` suffix in commit `8a9559b8` (`DECAF-26
refactor(gantt): rename outputs with the Event suffix`), and the gate's `OUTPUTS` list still
checks the old names (`check-gantt-visual-alignment-contract.mjs`, step 9: `readonly ${output}
= output<`). State mode (`node ...check-gantt-visual-alignment-contract.mjs`) still exits 0.
The spec folder `workdocs/ai/specs/features/gantt-visual-alignment/` is still under `features/`
though its implementation and review were delivered on 2026-12-16.

## Suggested fix / starting point

Update the `OUTPUTS` array in
`workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs`
to the eight renamed outputs (`taskSelectedEvent` ... `retryRequestedEvent`) and rerun
`--contract` until it exits 0; then close/archive the spec folder per the spec archive rule
(`workdocs/ai/specs/.history/`). The bar-label scrim contract of that spec may also need
updating together with `BUG-21-12-2026-07` if its removal changes a documented line.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.
