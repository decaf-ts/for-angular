# Review round 1 — implementer fix evidence

Verdict: `evidence/REVIEW-VERDICT.md` (CHANGES REQUESTED: F1, F2; notes N1, N2, N4).

## F1 — focus after delete skips read-only rows (N2 fallback)

- Red before fix (7 new tests added to `add-properties.component.spec.ts` before the code):
  `Tests 7 failed | 21 passed (28)` —
  `moves focus after delete skipping read-only rows whose delete action is disabled`,
  `moves focus to the previous focusable delete action when the next row is read-only`,
  `falls back to the add-row name input when every remaining row after a delete is read-only`,
  `falls back to the add-row name input when an added key collides with a read-only key`,
  `moves focus to the add-row name input after discarding the draft`,
  `clears both add-row fields when add activates before change detection renders the typed value`,
  `clears both add-row fields on discard when triggered before change detection renders the typed value`.
- Green after fix: `Tests 28 passed (28)` (spec alone), scoped gate `Test Files 3 passed (3)`,
  `Tests 64 passed (64)` (add-properties 28, model-builder 33, theme-contract 3).
- Fix: `deleteProperty` resolves the next/previous non read-only key; `applyFocus` rejects
  disabled/untabbable targets and falls back to the add-row name input; `resetNewProperty`
  focuses the add-row name input (N1).
- Live probe (Storybook `readonly-properties`, `Delete property role` focused + Enter):

```json
{
  "before": { "tag": "BUTTON", "aria": "Delete property role" },
  "after": { "tag": "INPUT", "isAddNameInput": true, "isBody": false,
             "live": "Property role removed", "rows": ["id", "name"] }
}
```

## F2 — add-row fields cleared when activation precedes change detection

- Fix: `viewChild` refs `#newKeyInput` / `#newValueInput`; `resetDraftInputs()` clears both
  signals and pushes `value.set(undefined)` into both `ngx-decaf-input` models on add
  (`constructObject`) and discard (`resetNewProperty`).
- Live probe (Storybook `empty`, value typed and action clicked in the same JS turn, no delay):

```json
{
  "addSameTurn": {
    "rows": [{ "key": "tmp", "value": "x" }],
    "addDom": ["", ""], "actions": 0, "live": "Property tmp added",
    "active": { "tag": "INPUT", "isAddNameInput": false, "isBody": false }
  },
  "addSameTurn2": {
    "rows": [{ "key": "tmp", "value": "x" }, { "key": "beta", "value": "2" }],
    "addDom": ["", ""], "actions": 0, "live": "Property beta added"
  },
  "discardSameTurn": {
    "rows": [{ "key": "tmp", "value": "x" }, { "key": "beta", "value": "2" }],
    "addDom": ["", ""], "actions": 0, "live": "Property beta added",
    "active": { "tag": "INPUT", "isAddNameInput": true, "isBody": false }
  }
}
```

## N4 — generated CSS

`npm run build:lib-css` refreshed `src/assets/core.css` (stale from concurrent commit
`1388e4e8`); committed alone as `09e915e`. `npm run check:lib-css` →
`All committed generated CSS matches its sources.`

## Gates after round 1

- Scoped unit: `Test Files 3 passed (3)`, `Tests 64 passed (64)`.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` exit 0;
  `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` exit 0.
- `rtk proxy npm run lint` → `All files pass linting.`
- `npm run check:lib-css` → clean.
- `npm run storybook:build` → `Storybook build completed successfully`.
