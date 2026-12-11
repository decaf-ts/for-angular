# Form-elements validation page — round 1 (2026-12-11)

Delegated task executed from ai-memory page `prompts/form-elements-page-r1.md`
(page_id `01a266f3-3de8-76d1-8c02-a1c13a0c8dff`, not truncated). Branch
`DECAF-26_newForAngular`, main checkout, no worktree, no commits made.

## Result

One demo page at **http://localhost:8110/features/form-elements** (menu: Features → "Form
elements", icon `ti-list-numbers`) showing TWO model-driven forms:

1. **Wrapped** — every crud-field-dispatchable element rendered through `ngx-decaf-crud-field`
   (the normal `@uielement` path). Label, helper text (`helperText`) and the error message
   (`ngx-decaf-field-error`) come from the wrapper.
2. **Unwrapped** — every element rendered by its own tag (`ngx-decaf-input`,
   `ngx-decaf-select`, ...), no wrapper. Label and hint (`hint`) come from the element itself.

Both forms are `ngx-decaf-crud-form` roots with their own render session and form group,
rendered by two independent `<ngx-decaf-renderer [model] [operation]="create">` roots.

## Files created

| File | Why |
| --- | --- |
| `src/app/pages/form-elements/form-elements.page.ts` / `.html` / `.scss` | Page shell: card + two section titles + two renderer roots. SCSS empty (Tailwind-only layout). |
| `src/app/forms/FormElementsWrappedForm.ts` | Form model, 11 fields, all `@uielement('ngx-decaf-crud-field', ...)`. |
| `src/app/forms/FormElementsUnwrappedForm.ts` | Form model, 11 direct-tag fields. |
| `src/app/handlers/FormElementsSubmitHandler.ts` | No-op owner of both forms' submit event (see decision 2). |
| `src/app/pages/form-elements/form-elements.page.spec.ts` | Page spec: both roots materialize, per-tag counts, translated label/hint text. |

## Files changed

| File | Why |
| --- | --- |
| `src/app/AppRoutes.ts` | New child `form-elements` in the `features` group (lazy `loadComponent`). |
| `src/assets/i18n/en.json` | `menu.features.formElements` + `formElementsPage` namespace (labels, placeholders, hints, option texts). |
| `src/assets/i18n/pt.json` | Same keys, Portuguese. |

## Elements per model

Wrapped (11 fields, one per crud-field dispatch branch + variants):

| Field | Dispatched element |
| --- | --- |
| text | `ngx-decaf-input` (text) |
| number | `ngx-decaf-input` (number, min 0 / max 10) |
| email | `ngx-decaf-input` (email) |
| password | `ngx-decaf-password-field` |
| textarea | `ngx-decaf-text-area` |
| select | `ngx-decaf-select` |
| multiSelect | `ngx-decaf-multi-select` (`multiple: true`) |
| checkbox | `ngx-decaf-checkbox` |
| radio | `ngx-decaf-radio` (options group) |
| file | `ngx-decaf-file-input` (single) |
| files | `ngx-decaf-file-upload` (`multiple: true`) |

Unwrapped (11 fields): `ngx-decaf-input` ×3 (text / number / email), `ngx-decaf-text-area`,
`ngx-decaf-select`, `ngx-decaf-multi-select`, `ngx-decaf-checkbox`, `ngx-decaf-radio`,
`ngx-decaf-range`, `ngx-decaf-date-picker`, `ngx-decaf-time-picker`, `ngx-decaf-file-input`,
`ngx-decaf-multi-input`.

Left out, with reasons (no hacks):

- **password-field in the unwrapped model** — the engine registers it under its full
  multi-selector string (`ngx-decaf-password-field, ngx-decaf-password`,
  `NgxRenderingEngine.registerComponent`, src/lib/engine/NgxRenderingEngine.ts:1298; `Dynamic`
  reads `metadata?.selector` whole, src/lib/engine/decorators.ts:50) and every lookup is an
  exact key match (`components(fieldDef.tag)`, NgxRenderingEngine.ts:905), so no direct tag
  string resolves. Only the crud-field wrapper reaches it (static template branch). Verified
  live: tag count 0 with the direct tag declared; element renders fine wrapped.
- **date-picker, time-picker, range, multi-input in the wrapped model** — the crud-field
  dispatch (computed + template, src/lib/components/crud-field/crud-field.component.ts:134-181,
  crud-field.component.html) covers only password / textarea / radio / select / checkbox / file
  / default text. No date, time, range or multi-input branch exists today.

## Unwrapped: helper and error visibility today

| Element | Helper (hint) visible | Error text visible after submit |
| --- | --- | --- |
| ngx-decaf-input (×3) | yes (below control) | no — error border + `aria-invalid` only |
| ngx-decaf-text-area | yes | no — `aria-invalid` only |
| ngx-decaf-select | yes | yes — own `@if (error() && !inCrudField)` text |
| ngx-decaf-multi-select | yes | (optional field; own text branch exists) |
| ngx-decaf-checkbox | yes | no — `aria-invalid` only |
| ngx-decaf-radio | yes | no — `aria-invalid` only |
| ngx-decaf-range | yes | (optional field; own text branch exists) |
| ngx-decaf-date-picker | yes (renders beside the input, see difficulties) | no — `aria-invalid` only |
| ngx-decaf-time-picker | yes (beside the input) | no — red border + `aria-invalid` only (observed) |
| ngx-decaf-file-input | yes | (optional field) |
| ngx-decaf-multi-input | yes (plus its own "up to 5 items" note) | (optional field) |

Observed after triggering errors: 8 `ngx-decaf-field-error` nodes (the 8 empty required
wrapped fields) and 14 `[aria-invalid="true"]` nodes across the page, zero console errors.
This matches the KNOWN lib gap the task documents (commit `fdedd630` removed the standalone
error block; round 2 restores it).

## How the owner triggers the error state

Click each form's submit button (**Create**) with the required fields empty:
`DcfCrudFormComponent.submit` validates (`NgxFormService.validateFields`), and on failure
marks the controls touched and emits `submitInvalidEvent`, which turns every empty required
field's error state on. Per-field blur works too. On a VALID submit nothing persists (see
decision 2).

## Quality gates (one heavy job at a time)

| # | Gate | Result |
| --- | --- | --- |
| 1 | `npm run lint` | FAIL — pre-existing, proven: fails identically with all changes stashed; all 22 errors + 5 warnings sit in `.angular/cache/21.2.31/for-angular-app/vite/deps/@decaf-ts_as-graph_shared.js` (generated cache file). My files lint clean. |
| 2 | `npx tsc -p tsconfig.app.json --noEmit` | PASS |
| 3 | `npx tsc -p tsconfig.spec.json --noEmit` | PASS |
| 4 | `npm run test:fast` | FAIL — none of it mine, proven: clean-tree run (all changes stashed) fails the same 53 tests (52 in `tests/package/bundle-isolation.spec.ts`, 1 in `src/gantt/components/gantt/gantt.component.spec.ts` = KNOWN BUG-11-12-2026-07). The remaining 12 failures are in `src/lib/components/card/card.component.spec.ts` and come from a CONCURRENT edit to `card.component.ts` made by another session during this run (see difficulties). |
| 5 | `npm run test:app` | PASS — 58 files, 363 tests, including the new `form-elements.page.spec.ts` (4 tests). |
| 6 | `npm run build:lib` | FAIL — not mine, proven twice: passes on the clean tree (all stashed, exit 0) AND passes with my files present and only the concurrent `card.component.ts` edit reverted (exit 0). Fails only with that edit present (`Cannot destructure property 'pos' of 'file.referencedFiles[index]'` = lesson L-252: `import { DcfBaseDirective } from 'src/lib/directives'` inside `src/lib` breaks the TS 6 partial emit). |
| 7 | `npm run storybook:build` | PASS |

## Browser check

- URL: http://localhost:8110/features/form-elements (dev server was already up on 8110; reused).
- Menu entry visible under Features after expanding the rail; both models render (11 wrapped
  crud-fields; every unwrapped tag present in expected counts); console errors: **none**.
- Screenshots: [page-initial.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/form-elements-page-shots/page-initial.png),
  [page-errors.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/form-elements-page-shots/page-errors.png),
  [menu-expanded.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/form-elements-page-shots/menu-expanded.png).

## Difficulties and findings for the orchestrator

1. **Concurrent session editing this checkout during the run (lesson L-289).**
   `src/lib/components/card/card.component.ts` was modified by another session mid-run
   (`DcfCardDescriptionComponent extends DcfBaseDirective` + `import ... from 'src/lib/directives'`).
   That single edit causes: 12 `card.component.spec.ts` failures (NG0201 ActivatedRoute →
   NgxRouterService), and the `build:lib` TS 6 partial-emit crash (L-252). I did not touch it,
   did not revert it, and proved every affected gate green without it. The owner ticket for the
   baseline failures and whoever owns that edit must reconcile before the gates go green.
2. **New baseline failure needing an owner ticket**: `tests/package/bundle-isolation.spec.ts`
   fails 52 tests on a CLEAN tree (stashed run evidence above). Per the governance decision
   (2026-10-25) it needs a tree-wide owner ticket; I could not create artifacts (out of my
   allowed files).
3. `@Dynamic` registering multi-selector components under one comma-joined registry key makes
   direct-tag rendering impossible for any multi-selector component — bug candidate for a
   round-2 ticket (kept out of scope here).
4. Unwrapped date/time hints render beside the input, not below it (flatpickr inline input
   layout); exposed by the page on purpose, not fixed (src/lib frozen this round).
5. Unwrapped radio options group appears with the first option pre-selected on load
   (`Red` checked with no default value declared) — element behavior worth a look in round 2.

## Decisions flagged for review

- `DECISION FLAGGED FOR REVIEW: custom page under src/app/pages/form-elements/ vs model-driven route with a root page model holding both forms as @uichild — two independent renderer roots are the proven path (each form gets its own session/form group); rendering a crud-form child through @uichild has no precedent in this repository, and a shared root form group would merge both forms' controls (field-name collisions, two submit buttons over one group). The prompt allows the custom page for this case.`
- `DECISION FLAGGED FOR REVIEW: @uihandlers submit handler that owns submit and deliberately does NOT persist vs default NgxTransactionHandler — the models have no repository, the task forbids creating app data through the UI, and the default handler would resolve a repository and error on every valid submit; the validation feedback comes from the form itself (touched + submitInvalidEvent).`
- `DECISION FLAGGED FOR REVIEW: password-field left out of the unwrapped model vs rendering it through the alias tag or the comma-joined registry key — the engine looks tags up by exact key, so neither string resolves; only a src/lib registry change could fix it, and src/lib is frozen in this round.`

STATUS: DONE
