# REPORT — TICKET-14-12-2026-03 model-page, list, form and event gaps

**Base commit:** 07049e5ec0334334dbbfab7d81835948ff16a51c

Source: `workdocs/ai/artifacts/TICKET-14-12-2026-03-model-page-list-form-and-event-gaps.md` (stays open; the orchestrator
archives it after APPROVED). Upstream reference = branch `master` of this repository.

## Playbook

`bug-fix.md` — route: ticket (open TICKET is the source; 6 non-test, non-doc files, no public contract break).

## Applicability (per item)

| # | Item | Status | Proof |
| - | ---- | ------ | ----- |
| 1 | `hiddenOn.includes is not a function` | **ALREADY RESOLVED** | Before: `1d806e00^` had `const hiddenOn = inputs?.hidden \|\| []; (hiddenOn as string[]).includes(...)` (crashes on boolean `true`). Fixed by `1d806e00` (2026-12-07, `Array.isArray` guard), carried into this branch by `c116919a` (2026-12-10). Head: `NgxRenderingEngine.isLegacyReadonly` reads `props.hiddenOn` (stamped from metadata only as an array, `NgxRenderingEngine.ts:1168-1170`) behind `Array.isArray(hiddenOn)` (`:1191`); no other `hiddenOn.includes` in `src/lib`. Run: `visibility.spec.ts` C14 (`props.hidden === true` renders without throwing) passes at head — `evidence/baseline-tests.log`. |
| 2 | `subscribeEvents` spread order overwrites `name` | **NOT A GAP** | Identical to upstream `master:src/lib/engine/NgxRenderableComponentDirective.ts:166-172` (`name: key, ...event`). The order is load-bearing: the emitted envelope's `name` (`'submit'`) must override the output key (`'submitEvent'`) because `DcfModelDirective.handleEvent` looks handlers up by it (`model.directive.ts:234`). Swapping breaks submit handlers. A component that emits a raw model instead of an `IBaseCustomEvent` envelope is the consumer defect. |
| 3a | list host has no `[class]`/`className` | **NOT A GAP (matches upstream) — owner question Q1** | Upstream `master:src/lib/components/list/list.component.ts:161` host is `{ '[attr.id]': 'uid' }` too. Note: list inherits `className` from `DcfBaseDirective` (`base.directive.ts:138`) and ignores it. |
| 3b-i | `deriveListMetadata` overwrites explicit `item.tag` | **APPLIES — in scope** | `list.directive.ts:347-349` vs its own doc `:328-330`; local-only derivation (upstream did not derive), so the local contract governs. `evidence/REPRO.md` B. |
| 3b-ii | page list defaults `createButton: true`, `type: 'infinite'`, `model = modelName()` | **NOT A GAP** | `page.directive.ts:118-134`: `...view?.props` spreads last, so every default is overridable from route `list.props`; `createButton` is also gated by CREATE (`list.component.ts:294`); upstream list default type is INFINITE too (`master:list.component.ts:171`). |
| 3c | pagination hidden on one page; verbose label | **NOT A GAP (matches upstream)** | Upstream `master:.../pagination.component.html` has the same `pages.length > 1 \|\| bookMarkPagination` gate and the same `.resume` locale key; the label text is i18n-owned (override the catalogue key). |
| 4a | button `ariaLabel` not translated | **APPLIES — in scope** | `button.component.html:12,46`; local-only component (no upstream button). `evidence/REPRO.md` C. |
| 4b | icon-only shortcut props | **OUT — owner question Q2** | `startIcon`/`endIcon` + `ariaLabel` already cover an icon-only button; a name-based icon prop is a new API (speculative). |
| 5 | cleared optional date → crash / bad Date | **APPLIES (local part) — in scope** | Run: `"" -> Invalid Date` (`evidence/REPRO.md` A). External `@decaf-ts/decorator-validation` part is outside this repo: not touched. |
| 6a | crud-field does not forward `switcher` | **APPLIES — in scope** | `checkbox.component.ts:102` vs `crud-field.component.html:159-176`. `evidence/REPRO.md` D. |
| 6b | crud-form re-evaluates sibling visibility on switch | **OUT — owner question Q3** | New feature with no decorator support: ui-decorators has no sibling-condition API and no `valueChanges` wiring exists in crud-form/engine. Needs design (spec route). |

## Hypotheses

- H1 (ticket) item 1 crash in `materializeDefinition`: **dropped at head** — guard landed in `1d806e00`.
- H1 item 3b: tag overwrite is unconditional — **kept** (code `:347-349`; the explicit-preserve spec only uses the same tag).
- H1 item 5: `dateFromString('')` yields a bad Date — **kept**, but it is `Invalid Date`, not `new Date(0)` (run).
- H1 item 2: spread order is a bug — **dropped**: matches upstream and the handler lookup depends on it.

## Decision

One obvious shape per in-scope item; the fix-proposal subagent was skipped (no item admits a second valid shape of
comparable size):

- **D1 (3b-i)** `list.directive.ts` `deriveListMetadata`: write the derived tag only when the current `item().tag`
  is empty or equals the tag this method derived last (private field holding the last derived tag), so an explicit
  tag wins and a model switch still re-derives. Fix the doc comment to match.
- **D2 (4a)** `button.component.html` (both branches): translate the resolved aria label:
  `[attr.aria-label]="(resolvedAriaLabel() | translate) ?? (label() | translate) ?? null"`. The pipe returns
  `undefined`/`''` unchanged and a missing key as itself, so raw-text consumers are unaffected. Update the
  `ariaLabel` doc comment and the README aria section.
- **D3 (5)** `NgxFormService.getFormData` date branch only: a blank (empty or whitespace) string becomes `undefined`;
  non-blank strings keep `dateFromString`. `dateFromString` keeps its `Date` return type (no signature ripple).
- **D4 (6a)** `crud-field`: add `readonly switcher = input<boolean>(false)` with doc comment, mirroring the radio
  `mode` input (`crud-field.component.ts:101`), and bind `[switcher]="switcher()"` on `ngx-decaf-checkbox`
  (`crud-field.component.html:160`). README + one story arg.

`DECISION FLAGGED FOR REVIEW: items 2, 3a, 3b-ii, 3c closed as "not a gap" (match upstream / already overridable) vs implementing them as the ticket asks — the project's "Not done here is not a gap by itself" rule and the load-bearing spread order.`

### Round 2 decisions (planner, after the implementer's round 1, head e0cdc704)

Owner answers: Q1 yes (as D5, the card/container way, not `host [class]`); Q2 undecided, do nothing; Q3 filed as
TICKET-14-12-2026-11, out; Q4 no external tickets.

**Finding verified (item 5, validator crash).** `ValidatorFactory.getFieldValue` (`src/lib/shared/ValidatorFactory.ts:48-49`)
calls `parseValueByType(fieldType, control.value, fieldProps)` for every value except `undefined`; `spawn` calls it at
`:129`, before the `try` at `:132`, so the error escapes the validator. Run twice (`evidence/validator-date-repro.ts`,
output `evidence/validator-date-repro-before.txt`; the probe runs the exact expression because the class import chain
reaches ionicons and cannot load under tsx):
```
"" -> THROWS [InternalError][500] Failed to parse value of type date from string -
"   " -> THROWS [InternalError][500] Failed to parse value of type date from string -
null -> THROWS [InternalError][500] Failed to parse value of type date from object - null
undefined -> undefined
"2026-12-14" -> Sun Dec 13 2026 21:00:00 GMT-0300 (Brasilia Standard Time)
```
The implementer hit the same error in a real spec (`setValue('')`, REPORT `## Implementation` "Test-first notes").
`null` also throws, and `null` is what a reset or empty `FormControl` holds. Upstream `master:src/lib/engine/ValidatorFactory.ts:37-38`
is identical (shared defect, not an absent feature). The existing spec `src/lib/shared/ValidatorFactory.spec.ts:262-272`
pins the throw as a "documented guard gap".

- **D6 (item 5, extended here).** `ValidatorFactory.getFieldValue`: return `undefined` when `control.value` is
  `undefined`, `null`, or a string that is blank after `trim()`; otherwise unchanged. Rationale: the item cannot close
  while the real consumer crash stays (D3 alone does not stop it); the guard is one line at the one shared entry
  (`getFieldValue` is the only parse path, `:129`); "presence belongs to required" is already the rule the customTypes
  branch applies (`:125-127`, `control.value ?? undefined`). Not date-only: `null`/blank parse failures are the same
  class for every type, and `required` keeps flagging an empty required field (the implementer must prove it).
  Spec: failing first in `ValidatorFactory.spec.ts`: a cleared date (`''`, `null`) under `date` and `type` keys returns
  no error (no throw); `required` on a cleared date and on a cleared text still returns the `required` error. The
  existing test at `:262-272` that pins the throw is rewritten to the new behaviour (its comment calls it a gap).
- **D5 (item 3a, owner Q1) — REJECTED in round 3 (owner: the class vanishes while the list is empty or loading); replaced by D5-R below.** `DcfListComponent` applies its inherited `className` the card/container way:
  `list/theme.ts` gains the slot `ListComponentClass = 'dcf-list-component'` (doc comment); `list.component.ts`
  overrides `get elementClass(): string` returning `` `${ListComponentClass} ${this.className()}`.trim() `` (analog
  `container.component.ts:116-128`); `list.component.html:46` replaces the static `class="dcf-list-component"` with
  `[class]="elementClass"` (analog `card.component.ts:103`). Theme contract spec (instructions.md 2026-09-24 rule):
  assert the slot value, the rendered class without `className` (exactly `dcf-list-component`), and with
  `className: 'custom-list'` (`dcf-list-component custom-list`). README documents `className`.

SUPERSEDED (round 3, owner chose a new root): DECISION FLAGGED FOR REVIEW: D5 applies `className` to the rows wrapper `.dcf-list-component` (`list.component.html:45-47`) vs wrapping the whole template in a new root element — the list template has no single root (refresher, actions, rows, pager and empty state are siblings), the rows wrapper is the element the component class names, and a new wrapper would change DOM structure under existing CSS and `ion-refresher slot="fixed"`. Consequence: `className` is absent while the list is empty or loading.

DECISION FLAGGED FOR REVIEW: D6 guards blank/`null` for every field type vs a date-only guard — the throw is the same for any type whose parser rejects an empty value, and the only behaviour a blank value should trigger is `required`, which the spec must keep.

### Round 3 decision (planner, head dc9a1aa8) — D5 re-decided

**D5 as implemented (6d193e62 / d059b532) — REJECTED by the owner.** It put `className` on the rows wrapper
(`list.component.html:45-47`), which only renders when `items().length`, so the class "vanishes while the list is
empty or loading, which defeats the point of a personalization class". The coordinator's host-element alternative was
not picked. Owner decision: a NEW root div wrapping the whole template, always rendered, class
`dcf-list-component` + `className()`.

**D5-R (replaces D5).**
- **Root.** `list.component.html` gets one outer `<div [class]="elementClass">` wrapping EVERYTHING the template
  renders today: the `@if (showRefresher())` refresher, the actions block, the `@if (items().length)` rows + pager /
  infinite-scroll branch and the `@else` skeleton / search-empty / empty branch. It has no `@if`, so it renders in
  every state (loading, empty, search-empty, rows). `elementClass` (`list.component.ts:304-306`) and the theme slot
  `ListComponentClass = 'dcf-list-component'` (`list/theme.ts:32`) stay; only the element they bind to moves.
- **Rows wrapper.** Kept (same element, same place inside the root), keeps `#component`, loses `[class]="elementClass"`
  and gets the static hook class `dcf-list-rows`, inline like its siblings `dcf-list-actions` / `dcf-list-pager` /
  `dcf-list-empty`. Result: exactly ONE `.dcf-list-component` element per list (the root). `#component` stays on the
  rows wrapper so `viewComponent` (`base.directive.ts:117`) and the dark-mode toggle (`base.directive.ts:548-552`,
  `checkDarkMode` `:1027-1033`) keep their current target: no behaviour change there.
- **Risks checked in code:**
  - `ion-refresher slot="fixed"` / `ion-infinite-scroll`: Ionic finds its scroller with
    `this.el.closest("ion-content")` (`node_modules/@ionic/core/components/ion-refresher.js`, `connectedCallback`); the
    `slot` attribute is only checked on the refresher itself (`componentWillLoad` warning). It is already NOT a direct
    child of `ion-content` today (it sits inside the `ngx-decaf-list` host), so one more ancestor changes nothing. Its
    CSS is `position:absolute; top:0`: the root div must stay unpositioned (no class on it sets `position`;
    `dcf-list-component` has no CSS rule anywhere in `src/`).
  - CSS: `grep -rn dcf-list-component src tests` → only `list.component.spec.ts:751-769`, `list/theme.ts`,
    `list.component.ts:305`, `list/README.md:74`. No SCSS targets it. `list.component.scss` has no `:host` and no
    child combinator tied to the template root; its rules (`.dcf-list-actions`, `ion-list`, `ion-refresher`, ...) are
    descendant selectors under emulated encapsulation and still match. `global.scss:211`
    `ngx-decaf-list ngx-decaf-empty-state > *` is a descendant selector: unaffected.
  - Other specs and pages: `DcfTableComponent` extends `DcfListComponent` but has its own `templateUrl`
    (`table.component.ts:76`) and never binds `elementClass`: unaffected. No list or list-directive spec asserts DOM
    structure by position (`firstElementChild`, `children[0]`, `:scope >`); the ~19 other specs that mount
    `ngx-decaf-list` query by tag/testid (the full-suite gate confirms). No e2e selector in `tests/` targets
    `.dcf-list-component` or `ngx-decaf-list >`.
  - External consumers: a selector `.dcf-list-component > ion-list` would break (now a grandchild); descendant
    selectors still match. Documented in the README.
- **Theme contract spec** (`list.component.spec.ts`, replacing the round-2 block at `:751-769`): slot value
  `dcf-list-component`; exactly one `.dcf-list-component` element; its class is exactly `dcf-list-component` with
  no `className`, and `dcf-list-component custom-list` with `className: 'custom-list'`, asserted in THREE states:
  rows rendered, empty (`data-testid="list-empty"` inside the root), loading/skeleton (`refreshing()` true); the rows
  wrapper carries `dcf-list-rows` and not `dcf-list-component`; the refresher (when `showRefresher()`) is inside the root.
- **README / doc comments.** `list/README.md:74` rewritten: root element always rendered, `className` appended, rows
  wrapper hook `dcf-list-rows`, the `>` selector caveat. `ListComponentClass` doc (`theme.ts:24-31`) and the
  `elementClass` doc in `list.component.ts` updated: "root element", drop "absent while empty or loading".

Round-3 baseline at dc9a1aa8: list scope (`lib/components/list/**`, `list.directive.spec.ts`, `table.component.spec.ts`,
`lib/engine/contract/list-*.spec.ts`) → 6 files, 123 tests passed, 6.98 s (`evidence/round3-baseline-list.log`).
Full suite 477/477 as reported by the coordinator after fix round 2 (not rerun by the planner).

## Order and batches

Sequential, one implementer, four batches in this order: D3 (form service), D1 (list), D2 (button), D4 (crud-field).
Files are disjoint, so parallel would be safe, but each batch is 1-3 files: one implementer is cheaper.

## Baseline gates (head 07049e5e)

`npm run test:fast -- --include='lib/engine/visibility.spec.ts' --include='lib/components/list/list.component.spec.ts' --include='lib/directives/list/list.directive.spec.ts' --include='lib/services/NgxFormService/NgxFormService.spec.ts' --include='lib/components/crud-field/crud-field.component.spec.ts' --include='lib/components/button/button.component.spec.ts'`
→ exit 0, Test Files 6 passed (6), Tests 251 passed (251), 5.86 s. Log: `evidence/baseline-tests.log`.

## Complexity

- Score: 5 (round 3: unchanged; D5-R touches one template plus doc comments, spec and README)
- Round-2 score: 5
- Round-2 justification: 10 non-test, non-doc files after D5/D6 (adds `ValidatorFactory.ts`, `list.component.ts`, `list.component.html`, `list/theme.ts`; `button.component.ts` was doc-only), 0 one-way doors; D6 changes the value every decaf form validator receives for `null`/blank, so regression risk rises to medium (covered by `ValidatorFactory.spec.ts` and the form/contract specs).
- Round-1 score: 4
- Justification: 6 non-test files (list.directive.ts, button.component.html, button.component.ts doc, NgxFormService.ts, crud-field.component.ts/.html) plus specs/README/story, 0 one-way doors, 4 isolated surfaces each with an existing spec; regression risk low (D1 touches derivation used by every model list — covered by list specs and LRM contract).

## Tokens

- planner: not available (harness exposes no per-run token counts to the subagent)
- planner round 2: not available
- planner round 3: not available

## Implementation

Implementer: decision set D3, D1, D2, D4 applied in that order, one commit pair (test, then fix) per decision. Items 1, 2, 3a, 3b-ii, 3c, 4b, 6b untouched.

### Commits (branch `task/TICKET-14-12-2026-03`, local only, nothing pushed)

| Sha | Title |
| --- | ----- |
| `1fbe113e` | DECAF-26 test(ngx-form-service): reproduce cleared optional date as Invalid Date |
| `e933f04c` | DECAF-26 fix(ngx-form-service): omit blank date controls from form data |
| `e5929da3` | DECAF-26 test(list): reproduce explicit item tag overwritten by model metadata |
| `ae4ea775` | DECAF-26 fix(list): keep explicit item tag over decorated model tag |
| `18e25515` | DECAF-26 test(button): reproduce untranslated ariaLabel locale key |
| `fa7974ba` | DECAF-26 fix(button): translate ariaLabel like label |
| `54c3e8e6` | DECAF-26 test(crud-field): reproduce switcher not forwarded to checkbox |
| `ead5b46a` | DECAF-26 style(button): format translated aria-label binding and date spec |
| `e0cdc704` | DECAF-26 fix(crud-field): forward switcher to the checkbox field (Status: in review) |

The untracked `workdocs/ai/artifacts/TICKET-14-12-2026-10-*.md` and the artifact `TICKET-14-12-2026-03-*.md` were not touched; the artifact is not moved.

### Changes by decision

- **D3 (item 5)** `src/lib/services/NgxFormService/NgxFormService.ts` `getFormData` date branch: a blank (`trim()` empty) string now yields `undefined`; non-blank still goes through `dateFromString`. The `@return` doc line states it. `dateFromString` unchanged.
- **D1 (item 3b-i)** `src/lib/directives/list/list.directive.ts` `deriveListMetadata`: new private `derivedTag`; the decorated tag is written only when `item().tag` is empty or equals the last derived tag. Doc comment updated. `src/lib/components/list/README.md` derivation paragraph updated.
- **D2 (item 4a)** `src/lib/components/button/button.component.html` (both `<a>` and `<button>` branches): `[attr.aria-label]="(resolvedAriaLabel() | translate) ?? (label() | translate) ?? null"`. `button.component.ts` `ariaLabel` doc comment and `button/README.md` aria paragraph updated.
- **D4 (item 6a)** `src/lib/components/crud-field/crud-field.component.ts`: new `readonly switcher = input<boolean>(false)` with doc comment; `crud-field.component.html` checkbox branch binds `[switcher]="switcher()"`; `crud-field/README.md` API example and behaviour bullet; `src/stories/crud-field.stories.ts` gets a `switcher` arg, argType and template binding.

### Specs

- New: `NgxFormService.spec.ts` `date payload shape` (1 test); `list.component.spec.ts` `keeps an explicit item tag over the tag decorated on the model`; `button.component.spec.ts` `translates an ariaLabel locale key and keeps raw ariaLabel text unchanged`; `crud-field.component.spec.ts` `forwards the switcher input to the dispatched checkbox field` and `keeps the checkbox box appearance when switcher is not set`.
- Changed expectation: `list.directive.spec.ts` `keeps explicit mapper and item authoritative`: `expect(component.item()).toEqual({ tag: 'preset-tag', mapper: itemMapper })` (was `tag: 'test-list-item'`). The old value asserted the overwrite the ticket reports; the test title already claims an authoritative item. Flagged below.

### REPRO output (`evidence/REPRO.md`)

Before (`evidence/REPRO.md`, Runs):
```
"" -> Invalid Date valid= false
"2026-12-14" -> Mon Dec 14 2026 00:00:00 GMT-0300 (Brasilia Standard Time) valid= true
```
After (`evidence/after-date-repro.txt`): identical, because the probe calls the unchanged helper `dateFromString`. The D3 fix sits in `getFormData`; its proof is the new spec. Recorded as expected, not a failure.

B, C, D after-state (static, per REPRO "Correct state"): proven by the new specs, which fail at base (seen: `expected 'ngx-decaf-list-item' to be 'custom-item-tag'`, `expected 'test.button.save' to be 'Save it'`, `NG0303: Can't set value of the 'switcher' input`) and pass at head. Base reproduction of the date spec: `AssertionError: expected Invalid Date to be undefined`.

### Test-first notes

- The first date spec used `setValue('')`; it failed for the wrong reason (`[InternalError][500] Failed to parse value of type date from string -`, thrown by the validator). The spec was reworked to set the cleared value raw (`Object.assign(control, { value: '' })`) so only `getFormData` is exercised; re-verified failing as `Invalid Date` before the fix. The test commit was amended to hold that version.

### Gates

- `npm run test:fast -- --include='lib/engine/visibility.spec.ts' --include='lib/components/list/list.component.spec.ts' --include='lib/directives/list/list.directive.spec.ts' --include='lib/services/NgxFormService/NgxFormService.spec.ts' --include='lib/components/crud-field/crud-field.component.spec.ts' --include='lib/components/button/button.component.spec.ts' --include='lib/engine/contract/**/*.spec.ts'`: exit 0, 29 files passed, 426 tests passed, 1 todo, 30 s. Log: `evidence/after-tests.log`. Baseline: 6 files / 251 tests (`evidence/baseline-tests.log`).
- Prettier `--check` on the touched files: `button.component.html` and `NgxFormService.spec.ts` formatted (commit `ead5b46a`). Three files were already not Prettier-clean at base (`crud-field.component.html`, `crud-field.stories.ts`, `list.directive.ts`); left unformatted to keep the diff focused.
- Not run: `npm run build:lib` (no barrel or public-api change), full suite, storybook build, lint. Not in GATES; left to the end-of-task chain.

### Frontend report

- **Reference Map** (files opened this run): target `button.component.html:12,46` and `crud-field.component.html:159-176`; analog `crud-field.component.ts:101` (radio `mode`) and `crud-field.component.html:55` (`[mode]="mode()"`); target input `checkbox.component.ts:102`; translated label analog `button.component.html` label spans; kit: none new (no primitive added); tokens inherited, none changed; repo rules: `decaf-angular-testing` (render for real, no framework mocks), `decaf-angular-component` (README in same change), `decaf-angular-storybook` (story arg), `accessibility-audit` (accessible name translated).
- **Deviations from analog:** none in markup. The radio analog is forwarded to `ngx-decaf-radio`; the checkbox receives `switcher` the same way.
- **Quality checklist:** decoration `verified` (no new decoration); states `not checked` (no new view state); accessibility `verified` for the accessible name, via DOM assertions on `aria-label`; focus, contrast, targets `not checked` (no visual change).
- **Screenshots:** `not visually verified`, no BEFORE/AFTER pair. Reason: `not opened`, no screen changes (new opt-in `switcher` defaults to `false`; `aria-label` not visible). Owner to check: Storybook `Components/Crud Field` story (Default with `switcher` on, checkbox type), and the accessible name of any button whose `ariaLabel` is a locale key.
- **Kit findings worth a ticket:** none recorded.

### Flagged decisions

- DECISION FLAGGED FOR REVIEW: item 5 is only partly fixed. Clearing a date control still throws on validation: `ValidatorFactory.getFieldValue` (`src/lib/shared/ValidatorFactory.ts:49`, called at `:129` outside the `try`) calls `parseValueByType('date', '')`, which throws `[InternalError][500]`. This is the real consumer crash, and it is outside the allowed files, so it was not edited. The `getFormData` fix alone does not clear the crash. Needs a follow-up ticket or an owner call on editing `ValidatorFactory.ts` (a one-line blank guard for date types would be the obvious shape).
- DECISION FLAGGED FOR REVIEW: `list.directive.spec.ts` expectation changed to `preset-tag` (new behaviour) rather than keeping the old derived-tag expectation, because the spec's title claims an authoritative explicit item and the old value proved the overwrite. Reviewer to confirm.
- DECISION FLAGGED FOR REVIEW: `NgxFormService.spec.ts` was reformatted by Prettier, which also rewrapped an unchanged `FormGroup | FormArray` cast in the `addField` helper. Kept (formatting only); say so if it should be reverted.

### Tokens

- implementer: not available (harness exposes no per-run token counts)

### Fix round 1

Order: D6 (validator) then D5 (list `className`), a test commit and a fix commit per decision, plus one corrective commit for a gate regression the D6 guard caused. Head after this round: `129d1d89`.

#### Commits (on top of `e0cdc704`, local only, nothing pushed)

| Sha | Title |
| --- | ----- |
| `39008869` | DECAF-26 test(validator-factory): reproduce cleared date throwing in validation |
| `09bd3a09` | DECAF-26 fix(validator-factory): treat cleared values as absent before parsing |
| `d059b532` | DECAF-26 test(list): reproduce className not applied |
| `6d193e62` | DECAF-26 feat(list): apply className to the list rows wrapper |
| `129d1d89` | DECAF-26 fix(validator-factory): keep blank values their parser accepts (Status: in review) |

#### Files changed

- D6: `src/lib/shared/ValidatorFactory.ts` (`getFieldValue` + twice-corrected doc comment), `src/lib/shared/ValidatorFactory.spec.ts`.
- D5: `src/lib/components/list/theme.ts` (`ListComponentClass` slot with doc), `src/lib/components/list/list.component.ts` (`elementClass` override), `src/lib/components/list/list.component.html:45-47` (`[class]="elementClass"`), `src/lib/components/list/list.component.spec.ts` (theme contract block), `src/lib/components/list/README.md`.

#### Proofs (verbatim)

D6 before (`evidence/fix-round1-d6-before.txt`):
```
Test Files  1 failed (1)
     Tests  2 failed | 64 passed (66)
Error: [InternalError][500] Failed to parse value of type date from string -
 ❯ parseValueByType node_modules/@decaf-ts/ui-decorators/src/ui/utils.ts:101:10
 ❯ _ValidatorFactory.getFieldValue src/lib/shared/ValidatorFactory.ts:49:51
```
D6 after (`evidence/fix-round1-d6-after.txt`): `Test Files 1 passed (1)` / `Tests 66 passed (66)`.

D5 before (`evidence/fix-round1-d5-before.txt`):
```
Application bundle generation failed.
ERROR TS2305: Module '"./theme"' has no exported member 'ListComponentClass'.
```
D5 after (`evidence/fix-round1-d5-after.txt`): `Test Files 1 passed (1)` / `Tests 34 passed (34)`.

The `evidence/validator-date-repro.ts` probe was not rerun: it exercises `parseValueByType`, which is unchanged; the after-proof is the spec, as the round-1 prompt states.

#### Gates

- `npm run test:fast -- ...` (round-1 command plus `--include='lib/shared/ValidatorFactory.spec.ts'` and `--include='lib/components/form-elements/**/*.spec.ts'`): **45 files passed, 883 tests passed, 1 todo, 32.7 s** (`evidence/fix-round1-gate.txt`). An intermediate run with the blanket blank guard failed 1 test (`NgxFormService.spec.ts:468` lost `minlength`); fixed by the corrective commit, rerun green.
- `npm run lint`: exit 0, `All files pass linting.` (~6 min)

#### Deviations and flagged decisions

- DECISION FLAGGED FOR REVIEW: the decided D6 guard (blank string always becomes `undefined`) broke a green baseline contract — `NgxFormService.spec.ts:468` expects `{ required: true, minlength: true }` on an empty text control, and an `undefined` value skips `minlength`. The guard was narrowed instead: `undefined`/`null` never parse, and a blank string is treated as absent **only when the parser rejects it** (date), so a blank text keeps its value and `minlength` still runs. This is strictly narrower than the decision (no behaviour change outside the crash) and keeps the gate green; the alternative was editing `NgxFormService.spec.ts`, which is outside this round's allowed files.
- DECISION FLAGGED FOR REVIEW: D5 asserts the rendered class **set** instead of the literal `dcf-list-component custom-list` string order. Angular's string `[class]` binding applies its tokens right to left: the DOM renders `custom-list dcf-list-component` while `component.elementClass` is `dcf-list-component custom-list` (probed, not assumed). The spec asserts both: `component.elementClass` equals the analog string and `wrapper.classList` contains exactly those two classes. CSS class order has no meaning, and the container/card analogs (same binding) have the same behaviour.
- Flagged: the corrective commit `129d1d89` carries `Status: in review` because it is now the round's last commit; `6d193e62` (the intended last) also says `in review`. No commit was amended or rebased.
- Untouched, out of scope: the `#component` template ref on the rows wrapper is unused (pre-existing); the README "Testing" line still says `645 lines`.

#### Reference Map (D5)

- Target: `src/lib/components/list/list.component.html:45-47`, `src/lib/components/list/list.component.ts` (class members), `src/lib/components/list/theme.ts`.
- Analog: `src/lib/components/container/container.component.ts:116-128` (getter ending in `.trim()`), `src/lib/components/card/card.component.ts:103` (`[class]` string + `className()`).
- Kit primitives: none new; no class added, so `theme.ts` keeps its single new slot and there is no new theme-object contract.
- Inherited: `className` input from `src/lib/directives/base/base.directive.ts:138`; `elementClass` base getter at `:576-578`.
- Repo rules applied: `decaf-angular-component` (theme slot + README in the same change + `override`), `decaf-angular-testing` (theme contract through the DOM, render for real, one scoped gate call).
- Browser: `not opened`. No screen changes: with `className` unset the wrapper class is unchanged. Owner check: a list route with `list.props.className` set.

#### Fix round 1 tokens

- implementer (fix round 1): not available (harness exposes no per-run token counts)

### Fix round 2 (full-suite regression)

Cause: D2 (fa7974ba) pipes the button aria-label through `TranslatePipe`, and the pipe subscribes to
`onTranslationChange`/`onLangChange`/`onFallbackLangChange` and calls `get` the first time the binding evaluates
(`DcfButtonComponent` template). Those entry-point specs never instantiated a translate pipe before D2 (the
aria-label was a raw attribute), so their `TranslateService` stubs were incomplete. Full suite at 129d1d89:
8 files failed, 103 tests failed (`evidence/close-full-suite.log`). Before this round's fix:
`evidence/fix-round2-before.log` (the 8 files: 103 failed | 137 passed, same numbers). No failure predates the
branch: the branch touches no file under `src/agent`, `src/kanban` or `src/gantt`, and all 8 files were green at
base 07049e5e.

Per-file cause (103 total):
- chat-header (24), chat-history-item (26), chat-conversation (19), chat-notification (13): stubs lacked
  `onFallbackLangChange` — `transform` subscribes to it unconditionally.
- kanban-card (11): stub lacked `get` (and `onFallbackLangChange`); its language-change test also needs
  `getCurrentLang`/`getFallbackLang`, read inside the pipe's subscription callbacks when the lang event fires.
- kanban-column (7): stub lacked `onFallbackLangChange`.
- kanban-board (1): the projected-templates test's inline provider lacked `get`.
- gantt (2): stub complete, but its fake `get` prefixed `translated:` to every unknown key, so D2's second
  translation pass doubled the prefix in two exact-equality assertions.

DECISION FLAGGED FOR REVIEW: fixed the specs' translate stubs/providers vs a component-side guard that tolerates
hosts whose `TranslateService` lacks `get` — the guard was rejected because the aria-label binding translates
exactly like `label` already does in the same template (same pipe, same service contract), so a component-side
toleration would diverge from the label path and hide broken host setups. The prompt's own preference order lands
on the stubs.

DECISION FLAGGED FOR REVIEW: gantt fake `get` now returns an unknown key unchanged (the real ngx-translate
missing-key contract) vs updating the two failing expectations to the double-prefixed values — with a real
catalog, unknown aria-label keys pass through unchanged, so the faithful fake keeps the assertions honest. The
one test that renders date-picker label keys through `get` ("prefills start, end and progress from the task with
translated labels") now provides the catalog text it asserts (Start/End/Progress), keeping the translation proof.

#### Commits (on top of 129d1d89, local only, nothing pushed)

| Sha | Title |
| --- | ----- |
| `078be073` | DECAF-26 fix(specs): complete translate stubs for the translated button aria-label |
| `dc9a1aa8` | DECAF-26 fix(specs): keep the stub fixes on base formatting |

`dc9a1aa8` exists because 078be073 ran `prettier --write` over files that were already not prettier-clean at base
(~1000 reformatted lines, hook-filtered base check); it restores base formatting and keeps only the semantic
fixes. Net diff vs 129d1d89: 8 spec files, 39 insertions, 24 deletions. The six files stay prettier-dirty as at
base (round-1 precedent: formatting kept out of the focused diff).

#### Files

Only the 8 failing spec files (allowed scope). No button/component file needed; no new public symbol, so no doc
comments changed.

#### Gates

- Scoped (ONE call: 8 entry specs + visibility/list/list-directive/NgxFormService/crud-field/button/
  ValidatorFactory/form-elements/engine-contract): exit 0, **53 files passed, 1123 tests passed, 1 todo**,
  tests 16.4 s (`evidence/fix-round2-scoped.log`).
- Full suite `npm run test:fast`: exit 0, **Test Files 477 passed (477), Tests 7472 passed | 1 skipped | 1 todo**,
  tests 179.5 s (`evidence/fix-round2-full-suite.log`).
- `npm run lint`: exit 0, **`All files pass linting.`** (`evidence/fix-round2-lint.log`). Run through
  `rtk proxy`: the hook's rewritten lint run exits 1 with a false `.storybook/main.ts` project-service parsing
  error plus the hook's own JSON parse failure — outside this change's scope, not a real lint result.

Dev server: not started (test-only fix, no screen change). Browser: not opened.

#### Fix round 2 tokens

- implementer (fix round 2): not available (harness exposes no per-run token counts)

### Fix round 3 (D5-R: always-rendered root, head `dc9a1aa8`)

Implemented the Round 3 decision exactly: one root `<div [class]="elementClass">` wrapping the
whole list template (no `@if`, no other attribute, unpositioned), rows wrapper demoted to the
static `dcf-list-rows` hook keeping `#component`.

#### Commits (on top of `dc9a1aa8`, local only, nothing pushed)

| Sha | Title |
| --- | --- |
| `bb2e88ba` | `DECAF-26 test(list): reproduce className missing while empty or loading` (Status: in progress) |
| `6ea50eed` | `DECAF-26 fix(list): apply className on an always-rendered root element` (Status: in review) |

#### Files changed

- `src/lib/components/list/list.component.spec.ts` — round-2 theme-contract block replaced by the
  D5-R contract (5 its): slot value, exactly one `.dcf-list-component`, base+`className` classes in
  rows/empty/skeleton states (each with and without `className`), rows wrapper carries
  `dcf-list-rows` and NOT the slot class, refresher inside the root.
- `src/lib/components/list/list.component.html` — whole template wrapped in the root div; rows
  wrapper is now `<div class="dcf-list-rows" #component>`. Prettier run on this touched file only.
- `src/lib/components/list/list.component.ts` — `elementClass` doc comment only (root element,
  always rendered).
- `src/lib/components/list/theme.ts` — `ListComponentClass` doc comment only (value unchanged).
- `src/lib/components/list/README.md` — `className` bullet and usage example comment rewritten:
  root always rendered, rows hook `dcf-list-rows`, `.dcf-list-component > ion-list` caveat.

#### Spec before/after

- BEFORE (`evidence/round3-before-list.log`, at `dc9a1aa8` + spec commit): the 4 new state its
  failed for the intended reason — `rootCount 0` while empty/skeleton, rows wrapper still carried
  the slot class, refresher outside any root (`expected null to be truthy`); `Tests 4 failed | 32
  passed (36)`, 5.96 s.
- AFTER (`evidence/round3-after-list.log`): same file green — `Test Files 6 passed (6), Tests 125
  passed (125)`, 6.39 s tests / 29 s wall (round-3 baseline was 6 files, 123 tests).

#### Gates (foreground, one at a time)

1. Scoped (ONE call: `lib/components/list/**` + list directive + table + engine contract
   `list-*`): exit 0, **6 files passed, 125 tests passed**, 29 s wall
   (`evidence/round3-after-list.log`).
2. Full suite `npm run test:fast` (no `--include`): exit 0, **Test Files 477 passed (477), Tests
   7474 passed | 1 skipped | 1 todo**, 130 s wall (`evidence/round3-after-full.log`). No spec
   outside the list scope needed changes.
3. `npm run lint`: exit 0, **`All files pass linting.`**, 12 s (`evidence/round3-lint.log`). No
   `rtk proxy` detour needed this round.

#### Browser verification (dev server reused on 8110, `playwright-cli`)

- BEFORE taken from `dc9a1aa8` by checking out the base `list.component.html` only (fix was
  already committed; tree work never discarded), live-reload rebuild, then AFTER from HEAD the
  same way. Routes: `/demos/categories` (rows) and, for the no-rows state, the search-empty branch
  of the same list (filter `zzz-none`).
- 16 shots under `evidence/`: `before-list-{rows,empty}-{wide,390}-{light,dark}.png` and
  `after-list-…` same names. Dark shots are dark (verified by opening them); dark driven with
  `page.emulateMedia({ colorScheme: 'dark' })`, which flips the app's own `dcf-palette-dark`
  palette (the app header also carries a manual dark toggle).
- DOM probes: AFTER has exactly one `.dcf-list-component` (class exactly `dcf-list-component`,
  this route sets no `className`), `.dcf-list-rows` present with the rows, and `ion-refresher`
  INSIDE the root (matches the decision's `closest("ion-content")` analysis). BEFORE probes: with
  no rows the root count was **0** (the reported bug, visible in the real app).
- No layout shift: the 4 before/after empty pairs are byte-identical PNGs (fresh retakes, mtimes
  differ — the class has no CSS anywhere, so the pixel output is unchanged). The rows pairs differ
  only because reloading the SPA regenerates the Faker records; the AFTER rows shot was inspected
  visually (list, searchbar, create button and rows all intact).

#### Flagged decisions

- `DECISION FLAGGED FOR REVIEW: browser empty state verified through the search-empty branch (list filter with no matches) vs a real `list-empty` route — the demo app has no empty-list route: `seedRamData` generates 6 records for both seeded models (`CategoryModel`, `ListOnlyModel`), so every list route has rows. The `list-empty` testid inside the root is proven by the unit contract (empty fixture), and the search-empty branch renders inside the same root in the browser.`

- Infinite scroll was not exercised in the browser: no demo route uses `type: 'infinite'`, so only
  pull-to-refresh was probed (attaches inside the root). The infinite branch stays covered by the
  list/directive unit specs, all green in the scoped gate.

#### Fix round 3 tokens

- implementer (fix round 3): not available (harness exposes no per-run token counts)

STATUS: DONE
