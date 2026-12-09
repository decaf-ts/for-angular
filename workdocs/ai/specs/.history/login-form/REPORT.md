# REPORT — Port the Real Login Form from `for-angular`

**Branch:** `refs#1_newEngine` · **Date:** 2026-09-20 · **Delegated via** runner skill → agy (`gemini-3.8-flash-high`), orchestrator-completed after delegate stall.

## Objective (met)

Real Login flow on the unified renderer only: `/login` → production `LoginPage` → real `LoginForm` model (`@decaf-ts/ui-decorators` decorators) → `DcfRendererComponent` → `NgxRenderingEngine` → production form/layout/field components → validation → mock `login` handler → success feedback → `/dashboard`. No legacy renderers, no fixture imports in production, no backend.

## Deliverables

### Batch A (commit `0bead0f`)

| File                                                                      | Upstream origin                                         | Adaptation                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/components/layout/layout.component.ts` (+html/scss/spec)         | `src/lib/components/layout/layout.component.ts`         | `DcfLayoutComponent`, children through unified `<ngx-decaf-renderer>`; no legacy renderer tags                                                                                                                                                                                                |
| `src/lib/components/crud-form/crud-form.component.ts` (+html/scss/spec)   | `src/lib/components/crud-form/crud-form.component.ts`   | `DcfCrudFormComponent` (`@Dynamic`), action text `LOGIN` when handler is `login`, class-constructor handler support, `submitEvent`/`submitInvalidEvent` bubbling                                                                                                                              |
| `src/lib/components/crud-field/crud-field.component.ts` (+html/scss/spec) | `src/lib/components/crud-field/crud-field.component.ts` | `DcfCrudFieldComponent` (`@Dynamic`) delegating text/password to existing `DcfInputFieldComponent`/`DcfPasswordFieldComponent` (reuse over duplication; only types Login needs)                                                                                                               |
| `src/app/forms/LoginForm.ts` (+spec)                                      | `src/app/forms/LoginForm.ts`                            | Real decorators: `@uimodel('ngx-decaf-crud-form')`, `@uihandlers({ login: LoginHandler })`, `@required`, `@minlength(4)`, `@password`, `@uielement('ngx-decaf-crud-field')`. Defaults `User`/`Passd-123` moved into the model (upstream passed them from the page) — spec-mandated divergence |
| `src/app/handlers/LoginHandler.ts` (+spec)                                | `src/app/handlers/LoginHandler.ts`                      | Mock semantics only; `loggedUser` recorded via window helper; success toast via local Decaf/Ionic abstraction; navigation via injected `Router` with engine-router fallback                                                                                                                   |
| Barrel exports                                                            | —                                                       | `src/lib/components/index.ts` top-level barrel only                                                                                                                                                                                                                                           |

### Batch B (this commit)

| File                                             | Upstream origin                     | Adaptation                                                                                                                                                                                                                                                                  |
| ------------------------------------------------ | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/pages/login/login.page.ts` (+html/scss) | `src/app/pages/login/login.page.*`  | Standalone Angular 21, Ionic 9 root-entry imports, Tailwind card shell (upstream `Card`/`Container` components NOT ported — trivial wrappers; flagged decision), no `NgxPageDirective` (flagged decision), `<ngx-decaf-renderer>` with `login` action, zero fixture imports |
| `src/app/app.routes.ts`                          | —                                   | `/login` lazy `loadComponent` → production page; minimal `/dashboard` stub (pre-existing demo dashboard reused)                                                                                                                                                             |
| `src/app/pages/login/login.page.spec.ts`         | —                                   | Integration + validation + handler/flow + teardown-leak tests (6) with real model/renderer/components                                                                                                                                                                       |
| `src/stories/login.page.stories.ts`              | `src/stories/login.page.stories.ts` | Storybook story for the production page                                                                                                                                                                                                                                     |
| `src/app/engine-demo/browser-gate.mjs`           | —                                   | Added invalid-login check (stays on `/login`, validation state, clean console) → now 10 checks                                                                                                                                                                              |
| Registration pinning fix                         | —                                   | See "Registration race" below                                                                                                                                                                                                                                               |

### Registration race (root cause + fix)

Production and fixture components claim the same selectors; the engine keeps one global registration (first wins unless overridden). `PreloadAllModules` (app decision) imports every lazy chunk at bootstrap, so module-scope registrations raced: production stomped the fixtures, and the Category showcase (radio fields) rendered production components that only implement text/password. Fix: **registration follows route activation, not module load** — `LoginPage` pins its components in its constructor; each engine-demo showcase page calls `pinFixtureRendererComponents()` (`src/app/engine-demo/fixture-renderer-registrations.ts`) in its constructor. Preload order is now irrelevant in both directions. Nothing in `src/lib` changed for this.

### Additive changes to existing files (audited, no test weakened)

- `NgxRenderingEngine.registerComponent(name, ctor, override = false)` — override parameter for explicit re-registration; JSDoc updated.
- `renderer.login-fixture.spec.ts` / `renderer.category-form-fixture.spec.ts` — explicitly re-register fixtures in `beforeEach` (setup only; assertions untouched).
- `form-field.directive.ts` — `parentFormGroup` fallback to an injected `FormGroup` when the control has no parent.
- `app.config.ts` — `provideTranslateService()` (label translation strategy).
- `input-field`/`password-field` html — `[name]` attribute (a11y/association).
- `crud-form.component.ts` — router injection into class-instance handlers + `listenEvent` emission after handle.

## Verification evidence

| Gate                                                 | Result                                                                                                                                                                                  |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx tsc -p tsconfig.spec.json --noEmit`             | 0 errors                                                                                                                                                                                |
| `npx tsc -p tsconfig.lib.json --noEmit`              | 0 errors                                                                                                                                                                                |
| `npx ng lint lib`                                    | 0 errors, 0 warnings                                                                                                                                                                    |
| `npx ng test app --no-watch`                         | **354/354 passed** (348 baseline + 24 Batch A + 6 Batch B; count increased, none skipped/weakened)                                                                                      |
| `npm run build:lib` / `build:app` / `build:app:prod` | all OK (pre-existing reflect-metadata warning only)                                                                                                                                     |
| `npm run format:check`                               | clean                                                                                                                                                                                   |
| `npm run storybook:build`                            | OK                                                                                                                                                                                      |
| `node src/app/engine-demo/browser-gate.mjs`          | **10/10 PASS, zero console errors** — labels/placeholders/values/`LOGIN`; invalid stays on `/login`; valid reaches `/dashboard`; all Category contract checks (fixture showcase) intact |

## Fixture boundary

`src/lib/components/renderer/testing/` stays private; production Login imports none of it (verified by import audit + "no fixture component in tree" integration assertion). Fixture-only login browser hosting removed from the gate's oracle duties: its checks moved to the production `/login` route (the 9 prior oracle assertions are covered by gate checks 1–3 + engine TestBed specs).

## Flagged decisions

1. **Reuse `DcfInputField`/`DcfPasswordField` inside `DcfCrudField`** vs direct IonInput duplication — reuse chosen (ponytail).
2. **Omit legacy `NgxPageDirective`** — standalone page chosen.
3. **Tailwind page shell** vs porting upstream `CardComponent`/`ContainerComponent` — Tailwind chosen; `DcfLayoutComponent` still ported for engine-generated layout.
4. **Model-carried defaults** (`User`/`Passd-123` in the model, not the page) — spec-mandated divergence from upstream.
5. **Constructor-time registration pinning** — app preload order must not decide component resolution (user-directed).

## Migration notes

No type casts required; no `MIGRATION NOTES` blocks added. No missing upstream dependencies found beyond the accepted scope (Card/Container intentionally not ported; `LogoComponent` replaced by inline markup in the page shell).
