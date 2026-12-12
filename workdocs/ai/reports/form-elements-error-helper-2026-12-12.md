# Form elements — error/helper pattern (k1) — completion report

Date: 2026-12-12 · Delegate session · Branch `DECAF-26_newForAngular` (edits in place, no commit — orchestrator commits).

## Reference Map (every line from a file opened this run)

| Role | Reference |
| --- | --- |
| Analog binding + messages | `src/lib/components/form-elements/input-field/input-field.component.html:47` (shared `#fieldBody`), `:66` (`[formControl]="resolvedControl()"`), `:98` (error block), `:103` (helper `<p id="<name>-helper">`) |
| Analog control resolution | `src/lib/components/form-elements/input-field/input-field.component.ts:77` (`internalControl`), `:91` (`resolvedControl`), `:125` (`describedBy`), `:159-167` (fallback-control effect) |
| Analog theme slots | `src/lib/components/form-elements/input-field/theme.ts:53-56` (`group` block stacking), `:66` (`hint`) |
| Wrapped field | `src/lib/components/crud-field/crud-field.component.html:188` (input `ariaDescribedBy` pass-through), `:202` (helper `<p id="<name>-helper">`), `theme.ts:35-40` (`helper` slot) |
| Redundant-block claim | `src/lib/directives/form-field/form-field.directive.ts:470-480` (control `events` effect → `syncErrorState`), `:489-501` (`syncErrorState`), `:643` (`getErrors(_parent?)`) |
| Kit primitive reused | `DcfFieldErrorComponent` — `src/lib/components/form-elements/error-message/error.component.ts` / `.html` |
| Repo rules applied | `decaf-angular-component` (theme.ts, README, a11y error contract), `decaf-angular-styling` (slots/tokens), `decaf-angular-testing`, lessons L-278 (classes in theme), L-048 (single spaces), L-161 (file input), L-251 (fallback control in constructor) |

## Batch A — password-field, text-area, select, multi-select

- **password-field** — converged the two duplicated wrappers onto ONE `<ng-template #fieldBody>`
  (label outside; `[formControl]="resolvedControl()"`, inherited from `DcfInputFieldComponent`).
  Independent error/helper blocks; helper id `<name>-helper`; `aria-describedby` via the inherited
  `describedBy()`. Theme: `group.form` `'relative flex'` → `'relative'` (block stacking, JSDoc
  updated). Spec: error now driven by a real required `FormControl`, asserting the real message,
  the still-visible helper and `password-error password-helper`.
- **text-area** — same convergence; added `internalControl` / `resolvedControl` (created in the
  constructor, L-251) and the fallback-sync effect, plus `ariaDescribedBy`/`describedBy`. Removed
  both empty `@if (getErrors(container))` blocks. Theme `group.form` → `'relative'`. Specs updated
  (error+helper together; theme hint stays rendered in error).
- **select** — kept the two wrappers (the ion branch must keep `[formControlName]`; a shared
  template cannot carry `formControlName`, NG01050) and extracted the message lines into ONE
  `#fieldMessages` template. `resolvedAriaDescribedBy` now appends `<name>-helper` last and moves
  a caller-position helper id to the end; helper `<p>` got its id; error binding is
  `getErrors() || errorMessage || ''`. Specs updated (real control; error+helper; described-by
  order/absence).
- **multi-select** — the two branches were identical apart from `[formGroup]`, so they converged
  into one control surface (the combobox is not a ControlValueAccessor; it writes the bound
  control directly). Removed both empty `getErrors(container)` blocks and the unused `#container`
  refs. Helper id + `resolvedAriaDescribedBy` from the select base.

Could not converge: select's ion-select markup (binding mechanism kept, as instructed).

## Batch B — checkbox, radio, range

- **checkbox** — one shared `#fieldMessages` template replaces the four duplicated message blocks;
  the per-branch hint margin comes from a new `hintClasses` getter (branch derived from
  `switcher()`/`options()`, no outlet context). Five control bindings now use `describedBy()`;
  helper id added. Branch markup kept (own checkbox binding mechanism).
- **radio** — same shared message template + `hintClasses` getter for the group/single margins;
  all six radio inputs bind `describedBy()`; helper id added. Options-group/single branches kept
  (custom radio presentation, `mode` variants).
- **range** — error/helper split (helper keeps its id and is described even in error), new
  `ariaDescribedBy`/`describedBy`. Branches kept: form uses `formControlName` while standalone
  uses `[value]`, and `effectiveValue()` mirrors the bound control — converging would require a
  fallback-control redesign outside this task (flagged).

## Batch C — date-picker, time-picker, file-input, multi-input + extras

- **date-picker** — shared `#fieldMessages`; `ariaDescribedBy`/`describedBy`; the Flatpickr alt
  input now receives `describedBy()` (was error-id only) and its sync effect reads
  `hint`/`helperText`/`ariaDescribedBy`. Branches kept (Flatpickr owns the input).
- **time-picker** — shared `#fieldMessages`; `ariaDescribedBy`/`describedBy`; branches kept
  (Flatpickr).
- **file-input** — shared `#messages`; `ariaDescribedBy`/`describedBy`; helper id; the
  `aria-invalid`/`aria-describedby` pair kept (owner decision). Branches kept: converging would
  bind a control to the standalone `<input type="file">`, and `handleChange` writes a non-empty
  value that the FormControlDirective would write back into the file input (InvalidStateError,
  L-161) — a behaviour change, so flagged instead.
- **multi-input** — error/helper split, helper id, `describedBy()` on every row input; removed the
  empty `getErrors(container)` block and its `#container` ref. No branch duplication existed.
- **getErrors parameter** — NOT removed. Grep proof (all callers in `src/`):
  `src/lib/components/file-upload/file-upload.component.html:78` (`[innerHTML]="getErrors(container)"`),
  `src/math/components/math-input/math-input.component.html:33` (`@if (getErrors(container))`).
  Both are outside this run's scope, so the parameter stays (JSDoc already marks it unused).
- **Extras** — `src/app/forms/FormElementsUnwrappedForm.ts` password now carries `@required()` +
  `@password()` (import added), matching `FormElementsWrappedForm.ts:94`. `offcanvas/theme.ts`:
  `shadow-xl` moved out of the `panel` base into a new `panelState` map (`open: shadow-xl`,
  `closed: shadow-none`); `offcanvas.component.ts` composes it (suppressed in `push`);
  `offcanvas.component.spec.ts` asserts `panelState` through the DOM and adds a shadow-only-while-open
  test; README gotcha added.

## TICKET-11-12-2026-05

Covered items **3 and 4** (helper/hint referenced by `aria-describedby`) for multi-select, select,
text-area, password-field, checkbox, radio, date-picker, time-picker, file-input, multi-input and
range. Items **1** (`aria-multiselectable`), **2** (unique chip remove names) and **5** (duplicate
`name()`-derived ids) are untouched; the ticket was NOT moved.

## Gates (one scoped call per batch, output to file, read once, deleted)

1. Batch A: `npm run test:fast -- --include='**/password-field.component.spec.ts' --include='**/text-area.component.spec.ts' --include='**/select.component.spec.ts' --include='**/multi-select.component.spec.ts'` — PASSED, 4 files / 153 tests, 3.16 s.
2. Batch B run 1: FAILED (my own defects: `ctrl.setValue(4)` type and an outlet-context hint class that did not reach the `<p>`); fixed by a `hintClasses` getter. Run 2: PASSED, 3 files, 2.21 s.
3. Batch C run 1: FAILED (date-picker: Flatpickr copied only the error id to the alt input); fixed via `describedBy()` + effect reads. Run 2: PASSED, 4 files, 2.47 s.
4. Final: `npm run test:fast -- --include='**/form-elements/**/*.spec.ts' --include='**/crud-field.component.spec.ts' --include='**/form-field.directive.spec.ts' --include='**/offcanvas.component.spec.ts'` — PASSED, 17 files, 5.59 s.
5. `npm run lint` — PASSED (`All files pass linting.`).

Not run (per prompt): full suite, `build:lib`, `storybook:build`, `test:app`, dev server, browser.

## Quality checklist

- Visual states — `verified` by specs: error (border, alert message, helper visible), helper-only,
  no helper/no error (no `aria-describedby`), disabled unchanged, readonly branch untouched.
- Accessibility — `verified` by specs: `role="alert"` + `id="<name>-error"`; `aria-invalid` only in
  error; every referenced id exists in the DOM; helper id referenced last; no dangling references.
  File input keeps its pair.
- Contrast/focus ring — `not checked` (no token or focus class changed).
- Visual/browser — `not visually verified - check http://localhost:8110/features/form-elements`
  (every field, wrapped and unwrapped, light and dark: empty submit shows the error AND the helper
  together below the field; typing clears the error; disabled/read-only states; offcanvas
  `Closed` story on both sides and modes must show no edge shadow).

## Documented symbols

`DcfTextAreaComponent.internalControl`, `.resolvedControl`, `.ariaDescribedBy`, `.describedBy`;
`DcfPasswordFieldComponent` (inherits the above; theme `group` JSDoc); `DcfSelectComponent`
`.resolvedAriaDescribedBy` JSDoc; `DcfCheckboxComponent`/`DcfRadioComponent` `.ariaDescribedBy`,
`.describedBy`, `.hintClasses`; `DcfRangeComponent`, `DcfDatePickerComponent`,
`DcfTimePickerComponent`, `DcfFileInputComponent`, `DcfMultiInputComponent` `.ariaDescribedBy`,
`.describedBy`; `IOffcanvasTheme.panelState` + `offcanvasTheme.panel` JSDoc.

## Flagged decisions

1. DECISION FLAGGED FOR REVIEW: select keeps two wrappers and only shares the message template vs
   converging the whole markup — the ion branch needs `[formControlName]`, which cannot live in a
   shared `ng-template` (NG01050), and switching it to `[formControl]` changes the Ionic binding.
2. DECISION FLAGGED FOR REVIEW: multi-select dropped its `[formGroup]` wrapper vs keeping it — no
   descendant is a ControlValueAccessor and the component writes the bound control directly, but
   the wrapper was part of the previous DOM.
3. DECISION FLAGGED FOR REVIEW: file-input branches kept vs converging on a fallback control —
   a bound control would receive the base64/FileList value and the FormControlDirective would
   write it back into `input[type=file]` (InvalidStateError, L-161).
4. DECISION FLAGGED FOR REVIEW: range branches kept — `effectiveValue()`/`fillPercent` mirror the
   group control; a fallback control would need its own mirror to avoid regressing the fill.
5. DECISION FLAGGED FOR REVIEW: error binding order is `getErrors() || errorMessage || ''` (the
   analog's order), not the task's sketch `errorMessage || getErrors()`; matches the stale-cache
   contract proven by the input-field report.
6. DECISION FLAGGED FOR REVIEW: new public `ariaDescribedBy` input on nine components; stories
   were not updated because it is non-visual wiring used by the crud-field pass-through and the
   stories never enumerate description ids. No input/output/variant visible in a story changed.
7. DECISION FLAGGED FOR REVIEW: `getErrors(_parent?)` kept although the in-scope templates no
   longer pass an argument; file-upload and math-input still do, and both are outside scope.
8. Known limit restated: helper/error ids remain `name()`-derived, so the duplicate-id item of
   TICKET-11-12-2026-05 (item 5) still applies.

STATUS: DONE
