# PLANNER-RECHECK — TICKET-14-12-2026-06 (points 3, 5a, 5b)

Re-check date: 2026-12-14. HEAD: `be29ebbf` (branch `DECAF-26_newForAngular`).
Original planning base: `20baab2a`. Scope: no source edits; only this task folder.

## What changed since planning

Between `20baab2a` and HEAD, the TICKET-14-12-2026-05+10 changes merged (closed in `5dc83ead`):
`crud-form/**` gained the secondary action, handler-controlled `disabledRegistry`, button
customization, delete icon and `fieldOptions` registry; `crud-field.component.ts/.html/.spec.ts/
README.md` gained the field-options registry join; `NgxFormService.ts` gained date-seed
normalization; `shared/interfaces.ts` and the `handlerForms` demo page were added. None of that
touches points 3, 5a or 5b.

## Files updated in this folder

- `REPORT.md`
  - `**Base commit:**` `20baab2a` → `be29ebbf`.
  - Trace: base `elementClass` citation `:570-578` → `:571-578`; added `className` input at `:138`.
  - Still applies: states open at HEAD `be29ebbf`; TICKET-05+10 merged and does not resolve the
    points; no `elementClass` under `crud-form/`, prefix still at `form-field.directive.ts:700`.
  - Throughput: removed the stale "must wait for TICKET-05+10 merge" blocking step; HEAD already
    contains it. One sequential implementer remains.
  - Decision: noted that the HEAD template still has the `@if (fullscreen())` branch skeleton on
    lines 1-11 (the TICKET-05+10 button additions live inside `#formBody`), so the root wrapper
    shape (insert at line 1, close after line 11) still fits. No new decision needed.
  - Complexity stays **4** (4 production files + 2 spec files + 1 README; 0 one-way doors).
  - Added `planner-recheck: not available` under `## Tokens`.
- `IMPLEMENTER-PROMPT.md`
  - Base/HEAD references `20baab2a` → `be29ebbf`; removed the "branch must already contain
    TICKET-05+10, STOP if not" ordering gate (merged at HEAD).
  - Analog spec citation `list.component.spec.ts:754-806` → `:749-843` (`theme contract` describe).
  - `crud-form.component.ts` theme getter "~line 88" → lines 89-91.
  - FACTS: `crud-field.component.ts:71` → `:82`; base `elementClass` `:570-578` → `:571-578`
    plus `className` at `:138`; `crud-form.component.html` `<section>` `:101` → `:126`.
  - Scoped gate 4 `npx ng lint for-angular` → `npm run lint` (repository rule: package scripts,
    never `ng` directly; `npm run lint` runs the same command).
- `REVIEWER-PROMPT.md`
  - Read order includes `PLANNER-RECHECK.md`.
  - Baseline gate 4 `npx ng lint for-angular` → `npm run lint`.
- `evidence/INVESTIGATION.md`
  - Provenance updated to HEAD `be29ebbf` (no in-flight TICKET-05+10 edits anymore).
  - Every line reference re-verified at HEAD: list analog (`theme.ts:24-34`, const at `:34`;
    `list.component.ts:298-307`; `list.component.html:1`; `list.component.spec.ts:749-843`),
    base getter `:571-578` and `className` `:138`, crud-form template lines `1-11`, `<form>` `:16`,
    `<section>` `:126`, `#formBody` at `:14`; `form-field.directive.ts:686-703`, prefix `:700`;
    `crud-field.component.html:205`; `crud-field.component.ts:82`.
- `PLANNER-RECHECK.md` (this file).

## Decision status

No decision re-made. `DECISION FLAGGED FOR REVIEW`: none. Point 5b remains "no change,
upstream-identical" per the owner rule. The owner scope (3, 5a, 5b) is unchanged.

## Overlap with TICKET-14-12-2026-11

**none.** 06 edits `src/lib/components/crud-form/{theme.ts,crud-form.component.ts,
crud-form.component.html,crud-form.component.spec.ts,README.md}`,
`src/lib/directives/form-field/{form-field.directive.ts,form-field.directive.spec.ts}`,
conditionally `src/stories/crud-field.stories.ts`, and its task folder. 11 edits
`src/lib/directives/base/base.directive.ts`, `src/lib/engine/**`,
`src/lib/services/NgxFormService/**`, `src/lib/components/crud-field/README.md`,
`src/app/**` demo files, `src/app/AppRoutes.ts`, `src/assets/i18n/{en,pt}.json`, and its task
folder. No shared file; safe to run in parallel on one branch with `git commit -- <paths>`.

## Final score

**4** — unchanged (4 production files, 2 specs, 1 README; additive root class and a defaulted
input; 0 one-way doors; shared directive → full suite once at the end).

STATUS: DONE
