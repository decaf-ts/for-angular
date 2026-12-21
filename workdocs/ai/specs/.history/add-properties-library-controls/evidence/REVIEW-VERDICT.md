# REVIEW VERDICT — add-properties rebuilt on library controls

- Repository: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`
- Branch: `DECAF-26_control-size-tokens` (in place, no push, no merge)
- Base: `4733d7b094e52067ce15ac41f0ef6dbbc92ee4ea`
- Reviewed task commits: `3c5190dc`, `8587cf42`, `981f6377`
- Excluded per planner dispatch: concurrent commit `1388e4e8` (`src/app/models/ScrumPageModel.ts`)
  and the uncommitted `src/app/AppRoutes.ts` formatting change
- Spec: `plan.md`, `checks.md`, `REPORT.md`; evidence: `trace.md`, `PROPOSALS.md`,
  `before-after.md`, `measurements-after.json`, reviewer `review-head-*`
- Skills loaded (repository): `decaf-angular-component`, `decaf-angular-styling`,
  `decaf-angular-testing`, `decaf-angular-storybook`, `accessibility-audit`,
  `decaf-angular-overrides`, `browser-harness`, `playwright-cli`, `spec-lean`
- Skills loaded (global): `code-reviewer` (`SKILL.md`, `rules/universal.md`,
  `languages/typescript.md`), `angular`, `typescript`, `vitest`

## Gates at HEAD

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit | `npm run test:fast -- --include='lib/components/add-properties/add-properties.component.spec.ts' --include='lib/components/builders/model/model-builder.component.spec.ts' --include='lib/components/theme-contract.spec.ts'` | PASS — 3 files, 57 tests (add-properties 21, model-builder 33, theme-contract 3) |
| Typecheck spec | `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` | PASS — exit 0 |
| Typecheck lib | `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` | PASS — exit 0 |
| Lint | `rtk proxy npm run lint` | PASS — `All files pass linting.` |
| CSS freshness | `npm run check:lib-css` | FAIL — `src/assets/core.css` stale from concurrent commit `1388e4e8` (note N4; not this delivery) |
| Storybook build | `npm run storybook:build` | PASS — `Storybook build completed successfully`, exit 0 |
| Full suite | `npm run test:fast` (detached once at HEAD) | PASS — 608 files passed, 8709 tests passed, 1 skipped, 1 todo, exit 0 |
| Live walk | Playwright against Storybook `:6006` and dev app `:8110` | see `review-head-live-walk.md` / `review-head-probe.json` |
| code-reviewer scripts | `pr_analyzer.py` / `code_quality_checker.py` / `review_report_generator.py` (base `4733d7b0`, head `981f6377`) | 100/100, APPROVE, 0 issues (supporting only; manual findings stand) |

Full suite status: PASS — `Test Files 608 passed (608)`, `Tests 8709 passed | 1 skipped | 1 todo (8711)`, `FULL_SUITE_EXIT=0`.

## Refusing findings

### F1 — Focus is lost after deleting a row adjacent to a read-only row (C10 / AC 9)

- File: `src/lib/components/add-properties/add-properties.component.ts:332-351` (`deleteProperty`),
  `:531-547` (`applyFocus`); template `:34-44` (delete button `[disabled]="row.readonly"`).
- Defect: `deleteProperty` picks the previous/next row by index regardless of whether that row
  is read-only. `applyFocus` then calls `focus()` on the target row's delete `button`, which is
  `disabled` for read-only rows (`focus()` on a disabled button is a no-op), so the focused
  delete button of the removed row goes away and focus falls to `<body>`.
- Proof at HEAD (command and output in `review-head-live-walk.md` §4): on the shipped
  `ReadonlyProperties` story (`id`, `name` read-only; `role` editable), focusing
  `Delete property role` and pressing `Enter` prints:

  ```json
  { "after": { "tag": "BODY", "isBody": true }, "live": "Property role removed" }
  ```

  before the key, focus was on `{ "tag": "BUTTON", "ariaLabel": "Delete property role" }`.
- Required: AC 9 / checks.md C10 and the README contract — after a delete, focus moves to the
  next row's delete action, else the previous row's delete action, else the add-row name input;
  never left on a removed node (also listed in the spec-specific blockers as "missing focus
  move after add/delete (or focus left on a removed node)").
- Blast radius: the shipped `Default`/`ReadonlyProperties` stories and the consumer
  `DcfModelBuilderComponent` (child-extra editor binds `[readonlyProperties]="['name',
  'multiple']"`), where deleting the last editable property hits it. The same lookup also has
  no focusable fallback when the added key duplicates a read-only key (`applyFocus` `row-value`
  finds no `input` on the read-only row).
- Fix direction: resolve the next/previous *focusable* delete action (skip disabled rows), else
  fall back to the add-row name input; add a spec case with a read-only row next to the deleted
  row.

### F2 — Add-row value field is not cleared after add/discard when the activation follows the input event in the same change-detection turn (C5 / AC 5; README contract)

- File: `src/lib/components/add-properties/add-properties.component.html:59-65` (new-property
  value field `[value]="newValue() ?? ''"`), `add-properties.component.ts:292-304`
  (`constructObject` resets `newValue`/`newKey`), `:451-454` (`resetNewProperty`).
- Defect: the add-row value field is bound one-way (`[value]`) to the `model()` input of
  `ngx-decaf-input`, and the component resets `newValue` to `undefined` in the same turn as the
  child's local `value.set('x')`. The parent's binding slot never observed `'x'`, so the reset
  expression `''` compares equal to the last bound value `''` and Angular does not push the
  reset into the child's model input: `newValue()` is `undefined` while the field still
  displays the old text.
- Proof at HEAD (command and output in `review-head-live-walk.md` §5): on the shipped `Empty`
  story, type key `tmp`, value `x`, then `Tab` and `Enter` (Playwright, no artificial delay;
  3/3 runs):

  ```json
  { "rows": [{ "key": "tmp", "value": "x" }], "addDom": ["", "x"], "newKey": "undefined", "newValue": "undefined" }
  ```

  Typing the next property's value then appends to the stale text — typed `beta` / `2` gives
  `newValue "12"`, and the row is committed as `"12"` (`built: { alpha: "1", beta: "12" }`).
  After a discard the next add commits an empty value while the field still shows `x`.
  Timing: 0 ms gap between focus and activation fails; 5–50 ms gaps clear cleanly (probe matrix
  in the evidence), which is also why the jsdom spec (manual `detectChanges()`) and the
  Storybook `userEvent` plays pass.
- Required: README "add merges the pair and clears the draft, discard clears both signals";
  checks.md C5 / AC 5 — both add-row fields clear after add and discard and the displayed
  value matches the committed draft. Under event coalescing
  (`provideZoneChangeDetection({ eventCoalescing: true })` in the app/preview) the current
  reset leaves the child model out of sync and corrupts the next value.
- Fix direction: drive the child model so the reset reaches it regardless of the last parent
  binding slot (e.g. two-way binding to a writable signal, or a reset that the child receives),
  and add a spec that exercises real change-detection coalescing (or a zero-delay keyboard
  activation) for add and discard.

Both findings go back to the same implementer (review round 1 of at most 3).

## Notes (non-refusing)

- **N1** — Discard removes the focused add/discard buttons (`@if (newKey())`), leaving
  `document.activeElement === body` after Space on discard (observed in `review-head-live-walk.md`
  §3). Not covered by AC 9/C10 (which cover add/delete focus); pre-existing reveal-on-typing
  contract, but worth handling when fixing F1/F2.
- **N2** — `applyFocus` has no focusable fallback for `row-value` when the added key collides
  with a read-only key (no editable input rendered) and for `new-name` if the add-row name
  input were absent; same root as F1.
- **N3** — `handleNewKeyInput` / `handleNewValueInput` (`add-properties.component.ts:418-430`)
  are no longer used by the template (the template uses `handleNewKeyChange` /
  `handleNewValueChange`). Kept as public compatibility API; not documented in the README
  public-method list (neither were they in the base README). No doc mismatch.
- **N4** — `npm run check:lib-css` fails at HEAD (`src/assets/core.css`, committed 230071 vs
  fresh 230190 bytes) because of the concurrent commit `1388e4e8`'s Scrum class change in
  `src/app/models/ScrumPageModel.ts`; the rule diff is exactly
  `.md:[&_ngx-decaf-col:has(ngx-decaf-badge)]:ms-auto!` replacing `.md:ms-auto`. The
  add-properties change contributes nothing to `core.css`; the concurrent delivery needs
  `npm run build:lib-css` (out of this review's scope).
- **N5** — `constructObject` still lets a new property reuse a read-only key name and overwrite
  it; unchanged base behavior (not newly reached by the rebuild), reported as a note only.
- **N6** — Token reports: planner and implementer wrote `not available` in `REPORT.md`; the
  harness exposes no token counters for this run either (`not available`). Not a finding.

## Flagged decisions (from `REPORT.md`)

- **Keep the `field` layout slot** (`root`, `row`, `field`, `actions`, `addRow`) vs removing it:
  accepted — it matches the plan `## Landing` literal shape and the DOM-asserted theme contract.
- **Focus fallback after deleting the only row → add-row name input** vs always-rendered
  disabled add button: accepted for the no-rows case (live walk confirms); F1 shows the
  fallback chain must also skip disabled (read-only) delete buttons.
- **Focus via `afterNextRender` after the announcement macrotask** vs plain `setTimeout(0)`:
  accepted — live walk under event coalescing lands focus on the new row's value input and the
  delete targets.
- **Dark axe on the painted `Dark mode` card** vs the bare story under the dark toolbar global:
  accepted — reviewer run on the painted dark card with `color-contrast` enabled reports 0
  violations (light run on `readonly-properties` also 0).

## Documentation check

- Walked `src/lib/components/add-properties/README.md`, the component class JSDoc and
  `theme.ts` JSDoc against the code and the plan criteria: composition (4 input positions,
  4 round clear buttons, zero raw tags), surviving slots (`root`, `row`, `field`, `actions`,
  `addRow`) and removed slots (`label`, `input`, `saveButton`, `removeButton`), per-row drafts
  and readonly contract, row-specific names in both catalogs, focus targets, polite live-region
  announcements, and the updated spec run command all match.
- No documentation correction was needed; no `DOC FIXED` entries and no docs commit.
- Commit messages of the three task commits follow the repository format (`DECAF-26
  <type>(<scope>): ...`, `Spec: add-properties-library-controls, slice N of 3`, `Status: in
  progress` / `Status: in review`), no `Status: done`, no co-author/tool attribution.

## Sensitive data check

- Whole task diff (`git diff 4733d7b0..981f6377`) scanned: no credentials, tokens, keys,
  connection strings, infrastructure details, PII or client data. No screenshots committed
  (`workdocs/ai/reports/add-properties-shots/` remains untracked/git-ignored). No
  `secret-allowlist.md` exists; nothing to allowlist.

## Regression test decision check

- `## Regression test: required` — the spec was extended (21 tests) and the consumer
  `model-builder` spec stays green (33 tests). The spec proves the new contracts through the
  rendered DOM, theme sweep/override/restore, axe light/dark and focus/live region. Gap tied
  to F2: it does not exercise real change-detection coalescing/zero-delay reset, which is why
  F2 escaped.

## Token report

- reviewer: not available (harness exposes no token counts for this run)

## Full suite result

- PASS at the reviewed head: `Test Files 608 passed (608)`, `Tests 8709 passed | 1 skipped |
  1 todo (8711)`, exit 0. The full suite does not catch F1/F2 because the component spec uses
  manual `detectChanges()` (no event coalescing, no live focus on a disabled readonly action);
  both findings rest on the live probes in `review-head-live-walk.md`.

STATUS: CHANGES REQUESTED

## Round 2 — incremental review of fix commits `09e915ef`, `98886865`

Scope: incremental diff of `09e915ef` (`chore(assets)`: regenerated `src/assets/core.css`) and
`98886865` (`fix(add-properties)`: F1, F2, N1, N2, N4). Other agents' work on `src/math` and
scrum drag-and-drop ignored. Full reviewer evidence: `review-round2-probe.json`.

### Resolution of round-1 findings

- **F1 — fixed.** `deleteProperty` now resolves the next/previous non-read-only key
  (`keysBefore.slice(...).find((key) => !readonlyKeys.has(key))`);
  `applyFocus` rejects a target that is `disabled` or has `tabIndex < 0` and falls back to the
  add-row name input (`isFocusable`). Live repro on the `ReadonlyProperties` story (focus
  `Delete property role`, press `Enter`):

  ```json
  { "after": { "tag": "INPUT", "isBody": false, "inAddRow": true },
    "live": "Property role removed", "rows": ["id", "name"] }
  ```

  Focus now lands on the add-row name input, not `<body>`. Spec adds 5 cases: skip read-only
  next row, previous focusable row when next is read-only, all remaining rows read-only fallback,
  added key colliding with a read-only key fallback (N2), and focus after discard (N1).
- **F2 — fixed.** `#newKeyInput` / `#newValueInput` `viewChild` refs;
  `resetDraftInputs()` clears both signals and calls `value.set(undefined)` on both
  `ngx-decaf-input` models (`constructObject` on add, `resetNewProperty` on discard). Live
  zero-delay keyboard probes on the `Empty` story, 3/3 runs:
  - add `alpha=1` (focus add button + `Enter` immediately after typing): `addDom ["",""]`,
    `rows [{alpha:"1"}]`, focus on new row value input;
  - add `beta=2` in the same pattern: `addDom ["",""]`,
    `rows [{alpha:"1"},{beta:"2"}]` — no `"12"` append;
  - discard `gamma=3` (focus discard + `Space` immediately): `addDom ["",""]`, `actions 0`,
    focus on add-row name input;
  - same-turn JS input + click add: both fields cleared, `gamma:"3"` committed.
  Spec adds 2 red-then-green cases for same-turn add and discard resets.
- **N1 — handled.** Discard moves focus to the add-row name input (live verified above; spec
  case added; README/JSDoc updated).
- **N2 — handled.** Missing editable field on a read-only target falls back to the add-row name
  input.
- **N4 — handled.** `09e915ef` regenerated `src/assets/core.css` alone; rule diff is exactly the
  concurrent Scrum rule (`.md:[&_ngx-decaf-col:has(ngx-decaf-badge)]:ms-auto!` replacing
  `.md:ms-auto`); `npm run check:lib-css` → `All committed generated CSS matches its sources.`

### Gates at fix head

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit | `npm run test:fast -- --include='lib/components/add-properties/add-properties.component.spec.ts' --include='lib/components/builders/model/model-builder.component.spec.ts' --include='lib/components/theme-contract.spec.ts'` | PASS — 3 files, 64 tests (add-properties 28, model-builder 33, theme-contract 3) |
| Typecheck spec | `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` | PASS — exit 0 |
| Typecheck lib | `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` | PASS — exit 0 |
| Lint | `rtk proxy npm run lint` | PASS — `All files pass linting.` |
| CSS freshness | `npm run check:lib-css` | PASS — all three assets match |
| Live probes | Playwright on Storybook `:6006` | F1, F2, N1, N2 verified (see above) |

### New findings

None. The incremental diff is a direct fix of F1/F2/N1/N2/N4; `resetDraftInputs` uses the
composed `ngx-decaf-input` `value` model safely, the new `viewChild` refs and `isFocusable`
check are typed and guarded, documentation (class JSDoc, `deleteProperty` / `resetNewProperty` /
`applyFocus` JSDoc, README behavior contracts and gotchas) matches the new code, commit
messages carry `Spec: add-properties-library-controls, review round 1` and `Status: in review`
with no `Status: done` and no attribution lines, and the incremental diff has no sensitive
data.

Remaining non-refusing notes from round 1 (N3 dead compatibility handlers, N5 pre-existing
`constructObject` overwrite on read-only key names, N6 tokens `not available`) are unchanged.

### Token report (round 2)

- reviewer: not available (harness exposes no token counts for this run)

ROUND2 STATUS: APPROVED
