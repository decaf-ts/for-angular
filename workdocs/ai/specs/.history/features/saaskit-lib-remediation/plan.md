# lib remediation (security + a11y findings, @decaf-ts/for-angular)

## Problem

`src/lib` of @decaf-ts/for-angular carries 25 audited defects: 6 security (P1: `NgxMediaService.loadSvg` claims "sanitizing" but injects fetched markup raw through `bypassSecurityTrustHtml` + `target.innerHTML` with no sanitizer; P2: confirm codes from `Math.random`, CWE-338) and 19 a11y (P1: form errors never announced/associated; multi-select options as bare divs with no option semantics or arrow keys). A11y defects break screen-reader and keyboard users; the security defects repeat injection classes already proven exploitable in the sibling library. Separately, the component test suite is broken at baseline: two spec files fail TypeScript compilation (`model.directive.spec.ts:501`, `renderable-component.directive.spec.ts:15`), so `npm test` exits 1 before any remediation starts — remediation without a green baseline cannot prove non-regression.

Evidence: `workdocs/ai/analisys/security-analysis-src-lib.md` (S1-S6) and `workdocs/ai/analisys/a11y-analysis-src-lib.md` (A1-A19), both produced 2026-10-04 by delegated security-expert and frontend-expert agents against `refs1_engineBugFixes`.

After this ships: fetched SVG is allowlist-sanitized at the service, confirm codes are crypto-random, form errors are announced and associated, the multi-select is an operable listbox, no focusable element is aria-hidden, both text-contrast failures pass AA, and the whole suite is green — no test that passes today regresses.

## Flow

Reuses the sibling library's proven patterns (ngx-decaf/for-angular, same engineering org): the allowlist SVG sanitizer (`NgxMediaService.sanitizeSvg`, commit `b12c357`), the SafeHtml trust-gate contract, error elements with `role="alert"` + `aria-describedby` on the control, native buttons without custom key handlers, `role="status"` on loading containers, and media queries via Sass interpolation.

1. broken specs -> `model.directive.spec.ts`, `renderable-component.directive.spec.ts` (exist) - fix the two TS compile errors, restore `npm test` exit 0
2. user-fetched SVG -> `NgxMediaService.loadSvg` (`src/lib/services/media/media.service.ts:540-573`, exists) - allowlist sanitizer ported from decaf, fail-closed, strips `style`/breakout elements/`formaction`, scheme-checked hrefs
3. `DcfSafeHtmlPipe` (`src/lib/pipes/safe-html/safe-html.pipe.ts`, exists) - trust-gate contract documented in JSDoc; audit spec extended to lock it (bypass stays: documented trust gate, decaf pattern)
4. `generateRandomValue` (`src/lib/utils/helpers.ts:334-344`, exists) -> Web Crypto; `modal-confirm.component.ts` consumers unchanged
5. `error.component.html` + `crud-field.component.html` (exist) - error gains `role="alert"` + `id`; controls gain `aria-invalid`/`aria-describedby` while an error renders
6. `multi-select.component.html` (exists) - options become `role="option"` + `aria-selected`; combobox keyboard model on the input
7. `loading.component.html` (exists) - focus-trap divs lose the `tabindex="0"`+`aria-hidden="true"` conflict; Space activation added
8. `model-builder` toggle named, `pagination` disabled becomes a real disabled state, drag-reorder gains ArrowUp/Down on the handle
9. contrast: `list-item.component.html:69` + model-builder (:174, :687) - text colors to AA-passing values
10. P3 security: console.log cleanup (list.directive, model.directive, page.component, NgxRenderingEngine), search term escaped before `{0}` interpolation

## Impact

| Front | What changes |
| --- | --- |
| domain | `NgxMediaService` SVG output is the allowlisted subset: `style`, `iframe`/`embed`/`object`/`meta`, `formaction` die; sprites keep rendering (sprite-preservation test ports from decaf) |
| domain | `generateRandomValue` returns crypto-random values; signature unchanged, consumers untouched |
| domain | error.component contract: error text carries `role="alert"` + `id`; controls carry `aria-invalid`/`aria-describedby` only while an error renders |
| domain | multi-select options keyboard-operable (Arrow/Home/End/Escape, Enter selects) - new interaction, previously mouse-only |
| domain | loading backdrop gains Space activation; drag-reorder gains a keyboard path; mouse behaviour unchanged |
| domain | 2 text colors change to AA-passing values (visual change, intended) |
| domain | 2 spec files fixed (compile errors) - those suites start running, so new failures there are possible and are part of this spec's work |
| stored data | localStorage snapshots remain by design (assumption logged); content unchanged |

## Relations

None - no stored-data shape change

## Surface

None - no HTTP routes; DOM/TS API changes listed in Impact and Landing

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| SVG allowlist sanitizer in `NgxMediaService` | allowlist sets (14 tags, ~55 attrs) ported verbatim from decaf `b12c357`; fail-closed on parse error; `style`, breakout elements, `formaction` die by default | denylist: aged badly in decaf (style/iframe/embed/meta broke out of the namespace on innerHTML re-parse) |
| confirm codes via Web Crypto | `crypto.getRandomValues(new Uint32Array(1))[0]` in `generateRandomValue`; same signature | Math.random (CWE-338); uuid lib (new dependency) |
| error contract | error element `role="alert"` + `id="<path>-error"`; control `aria-invalid="true"` + `aria-describedby="<path>-error"` only while error renders; no error -> attributes absent | bare text with no association (today); always-on live region |
| multi-select listbox | input `role="combobox"` + `aria-expanded` + `aria-controls` + `aria-activedescendant` (active option in state); options `role="option"` + `aria-selected`; Arrow/Home/End/Escape; Enter selects; Space must NOT double-fire (native input semantics, no custom Space handler) | bare divs (today); ion-select rewrite (out of proportion) |
| drag-reorder keyboard | ArrowUp/Down on the focused handle button moves the item (handle gets `aria-label` "Reorder <item>"); drag unchanged | drag-only (today); Alt+arrows (conflicts with screen-reader commands) |
| contrast fix | the two failing text colors move to AA-passing values (>= 4.5:1, verified by computed contrast in the spec) | large-text exemption (the affected text is not large text) |

- Nothing else in this change is hard to reverse

## Criteria

### S1: Baseline repaired and recorded (P1)

The suite is broken before any remediation; fixing it is the first slice.

**Acceptance Criteria

1. WHEN the two broken spec files are repaired THEN `npm test` SHALL exit 0 with the same tests they contained still running (repaired, not deleted or skipped).
2. The system SHALL record `npm test`, `npm run lint` and `npm run build:lib` results of the repaired tree as `baseline.txt` in the spec folder before the first remediation edit.

**Independent test:** `npm test` exit 0 on the repaired tree.

### S2: Security P1/P2 (P1)

**Acceptance Criteria**

4. WHEN SVG text is fetched with `<script>`, `<style>`, `<foreignObject>`, `on*` attributes, `javascript:`/`data:` hrefs (including obfuscated), `iframe`/`embed`/`object`/`meta` breakout elements, or `formaction` THEN the injected DOM SHALL contain none of them and SHALL keep the structural elements (7 hostile members, table-driven) (S1).
5. WHEN the tabler-style sprite (`svg > defs > linearGradient > stop`, `symbol > path`, `use`) is fetched THEN the output SHALL preserve every element and attribute of the input (S1).
6. WHEN SVG text is unparseable THEN the target SHALL stay empty and the service SHALL NOT throw (S1).
7. `generateRandomValue` SHALL draw from `crypto.getRandomValues`; the module SHALL NOT reference `Math.random` (S3).
8. The safe-html pipe JSDoc SHALL document the trust contract (developer-controlled markup only; trusted content as `SafeHtml`), and the audit spec SHALL assert the pipe still bypasses with the documented contract (S2).
9. The S4-S7 tests SHALL fail against the pre-fix production code where the underlying defect exists at baseline (red-before-green recorded in REPORT.md).

**Independent test:** port the decaf NgxMediaService.spec hostile table; run it red before the port lands.

### S3: Security P3 (P3)

**Acceptance Criteria**

10. The named debug `console.log` sites (list.directive, model.directive, page.component, NgxRenderingEngine) SHALL be removed; no test asserts on their output.
11. WHEN the search value contains HTML THEN the term SHALL be HTML-escaped before `{0}` interpolation in list.component and empty-state.component, and the rendered text SHALL show the characters literally (AC of the decaf F1 pattern, without the bypass since none exists here).

**Independent test:** list spec renders a term with `<img>` and asserts it renders as text.

### S4: Form errors announced and associated (P1)

**Acceptance Criteria**

12. WHEN a field shows a validation error THEN the error element SHALL have `role="alert"` and `id="<path>-error"`, and the control SHALL have `aria-invalid="true"` and `aria-describedby="<path>-error"` (A1).
13. WHEN the error clears THEN the control SHALL NOT carry `aria-invalid="true"` nor the `aria-describedby` reference (A1).
14. Multi-select option `i` SHALL carry `role="option"`, `aria-selected` reflecting the active option, and `id="<uid>-option-<i>"` referenced by `aria-activedescendant` on the combobox input (A2).

**Independent test:** crud-field spec with an invalid required field asserts the alert and the described-by link.

### S5: Multi-select keyboard model (P1)

**Acceptance Criteria**

15. WHEN ArrowDown/ArrowUp is pressed THEN the active option SHALL move with wrap-around; WHEN Home/End is pressed THEN the first/last option SHALL become active; WHEN Escape is pressed THEN the list SHALL close and focus SHALL return to the input (5 key members, table-driven) (A2).
16. WHEN Enter is pressed with an active option THEN the option SHALL be selected exactly once through the same path as click (A2).

**Independent test:** multi-select spec walks the options by keyboard.

### S6: Loading, focus traps, Space activation (P2)

**Acceptance Criteria**

17. The focus-trap divs in loading.component SHALL NOT carry both `tabindex="0"` and `aria-hidden="true"`; the loading container SHALL have `role="status"` + `aria-busy` with a visually-hidden translated text (A5).
18. The loading backdrop action SHALL activate on Space AND Enter (A4).
19. Filter options SHALL activate on Space as well as Enter (A4).

**Independent test:** loading spec asserts role=status and Space activation; filter spec asserts Space select.

### S7: Pagination, toggle, drag-reorder (P2)

**Acceptance Criteria**

20. Pagination disabled items SHALL use the native `disabled` (or `aria-disabled` + non-focusable) instead of a CSS-only class; active page keeps `aria-current="page"` if present (A6).
21. The model-builder expand toggle SHALL carry an accessible name and `aria-expanded` (A3).
22. WHEN ArrowUp/ArrowDown is pressed on a focused reorder handle THEN the item SHALL move and focus SHALL follow it; drag behaviour SHALL be unchanged (A8).

**Independent test:** model-builder spec asserts the toggle's name and aria-expanded; drag-reorder spec asserts ArrowUp/Down move + focus follow.

### S8: Contrast (P2)

**Acceptance Criteria**

23. The two failing text colors (`list-item.component.html:69`; model-builder :174, :687) SHALL change to values with computed contrast >= 4.5:1, asserted in a spec that computes WCAG relative luminance (A-contrast).

**Independent test:** contrast computation spec on the new token values.

### S9: No behaviour regression (P1)

**Acceptance Criteria**

24. WHEN the final full gate runs THEN `npm test`, `npm run lint`, `npm run build:lib` SHALL match the S1 `baseline.txt` exit statuses, with no test that passed at baseline now failing, removed or skipped (test-name diff, `(N ms)`/timing suffixes normalized).
25. IF a baseline test fails for a pre-existing environment reason (documented in baseline.txt) THEN the final gate SHALL show the same failure only.

**Independent test:** diff of baseline and final test-name lists.

## Out of scope

| Excluded | Why |
| --- | --- |
| localStorage cleartext snapshot redesign | design decision (RAM adapter contract); flagged in the analysis, owner to decide separately |
| app-level findings (`src/app`, index.html viewport) | analysis scope was src/lib only |
| Storybook-coverage items | tracked separately (same directive as the decaf report) |
| viewport/user-scaling | app-level |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Base for the work | current `refs1_engineBugFixes` checkout | no branch switch requested | n |
| The 2 broken specs are repaired, not deleted | fix TS errors (Type<unknown> mismatches) | deleting them would hide regressions in model/renderable directives | n |
| `Math.random` module has no other consumers relying on predictability | none found in analysis; builder re-greps | assumption | n |
| console.log removal sites match the analysis list exactly | yes, `grep -rn console.log src/lib` bounded to the 5 named sites | avoids scope creep | n |
| New i18n keys (Loading, Reorder) go in both en/pt of this repo's i18n | follows repo i18n pattern | consistency | n |
| S9 baseline tolerance | pre-existing environment failures documented in baseline.txt only | honest gate | n |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen crud-field | error state announced/associated | AC 12, 13 |
| screen multi-select | option semantics + keyboard | AC 14-16 |
| screen loading | status announced; no hidden-focusable; Space | AC 17, 18 |
| screen filter | Space activation | AC 19 |
| screen pagination | disabled semantics | AC 20 |
| screen model-builder | toggle named; contrast | AC 21, 23 |
| screen drag-reorder | keyboard path | AC 22 |
| SVG consumers | allowlisted output | AC 4-6 |
| modal-confirm | crypto codes | AC 7 |

## Sources

- `workdocs/ai/analisys/security-analysis-src-lib.md` (S1-S6) - security findings with file:line and flows
- `workdocs/ai/analisys/a11y-analysis-src-lib.md` (A1-A19) - a11y findings with file:line, WCAG criteria, computed contrast
- decaf-ts/for-angular proven patterns - `NgxMediaService.sanitizeSvg` allowlist (`b12c357`), error contract, native-button lessons
