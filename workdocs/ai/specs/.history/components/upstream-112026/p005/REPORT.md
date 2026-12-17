# Upstream fixes port report

## Commit review

| Upstream SHA | Status | Local result and evidence |
| --- | --- | --- |
| `a7e15f2` | applied | Checkbox group payloads now stay arrays; checked options seed groups. Specs: `checkbox group payload shape`, `seeds an uninitialized checkbox group from checked options`. `NgxFormService.ts:564`, `crud-field.component.ts:190`, `NgxFormService.spec.ts:277`, `crud-field.component.spec.ts:252`. |
| `65f3625` | covered | Safe Angular bindings already protect modal and card content; empty-state search term is escaped; SVG allowlist exists; tooltip uses text nodes. Specs: `C19`, `C4a`, `C4b`, `review-1`, tooltip XSS regression, media SVG sanitizer cases. `empty-state.component.spec.ts:128`, `modal.component.spec.ts:204`, `tooltip.directive.spec.ts:100`, `media.service.ts:574`. |
| `80a98fc` | covered | Raw modal strings stay under Angular sanitization; local modal accepts `SafeHtml` but not raw `HTMLElement`. Model-renderer hidden-anchor behavior has no local counterpart; local renderer is a dynamic outlet. `modal.component.spec.ts:204`, `renderer.component.html:1`. |
| `1aedc9c` | covered | Local `NgxMediaService` already uses an SVG element/attribute allowlist and rejects external hrefs. Specs cover raw/fetched SVG attacks. `media.service.ts:574`, `media.service.spec.ts:310`. |
| `dcd1ac2` | covered | Security probes map to local empty-state, media, modal, file-upload, tooltip specs. Barcode probe is outside this `src/lib` port. `empty-state.component.spec.ts:128`, `file-upload.component.spec.ts:756`, `media.service.spec.ts:310`. |
| `fb0add6` | covered | Modal strings are sanitized; callers can explicitly pass trusted `SafeHtml`. Specs lock both paths. `modal.component.spec.ts:204`, `modal.component.spec.ts:215`. |
| `f2973fa` | covered | Search interpolation escapes terms; table rich markup remains on Angular's default sanitizer. CRUD-field/list-item display differs locally and uses safe interpolation. `list.component.ts:395`, `table.component.html:73`, `empty-state.component.spec.ts:128`. |
| `379c689` | applied | Added combobox/listbox semantics and keyboard navigation. Only cells with handlers get button semantics; plain cells stay table cells, while nested links retain native keyboard activation and trigger READ once. Dropzone and modal-confirm labels already match local semantics. Specs: filter combobox, table `C29`/`C30`, file-upload group, modal-confirm. `filter.component.html:73`, `filter.component.spec.ts:503`, `table.component.spec.ts:622`, `file-upload.component.spec.ts:371`. |
| `057a3aa` | covered | Pointer activation and READ fallback already apply to local table data cells; keyboard behavior is added under `C30`. `table.component.html:84`, `table.component.spec.ts:622`. |
| `e405efc` | applied | SVG directive now loads local `.svg` assets only; rejects remote, protocol-relative, traversal and backslash paths. Session RAM adapter and Axios override files do not exist locally. `svg.directive.ts:42`, `svg.directive.spec.ts:71`. |
| `34e5074` | not applicable | Local specs already use Vitest; no Jest migration remains. `filter.component.spec.ts:1`. |
| `f80dc67` | covered | Checkbox inputs use generated unique IDs; list items use local resolved/generated IDs. Upstream path-index ID scheme is absent. `checkbox.component.html:33`, `list-item.component.html:6`. |
| `0d10f05` | applied | Added loading status announcements and current-step semantics; local file-upload, filter and table probes cover their matching controls. `empty-state.component.html:1`, `fieldset.component.html:249`, `crud-wizard.component.html:21`. |
| `71283ba` | applied | Filter input now acts as a labelled combobox with listbox options, active descendant, arrows, Home/End, Escape and Enter. Existing `search_label`, `no_suggestions`, and `remove` keys exist in both locales. `filter.component.ts:595`, `filter.component.spec.ts:503`. |
| `2b96402` | applied | Table cells support keyboard READ activation; CRUD wizard marks the active step; empty-state/fieldset loading is announced. Modal already uses accessible `DcfSpinner`. `table.component.html:70`, `crud-wizard.component.spec.ts:71`, `empty-state.component.spec.ts:50`. |
| `3d298d7` | covered | File drop target is a named group with a real child button; modal-confirm input and button reference its message. No local cron-builder exists under `src/lib`. `file-upload.component.html:26`, `modal-confirm.component.html:40`. |
| `d6b9d64` | applied | File-upload error copy now uses darker error text in light mode and readable dark-mode tokens. Modal's old Ionic error selector has no active local equivalent. Spec checks theme classes. `file-upload.component.scss:27`, `theme.ts:139`, `file-upload.component.spec.ts:1000`. |
| `cf43d56` | not applicable | Local card/filter styles were rebuilt; duplicate card binding and empty prefers-color blocks are absent. Upstream stepped-form is replaced by the local CRUD wizard. `filter.component.scss:1`, `crud-wizard.component.html:1`. |
| `174ec8a` | covered | Model-builder labels already resolve through translation keys in English and Portuguese; added catalog coverage test. `model-builder.component.html:1`, `model-builder.component.spec.ts:64`. |
| `0cf7332` | not applicable | Local list-item stylesheet has no active responsive media rules; upstream legacy CSS survives only in comments. `list-item.component.scss:51`. |
| `f6db66a` | covered | Added local test ensuring every static model-builder translation leaf exists in both catalogs. `model-builder.component.spec.ts:64`. |
| `a43961a` | applied | Added nested table demo labels to English and Portuguese; spec checks all five labels. `en.json:885`, `pt.json:885`, `table.component.spec.ts:121`. |
| `c056e6d` | applied | Pagination controls use `--dcf-size-touch`; spec host sets the token and confirms both computed dimensions are present. `pagination.component.scss:23`, `pagination.component.spec.ts:550`. |
| `ee8e82a` | covered | Explicit `required: false` is filtered before validator creation; regression spec already exists. `NgxFormService.ts:739`, `NgxFormService.spec.ts:309`. |

## Changed files

- `NgxFormService.ts`, `NgxFormService.spec.ts`, `interfaces.ts`
- `crud-field.component.ts`, `crud-field.component.spec.ts`, `crud-field README`, `checkbox README`
- `filter.component.ts`, `filter.component.html`, `filter.component.spec.ts`, `filter README`
- `table.component.ts`, `table.component.html`, `table.component.spec.ts`, `table README`
- `pagination.component.scss`, `pagination.component.spec.ts`
- `crud-wizard.component.html`, `crud-wizard.component.spec.ts`, `crud-wizard README`
- `empty-state.component.html`, `empty-state.component.spec.ts`, `empty-state README`
- `fieldset.component.html`, `fieldset.component.spec.ts`, `fieldset README`
- `file-upload.component.scss`, `file-upload.component.spec.ts`, `file-upload theme`, `file-upload README`
- `svg.directive.ts`, `svg.directive.spec.ts`, `SVG directive README`, `tooltip.directive.spec.ts`
- `model-builder.component.spec.ts`, `en.json`, `pt.json`

## Gates

- Security batch: 4 specs, 57 tests passed.
- Accessibility batch: 8 specs, 191 tests passed.
- Final touched-spec gate: 12 specs, 248 tests passed.
- `npm run build:lib`: passed.
- `npm run build:lib-css`: passed; generated asset files restored after the gate.
- Storybook build to `/tmp/angular-storybook-p005-fWHI09`: passed. Webpack printed React `useSyncExternalStore` export warnings.
- `npx prettier --check` on touched `.ts`/`.html`: passed.
- No orphan `ng test` process. No commit or remote Git action.

## Review flags and browser checks

DECISION FLAGGED FOR REVIEW: the SVG directive now rejects remote SVG URLs. Confirm consumers use local asset paths.

Owner should check filter keyboard use at desktop and mobile widths, table keyboard focus/READ behavior, pagination target size, file-upload error contrast in light/dark themes, and local SVG rendering in the browser.

## Follow-up: translation-pipe regression

Loading status labels in empty-state and fieldset no longer use the event-subscribing `translate` pipe. Each reads `NgxTranslateService.instant()` synchronously and falls back to `Loading` if a host supplies a partial translation mock. Status role, busy state, and accessible name assertions remain. No Kanban or app test mocks changed. `empty-state.component.ts:46`, `fieldset.component.ts:174`, `empty-state.component.spec.ts:50`, `fieldset.component.spec.ts:611`.

Requested isolated reruns passed: `kanban-board spec` 66/66, `kanban-column spec` 5/5, `NoOperationDemoModel spec` 5/5.

Requested full suite ran once with `--exclude='**/bundle-wall.spec.ts'`: **not green**. 267 test files passed, 13 failed; 4,712 tests passed, 16 failed, 1 skipped, 1 todo. Both Kanban files passed. The NoOperation test failed only in the full run because its create page lacked the expected CRUD form; it passed alone and no longer reported a `subscribe` error. Other full-suite failures included worker-timeout/DOM failures in unrelated suites, including fieldset C25. See the run output for exact failures.

Follow-up gates: `npm run build:lib` passed. `npx prettier --check` passed on the six touched `.ts`/`.html` files.

## Follow-up: table/filter/pagination review round

Table cells keep native cell semantics. Cells with a handler alone receive `role="button"`, `tabindex="0"`, and a text name; only their own Enter/Space events activate the handler. Nested interactive descendants do not double-activate. Plain cells stay out of the tab order; a nested link's native keyboard click still reaches the READ fallback once. C29/C30 cover the semantics and activation. `table.component.html:72`, `table.component.ts:341`, `table.component.spec.ts:593`.

Filter `aria-expanded`, active-descendant, and the visible listbox state now share the open-state condition; active-descendant also requires a rendered option. Regression spec covers open via arrow navigation and close while stale options remain. `filter.component.ts:302`, `filter.component.html:75`, `filter.component.spec.ts:535`.

Pagination spec sets `--dcf-size-touch` on the test host and verifies the computed width and height declarations are present; jsdom leaves custom-property resolution unevaluated. `pagination.component.spec.ts:550`.

- Review-round isolated specs, one at a time: table 18/18 passed; filter 30/30 passed; pagination 23/23 passed.
- Full suite was not run in this round per the explicit instruction that the orchestrator runs it.
- `npm run build:lib`: passed.
- `npx prettier --check` on changed `.ts`/`.html` files: passed.
- No orphan `ng test` process. No commit or remote Git action.
