route=ticket playbook=bug-fix outcome=round2-owner-ruling-applied,engine-part-rejected,re-scoped-to-fromProps-hardening files=2 score=2

Round 2 (owner ruling, 2026-12-14): the one-day shift is a ui-decorators bug (BUG-14-12-2026-01 in the ui-decorators repository, formatByType `new Date(value)` at src/ui/utils.ts:46, parseValueByType :83-84) and is fixed there, not worked around here. Round 1's P2(a) (NgxRenderingEngine.toFieldDefinition re-derivation) is REJECTED with that reason, recorded in REPORT.md `## Decision`. The task is re-scoped to the for-angular-only hardening of NgxFormService.fromProps's DATE branch (src/lib/services/NgxFormService/NgxFormService.ts:834-842): no throw without `format`, an invalid value stays empty WITHOUT killing the whole form render, a `Date` normalizes in local time. No day-shift fix here. Follow-up note (out of scope, owner-confirmed): once BUG-14-12-2026-01 ships, replace the direct `parseDate` use at NgxFormService.ts:838 with ui-decorators' conversion functions and drop the `@decaf-ts/decorator-validation` import; recorded as a one-line comment at the call site. The seeded-date acceptance proves no-throw + form renders + invalid→empty and does NOT claim the shift is fixed.

Questions for the owner: none — the round-2 ruling settled the open decision.

DECISION FLAGGED FOR REVIEW: DATETIME_LOCAL kept in fromProps' hardened branch vs DATE-only (the round-2 dispatch's literal wording) — the dispatch names "the DATE branch" at ~:835-842, which is the shared ternary; round 1's REPRO item 7 recorded the `datetime-local` Date-valued seed (raw `Date` reaching the control, native input shows empty) as the same input-side bug family, included per round-1 owner direction, and the round-2 ruling revokes the engine workaround, not that inclusion. Reversible by deleting the DATETIME_LOCAL arm.

DECISION FLAGGED FOR REVIEW (round 1, RESOLVED by this ruling): fix in NgxRenderingEngine.toFieldDefinition + fromProps (P2) vs fromProps-only (P1) — the owner chose upstream ownership of the shift and re-scoped to P1's semantics in fromProps.

Rewritten this round: REPORT.md `## Decision` + `## Complexity` (score 4 → 2) + `## Baseline gates` (engine-contract gates dropped), IMPLEMENTER-PROMPT.md, REVIEWER-PROMPT.md, round-2 annotation atop evidence/REPRO.md. No tests, lint, build or browser run (shared checkout); no commits; writes confined to the flow folder.

Tokens: not available

STATUS: DONE
