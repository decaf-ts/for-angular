# Impl report: commit the removed demo pages

Date: 2026-12-21
Branch: DECAF-26_control-size-tokens

## Commits

- `0b8e90d5015db6e7fd545a38ac9325e6d44796dc` — `DECAF-26 chore(app): remove the unused demo pages`
  (deletions of `src/app/pages/{charts,cron-selector,feature-flags,steps-form,user-request}/**`,
  `src/app/AppRoutes.ts`, `src/app/AppRoutes.spec.ts`, the two README fixes)
- `b8795de5d52872d79d91ddac1f6d2a3e0cc19762` — `DECAF-26 build(styles): rebuild the library stylesheet`
  (`src/assets/core.css`)

Not pushed.

## Gates

- `npm run test:app` (first run, before the spec sync): `1 failed | 66 passed (67)` files,
  `3 failed | 382 passed (385)` tests — `AppRoutes.spec.ts` failed at lines 155/218/245
  (`expected 'DcfPageComponent2' to be 'CronSelectorPage' / 'FeatureFlagsPage' / 'StepsFormPage'`)
  because the owner's unified `features` route tree no longer has the `models` group or the
  hand-written pages. Fixed by syncing the three assertions in `src/app/AppRoutes.spec.ts` to the
  unified route tree (what `BUG-21-12-2026-04` describes).
- `npm run test:app` (final): `Test Files 67 passed (67)`, `Tests 385 passed (385)`.
- `npm run check:lib-css`: `All committed generated CSS matches its sources.`
- `rtk proxy npm run lint`: `All files pass linting.`

## References

Fixed:

- `src/charts/components/apex/apex-chart/README.md`: removed the `charts.page.spec.ts` page-coverage
  reference; repointed the "charts page builds its family select" statement to
  `src/app/models/ChartsPageModel.ts`.
- `src/lib/components/editable-table/README.md`: replaced the `charts.page.html` reference in the
  Styling bullet with "the charts demo editable table". The `chartsPage.*` i18n keys in the
  Consumer API example still exist in `src/assets/i18n/*.json` and were kept.

Left (code / history, reported only):

- Code comments: `src/charts/components/echarts/chart/theme.ts:90` and
  `src/charts/components/apex/apex-config.ts:4` still mention "the charts page" in doc comments.
- `src/app/pages/feature-flags/feature-flags.models.ts` is retained and still imported by
  `FeatureFlagsHandler.ts`, `feature-flag-demo.service.ts` and its spec — not a broken reference.
- Historical docs (not rewritten): `workdocs/ai/skills/decaf-angular-pages/SKILL.md` (illustrative
  `CronSelectorPage` lazy-import example), `workdocs/ai/artifacts/TICKET-11-12-2026-04-*.md`,
  `workdocs/ai/analisys/*`, `workdocs/ai/reports/*` (older reports), `workdocs/ai/specs/.history/*`,
  `workdocs/graphs/code.graph.json`.
- `workdocs/ai/artifacts/BUG-21-12-2026-04-approutes-spec-out-of-sync-with-uncommit.md` was not
  moved to `.history/` because the task forbids moving or editing artifacts; the fix it describes
  is in `0b8e90d`.

STATUS: DONE
