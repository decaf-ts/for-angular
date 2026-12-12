# TICKET-12-12-2026-01: `findElement` on `DcfBaseDirective`

Date: 2026-12-12. Branch `DECAF-26_newForAngular`, base HEAD `2afdeb8f`. No commit was made.

## What was done

- `DcfBaseDirective` now declares the `session` input and a new public method
  `findElement(target: string | unknown): HTMLElement | undefined`.
- The six duplicated `session` declarations were removed from the subclasses; they inherit it.
- Tests: unit cases in the base directive spec plus one new engine contract spec.
- The ticket was moved to `workdocs/ai/artifacts/.history/` with `git mv` (staged rename, not committed).

## Files

| File | Change |
| --- | --- |
| `src/lib/directives/base/base.directive.ts` | Added `import type { IDcfRenderSession }`, the `session` input (with JSDoc) and `findElement` (with JSDoc, including the render-hook timing caveat). |
| `src/lib/directives/base/base.directive.spec.ts` | Added a `findElement` describe with 5 cases: by name, by instance, no session, empty session and non-matching target, instance without a `name` signal. |
| `src/lib/engine/contract/base-directive-findelement-contract.spec.ts` | New. Renders a local `@model()` fixture through `ngx-decaf-renderer` and proves a `ngx-decaf-crud-field` leaf receives the session and resolves its own and a sibling's host element. |
| `src/lib/components/crud-field/crud-field.component.ts` | Removed the `session` declaration and the now unused `IDcfRenderSession` import. |
| `src/lib/components/crud-form/crud-form.component.ts` | Same. |
| `src/lib/components/fieldset/fieldset.component.ts` | Same. |
| `src/lib/components/renderer/renderer.component.ts` | Same. |
| `src/lib/components/layout/layout.component.ts` | Same. |
| `src/lib/components/crud-wizard/crud-wizard.component.ts` | Same. |
| `workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md` | Added one row in section 4 for the hoisted `session` and `findElement`, pointing at both specs. |
| `workdocs/ai/artifacts/.history/TICKET-12-12-2026-01-base-directive-findelement-to-resolve-a.md` | Moved from `workdocs/ai/artifacts/`. |

Other modified or untracked paths in the working tree (`AGENTS.md`, `src/assets/core.css`,
`src/lib/components/index.ts`, `src/lib/components/offcanvas/`, `src/lib/i18n/data/*.json`,
`src/stories/offcanvas.stories.ts`, `workdocs/ai/skills/decaf-angular-testing/SKILL.md`, two
research reports) are not from this task.

## Gates

All gates ran after the last source edit. Each test gate was one `npm run test:all` call per spec.

| # | Command | Result | Duration observed |
| --- | --- | --- | --- |
| 1 | `npm run test:all -- --include='**/directives/base/base.directive.spec.ts'` | Exit 0. 1 file passed, 14 tests passed. | Bundle 23.7 s, Vitest 1.94 s |
| 2 | `npm run test:all -- --include='**/engine/contract/base-directive-findelement-contract.spec.ts'` | Exit 0. 1 file passed, 1 test passed. | Bundle 21.4 s, Vitest 2.31 s |
| 3 | `npm run test:all -- --include='**/crud-field/crud-field.component.spec.ts'` | Exit 0. 1 file passed. | Not captured |
| 4 | `npm run test:all -- --include='**/crud-form/crud-form.component.spec.ts'` | Exit 0. 1 file passed. | Not captured |
| 5 | `npm run test:all -- --include='**/fieldset/fieldset.component.spec.ts'` | Exit 0. 1 file passed. | Not captured |
| 6 | `npm run test:all -- --include='**/layout/layout.component.spec.ts'` | Exit 0. 1 file passed. | Not captured |
| 7 | `npm run test:all -- --include='**/crud-wizard/crud-wizard.component.spec.ts'` | Exit 0. 1 file passed. | Not captured |
| 8 | `npm run test:all -- --include='**/renderer/renderer.component.spec.ts'` | Exit 0. 1 file passed. | Not captured |
| 9 | `npm run lint` | Exit 0. "All files pass linting." | Not captured |
| 10 | `npm run build:lib` | Exit 0. All entry points built. | 35458 ms (ng-packagr) |

For gates 3 to 8 only the exit code and the "Test Files 1 passed (1)" line were captured; the
per-test counts and durations were not read from the logs.

Not run (left to the orchestrator, as the prompt says): the full suite, `npx tsc -p tsconfig.spec.json --noEmit`,
Prettier, Storybook build. The new spec lines were not passed through Prettier.

## Hypotheses

1. **All six classes extend `DcfBaseDirective`: confirmed.**
   - `DcfCrudFieldComponent` extends `DcfFormFieldDirective`, which extends `DcfBaseDirective`.
   - `DcfLayoutComponent` extends `DcfParentComponentDirective`, which extends `DcfBaseDirective`.
   - `DcfCrudFormComponent`, `DcfFieldsetComponent`, `DcfCrudWizardComponent` extend `DcfFormDirective`,
     which extends `DcfParentComponentDirective`.
   - `DcfRendererComponent` extends `DcfRenderableComponentDirective`, then `DcfModelDirective`, then
     `DcfRepositoryDirective`. The `extends` line of `DcfRepositoryDirective` was not read directly; the
     renderer still calls `this.session()` after its own declaration was removed, and both its spec and
     the library build pass, so it inherits the input.
2. **How the engine hands over the session: only to nodes that declare the input.**
   `src/lib/engine/NgxRenderingEngine.ts:930` is `if (inputNames.has('session')) inputs['session'] = session;`.
   With the input on the base, every node that extends `DcfBaseDirective` now receives the session,
   leaves included. This is what makes `findElement` work from a leaf. Observed effect: none of the
   eight scoped specs failed. A grep for `session()` under `src/lib/components` and `src/lib/directives`
   found readers only in the six components and in templates that forward it; no other effect reads
   it. The full suite was not run, so a rerun in a component outside those specs is not ruled out.
3. **Module cycle: none.** `base.directive.ts` uses `import type` for `IDcfRenderSession`; the file
   already imported the engine by value. The library build passes.

## Implementation feedback

- `findElement` reads `this.session()?.componentRefs`. A string target matches the first entry whose
  instance has a `name` function returning that string; any other target matches by identity. It
  returns `undefined` with no session, an empty session or no match.
- No engine change was needed.
- Deviation from the ticket: item "export the method signature through the public types" needed no
  work; the method is a public member of an already exported class.
- Two other `session` inputs exist outside the base chain and were left as they are:
  `FixtureNodeComponent` in `src/lib/components/renderer/testing/fixture-components.ts` and
  `AppSwitcherComponent` in `src/app/components/switcher/switcher.component.ts` (extends
  `DcfTabComponent`, which does not extend the base directive).
- Difficulty: the permission classifier refused several gate commands with transient errors; each
  was rerun unchanged until it executed. No gate was rerun because of a failure.

## Documented symbols

- `DcfBaseDirective.session` (new JSDoc, carries the meaning of the six removed comments).
- `DcfBaseDirective.findElement` (new JSDoc).
- Module header and fixtures of `base-directive-findelement-contract.spec.ts`.

## Flagged decisions

- DECISION FLAGGED FOR REVIEW: component READMEs were left unchanged vs editing the four that show
  `[session]` (crud-form, fieldset, layout, renderer) — the input still exists on those components
  through inheritance, so what the READMEs say stays true.
- DECISION FLAGGED FOR REVIEW: a string target matches only instances whose `name` is a function
  (signal) vs also matching a plain string `name` property — the prompt asks to guard instances
  without a `name` signal, and engine nodes always carry the signal.
- DECISION FLAGGED FOR REVIEW: added a contract spec under `src/lib/engine/contract/` for the
  engine-created leaf case vs putting it in the base directive spec — the leaf case needs the
  renderer and the test engine, which the contract specs already set up.

## Token and cost data

Not available: the caveman-stats skill returned no report in this session.

STATUS: DONE
