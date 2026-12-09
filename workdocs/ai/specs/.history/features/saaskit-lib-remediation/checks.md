# saaskit lib remediation checks

Profile: standard
Plan: `.specs/features/saaskit-lib-remediation/plan.md`

`standard` (same floor as the decaf security/a11y specs): recomputed Coverage join and fault injection catch an unproven enumerated member and a test that passes under a wrong implementation.

Status: APPROVED, NOT DISPATCHED (owner decision 2026-10-04: build deferred). When building: run the gates from the S1 baseline first.

36 checks in 10 slices · 6 one-way doors · 0 open

Proof command shape: `npm test` runs the Angular app test suite (`ng test app --watch=false`). Targeted proof shape: `npm test -- --include='**/<spec>.spec.ts' --test-name-pattern='<title>'` (builder confirms the exact flag shape the repo's Karma/Jest config accepts and records it in REPORT.md; the titles below are the contract).

## Checks

### S1 - Baseline repaired and recorded · ~8k

All S1 proofs MUST be green after the two broken specs are repaired and BEFORE any remediation edit; the repaired specs are committed first.

**C1** - `npm test` exits 0 on the repaired tree, with the tests contained in `model.directive.spec.ts` and `renderable-component.directive.spec.ts` still running (repaired, not deleted/skipped) (AC 1)
Proof: `npm test`
Proof: `grep -c "it(" src/lib/directives/model/model.directive.spec.ts src/lib/directives/renderable-component/renderable-component.directive.spec.ts` compared to pre-repair counts, recorded in REPORT.md

**C2** - `baseline.txt` in the spec folder records `npm test`, `npm run lint` and `npm run build:lib` results (exit statuses + test-name list) of the repaired tree before the first remediation edit (AC 2)
Proof: `test -s .specs/features/saaskit-lib-remediation/baseline.txt && grep -q "lint" .specs/features/saaskit-lib-remediation/baseline.txt && grep -q "build:lib" .specs/features/saaskit-lib-remediation/baseline.txt`

### S2 - Security P1/P2 · ~25k

**C3** - Hostile SVG members are removed and structural elements kept, table-driven over 7 members: `<script>`, `<style>` + `style` attribute, `<foreignObject>`, `on*` attributes, `javascript:`/`data:` hrefs (obfuscated variants included), `iframe`/`embed`/`object`/`meta` breakout elements, `formaction` (AC 4)
Proof: `npm test -- --include='**/media.service.spec.ts' --test-name-pattern='hostile members removed'`

**C4** - The tabler-style sprite (`svg > defs > linearGradient > stop`, `symbol > path`, `use`) is preserved element-for-element and attribute-for-element (AC 5)
Proof: `npm test -- --include='**/media.service.spec.ts' --test-name-pattern='sprite preserved'`

**C5** - Unparseable SVG text leaves the target empty and does not throw (AC 6)
Proof: `npm test -- --include='**/media.service.spec.ts' --test-name-pattern='unparseable'`

**C6** - `generateRandomValue` draws from `crypto.getRandomValues`; the module contains no `Math.random` reference (AC 7)
Proof: `npm test -- --include='**/helpers.spec.ts' --test-name-pattern='crypto random'` (new spec) or, if the helpers module has no spec file, `! grep -n "Math.random" src/lib/utils/helpers.ts && grep -n "getRandomValues" src/lib/utils/helpers.ts`

**C7** - The safe-html pipe JSDoc states the trust contract (developer-controlled markup only; trusted content as `SafeHtml`) and the audit spec still asserts the documented bypass behaviour (AC 8)
Proof: `grep -n "developer-controlled" src/lib/pipes/safe-html/safe-html.pipe.ts`
Proof: `npm test -- --include='**/inner-html.audit.spec.ts'`

**C8** - C3-C5 (and the multi-select/table red tests of S4-S5 where the defect exists at baseline) each FAIL against the pre-fix production code, red evidence (command + exit status) recorded in REPORT.md (AC 9)
Proof: file-level stash/checkout of the touched production file, run the slice's spec (exit 1), restore; per-check evidence in `.specs/features/saaskit-lib-remediation/REPORT.md`

### S3 - Security P3 · ~6k

**C9** - The five named debug `console.log` sites (list.directive.ts:306-307, model.directive.ts:176, page.component.ts:128-129 and :158-159, NgxRenderingEngine.ts:935) are removed; no other console.log introduced (AC 10)
Proof: `! grep -n "console.log" src/lib/directives/list/list.directive.ts src/lib/directives/model/model.directive.ts src/lib/components/page/page.component.ts src/lib/engine/NgxRenderingEngine.ts`

**C10** - A search value containing `<img src=x onerror=alert(1)>` renders as literal text in list.component and empty-state.component (no img element, no onerror attribute) (AC 11)
Proof: `npm test -- --include='**/list.component.spec.ts' --test-name-pattern='search term renders as text'` (new test; red on current code per C8 method)

### S4 - Form errors announced and associated · ~12k

**C11** - A field in error state renders the error element with `role="alert"` and `id="<path>-error"`, and the control with `aria-invalid="true"` and `aria-describedby="<path>-error"` (AC 12)
Proof: `npm test -- --include='**/crud-field.component.spec.ts' --test-name-pattern='error announced and associated'` (new spec if absent)

**C12** - When the error clears, the control carries neither `aria-invalid="true"` nor the error `aria-describedby` reference (AC 13)
Proof: `npm test -- --include='**/crud-field.component.spec.ts' --test-name-pattern='no error no aria'`

**C13** - Multi-select option `i` renders `role="option"`, `aria-selected` matching the active option, and `id="<uid>-option-<i>"` referenced by `aria-activedescendant` on the combobox input (AC 14)
Proof: `npm test -- --include='**/multi-select.component.spec.ts' --test-name-pattern='option semantics'` (new spec)

### S5 - Multi-select keyboard model · ~10k

**C14** - ArrowDown/ArrowUp move the active option with wrap-around; Home/End jump to first/last; Escape closes and refocuses the input (5 key members, table-driven) (AC 15)
Proof: `npm test -- --include='**/multi-select.component.spec.ts' --test-name-pattern='keyboard model'`

**C15** - Enter on the active option selects it exactly once through the same path as click (spy on the selection handler) (AC 16)
Proof: `npm test -- --include='**/multi-select.component.spec.ts' --test-name-pattern='enter selects once'`

### S6 - Loading, focus traps, Space activation · ~10k

**C16** - No element in loading.component carries both `tabindex="0"` and `aria-hidden="true"`; the loading container has `role="status"` + `aria-busy="true"` and a visually-hidden translated text (AC 17)
Proof: `npm test -- --include='**/loading.component.spec.ts' --test-name-pattern='status announced no hidden focusable'`

**C17** - The loading backdrop action activates on Space AND Enter (AC 18)
Proof: `npm test -- --include='**/loading.component.spec.ts' --test-name-pattern='backdrop space and enter'`

**C18** - Filter options activate on Space as well as Enter (AC 19)
Proof: `npm test -- --include='**/filter.component.spec.ts' --test-name-pattern='option space activation'` (new spec if absent)

### S6B - Remaining a11y findings (A7, A10-A19) · ~25k

**C26** - Tooltip affordances: the focusable span carries an accessible name and the tooltip content is announced (`aria-describedby` pointing at a rendered id) (A7)
Proof: `npm test -- --include='**/tooltip*.spec.ts' --test-name-pattern='tooltip announced'` (new spec if absent)

**C27** - Icon-only slide-action buttons carry a translated `aria-label` (AC of A10)
Proof: `npm test -- --include='**/list-item.component.spec.ts' --test-name-pattern='slide actions named'` (new spec if absent)

**C28** - The modal-confirm code input carries an accessible name (label, aria-label, or Ionic label binding) (A11)
Proof: `npm test -- --include='**/modal-confirm.component.spec.ts' --test-name-pattern='code input named'` (new spec if absent)

**C29** - Interactive table cells are focusable and expose button semantics with an accessible name; activation is discoverable (A12)
Proof: `npm test -- --include='**/table.component.spec.ts' --test-name-pattern='cell semantics'` (new spec if absent)

**C30** - The file-removal button has an `aria-label`; `title` is no longer the only name source (A13)
Proof: `npm test -- --include='**/file-upload.component.spec.ts' --test-name-pattern='removal named'` (new spec if absent)

**C31** - The enumerated hardcoded-UI-language sites (full list in REPORT.md, from analysis A14) are routed through the i18n pipe; a grep over the enumerated templates finds none of the listed literals (A14)
Proof: static enumeration check recorded in REPORT.md; `grep -cE "<literal>" <enumerated templates>` = 0 per site

**C32** - A `prefers-reduced-motion` guard exists globally (global stylesheet) covering the enumerated animation sources; the single-file guard from A15 is superseded (A15)
Proof: `grep -rn "prefers-reduced-motion" src/styles.scss src/assets 2>/dev/null | grep -q .`

**C33** - The dropdown panel exposes menu/listbox semantics and closes on Escape; the language toggle carries `aria-expanded` (A16)
Proof: `npm test -- --include='**/dropdown.component.spec.ts' --test-name-pattern='dropdown semantics and escape'` (new spec if absent)

**C34** - No duplicate ids and no dangling associations: every `for`/`aria-describedby`/`aria-labelledby` referenced id exists in the rendered DOM of the touched components (A17)
Proof: `npm test -- --include='**/*.component.spec.ts' --test-name-pattern='no dangling associations'` (one shared spec over the touched components)

**C35** - The enumerated interactive controls meet the touch-target minimum (>= 42px or the design token), via min-height/width in SCSS (A18)
Proof: `grep -nE "min-height: (var\(--dcf-size-touch\)|42px)" <enumerated scss files>` recorded in REPORT.md

**C36** - The page-level loading overlay wrapper carries status semantics (`role="status"` + `aria-busy`) (A19)
Proof: `npm test -- --include='**/loading*.spec.ts' --test-name-pattern='overlay status'` (new spec if absent)

### S7 - Pagination, toggle, drag-reorder · ~12k

**C19** - Pagination disabled items are non-interactive by semantics (native `disabled` or `aria-disabled="true"` with tabindex removed), not a CSS-only class; the active marker is unchanged (AC 20)
Proof: `npm test -- --include='**/pagination.component.spec.ts' --test-name-pattern='disabled semantics'` (new spec if absent)

**C20** - The model-builder expand toggle carries an accessible name and `aria-expanded` bound to its state (AC 21)
Proof: `npm test -- --include='**/model-builder.component.spec.ts' --test-name-pattern='toggle name and expanded'` (new spec if absent)

**C21** - ArrowUp/ArrowDown on a focused reorder handle moves the item and focus follows it; drag events unchanged (AC 22)
Proof: `npm test -- --include='**/model-builder.component.spec.ts' --test-name-pattern='reorder keyboard'` (new spec if absent)

### S8 - Contrast · ~6k

**C22** - The replacement values for the two failing text colors (list-item :69; model-builder :174, :687) have computed WCAG contrast >= 4.5:1 on their rendered background, asserted in a spec computing relative luminance (AC 23)
Proof: `npm test -- --include='**/tokens.spec.ts' --test-name-pattern='text contrast'` (new spec in the repo's preferred test location)

### S9 - No behaviour regression

**C23** - Final `npm test` matches baseline: no test that passed in `baseline.txt` now fails, is removed or skipped (test-name diff, timing suffixes normalized) (AC 24)
Proof: `npm test 2>&1 | tee /tmp/final-saaskit.txt; diff <(grep -E "SUCCESS|passed" .specs/features/saaskit-lib-remediation/baseline.txt | sort) <(grep -E "SUCCESS|passed" /tmp/final-saaskit.txt | sort) | wc -l` — the builder adapts the extraction to the runner's output format and records the exact command in REPORT.md

**C24** - `npm run lint` and `npm run build:lib` match the baseline exit statuses (AC 24)
Proof: `npm run lint`
Proof: `npm run build:lib`

**C25** - Any baseline failure reproduced at the final gate is a pre-existing environment failure documented in `baseline.txt` (AC 25)
Proof: `diff <(grep -iE "failed|error" .specs/features/saaskit-lib-remediation/baseline.txt) <(grep -iE "failed|error" /tmp/final-saaskit.txt) | wc -l` must print `0` for environment failures, builder-verified

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| Landing doors (6) | SVG allowlist C3-C5 · crypto codes C6 · error contract C11, C12 · multi-select listbox C13-C15 · drag keyboard C21 · contrast values C22 | - |
| hostile SVG members (7) | script C3 · style/style-attr C3 · foreignObject C3 · on* C3 · obfuscated schemes C3 · breakout elements C3 · formaction C3 | - |
| sprite structure (3) | defs/linearGradient/stop C4 · symbol/path C4 · use C4 | - |
| filter/multi-select keys (5) | ArrowDown C14 · ArrowUp C14 · Home C14 · End C14 · Escape C14 | - |
| loading fixes (3) | no hidden focusable C16 · role=status C16 · Space activation C17 | - |
| P3 security sites (6) | list.directive C9 · model.directive C9 · page.component C9 · NgxRenderingEngine C9 · search escape C10 · safe-html docs C7 | - |
| a11y report findings (19) | A1 C11, C12 · A2 C13-C15 · A3 C20 · A4 C17, C18 · A5 C16 · A6 C19 · A7 C26 · A8 C21 · A9 C22 · A10 C27 · A11 C28 · A12 C29 · A13 C30 · A14 C31 · A15 C32 · A16 C33 · A17 C34 · A18 C35 · A19 C36 | - |
| security report findings (5 in scope) | S1 C3-C5 · S2 C7 · S3 C6 · S4 C9 · S6 C10 (S5 localStorage: out of scope per plan) | - |
| hygiene (1) | console.log sites C9 | - |

- Claims about rendered DOM: C3-C5, C10-C21 — each proof renders the real component
- Static proofs: C6 second half, C7 first half, C9 — enumerated sites
- A4 (filter options Enter-only) is proven by C18; loading backdrop Enter-only by C17

## Test policy

| Code | Required proofs | Coverage expectation |
| --- | --- | --- |
| Decides, reached across a boundary (SVG sanitizer, multi-select keyboard, error association) | rendered-DOM proof | one asserted case per set member (7 hostile, 5 keys, 2 error states) |
| Decides, internal (crypto source, contrast computation) | own-layer test | the enumerated values |
| Static config (console.log removal, JSDoc contract, grep-able semantics) | grep proof | enumerated sites |
| Instrumentation (attribute-only additions) | covered by the consumer DOM test | - |

Evidence:

- `media.service.ts loadSvg` (+sanitizer): parse, allowlist walk, fail-closed -> decides
- `multi-select.component`: keyboard state machine over 5 keys + selection dispatch -> decides
- `error.component` + `crud-field`: conditional attribute wiring -> decides
- closest analogue: the decaf specs ported for this repo's runner (pagination/multi-select patterns)

Cost: 6 decision-table proofs across 5 files; static proofs over enumerated sites.

## Swept

- validation: C11-C14 (error association, keyboard bounds), C22 (contrast floor)
- failure modes: C5 (fail-closed), C12 (error clears), C25 (pre-existing failures stay documented)
- idempotency: C15 (selection exactly once)
- authorization: n/a - no auth behaviour touched
- concurrency: n/a - synchronous rendering; RNG replacement does not change call pattern
- data lifecycle: n/a - localStorage redesign out of scope (plan)
- dependency failure: C5 (malformed input); no new runtime dependency introduced
- state transitions: aria-expanded/selected/current transitions C13-C14, C20, C33
- observability: C9 is the observability touch (removing debug logs); nothing else required

## Out of scope

- localStorage cleartext snapshot redesign - design decision (RAM adapter), owner to decide
- app-level findings (`src/app`, index.html) - analysis scope was src/lib
- Storybook-coverage items - tracked separately (same directive as the decaf report)

## Handoff

- DISPATCHED 2026-10-04 (owner released build before leaving; work in worktree `angular-wt-lib-remediation`, branch `refs1_lib-remediation`, NOT merged until owner approves). Build order: S1 (repair + baseline, commit) -> S2-S8 (commit per slice, red evidence per C8) -> S9 gate.
- Estimated size: reading ~65k + tests/edits ~95k + gates ~15k = ~175k, OVER the 150k budget -> mechanism: handoff, Batch A = S1-S5 (security + P1 a11y + multi-select), Batch B = S6-S6B-S9 (remaining a11y + gate). Batches sequential, only on green.
- Mechanism: handoff chosen at dispatch (owner away); both batches executed sequentially by the same orchestrator session in the worktree, per-batch green gate honored (context continuity managed by the harness, not re-dispatched to a fresh CLI).
- S1 note: beyond the two plan-named compile-broken specs, the repair surfaced a third compile-broken spec (renderer.component.spec.ts, stale `[component]` binding), a missing `provideRouter` in `provideTestEngine` (NG0201 for 56 tests once the broken specs could run), and two production regressions restored from history (renderer D2 `''`-sentinel defeating the globals.operation fallback, L-093; list-item `emitEvent` default flipped from `false` to `true`). 19 remaining baseline failures are documented pre-existing failures tied to the owner's in-flight page/list/dashboard refactors — recorded in baseline.txt, tolerated per AC 25.
