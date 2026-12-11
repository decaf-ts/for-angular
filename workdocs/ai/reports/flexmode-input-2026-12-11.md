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

STATUS: DONE
