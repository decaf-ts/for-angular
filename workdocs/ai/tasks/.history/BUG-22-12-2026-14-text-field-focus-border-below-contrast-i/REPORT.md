# REPORT - BUG-22-12-2026-14 text-field focus border below 3:1

## Problem

A field in error fades its border on focus: `focus:border-error-300` (light) and `dark:focus:border-error-800` (dark) measure
2.02:1 and about 1.10:1, below WCAG 1.4.11 (3:1). The success focus border had the same defect, but success now paints the
default palette (commits 32b0de11, 4c9d4921), so it carries `focus:border-primary-500` / `dark:focus:border-primary-300`.

## Root cause

- `src/lib/directives/form-field/config.ts:46` (`formFieldTheme.error`)
- `src/lib/components/form-elements/input-field/input-field.component.ts:174`
- `src/lib/components/form-elements/pin/theme.ts:150` (`boxError`)
- `src/lib/components/form-elements/multi-select/theme.ts:111` (no dark focus step at all; the error border was kept)
- `src/lib/components/form-elements/multi-input/theme.ts:92` (`focus-within:` form)

## Fix

Error keeps its resting step on focus: `focus:border-error-500 dark:focus:border-error-400` (`focus-within:` for multi-input;
multi-select gains the dark step). No green reintroduced. `decaf-angular-styling` "Text-field focus pattern" updated.
`src/assets/core.css` regenerated with `npm run build:lib-css` (stale from this change; `check:lib-css` passes now).

## Evidence (1440 and 390 identical; `evidence/contrast.cjs`, log `evidence/contrast-head.log`, dev server 8110)

Text input of `/features/form-elements`, border against the field surface (inside). Light surface is white.

| State | Light rest | Light focus | Dark rest | Dark focus |
| --- | --- | --- | --- | --- |
| Error, before | 4.83 | 2.02 | 3.67 | 1.10 |
| Error, after | 4.83 | 4.83 | 3.67 | 6.31 |
| Success = default palette | 1.47 | 7.76 | 1.72 | 7.27 |

The probe applies the class sets onto a real input and focuses it; it does not drive the app into the error state. The probe's
"outside" column is unreliable in dark (no painted ancestor, falls back to white), so the dark figures are inside only.

## Gates

- Specs first: 5 failing at commit `test(form-field)`, then green: `npm run test:fast` over `lib/directives/form-field/**` and
  `lib/components/form-elements/**`: 17 files, 545 tests passed.
- `rtk proxy npm run lint`: pass. `tsc --noEmit` for `tsconfig.lib.json` and `tsconfig.spec.json`: no output. `check:lib-css`: ok.

## Not verified

- Real error state driven in the app (class sets applied by script); pin, multi-input and multi-select error focus not measured live.
- Neutral resting border (1.47:1 light) is the default design and out of scope; noted only.
- Full suite not run.

## Tokens

not available
