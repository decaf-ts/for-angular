---
author: zcode/GLM-5.3-Flash
session: sess_4b58d5f4-d183-4a38-8af2-7c32fda49b20
date: 2026-10-04
resolved_by: "claude/sonnet-5.5"
resolved_session: "session_01Vi3DBgKJXttqCkCSjzNwXc"
resolved_at: "2026-10-06"
resolution: "obsolete"
resolution_note: "Specs already green on refs1_formServiceRefactor: full suite 1468 passed / only the 3 dashboard.page.spec.ts failures. Realigned earlier by d7ebe3c (align stale specs); verified 2026-10-06, not run per-file."
---

# TICKET-04-10-2026-02 — list.component.spec.ts: 4 pre-existing baseline failures

## What was being done

S1 baseline capture of the `saaskit-lib-remediation` spec (worktree `angular-wt-lib-remediation`,
branch `refs1_lib-remediation`, base `8689037`), on 2026-10-04. Gate run `npm test`:
19 failed / 1384 passed / 1403 total across 6 files. These failures are pre-existing and belong to
the owner's in-flight refactors; the spec work only records and tolerates this exact set (AC 25)
— repairing them here was out of scope. Full capture:
`workdocs/ai/specs/features/saaskit-lib-remediation/baseline.txt`;
cause analysis: `workdocs/ai/specs/features/saaskit-lib-remediation/REPORT.md` ("Baseline tolerance
(AC 25)"); independent re-proof that the final gate shows the same set and no more:
`workdocs/ai/specs/features/saaskit-lib-remediation/verification.md`.

## Evidence

Spec file: `src/lib/components/list/list.component.spec.ts` — 4 failing tests (names as captured in
`baseline.txt`):

- derives omitted item and mapper inputs from decorated model metadata
- preserves explicit item and mapper inputs over decorated model metadata
- renders the create button only with the CREATE operation and emits createEvent
- offers the create action from the empty state when the model source supports CREATE

Cause class (per `REPORT.md`, AC 25 table): decoration-derived metadata contract mid-refactor —
`uilistprop` mapper derivation and the empty-state create action. Observed failure:
`expected undefined to deeply equal { uid: 'id', title: 'name' }` (mapper derived from decorated
model metadata resolves to `undefined` under the current code).

## Suggested fix direction

Reconcile the spec with the intended post-refactor contract; owner decision needed on the
decoration-derived `uilistprop` mapper derivation and on whether the empty state still owns the
create action. Do not change production code to satisfy the old spec shape before that decision.

## Resolution

The agent that resolves this MUST move this file to `<bugs-history-dir>`
(`workdocs/ai/artifacts/.history/`) in the same change that completes it.
