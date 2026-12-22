# REPORT: BUG-22-12-2026-15 selected option text fails contrast in the dark custom select panel

**Base commit:** `4c9d4921`
**Branch:** `DECAF-26_newForAngular`

## Problem

In dark mode, the text of a selected option in the custom panel of `ngx-decaf-select` measured
3.95:1 on the hovered row (`rgb(132, 118, 224)` on `rgb(30, 41, 57)`), below WCAG 2.2 SC 1.4.3
(4.5:1). The rest selected row measured 4.94:1. `ngx-decaf-multi-select` reuses the same
`optionSelected` slot and showed the same values.

Measured on `/features/form-elements` on `http://localhost:8110` with a Playwright script over the
computed styles (dark palette toggled through the header button, `dcf-palette-dark` on the custom
combobox root).

## Root cause

`src/lib/components/form-elements/select/theme.ts:122` (base) declared `optionSelected` with
`dark:text-primary-400`. On the hovered row, `option` at `src/lib/components/form-elements/select/theme.ts:118`
applies `dark:hover:bg-gray-800` (`rgb(30, 41, 57)`); `primary-400` against that background is
3.95:1. `optionActive` uses the same gray (`src/lib/components/form-elements/select/theme.ts:119`).
`ngx-decaf-multi-select` reuses the slot through `optionSelected: selectTheme.optionSelected` at
`src/lib/components/form-elements/multi-select/theme.ts:134`.

## Fix

`src/lib/components/form-elements/select/theme.ts`: `optionSelected` now uses
`dark:text-primary-300` (`rgb(164, 157, 235)`), the lowest primary step that clears 4.5:1 on both
rows:

- `primary-400`: 3.95:1 hovered, 4.94:1 at rest.
- `primary-300`: 6.01:1 hovered/active, 7.52:1 at rest.
- Higher steps (e.g. `primary-200`, 8.09:1) are lighter than needed, so `primary-300` is the
  lowest passing step.

Also updated the `optionSelected` JSDoc property description in the same file and the selected
option colour note in `src/lib/components/form-elements/select/README.md`. `ngx-decaf-multi-select`
inherits the fix through the shared slot; its README states no `optionSelected` text colour, so it
was left unchanged.

## Evidence (before/after contrast)

| Component / state (dark) | Before | After |
| --- | --- | --- |
| `ngx-decaf-select` selected + active, rest | 4.94:1 | 7.52:1 |
| `ngx-decaf-select` selected (+active), hovered | 3.95:1 | 6.01:1 |
| `ngx-decaf-select` selected, active moved away | 4.94:1 | 7.52:1 |
| `ngx-decaf-select` keyboard-active non-selected | 12.14:1 | 12.14:1 |
| `ngx-decaf-select` keyboard-active non-selected, hovered | 12.14:1 | 12.14:1 |
| `ngx-decaf-multi-select` selected, rest | 4.94:1 | 7.52:1 |
| `ngx-decaf-multi-select` selected, hovered | 3.95:1 | 6.01:1 |
| `ngx-decaf-multi-select` active/selected, rest | 4.94:1 | 7.52:1 |
| `ngx-decaf-multi-select` active/selected, hovered | 3.95:1 | 6.01:1 |

Non-selected active rows use `dark:text-white/90` over `dark:bg-gray-800`, unchanged by this fix
(12.14:1; the multi-select active row has no background highlight and sits on gray-900 at 14.46:1).

## Gates run

- Failing regression test first (`0cf01d6b`):
  `npm run test:fast -- --include='lib/components/form-elements/select/select.component.spec.ts'`
  -> 1 failed (the new `BUG-22-12-2026-15` theme-contract test), 88 passed.
- After the fix:
  `npm run test:fast -- --include='lib/components/form-elements/select/select.component.spec.ts' --include='lib/components/form-elements/multi-select/multi-select.component.spec.ts'`
  -> 2 files, 127 tests passed.
- Type-check:
  `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit && ./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap`
  -> exit 0. (`npx tsc` resolved a global TypeScript 5.8.3 and failed with TS5103
  `Invalid value for '--ignoreDeprecations'`; the project pins TypeScript 6.0.3, so the local
  binary was used.)
- Lint: `rtk proxy npm run lint` -> all files pass linting.
- CSS freshness: `npm run check:lib-css` -> ok for `core.css`, `tailwind.consumer.css` and
  `tailwind.theme.css`; no regeneration needed. The untracked `src/assets/core.css.split` is not
  from this change.
- Live contrast check on `http://localhost:8110/features/form-elements` before and after the fix
  (Playwright script, dark palette, single and multi select).

## Not verified

- Full unit suite was not run (scoped specs of the changed component and its consumer only).
- The Ionic `ion-select` popover path was not touched or re-measured (BUG-22-12-2026-13 owns that
  branch).
- No screenshot was captured; the contrast evidence is the computed-style measurement above.

## Tokens

- planner: not available
- implementer: not available
