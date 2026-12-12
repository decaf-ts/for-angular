# `flexMode` input on the form chain — 2026-12-11

Resolves `BUG-11-12-2026-01-uichild-flexmode-never-reaches-crud-form`.

## Root cause

A `@uichild` prop lands in the child definition props, but `NgxRenderingEngine.hydrate` applies
only keys the component declares as inputs. `flexMode` had no input on the form chain, so the
value was dropped and the templates fell back to `modelProps()` (the bound model's own
decoration only).

## Files changed

| File | Change |
| --- | --- |
| `src/lib/directives/form/form.directive.ts` | New `flexMode` input (default `undefined`) and the single `layoutFlexMode` computed: input -> model `flexMode` prop -> `false`. Inherited by crud-form, crud-wizard, fieldset and section. |
| `src/lib/components/crud-form/crud-form.component.html` | Both `ngx-decaf-layout` bindings use `layoutFlexMode()`. |
| `src/lib/components/crud-wizard/crud-wizard.component.html` | Both layout bindings use `layoutFlexMode()`. |
| `src/lib/components/fieldset/fieldset.component.html` | Edit-branch layout uses `layoutFlexMode()`; READ branch keeps `$any(item)?.props?.flexMode`. |
| `src/lib/components/section/section.component.html` | Layout uses `layoutFlexMode()`. |
| `src/lib/engine/contract/child-model-contract.spec.ts` | Fixtures `GridRootWithFlexDeclaredChild` / `FlexRootWithGridDeclaredChild` and two tests proving `@uichild` `flexMode` wins over the child model's `@uilayout` in both directions; the existing grid/flex child tests run unchanged. |
| `src/lib/components/crud-form/crud-form.component.spec.ts` | `FlexModePropsFixture` + test: model-decoration fallback when the input is unset, input wins when set. |
| `src/lib/components/section/section.component.spec.ts` | Test: `flexMode` forwarded to the inner layout, grid by default. |
| `src/lib/components/{crud-form,crud-wizard,fieldset,section}/README.md` | Documented the input and its fallback order (section input table row corrected). |
| `workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md` | Rule-to-proof row for the `@uichild` prop / input contract. |
| `workdocs/ai/artifacts/.history/BUG-11-12-2026-01-uichild-flexmode-never-reaches-crud-form.md` | Bug moved to history with its resolution. |

## Behavior

- Effective layout mode = `flexMode` input when set, else the bound model's own `flexMode`
  decoration prop, else `false`.
- The input default is `undefined`, never `false`: an `@uichild` that does not declare
  `flexMode` keeps inheriting the child model's `@uilayout` value (the pre-existing grid/flex
  contract tests pass unchanged).
- An explicit `flexMode: false` on a `@uichild` now overrides a flex-declaring child model.

## Checks

| Check | Result |
| --- | --- |
| `npx tsc -p tsconfig.app.json --noEmit` | exit 0, no output |
| `npm run test:all -- --include='**/child-model-contract.spec.ts'` | 16 passed, 1 todo (17) |
| `npm run test:all -- --include='**/crud-form.component.spec.ts'` | 39 passed (39) |
| `npm run test:all -- --include='**/section.component.spec.ts'` | 8 passed (8) |
| `npm run test:all -- --include='**/fieldset.component.spec.ts'` | 55 passed (55) |
| `npm run test:all -- --include='**/crud-wizard.component.spec.ts'` | 27 passed (27) |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no output |
| `npx eslint` on changed TS/HTML files | 0 errors, 3 warnings (the three `*.spec.ts` files match the repo ignore pattern) |

## Flagged decisions

- DECISION FLAGGED FOR REVIEW: `layoutFlexMode` as the computed name vs `flexMode`/`resolvedFlexMode` - matches the existing `layoutGap` / `layoutGridGap` / `layoutRowGap` naming of the same directive.
- DECISION FLAGGED FOR REVIEW: two `@uichild` fixtures (true and false direction) vs only the required flex fixture - the false direction is the only proof that the declared prop beats a flex-declaring child model, which is the owner's precedence rule.

## Owner should look at

- Fieldset READ branch (`fieldset.component.html:294`) still reads the per-item
  `props.flexMode`; the inherited input does not apply there by design (untouched, per brief).
- Browser verification was left to the orchestrator (route `/dashboard`).

## Stories and quality gates

### Files changed

| File | Change |
| --- | --- |
| [crud-form.stories.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/stories/crud-form.stories.ts) | `flexMode` argType (boolean control) and `[flexMode]="flexMode"` in the meta template, following the `gap` pattern; new `Flex mode` story (default grid with the input unset beside `flexMode: true`); `@summary` updated. |
| [crud-wizard.stories.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/stories/crud-wizard.stories.ts) | `flexMode` argType and `[flexMode]` binding in the meta template; `@summary` updated. |
| [fieldset.stories.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/stories/fieldset.stories.ts) | `flexMode` argType and `[flexMode]` binding in the meta template; `@summary` updated. |

No file under `src/lib` or `src/app` changed (`git diff --stat -- src/lib src/app` is empty). No section story was created: `src/stories` holds no section story file today (checked with `ls src/stories | grep -i section`).

### Quality gates

| # | Gate | Result |
| --- | --- | --- |
| 1 | `npm run lint` | PASS — `Linting "for-angular"... All files pass linting.` |
| 2 | `npx tsc -p tsconfig.app.json --noEmit` | PASS — exit 0, no output. |
| 3 | `npx tsc -p tsconfig.spec.json --noEmit` | PASS — exit 0, no output. |
| 4 | `npm run test:fast` | FAIL (PRE-EXISTING) — `Test Files 1 failed \| 427 passed (428)`; `Tests 1 failed \| 6604 passed \| 1 skipped \| 1 todo (6607)`; 98.21 s. Failing: `src/gantt/components/gantt/gantt.component.spec.ts > DcfGanttComponent > detail fields > shows the rejection reason next to the field and emits the rejection output`, `TypeError: Cannot read properties of null (reading 'getAttribute')` at `gantt.component.spec.ts:780:20` (`expect(error.getAttribute('role')).toBe('alert')`, `error` is null). Reproduced identically with the story changes stashed (`git stash push -- src/stories`): same file, same line, `Test Files 1 failed \| 427 passed (428)`, `Tests 1 failed \| 6604 passed \| 1 skipped \| 1 todo (6607)`, 98.95 s. Baseline log: `/home/demerson/.claude/jobs/4da598b6/tmp/test-fast-baseline.log`. Filed as `BUG-11-12-2026-07`. |
| 5 | `npm run test:app` | NOT RUN — the chain stopped at gate 4 per the brief (pre-existing failure). |
| 6 | `npm run build:lib` | NOT RUN — chain stopped at gate 4. |
| 7 | `npm run storybook:build` | NOT RUN — chain stopped at gate 4. |

### core.css

Unchanged: `git status --porcelain src/assets/core.css` is empty. (`npm run build:lib` did not run, so no regeneration happened.)

### Screenshots

Existing before/after set (1440x900, full page), all in `workdocs/ai/reports/flexmode-shots/`:

- [before-dashboard.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/before-dashboard.png) / [after-dashboard.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/after-dashboard.png)
- [before-models_charts-model.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/before-models_charts-model.png) / [after-models_charts-model.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/after-models_charts-model.png)
- [before-models_code-editor-model.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/before-models_code-editor-model.png) / [after-models_code-editor-model.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/after-models_code-editor-model.png)
- [before-models_feature-flags-model.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/before-models_feature-flags-model.png) / [after-models_feature-flags-model.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/after-models_feature-flags-model.png)
- [before-models_gantt-model.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/before-models_gantt-model.png) / [after-models_gantt-model.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/after-models_gantt-model.png)
- [before-models_kanban.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/before-models_kanban.png) / [after-models_kanban.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/after-models_kanban.png)
- [before-models_math-model.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/before-models_math-model.png) / [after-models_math-model.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/after-models_math-model.png)
- [before-models_scrum-model.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/before-models_scrum-model.png) / [after-models_scrum-model.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/after-models_scrum-model.png)
- [before-models_storyboard.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/before-models_storyboard.png) / [after-models_storyboard.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/after-models_storyboard.png)

`flexmode-story.png` was NOT produced: the chain stopped at gate 4, so `npm run storybook:build` never ran; the existing static build (`dist/storybook/for-angular/index.json`, 2026-12-11 03:12) predates this story change and has no `components-crud-form--flex-mode` entry, and no Storybook dev server answers on port 6006 or 6016.

### Where to validate

| URL | Element to look at |
| --- | --- |
| http://localhost:8110/dashboard | The employee card form (`src/app/layouts/DashboardLayout.ts:32`, `@uichild(..., { card: 'default', flexMode: true })`): its fields must lay out in a single flex row instead of the default grid. Compare [before-dashboard.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/before-dashboard.png) with [after-dashboard.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/flexmode-shots/after-dashboard.png). |
| http://localhost:8110/models/charts-model | The section cards declared with `flexMode: true` (`src/app/models/ChartsPageModel.ts:451,455`): the controls and chart section headers must sit in a row. |
| http://localhost:8110/models/scrum-model | The controls, sprint, backlog and board section cards (`src/app/models/ScrumPageModel.ts:228-240`, `flexMode: true`): each section header and its actions in a row. |
| http://localhost:8110/models/kanban | The filter section card (`src/app/models/KanbanPageModel.ts:104`, `flexMode: true`): the filter fields laid out in a row. |

### Decisions flagged for review

- DECISION FLAGGED FOR REVIEW: the main session edited the three `src/stories` files directly vs delegating the edit to `claudep` with `--model opus` through the `runner` skill (Delegation Lock) - the task named those three files and their exact change, forbade commits and assigned all seven gates to this session, which was read as the owner's personal instruction for those files (the lock's own exception) and as the orchestrator's gate/verification duty. If the lock was meant to stay strict, the story edit should be redone by the delegate.
- DECISION FLAGGED FOR REVIEW: `flexMode` was wired argTypes-only (like `gap`) instead of also pinning it in Meta `args` (like `card`) - an undefined template binding equals the input's own `undefined` default, so the unset state (model decoration) is preserved and the boolean control still writes the arg.

