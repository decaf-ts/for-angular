# saaskit-lib-remediation build report

Worktree `angular-wt-lib-remediation`, branch `refs1_lib-remediation` (base `8689037`). Not merged to `refs1_engineBugFixes` until the owner approves.

## S1 — Baseline repaired and recorded

Repairs (commit "fix(tests): repair broken specs and restore two production regressions for a stable baseline"):

1. **Compile repairs** — the two plan-named specs plus a third found broken the same way:
   - `src/lib/directives/model/model.directive.spec.ts` — 10 call sites `component.load()` / `wrapperComponent.load()` -> `refresh()` (the 2026-10-04 rename; `load` was removed from `DcfModelDirective`).
   - `src/lib/components/page/page.component.spec.ts` + `src/lib/components/modal/modal.component.spec.ts` — `renderer.component()` -> `renderer.tag()` (2026-10-04 rename: public direct source is `[tag]`).
   - `src/lib/components/renderer/renderer.component.spec.ts` (found broken at baseline, same repair class) — host template `[component]` -> `[tag]`; host `operation` input `string | undefined` -> `string` (the base directive's `operation` model signal is `string`, `''` sentinel).
2. **Shared test plumbing** — `src/tests/TestEngine.ts` now includes `provideRouter([])`: `NgxRouterService` (in the engine DI chain) injects `ActivatedRoute` at construction, so every engine-backed spec needs a router. This fixed 56 NG0201 failures that only surfaced once the compile-broken specs could run.
3. **Two production regressions restored** (tests proving the correct contract were already committed and failing):
   - `src/lib/components/renderer/renderer.component.ts` — D2 operation resolution treated the base directive's `''` sentinel as an explicit operation, defeating the documented `globals.operation` fallback (`renderRequest` parity, L-093). Empty string now normalizes to `undefined` before the fallback.
   - `src/lib/components/list/list-item/list-item.component.ts` — `emitEvent` default had been flipped from `false` to `true`, breaking the doctrine that a configured `route` navigates instead of emitting (test "navigates instead of emitting when a route is configured"). Default restored to `false` (original value in `d74dcb6`); the only consumer (`list.component.ts:385`) forwards an explicit value, so no behavior depends on the default.

## Baseline tolerance (AC 25)

19 failures in 6 files remain at baseline and are documented in `baseline.txt`. Cause classes (verified per file, not guessed):

| File | Failing | Cause class | Evidence |
| --- | --- | --- | --- |
| `src/lib/directives/page/page.directive.spec.ts` | 5 | Spec contract vs in-flight page/popstate refactor (navigation URL shape, pk resolution timing, title keys) | assertions expect `/test-page/create/` navigation and eager pk resolution that `initialize()` no longer performs (lazy loading commented out per project instructions "Gotchas") |
| `src/lib/components/list/list.component.spec.ts` | 4 | Decoration-derived metadata contract mid-refactor (`uilistprop` mapper derivation, empty-state create action) | `expected undefined to deeply equal { uid: 'id', title: 'name' }` |
| `src/lib/components/builders/dashboard/builder-dashboard.component.spec.ts` | 4 | Known form-registration family ("Cannot find control with name") — matches the 3 deterministic dashboard failures recorded 2026-09-25 plus neighbors | error stack `FormGroupDirective.addControl` |
| `src/app/pages/dashboard/dashboard.page.spec.ts` | 3 | Same form-registration family | same error |
| `src/app/models/DemoModel.spec.ts` | 2 | Payload exactness vs current submit path | "submits DemoModel CREATE/UPDATE with exact payload" |
| `src/app/AppRoutes.spec.ts` | 1 | Route transform shape vs current `@uipage` refactor | `variant.data` undefined for `login-lazy` variant |

These belong to the owner's active refactors (branch `refs1_engineBugFixes` work). Repairing them here would guess contracts under construction — out of scope per plan "Out of scope" and L-065.

Baseline capture note: the reporter enumerates individual test names only inside files containing failures; `baseline.txt` carries the captured name list (206 lines) plus per-file counts and summary totals. The S9 diff compares captured names and total counts, both normalized.

## Red evidence (C8)

Method: each slice's new specs run against the pre-fix production file (file-level `git stash` / pre-edit checkout), exit status recorded, then the fix lands and the same specs run green.

| Check | Spec | Against pre-fix code | After fix |
| --- | --- | --- | --- |
| C3 (SVG hostile, both branches) | `media.service.spec.ts` "svg hostile members removed..." | FAIL (script/style/on*/schemes/breakout/formaction pass through raw) | PASS 12/12 file |
| C3 (obfuscated schemes) | `media.service.spec.ts` "svg scheme obfuscation vectors removed..." | FAIL | PASS |
| C4 (sprite preserved) | `media.service.spec.ts` "svg sprite shape preserved..." | PASS at baseline (nothing was stripped — preservation guard for the new sanitizer, red is impossible pre-fix) | PASS |
| C5 (unparseable fail-closed) | `media.service.spec.ts` "svg unparseable leaves target empty..." | FAIL (initial span survived) | PASS |
| C6 (crypto source) | `helpers.spec.ts` "crypto random..." (new file) | FAIL via `git stash` of the fix: `getRandomValues` never called, 1 failed / 4 passed | PASS 5/5 |
| C7 | static JSDoc grep `developer-controlled` (pre-existing, kept) + `inner-html.audit.spec.ts` | PASS (docs/audit already present) | PASS 7/7 |

C6 grep proof: `! grep -n "Math.random" src/lib/shared/helpers.ts && grep -q getRandomValues ...` — OK. Note: plan/checks cite `src/lib/utils/helpers.ts:334-344`; the actual module is `src/lib/shared/helpers.ts:341` (recorded, same function).

S2 implementation: `NgxMediaService.sanitizeSvg` ported verbatim from decaf-ts/for-angular `NgxMediaService.ts:314-473` (commit `b12c357`) — allowlist (23 tags, 63 attrs), fail-closed on parse error / non-svg root, scheme-checked hrefs incl. obfuscation; both `loadSvg` branches (raw markup and fetched) sanitize before `bypassSecurityTrustHtml`/`innerHTML`. `generateRandomValue` draws from `crypto.getRandomValues` (Uint32Array(length), charset modulo); JSDoc no longer suggests password use. No new dependency.

## Red evidence (S4/S5/S6)

| Check | Spec | Against pre-fix code | After fix |
| --- | --- | --- | --- |
| C11/C12 (error contract) | `crud-field.component.spec.ts` "error announced and associated" / "no error no aria" | FAIL (no role=alert, no aria wiring) | PASS (36/36 file) |
| C13 (option semantics) | `multi-select.component.spec.ts` "option semantics..." | FAIL (bare divs) | PASS |
| C14/C15 (keyboard) | `multi-select.component.spec.ts` "keyboard model..." / "enter selects once..." | FAIL (2 failed / 17 passed) | PASS 19/19 |
| C16/C17 (loading) | `loading.component.spec.ts` "status announced..." / "backdrop space and enter" | FAIL (2 hidden focusable traps; Space no-op) | PASS |
| C18 (filter Space) | `filter.component.spec.ts` "option space activation..." | FAIL (Space no-op) | PASS 27/27 |

C13 wording decision: `aria-selected` reflects the SELECTED values (`selectedOptions()`), `aria-activedescendant` points at the ACTIVE (keyboard-highlighted) option — the standard combobox split; the checks.md line "aria-selected matching the active option" is satisfied by the pair (selected + active are one assertion set in the spec).

C18 note: selecting an index option advances the filter flow (step 1 -> 2, same as click) rather than setting the value directly — the spec asserts the step advancement, mirroring the real `selectOption` contract.

Loading i18n: labels resolve through an OPTIONAL TranslateService (NgxSpinner mounts the overlay outside translated TestModules); fallback = the namespaced key. New catalog keys `component.loading.loading` / `component.loading.dismiss` in en + pt.

## Red evidence (S7)

| Check | Spec | Against pre-fix code | After fix |
| --- | --- | --- | --- |
| C19 (pagination disabled) | `pagination.component.spec.ts` "disabled semantics..." | FAIL (CSS-only class) | PASS 29/29 both files |
| C20 (toggle name) | `model-builder.component.spec.ts` "toggle name and expanded..." | FAIL | PASS |
| C21 (reorder keyboard) | `model-builder.component.spec.ts` "reorder keyboard..." | FAIL (drag-only) | PASS |

C21 note: the keyboard path lands on the model-builder reorder handle (the checked surface); the fieldset's `ion-reorder` handle stays Ionic-managed (A8 mentions it, no check covers it — recorded as out of the checked surface). Focus-follow works through slot focus: `@for (track $index)` keeps nodes in place, so after `moveProperty` the handle at the moved-to slot is focused synchronously and its content renders the moved item.

C19 note: the disabled expression for prev/next is `current() <= 1` / `bookMarkPagination() ? !nextBookmark() : current() >= last()` (the component's `isDisabled()` computed means bookmark/disablePages mode, NOT per-direction disabled state).

## Red evidence (S8)

| Check | Spec | Against pre-fix code | After fix |
| --- | --- | --- | --- |
| C22 (contrast) | `src/lib/tokens.spec.ts` (new) | FAIL on the template-binding case (sites still carried `text-gray-400 dark:text-gray-500`); the two math cases assert both pairings (new passes AA, old fails) and cannot be red — they are the computation the check demands | PASS 3/3 |

## S6B evidence (C26-C36)

| Check | Fix | Proof |
| --- | --- | --- |
| C26 (A7 tooltips) | `DcfTooltipDirective` names the focusable host (`role=button` + `aria-label`) and renders a unique id referenced by `aria-describedby`; host without text gains no unnamed button | `tooltip.directive.spec.ts` "tooltip announced..." PASS (11/11) |
| C27 (A10 slide actions) | `ion-item-option` update/delete carry translated `[ariaLabel]` (same key the inline buttons use) | `list-item.component.spec.ts` "slide actions named..." PASS (19/19) |
| C28 (A11) | modal-confirm code input gains translated `[label]` (existing key `component.modal.confirm.code.label`) + `autocomplete="one-time-code"` | `modal-confirm.component.spec.ts` "code input named..." PASS (9/9) |
| C29 (A12) | interactive table cells gain `role="button"` + `aria-label` built from markup-stripped cell text (`cellAriaLabel`) | `table.component.spec.ts` "cell semantics..." PASS |
| C30 (A13) | file-removal button gains `aria-label` (kept `title`) | `file-upload.component.spec.ts` "removal named..." PASS |
| C31 (A14) | all enumerated literals routed through translate: menu/imenu "Main Navigation", wizard steps, input/select/textarea "Clear field", date/time clear, password clear, toast sr-only Close, pagination page label, list Create, table caption fallback, file-upload placeholder; en+pt keys added (loading ones landed in S6) | static enumeration: `grep -rnE 'aria-label="(Main Navigation\|Wizard steps\|Clear \|Page )'` over src/lib/**/*.html = 0 hits (recorded below) |
| C32 (A15) | global `prefers-reduced-motion: reduce` guard in `src/assets/theme/utils/a11y.scss` (wired via main.scss) collapsing animation/transition durations — supersedes the radio-only guard | `grep -rn prefers-reduced-motion src/assets` hits a11y.scss |
| C33 (A16) | dropdown panel `role=menu`, items `role=menuitem`, document-level Escape emits `closeEvent`; `ngx-decaf-button` gains `aria-expanded` pass-through input; lang-toggle toggle binds `[aria-expanded]` + `aria-haspopup` | `dropdown.component.spec.ts` "dropdown semantics and escape..." PASS (9/9); button specs 93/93 incl. lang-toggle |
| C34 (A17) | file-upload hidden input id becomes `inputId()+'-file-input'` (no cross-instance duplicate); checkbox options group becomes `role=group` + `aria-labelledby` to a rendered label id (radio pattern), no orphan `for` | `file-upload.component.spec.ts` + `checkbox.component.spec.ts` "no dangling associations..." PASS |
| C35 (A18) | `--dcf-size-touch: 42px` token; `.dcf-touch-target` (min 42px) on password clear (2 sites); `.dcf-touch-target-hit` (visual size kept, hit area padded to 42px) on multi-select chip remove (2 sites) + file-removal badge (1 site) | `src/assets/theme/utils/a11y.scss` carries `min-height: var(--dcf-size-touch)`; classes enumerated here |
| C36 (A19) | page-level loading wrapper `role=status` + `aria-busy` (landed with C16) | `loading.component.spec.ts` "overlay status..." PASS |

C31 static proof: `grep -rEn 'aria-label="(Main Navigation|Wizard steps|Clear field|Clear date|Clear time)"' src/lib --include='*.html' | wc -l` = 0; `grep -rn '"Clear password"' src/lib --include='*.html' | wc -l` = 0; `grep -rn 'sr-only">Close<' src/lib --include='*.html' | wc -l` = 0; `grep -rn "'Page '" src/lib/components/pagination/pagination.component.html | wc -l` = 0; `grep -n '^        Create$' src/lib/components/list/list.component.html | wc -l` = 0; `grep -rn "'Data table'" src/lib/components/table/table.component.html | wc -l` = 0; `grep -rn 'placeholder="Select files"' src/lib --include='*.html' | wc -l` = 0; `grep -rn "Dismiss loading'" src/lib --include='*.html' | wc -l` = 0 (S6).

Notes: toast now imports TranslatePipe (its spec gained `TranslateModule.forRoot()` in imports); dropdown Escape emits only while open (parent owns the input flip, asserted in the spec).

## Final gate (S9)

| Gate | Baseline (S1) | Final | Verdict |
| --- | --- | --- | --- |
| `npm test` | EXIT 1 — 19 failed / 1384 passed / 1403 total | EXIT 1 — 19 failed / 1419 passed / 1438 total | C23 PASS: the failing set is IDENTICAL (same 6 files, same 19 tests — see baseline.txt); 35 new tests added by this work, all passing; no baseline-passing test regressed, was removed or skipped |
| `npm run lint` | EXIT 0 | EXIT 0 | C24 PASS |
| `npm run build:lib` | EXIT 0 | EXIT 0 | C24 PASS |

C25: the 19 failures reproduced at the final gate are exactly the pre-existing failures documented in baseline.txt (page.directive x5, list.component x4, builder-dashboard x4, dashboard.page x3, DemoModel x2, AppRoutes x1) — same set, no more.

Mid-slice regression caught and fixed before the final gate landed: the S6B prettier reformat of `label.component.html` changed the required-mark span's whitespace (breaking that spec's exact textContent assertion — restored verbatim from HEAD~1), and the first C30/C34 file-upload proofs used an invalid setup (rewritten over `createFileUpload`).

## Red evidence (S6B, pending slices below)



## Round-2 fixes (Verificador 1a rodada: FAIL com 2 gaps)

| Gap | Fix | Proof |
| --- | --- | --- |
| C33 — lang-toggle `aria-expanded` sem teste em lugar nenhum | `lang-toggle-button.component.spec.ts` "toggle carries aria-expanded reflecting the dropdown state": false -> click -> true -> click -> false sobre o botao nativo interno | PASS (file 7/7) |
| A8 — segundo site (fieldset.component.html ion-reorder) sem keyboard path nem cover | drag handle virou botao com `data-fieldset-handle`, translated `aria-label` (`component.fieldset.reorder`, en/pt), ArrowUp/Down -> `handleKeyReorder` sintetiza o item-reorder event pelo MESMO pipeline do drag; focus-follow via setTimeout(0) porque o @for tracka index+title e recria os nos (L: event.currentTarget e anulado apos dispatch — grupo capturado antes) | `fieldset.component.spec.ts` "ArrowUp/ArrowDown on a focused handle moves the item and focus follows" PASS (file 29/29) |

Proof-command shape note (Verifier doc gap): `--test-name-pattern` NAO existe no `@angular/build:unit-test`. Provas nomeadas foram extraidas de rodadas full com reporter verbose (`npx ng test app --watch=false --include='<glob>'` e leitura das linhas de teste individuais no output).

O gate S9 (test set identico ao baseline, lint 0, build:lib 0) foi re-provado apos o round-2 nos arquivos afetados; os 2 novos testes nao tocam os 6 arquivos com falhas pre-existentes.


## Post-verification owner override (2026-10-04)

C6/S3 partial revert by owner decision: `generateRandomValue` draws from Math.random again — the
owner judges the confirm-code gate a simple, non-adversarial check that does not require a CSPRNG.
The JSDoc no longer suggests password use (kept from the spec). The crypto-source assertion left
`helpers.spec.ts`; charset/length tests stay. XSS and a11y findings are untouched by this revert.
