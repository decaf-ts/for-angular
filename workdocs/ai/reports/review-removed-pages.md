# Review: removed demo pages (0b8e90d5, b8795de5)

Date: 2026-12-21
Branch: DECAF-26_control-size-tokens
Range: `51b39b9b..b8795de5`

## Verdict

APPROVED

## Findings

- **Removed pages leave no dangling references.** No import, link, route, story or test
  points at `src/app/pages/{charts,cron-selector,feature-flags,steps-form,user-request}/*.page.*`
  or at `ChartsPage` / `CronSelectorPage` / `FeatureFlagsPage` / `StepsFormPage` /
  `UserRequestPage`. Only `src/app/pages/feature-flags/feature-flags.models.ts` remains in
  those folders and it still resolves (`FeatureFlagsHandler.ts`, `feature-flag-demo.service.ts`,
  its spec). README fixes are accurate: `apex-chart/README.md` now points at
  `src/app/models/ChartsPageModel.ts` (which does hold the ECharts family selector), and
  `editable-table/README.md` drops the removed `charts.page.html` path.
- **Route table is coherent.** `src/app/AppRoutes.ts` unifies the former `features` and
  `models` groups; every removed hand-written route now points at its model/form
  (`ChartsPageModel`, `CronSelectorPageModel`, `FeatureFlagsPageModel`, `SteppedForm`,
  `UserRequestPageModel`) and all referenced files exist. Playwright specs still target
  `/features/<route>` URLs that remain present.
- **Spec matches the new route tree, it does not weaken.** `src/app/AppRoutes.spec.ts`
  asserts the exact `features.children` path list (24 routes), the menu entries, resolved
  `modelName`, `data.route`, lazy resolver shape (`providers` undefined, `resolve.modelName`
  a function) and model metadata for each moved route. The removed assertions belonged to
  the deleted `models` group.
- **Commit messages conform.** Both titles use `DECAF-26 <type>(<scope>): <summary>`,
  carry `Status: in review`, and have no co-author or attribution lines. `0b8e90d5` includes
  the `BUG-21-12-2026-04` line.
- **Gates green** (run through package.json scripts on `b8795de5`, clean tree):
  - `npm run test:app` -> `Test Files 67 passed (67)`, `Tests 385 passed (385)`
  - `npm run check:lib-css` -> `All committed generated CSS matches its sources.`
  - `rtk proxy npm run lint` -> `All files pass linting.`

## Non-blocking notes

- Some JSDoc still names removed route paths, e.g. `/models/feature-flags-model`
  (`src/app/models/FeatureFlagsPageModel.ts`), `/models/user-request-model`
  (`src/app/models/UserRequestPageModel.ts`, `src/app/handlers/UserRequestPageHandler.ts`),
  `/models/steps-form-model` (`src/app/forms/SteppedForm.ts`,
  `src/app/handlers/StepsFormHandler.ts`). Comments only; no runtime effect.
- `workdocs/ai/artifacts/BUG-21-12-2026-04-approutes-spec-out-of-sync-with-uncommit.md` was
  not moved to `.history/` because this task forbids touching artifacts. Its fix is in
  `0b8e90d5`; owner can archive it.

STATUS: DONE
