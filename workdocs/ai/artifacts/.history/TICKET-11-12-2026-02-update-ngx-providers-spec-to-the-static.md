---
author: claude-code/glm-5.4
session: unknown
date: 2026-12-11
resolved_by: "claude/sonnet-5.5"
resolved_session: "d4ee6d61-ec4b-4742-9691-eb94796fb4c6"
resolved_at: "2026-12-11"
resolution: "fixed"
---

# TICKET-11-12-2026-02: update the ngxProviders spec to the static ngxProviders rule

## Found while

- 2026-12-11, migrating route models to declare in `static ngxProviders` every component they render by tag that is not served at boot (owner rule). Batches 1-5 were applied; the spec was out of scope for that task (tests were forbidden), so it is deferred to this ticket.

## Missing behavior

- `src/app/models/ngx-providers.spec.ts` still encodes the previous rule ("only models that render an APP component carry `static ngxProviders`, and it lists app components only"). Its module docstring (lines 3-8) and the `MODELS_WITHOUT_PROVIDERS` list (lines 35-48) describe that old rule.
- The migrated models now list library components outside the boot barrel (`src/lib/components/index.ts`): `section`, entry-point components (`src/kanban`, `src/cron`, `src/math`, `src/gantt`, `src/charts`, `src/barcode`, `src/code-editor`) and app components.
- The spec was NOT run after the migration (read-only comparison). By reading it, these tests contradict the migrated models:
  - `ChartsPageModel lists exactly the three App chart components` (the list now also holds `DcfSectionComponent`, five `DcfApex*ChartComponent` and `DcfCurveEditorComponent`);
  - `CronSelectorPageModel lists exactly the App cron current component` (the list now also holds `DcfSectionComponent` and `DcfCronBuilderComponent`);
  - `models rendering no App component carry neither providers nor ngxProviders` (`KanbanPageModel`, `MathPageModel`, `BarcodePageModel`, `GanttPageModel`, `CodeEditorPageModel`, `MedicationScheduleModel`, `FeatureFlagsPageModel` and `ScrumPageModel` now carry `ngxProviders`).
- Blocked: the unit suite is expected to fail on this spec until it is rewritten to the current rule.

## Suggested starting point

- Read the current rule in `workdocs/ai/skills/decaf-angular-pages/SKILL.md` (row "Which components go in `static ngxProviders`") and `references/route-declaration-variants.md`.
- Rewrite the spec so each migrated route root model asserts its exact `ngxProviders` list, plus: no listed component is exported by the boot barrel, no duplicates, and no component that another listed component already imports and renders. Drop the `App` prefix assertion and the `MODELS_WITHOUT_PROVIDERS` list (or reduce it to models genuinely rendering nothing outside the boot barrel).
- Apply it only after the remaining migration batches land, so the list does not need a second rewrite.
- Run it with `npm run test:all -- --include='app/models/ngx-providers.spec.ts'` and follow the `decaf-angular-testing` skill.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.

## Verification

`npm run test:app`: `Test Files  57 passed (57)`, `Tests  359 passed (359)`.
