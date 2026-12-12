# Delegated task k6 — multi select fixes and range initial fill (2026-12-11)

Delegate session executed the `prompts/multi-select-range-k6.md` page directly (no sub-delegation).
Branch `DECAF-26_newForAngular`, edited in place, no browser/dev-server/storybook/commit/push.

## Reference Map (read this session, `file:line`)

| File | Role |
| --- | --- |
| `src/lib/components/form-elements/multi-select/multi-select.component.ts:53` | `DcfMultiSelectComponent extends DcfSelectComponent`; only `initialActiveIndex`, `handleSelect`, `triggerClasses`, `chevronClasses`, `optionStateClasses` are local |
| `src/lib/components/form-elements/select/select.component.ts:380-491` | Inherited shared combobox machinery used as-is: `toggleDropdown` (clears the search term on close, 380), `initialActiveIndex` (397), `moveActive`/`setActive` over `visibleOptions` (410-425), `handleTriggerEnter` (434), `handleEscape` (460), `handleTab` (469), `handleFocusOut` (478), `handleSearch` (488), `searchable`/`visibleOptions` computeds (185-196), search focus effect (148-151) |
| `src/lib/components/form-elements/select/select.component.html:6,84-105,117,154-162` | Analog for A1 (`(focusout)` on the wrapper) and A2 (search markup, filtered loop, no-results row, activedescendant gating) |
| `src/lib/components/form-elements/select/theme.ts:16` | `SELECT_SEARCH_THRESHOLD = 6` |
| `src/lib/components/badge/theme.ts:101` | Badge light primary palette duplicated into the chip slots |
| `src/lib/tokens.spec.ts:396-435` | Existing WCAG 4.5:1 proof for the exact badge light primary pairing (light `text-primary-500` on `bg-primary-50`, dark `text-primary-300` over `bg-primary-500/15` on the dark surface) |
| `src/lib/directives/form-field/form-field.directive.ts:116-121,150` | `resolvedFormGroup`, `formControl` model (base of the range's control resolution) |
| `node_modules/@decaf-ts/ui-decorators/lib/esm/ui/Rendering.js:493` | Proof for B: `toFieldDefinition` always writes `childDefinition.props.value = formatByType(type, model[key], format)` — `undefined` on an empty CREATE record |
| `src/lib/engine/NgxRenderingEngine.ts:1348-1395` | Engine `hydrate`: `setInput('value', undefined)` overrides the component's `model<number>(0)` default |
| `src/app/forms/FormElementsUnwrappedForm.ts:28,150-160` | Unwrapped model renders as `ngx-decaf-crud-form` (form-group branch) with `range?: number`, no initial value |
| `src/assets/tailwind.theme.css:81-88` | Primary scale is `color-mix(in oklch, ...)` — contrast cited from `tokens.spec.ts` instead of hand-computed hexes |

## B — Range: root cause and fix

**Root cause (component, not the page).** The page is legitimate: `range?: number` is optional
with no initial value. Chain, all verified in code:

1. `ui-decorators` `toFieldDefinition` ALWAYS writes `props.value` from the record property
   (`Rendering.js:493`) — `undefined` for an untouched CREATE record.
2. `NgxRenderingEngine.hydrate` (`NgxRenderingEngine.ts:1358/1370`) applies it with
   `setInput('value', undefined)`, overriding `DcfRangeComponent`'s `model<number>(0)` default:
   `value()` is `undefined` on load.
3. Template bound `[value]="value()"` → DOM `el.value` becomes the invalid string `"undefined"`
   → the browser's value sanitization draws the thumb at the range DEFAULT: the midpoint
   (`min + span/2` = 50 for 0–100).
4. `fillPercent` computed `(undefined - 0) / 100 * 100` → `NaN` → `--dcf-range-fill: NaN%` is an
   invalid paint value → the gradient is dropped and only the base gray track shows. Fill (0
   painted) and thumb (midpoint) disagree until the first input event writes a number.

The prompt's hypothesis is confirmed, with the correction that the disagreement is
`undefined`→`NaN%` vs browser-midpoint, not `0` vs midpoint: the model default 0 never survives
the engine hydration.

**Fix (component only, read-only at render time):**

- `range.component.ts:169-180` — new `effectiveValue` computed: reads the bound control's value
  when one is attached (`activeControl()`, range.component.ts:77 — explicit `formControl` or
  `resolvedFormGroup.get(controlLookupPath())`, the control `[formControlName]` binds), else the
  `value` model; absent/non-numeric values resolve to the browser default midpoint.
- `range.component.ts:189-197` — `fillPercent` now computes from `effectiveValue` (clamping and
  the disabled/empty-span `0%` rules unchanged).
- `range.component.ts:57-75` — `controlValue` mirror signal + constructor effect: mirrors
  `activeControl().value` and its `valueChanges` (same pattern as the select's
  `controlledFormValue`), so a caller-driven `patchValue` moves the fill.
- `range.component.html` — form-group branch no longer binds `[value]` (the control owns the
  DOM value; the old `[value]` binding fought `NumberValueAccessor.writeValue` every change
  detection); the standalone branch keeps `[value]="value()"`. `aria-valuenow` in BOTH branches
  now binds `effectiveValue()` so the accessible value matches the drawn thumb.

No write path was added: `effectiveValue`/`fillPercent` are read-only computeds; an untouched
range still submits no value (specs assert the control stays `null` and the model stays `0`).

## A — Multi select

**A1 — Close on outside click.** The single select closes through `(focusout)` on its wrapper
(`handleFocusOut`, `select.component.ts:478`): when focus leaves the wrapper and `relatedTarget`
is outside it, the panel toggles closed. A mouse click on a non-focusable page area moves focus
off the trigger (to `body`), which fires that same `focusout` — the inherited mechanism already
covers outside clicks, so the fix is the inherited binding on both multi-select template
branches: `(focusout)="handleFocusOut($event)"` on the `dropdownWrap` div
(`multi-select.component.html:44,257`). Clicks that move focus INSIDE the wrapper (option rows,
search box, chip remove) carry an inside `relatedTarget` and keep the panel open, so selecting
an option never closes the multi select. Escape still closes (existing bindings + new
`(keydown.escape)` on the trigger, parity with the single select). The single select shares the
same gap profile, so NO shared-base change was needed — both close identically.

**A2 — Search box, same rule as the single select.** Full reuse of the inherited members —
`searchable`, `searchTerm`, `searchEl`, `visibleOptions`, `handleSearch`,
`handleTriggerArrow`, `handleTab`, `activeOptionId` and the base constructor's focus effect —
no logic re-implemented. Per branch (`multi-select.component.html:152-181,365-394` and the
trigger edits at `:57,270`):

- Search box rendered `@if (searchable())` (> `SELECT_SEARCH_THRESHOLD` = 6 options) above the
  list, with the select's markup shape and the new `theme.search`/`theme.searchInput` slots.
- The search input is OUTSIDE `role="listbox"` (a text input must not live inside a listbox):
  the absolute panel `div` became a plain container and `theme.dropdownInner` is now the
  `role="listbox"` element (same ids/aria bindings, still `tabindex="0"`, Escape bound on the
  panel so it bubbles from rows and the box).
- Options iterate `visibleOptions()` (filtered, case-insensitive by rendered text); option ids
  and `aria-activedescendant` follow the filtered indices; while searchable the trigger drops
  `aria-activedescendant` and the search input carries it (mirror of the single select).
- Trigger `End` now jumps to `visibleOptions().length - 1` (was the unfiltered `options()`
  length); arrows/Home/Enter already run over the filtered list through the inherited methods.
- Focus moves to the box on open (inherited effect); the term clears on close (inherited
  `toggleDropdown`); a no-match search renders the `component.select.no_results` row
  (`theme.empty`, `role="status"`). Both keys already exist in `src/lib/i18n/data/en.json` and
  `pt.json` (`component.select.search`, `component.select.no_results`) — no catalog change.
- Already-selected options stay in the filtered list with their selected accent; a second click
  deselects without closing (spec-covered).

**A3 — Chips in the badge light primary palette.** `multi-select/theme.ts`:

- `chip` (theme.ts:116) and `chipStatic` (theme.ts:99) now carry the badge light primary four
  tokens `bg-primary-50 text-primary-500 dark:bg-primary-500/15 dark:text-primary-300`,
  duplicated into the slots (badge theme NOT imported).
- `chipRemove` (theme.ts:119) swaps gray for the same palette's text steps
  (`text-primary-500 hover:text-primary-600 dark:text-primary-300 dark:hover:text-primary-200`),
  so the remove icon's contrast equals the chip text's pairing — proven ≥ 4.5:1 in
  `src/lib/tokens.spec.ts:396-435` for exactly these tokens over these backgrounds (light
  `primary-50`, dark `primary-500/15` composited on the dark surface). The `focus-visible`
  outline tokens are untouched.
- New slots `search` / `searchInput` / `empty` (theme.ts:130-132) reference
  `selectTheme.search` / `searchInput` / `empty` (existing precedent: `chevronOpen`,
  `option`, `optionSelected` already reference the select theme).

## Files changed

| File | Change |
| --- | --- |
| `src/lib/components/form-elements/range/range.component.ts` | `controlValue` mirror + constructor effect, `activeControl()`, `effectiveValue` computed; `fillPercent` reads `effectiveValue`; JSDoc for all new members |
| `src/lib/components/form-elements/range/range.component.html` | form branch: `[value]` binding removed, `aria-valuenow` → `effectiveValue()`; standalone branch: `aria-valuenow` → `effectiveValue()`; `<!-- @prettier-ignore -->` guard on the required-mark span (Prettier reflow broke the exact-`textContent` spec) |
| `src/lib/components/form-elements/range/range.component.spec.ts` | 3 new tests: midpoint fill while no value exists (then first-interaction paint), bound-control tracking without writing into it, form-group branch midpoint + `patchValue` tracking |
| `src/lib/components/form-elements/multi-select/multi-select.component.html` | both branches: `(focusout)` on `dropdownWrap`, escape on trigger, `End` over the filtered list, activedescendant gating, search box, filtered loop, no-results row, listbox moved to the inner list |
| `src/lib/components/form-elements/multi-select/theme.ts` | chip palette (A3), `search`/`searchInput`/`empty` slots + interface/JSDoc |
| `src/lib/components/form-elements/multi-select/multi-select.component.spec.ts` | new tests: focusout closes outside/keeps open inside, open-on-select, badge chip palette (theme + rendered DOM + chipStatic), search suite (threshold, focus on open + theme slots + activedescendant hand-off, case-insensitive filter, filtered keyboard nav + select-once + stay-open + term cleared, no-results row, selected options kept) |
| `src/lib/components/form-elements/multi-select/README.md` | close-on-outside, search-box contract, chip palette contract; new gotchas (focusout binding, listbox placement); test list updated |
| `src/lib/components/form-elements/range/README.md` | fill/thumb agreement contract, control-owned DOM in the form branch, read-only guarantee; new do-not-regress entries; spec pointer updated |

## Gates (owner rule: once at the end, one at a time, output to file)

1. `npm run test:fast > /tmp/k6-test-fast.log` — **FAIL first run** (1 failure: Prettier reflowed
   the range required-mark span and the pre-existing exact-`textContent` assertion got
   whitespace; fixed with the skill-sanctioned `@prettier-ignore` markup guard, no assertion
   weakened) → rerun **PASS: 428 files, 6669 passed, 0 failed** (1 skipped, 1 todo).
2. `npm run build:lib > /tmp/k6-build-lib.log` — **PASS** (exit 0, no errors/warnings in log).

Both log files deleted after the gates, per the completion gate.

## Documented symbols

- `DcfRangeComponent.effectiveValue`, `.activeControl()`, `.controlValue` (JSDoc on each),
  `fillPercent` JSDoc updated.
- `IMultiSelectTheme.search` / `.searchInput` / `.empty` (+ interface JSDoc), chip palette noted
  in `chip`/`chipStatic`/`chipRemove` property docs.

## Flagged decisions

- DECISION FLAGGED FOR REVIEW: `chipStatic` (read-only branch chips) received the same badge
  light primary palette as the editable chips, per the k6 instruction ("Apply the same palette
  to chipStatic ... Flag if chipStatic should have stayed gray"). Owner judgement call: a
  read-only chip now reads like a selected badge; if that is wrong for the READ/DELETE views,
  revert only the `chipStatic` slot (`theme.ts:99`).
- DECISION FLAGGED FOR REVIEW: the multi-select panel's `role="listbox"` moved from the absolute
  panel div to the inner list so the new search input stays outside the listbox semantics
  (a11y-driven; ids, tabindex and Escape behavior preserved, existing C13/C14 specs unchanged).
- DECISION FLAGGED FOR REVIEW: in the range's form-group branch the template `[value]="value()"`
  binding was REMOVED (control owns the DOM). Behavior-identical on every observed path and it
  removes a binding that fought `NumberValueAccessor.writeValue` on later `patchValue`; if any
  consumer relied on the model painting the DOM while a control is attached, this is the spot.

## Owner browser check (`http://localhost:8110/features/form-elements`, dev server NOT started here)

1. Unwrapped section, range: thumb AND filled track agree on load (fill paints to the midpoint);
   untouched submit still sends no `range` value; after moving the thumb, fill follows.
2. Multi select (>6 options story): search box appears, focuses on open, filters
   case-insensitively; arrows/Home/End/Enter run over the FILTERED list; selecting stays open;
   clicking elsewhere on the page closes it; Escape closes and refocuses the trigger; term is
   gone when reopening.
3. Chips: light primary badge look, dark palette variant, remove X contrast in both palettes.
4. READ/DELETE (or readonly) view: static chips now primary-tinted (flagged above).
5. Single select regression sweep on the same page: its own outside-click close and search box
   behavior unchanged.

STATUS: DONE

## k7 - more multi select options on the demo page (2026-12-11)

The demo page multi select had 3 options, below `SELECT_SEARCH_THRESHOLD` = 6, so the k6 search
box never rendered there. Follow-up executed with the k6 rules (delegate session, no browser, no
commit, gates once at the end).

**Change.** Both form models got their own `MULTI_SELECT_CHOICES` constant — the 3 existing
colours plus 5 new (yellow, orange, purple, pink, black), 8 options total — and the multi-select
field now points at it:

- `src/app/forms/FormElementsWrappedForm.ts` — new `MULTI_SELECT_CHOICES` (after `CHOICES`),
  `multiSelect` `options: MULTI_SELECT_CHOICES`; `CHOICES` untouched for the select and the
  radio (a radio group must not grow).
- `src/app/forms/FormElementsUnwrappedForm.ts` — same constant and same `options` swap.

Duplicated per file, exactly like `CHOICES` already is: sharing one exported constant would need
a new shared file (not in the allowed set) or an awkward form-importing-form import.

**Locale catalogues.** The `formElementsPage.options` block exists only in
`src/assets/i18n/en.json` and `src/assets/i18n/pt.json` (grep over `src/assets/i18n/` and
`src/lib/i18n/data/`); both got the 5 new keys — en `Yellow, Orange, Purple, Pink, Black`,
pt `Amarelo, Laranja, Roxo, Rosa, Preto`. JSON re-parsed after the edit.

**Page spec.** `src/app/pages/form-elements/form-elements.page.spec.ts` NOT changed: it counts
component instances per tag (`'ngx-decaf-multi-select': 1`), never options; its `LABELS.options`
bag is mock translation data no assertion sizes.

No seed data, no other page change.

**Gates (once at the end, one at a time, output to file, logs deleted after):**

1. `npm run test:fast > /tmp/k7-test-fast.log` — **PASS**: 428 files, 6669 passed, 0 failed
   (1 skipped, 1 todo).
2. `npm run build:lib > /tmp/k7-build-lib.log` — **PASS**: exit 0, no errors/warnings in log.

Owner browser check (`http://localhost:8110/features/form-elements`): both multi selects now
open with the search box focused (8 > 6); filtering finds the new colours; select and radio
still show exactly red/green/blue in both sections.

STATUS-K7: DONE

## k8 - final gates (2026-12-11)

All five gates run in the foreground, ONE AT A TIME (L-304), each writing its output to a file
once.

| # | Gate (output file) | Result | Counts | Duration |
| --- | --- | --- | --- | --- |
| 1 | `npm run lint` (`/tmp/k8-lint.log`) | **FAIL → fixed → PASS** (exit 0) | 0 errors, 0 warnings | ~5s per run |
| 2 | `npm run test:fast` (`/tmp/k8-test-fast.log`) | **PASS** | 428 files, 6669 tests passed, 0 failed (1 skipped, 1 todo) | 121s |
| 3 | `npm run test:app` (`/tmp/k8-test-app.log`) | **PASS** | 58 files, 363 tests passed, 0 failed | 38s |
| 4 | `npm run build:lib` (`/tmp/k8-build-lib.log`) | **PASS** | exit 0, no errors/warnings in log | 37s |
| 5 | `npm run storybook:build` (`/tmp/k8-storybook.log`) | **PASS** | exit 0, built to `dist/storybook/for-angular` | 25s |

**Fix made (gate 1, this session's k6 work).** `@angular-eslint/template/interactive-supports-focus`
flagged the multi-select panel `div` in both branches (2 errors): it carried
`(click)="$event.stopPropagation()"` and `(keydown.escape)` without being focusable. The click
was a no-op — the panel is a SIBLING of the trigger inside `triggerCol`, so panel clicks never
reached the trigger's `toggleDropdown` handler — removed outright. The `(keydown.escape)` moved
to the inner `role="listbox"` div, which already has `tabindex="0"` (option rows and the search
input keep their own Escape bindings, so Escape coverage is unchanged). No test weakened; the
existing Escape-close specs still assert through the listbox element.

**Tracked build-output changes left in place, not reverted (as instructed):**

- `src/assets/core.css` — regenerated during this session's gate builds; the new minified line
  carries this session's utilities (e.g. `hover:text-primary-200`, `dark:bg-primary-500/15`,
  `max-h-60` from the multi-select search work). One line changed (the file is minified).

The five log files were deleted after the gates.

STATUS-K8: DONE
