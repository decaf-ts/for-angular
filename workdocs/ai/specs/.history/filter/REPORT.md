# Filter - report

## Open for user

None. The searchbar dependency (door 3) reuses that spec's approved contract, with a
stub-in-tests fallback recorded if searchbar has not landed; index resolution follows the
searchbar spec's `Model.indexes` adaptation; `ion-chip`/`ion-select` stay per the user's
Ionic-direction rule. All recorded as user-delegated defaults in `plan.md` `Assumptions`.

## Specification

- Author: orchestrator subagent, spec-lean profile `light` (budget 150k), 2026-09-22
- Artifacts: `plan.md` (17 acceptance criteria, 4 slices + validation slice, 5 one-way doors,
  8 user-delegated defaults, 0 open questions), `checks.md` (17 checks, 9 coverage sets,
  9 swept dimensions, one-builder handoff at ~60k)
- Validators: `validate_plan.py` 0 errors / 0 warnings; `validate_checks.py` 0 errors /
  0 warnings (direct artifact path)
- Scope: Plan + Checks only — no Build, no Verify, no source edits, no git operations
- Verified during planning: `component.filter.*` keys (including `operators.*`) already exist in
  both i18n catalogs; `IFilterQuery`/`IFilterQueryItem`/`FilterCondition` already declared in
  `src/lib/shared`; the local `ngx-decaf-icon` supports the template's `[button]` usage;
  upstream ships no filter spec

## Complexity

- Score: 5
- Justification: one stateful step machine (index → condition → value) with a suggestion
  dropdown, chip management and a sort sub-panel — more branching than the searchbar, none of
  the overlay/FormArray weight of modal or fieldset. The load-bearing part is the `IFilterQuery`
  envelope (door 2) the table spec will consume. Handoff arithmetic: ~60k of 150k — one
  builder, no mechanism ask.

## Implementation

Not started.
## Review fixes (2026-09-22)

Independent code review of the landed filter build surfaced 10 findings; all 10 were verified against the code and fixed inside `src/lib/components/filter/**`, with the spec updated in the same change (checks C1–C17 plus new RF1–RF5 review-finding proofs).

| # | Severity | Finding | Fix | Where |
| --- | --- | --- | --- | --- |
| 1 | HIGH | Backspace wiped every committed filter (`filterValue = []`) silently, even with text in the input (keydown precedes the ngModel update) | Binding only acts on the empty input and routes through `reset()`, which submits | `filter.component.html:28`, `filter.component.spec.ts` (RF1) |
| 2 | HIGH | Chip removal mid-build dropped the in-progress item but left `step`/`lastFilter` stale; the next selection wrote an index as a condition and step 3 overwrote a surviving committed filter | In-progress items are no longer pushed at step 1 (commit-only push), and `removeFilter` always resets `step = 1` and `lastFilter = {}` | `filter.component.ts` `addFilter` (635), `removeFilter` (733), spec RF2 |
| 3 | HIGH | `multiple = false` accepted more filters via stale step-0 option clicks (early return before `step++` left the build re-enterable) | Guard rejects any selection while one complete filter exists and resets step/options coherently | `filter.component.ts:640-644`, spec C4 (select twice, second rejected) |
| 4 | MEDIUM | `submit()` could emit incomplete query items (`{index}` or `{index, condition}`) | Only complete items (index, condition and value present) are emitted | `filter.component.ts:791-796`, spec RF3 |
| 5 | MEDIUM | `query: this.filterValue` leaked the live mutable array | A defensive copy is emitted | `filter.component.ts:798`, spec RF4 |
| 6 | tests | No coverage for the five behaviors above | RF1–RF5 added; C4/C12 rewritten for the fixed behavior | `filter.component.spec.ts:675-757` |
| 7 | LOW | Two statements collapsed on one line (`inputElement` fallback + keyboard check) | Split | `filter.component.ts:637-638` |
| 8 | LOW | Desktop dropdown showed the raw key while mobile translated operators/indexes | Both branches render a shared translated `ng-template` (`#filterOptionLabel`), `NgTemplateOutlet` added to imports | `filter.component.html:44,89,135-141` |
| 9 | LOW | Chip removal matched by value only, so two chips with the same value both vanished | Positional removal — the template passes `$index`, `removeFilter(index: number)` | `filter.component.html:19`, `filter.component.ts:733`, spec RF5 + C12 |
| 10 | LOW | `handleSortDirectionChange` guard could never be false | Dead guard dropped; flip + submit unconditional | `filter.component.ts:815-818` |

Validation: tsc spec, tsc lib, lint lib and the filter spec suite (22/22) all pass; the full suite shows only the 3 known pre-existing failures recorded by the builder (login-layout, card row-layout, DecafFakerRepository flake — green alone). `npm run docs` fails on pre-existing JSDoc parse errors in `modal.component.ts:741/750` and `searchbar.component.spec.ts:195/199` (files outside this fix's scope; checks.md C17 already excludes the docs step from gating). Full per-command detail: `fix-report.md` in this folder.

## Draft preview (2026-09-22)

Restores upstream's mid-build chip preview that the commit-only push (finding 2) had removed: while a filter build is in progress the template now renders the draft's index and condition as chips after the committed ones, sourced from the separate draft state (`lastFilter`) so `filterValue` keeps holding committed filters only.

| # | Change | Where |
| --- | --- | --- |
| 1 | Draft chips: `@if (step > 1 && lastFilter.index)` renders the draft index chip, `@if (step > 2 && lastFilter.condition)` the condition chip, both as `ion-chip[outline]` with a `ti-x` close icon, class `dcf-filter-draft`, visually matching upstream's mid-build chips | `filter.component.html:10-21` |
| 2 | `cancelDraft()` resets the draft machine (`step = 1`, `lastFilter = {}`, options/filteredOptions cleared, dropdown closed, input cleared) and never reads or writes `filterValue`; wired to the draft chips' close icons | `filter.component.ts` (`cancelDraft`, after `removeFilter`) |
| 3 | Backspace on an empty input while building cancels the draft first; when idle it keeps the RF1 behavior (`reset()`) | `filter.component.html` `keydown.backspace` binding |
| 4 | MIGRATION NOTES entry 11 records the draft-state design replacing upstream's step-1 push | `filter.component.ts` MIGRATION NOTES |
| 5 | DP1 (draft chips at step 2 and step 3, `filterValue` untouched) and DP2 (draft-chip X cancels without touching committed filters or emitting; Backspace cancels the draft first) added; RF1–RF5 and C4/C12 unchanged and passing | `filter.component.spec.ts` |

All previous fixes kept intact: positional `removeFilter(index)`, the `multiple = false` guard, the complete-only copied `submit()`, the reset on chip removal, and the shared translated option-label template. `filter.stories.ts` needed no change (it never referenced draft state).

Validation: `tsc -p tsconfig.spec.json`, `tsc -p tsconfig.lib.json`, `eslint src/lib/components/filter` and the filter spec suite (24/24) all pass. Full detail: `preview-report.md` in this folder.

## Draft chips not removable (2026-09-22)

User rejected the close icon on draft chips. Draft chips now render without a close icon, as upstream did; the build is cancelled only by Backspace on an empty input while `step > 1` (`cancelDraft()`). DP2 now asserts no remove icon is rendered. MIGRATION NOTES 11 and the `cancelDraft()` JSDoc updated.
