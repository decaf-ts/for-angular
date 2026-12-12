# Form elements draw their own error and helper when standalone (round 2)

Date: 2026-12-11
Branch: `DECAF-26_newForAngular` (base HEAD `cfa1834a`)
Task source: ai-memory page `prompts/form-elements-own-error-r2.md` (`01a2671e-3f01-75b3-a6a9-4f3f5a5697e8`), executed as the delegate.

## Goal

Restore the error message (and helper) INSIDE the 9 form elements that commit `fdedd630` had stripped: a form element used standalone draws its own `ngx-decaf-field-error` and points `aria-describedby` at it; inside `ngx-decaf-crud-field` nothing changes (the wrapper keeps drawing error and helper; the element draws no second error).

## What was changed and why

### Templates (restored to `dca66835` byte-for-byte, verified with `git diff dca66835 -- <file>` = empty)

All 9 templates had the block below restored at every site `fdedd630` had removed (checkbox 5, radio 4, date-picker 2, time-picker 2, input-field 2, password-field 2, text-area 2, file-input 2, multi-input 1 — 22 blocks total):

```html
@if (error() && !inCrudField) {
  <ngx-decaf-field-error
    [error]="errorMessage || getErrors() || (hint() || helperText() | translate)"
    [errorId]="name() + '-error'"
  />
} @else if (hint() || helperText()) {
  <p [class]="theme.hint[...]">{{ hint() || helperText() | translate }}</p>
}
```

- Files: `src/lib/components/form-elements/{checkbox,radio,date-picker,time-picker,input-field,password-field,text-area,file-input,multi-input}/*.component.html`
- The `@if (getErrors(container))` keep-alive stubs in input-field/text-area/multi-input were kept: they already existed at `dca66835` alongside the error block (an earlier removal of mine was reverted to preserve that).
- The 8 inline `aria-describedby` bindings went back from `error() && inCrudField ? name() + '-error' : null` (a9292c03) to `error() ? name() + '-error' : null` (the `dca66835`/`range` living-reference form). Rationale: standalone in error the element renders the id itself; wrapped, the crud-field renders the same id (`crud-field.component.html` `@if (error())` → `<ngx-decaf-field-error [errorId]="name() + '-error'">`), so the reference resolves in both situations and never dangles in real DOM.

### Component classes

- Same 9 `.component.ts`: re-added the `DcfFieldErrorComponent` import and `imports` entry exactly as at `dca66835`.
- `input-field.component.ts`: `describedBy` computed drops the `&& this.inCrudField` guard (comment updated).
- `date-picker.component.ts`: the flatpickr attributes sync uses `const describedBy = this.error() ? ...` again, with a comment stating why the id exists in both hosting modes.

### file-input — DECISION FLAGGED FOR REVIEW

`file-input.component.html` never carried `aria-invalid`/`aria-describedby` (not at `dca66835`, not at HEAD; `a9292c03` had skipped it), although the task's verified facts claimed all 9 bound it. I ADDED the pair (`[attr.aria-invalid]="error() ? true : null"`, `[attr.aria-describedby]="error() ? name() + '-error' : null"`) to both `<input type="file">` branches — decided vs leaving it without bindings (pure `dca66835` parity): the task's goal states a standalone element in error must point `aria-describedby` at its own error element, and the a11y contract in `decaf-angular-component` requires the pair. If pure upstream parity is preferred instead, removing the two lines per branch restores it.

### Specs (regression tests, all green)

Each of the 9 `*.component.spec.ts` now proves, per the task contract:

1. **standalone + error**: exactly ONE `ngx-decaf-field-error` renders, it carries `id="<name>-error"` (checkbox `agree-error`, radio `plan-error`, date-picker `dob-error`, time-picker `meeting-time-error`, password `password-error`, text-area `bio-error`, file-input `upload-error`, input-field `email-error`, multi-input `tags-error`), the error text shows, every `aria-describedby` in the DOM references the id, and no reference dangles.
2. **inside a crud-field host** (`TestBed.resetTestingModule()` + `{ provide: DCF_CRUD_FIELD_HOST, useValue: {} }`, same pattern as the select/range reference specs): the element renders NO own error and still points `aria-describedby` at `<name>-error`.
3. **no error**: hint shows, no error element renders.

Also updated (tests `fdedd630`/`a9292c03` had flipped): the hint-vs-error slot tests (input-field combine test restored to expecting the error id appended, text-area/multi-input/input-field theme-slot tests assert the error element replaces the hint slot when invalid). New assertions select ids with the attribute selector `[id="..."]` instead of `#id` — see Difficulties.

### Docs

- The 9 elements' `README.md` restored to the `dca66835` text, which states the restored behavior ("While `error() && !inCrudField` the shared `ngx-decaf-field-error` renders the message ... Inside a CRUD field the message belongs to `ngx-decaf-crud-field`").
- `src/lib/directives/form-field/form-field.directive.ts`: JSDoc of `inCrudField` corrected (it documented the removed behavior as permanent). Comment-only change — scope note: the task allowed `form-field/**` for a shared helper; no helper was needed, only the stale comment was fixed. DECISION FLAGGED FOR REVIEW.
- `src/app/forms/FormElementsUnwrappedForm.ts`: stale `@summary` ("this page exists to expose that gap") updated — every element now draws its own error; no structural change, no extra required fields needed.

### Stories

None touched: no story of the 9 elements documents an error state (`fdedd630`/`a9292c03` changed no story either), so the "only where a story shows the error state" rule resolves to nothing.

## Browser validation

URL: `http://localhost:8110/features/form-elements` (existing `npm start` server on 8110, live-reloaded). Exact actions: click `Create` in the "Unwrapped (direct element tags)" section with required fields empty, then click `Create` in the "Wrapped (ngx-decaf-crud-field)" section.

Result (2 independent runs, consistent):

- Unwrapped section: 8 `ngx-decaf-field-error` elements ("* This field is required." — text, number, email, text-area, select, checkbox, date-picker, time-picker), each with the correct `<name>-error` id and matching `aria-describedby` references. Section duplicate ids: 0. Console errors: 0.
- Wrapped section: 7 wrapper errors, one per invalid field, one error per field, helpers preserved, no own element errors. Section duplicate ids: 0. Console errors: 0.
- Screenshots (section shots, tall viewport because `ion-content` scrolls internally):
  - [unwrapped-errors-after.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/form-elements-own-error-shots/unwrapped-errors-after.png)
  - [wrapped-errors-after.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/form-elements-own-error-shots/wrapped-errors-after.png)

Expected deviations:

- **Radio shows no error in either section**: the pre-existing "CREATE parity" effect (`radio.component.ts`, present at `dca66835`) auto-selects the first option on CREATE, so the control is born valid. DECISION FLAGGED FOR REVIEW — the task expected radio to show an error; it cannot while auto-selection stands (checkbox only shows one because its options-based auto-select does not apply to boolean mode).
- **Page-wide duplicate ids** (`text-error`, `number-error`, ... ) exist across the two sections because both forms use identical property names; this is pre-existing (the wrapped and unwrapped `select-error` already collided at HEAD, since `select` kept its own block). Per-section duplicates are 0, and the never-two-same-id-in-one-field rule holds. Flagged for owner awareness.

## Difficulties

- **jsdom/nwsapi selector quirk**: `element.querySelector('#id')` returned `null` for an id that demonstrably existed inside that element's subtree (verified: `[id="..."]` and `ownerDocument.querySelector('#id')` both matched; char codes clean ASCII). New assertions use `[id="..."]` attribute selectors, which are equivalent and robust. Pre-existing `#volume-error`-style `toBeNull()` assertions elsewhere were left alone.
- **date-picker aria**: the `aria-invalid`/`aria-describedby` attrs reach the DOM through the flatpickr attribute-sync path in the `.ts`, asynchronously — the date-picker specs `await settlePicker()` before asserting.
- **Full-page screenshots**: `ion-content` owns the scroll, so `fullPage` captures only the visible region; the shots are per-section element screenshots from a 3400px-tall viewport.
- A `ng serve --port=4300` process and a new untracked `workdocs/ai/reports/failing-tests-fix-2026-12-11.md` appeared during the session — not mine, not touched.

## Quality gates (one heavy job at a time; card edit stashed only for gates 4 and 6, popped immediately after each, byte-identical restore verified against a saved copy)

1. `npm run lint` — **FAIL (pre-existing, not mine)**: the only failing "file" is the generated prebundle `.angular/cache/21.2.31/for-angular-app/vite/deps/@decaf-ts_as-graph_shared.js` (22 errors), created 10:51, hours before this session; every source file reports `errorCount: 0`, including all 37 files this task changed. `.angular` is read-only per project config, so I left it.
2. `npx tsc -p tsconfig.app.json --noEmit` — PASS (exit 0)
3. `npx tsc -p tsconfig.spec.json --noEmit` — PASS (exit 0)
4. `npm run test:fast` — PASS (428 files, 6645 tests, 1 skipped) — run with `card.component.ts` stashed (owner's uncommitted edit breaks card specs/build per the task brief); the gantt spec ran (66 tests) and PASSED in this run — I did not edit anything under `src/gantt` (BUG-11-12-2026-07 did not reproduce here; per L-265 a single passing run is not proof it is gone).
5. `npm run test:app` — PASS (58 files, 363 tests)
6. `npm run build:lib` — PASS (31.6 s) — with `card.component.ts` stashed; `dist/lib` regenerated healthy, owner's edit restored byte-for-byte right after.
7. `npm run storybook:build` — PASS

STATUS: DONE
