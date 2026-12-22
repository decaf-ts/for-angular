# REPORT - TICKET-22-12-2026-06-decide-the-automatic-success-colour-of-fields

## Status

Implementation discarded by the owner on 2026-12-22 (it stopped computing `success`). Owner intent: keep the `success` state calculation, stop painting it green in CSS. Open.

**Base commit:** `66cc8f3d`

**Route:** ticket. Two production files, no migration, no input or output removed.

**Order:** sequential, one implementer.

## Playbook: feature

The owner chose option C: no automatic green. Success shows only when a caller passes `success`.
The prompts and `evidence/` are local (git-ignored).

## Root cause

`syncErrorState` (`src/lib/directives/form-field/form-field.directive.ts:559-571`) writes the public `success` model on every
status or touched event: `true` for a valid, changed control, `false` in every other case. So a valid field turns green by
itself, and a `success` set by the caller on a field with a control is erased.

Live on `/features/form-elements` (`evidence/before-probe.log`): text, email and textarea turn green after change and Tab, and
stay green when focused again, in light and dark (12 states). The select did not turn green in that run; the unit test covers it.

Master (`_outros/for-angular`, `eb5ed532`) has no success state in its library code:

- `src/lib/engine/NgxFormFieldDirective.ts:590-595` (`validateControl`) and `:639-672` (`getErrors`) handle errors only.
- `src/lib/components/crud-field/crud-field.component.html:343-347` binds only the error text and its ARIA attributes.
- `grep success` in the directive and in the crud-field `.ts` and `.html` finds nothing.

One difference from the ticket, read in the source and not run: master renders stock Ionic inputs, and Ionic 8.8.21 itself
colours a valid input while it has focus (`@ionic/core/dist/collection/components/input/input.md.css:327`). Master does not
override that. It does not change option C.

## Consumers of the success state

| Consumer | Where | Change |
| --- | --- | --- |
| Shared field classes (textarea, date, time, password, select trigger, cron selector) | `form-field.directive.ts:116`, `form-field/config.ts:47` | None; the state now comes from the caller |
| Input, and math input by inheritance | `form-elements/input-field/input-field.component.ts:161` | None |
| Multi input | `form-elements/multi-input/multi-input.component.ts:191`, `theme.ts:92` | None |
| Pin | `form-elements/pin/pin.component.ts:670`, `theme.ts:153` | None |
| Ion select | `form-elements/select/select.component.html:235,323`, `ionic.scss` (`dcf-select-success` rules) | **Template: error wins** |
| Range, checkbox, radio, file input, file upload, multi select | no success class | None |
| Specs that set `success` by hand | `form-field.directive.spec.ts:719`, `input-field.component.spec.ts:162,183,224`, `multi-input.component.spec.ts:105,395`, `pin.component.spec.ts:419` | None; they pass |
| Stories that set `[success]` | input, text-area, password, select, date, time, pin, math-input, form-elements-gallery | None; still correct |
| READMEs that say control status sets success | `text-area/README.md:79-81,90-92`, `radio/README.md:87`, `select/README.md` "Error/success styling" | **Correct the text** |
| Secondary entries (`src/<entry>`) | only math and cron, by inheritance; no template binds `[success]` | None |
| Harness | no `[success]`; `select-state-focus-css.test.ts` checks CSS selectors only | None |

## Decision

**The control status drives `error` only; `success` belongs to the caller.** One obvious shape, so no proposals file.

1. `syncErrorState` sets `error` and never writes `success`.
2. The ion select binds `dcf-select-success` to `success() && !error()`. In `ionic.scss` the success rule comes after the error
   rule with equal weight, so with both classes an invalid field would look green. The other fields already test error first.

Rejected: removing the styles from the themes (it would also remove the explicit success), and an input to turn the automatic
green back on (nobody asked for it).

Effect on the public API: `success` stays a model, but the library no longer emits `successChange`. Nothing in this repository
or the harness listens to it.

**DECISION FLAGGED FOR REVIEW: `[success]` on `ngx-decaf-crud-field` still paints nothing.** The crud-field does not pass
`success` to its inner field, and did not before. Fields generated from a model therefore have no green at all after this
change. Recommendation: leave it, as in master, and add the binding when a screen needs it.

## Data shape

One flag per owner: the control owns `error`, the caller owns `success`. Priority: disabled, error, success, default.

## Throughput

- Blocking first steps: none.
- Independent workstreams: n/a, one small change.
- Shared mutable state: `text-area/README.md` with the clear-button task, `select/README.md` with TICKET-22-12-2026-02.
- Smallest safe decomposition: one implementer.

## Live scenario

`node <task>/evidence/success-probe.cjs after`: fill a field, leave it, focus it again. Pass: last line
`states with the success colour: 0`, and `email invalid error shown` in light and dark. Before: 12.

## Baseline

Measured on a copy of `c82403a7` outside the repository:

- New tests without the fix: 5 failed, 60 passed. With the fix: 65 passed.
- Affected net with the fix: 56 files, 1156 passed, 2 failed. Both failures are the BUG-22-12-2026-08 tests that were red at
  that commit; `e2c8dd43` holds their fix. Expected at the head: all pass.
- tsc lib and spec with the fix: no error. ESLint on the changed files: no error.
- The full suite was not completed: the run was interrupted.

## Complexity
- Score: 3
- Justification: two production files and no one-way door; the risk is that every field of every consumer inherits the directive.

## Regression test

`required`: shared code and changed behaviour that no test guards. `evidence/tests.patch` adds "success state ownership" to
`form-field.directive.spec.ts`: five cases, all red before the fix.

## Implementer report

Owner final direction: the `success` state keeps being computed; the CSS simply stops painting it green. Success now renders the default (normal) palette with no colour change, including an explicit caller-set `success`.

### Changed

- `src/lib/directives/form-field/config.ts`: `formFieldTheme.success` uses the default state classes (no success border/ring/text colour). JSDoc updated.
- `src/lib/components/form-elements/input-field/input-field.component.ts`: `elementClass` drops the success colour branch; success falls through to the default palette. JSDoc updated.
- `src/lib/components/form-elements/multi-input/theme.ts`: `rowStates.success` uses the default palette; interface JSDoc updated. `multi-input.component.ts` `rowStateClasses` JSDoc updated.
- `src/lib/components/form-elements/pin/theme.ts` and `pin.component.ts`: removed the `boxSuccess` slot and its branch; success renders the normal box palette (filled or idle). Theme JSDoc updated.
- `src/assets/theme/overrides/ionic.scss`: removed the `ion-select.dcf-select.dcf-select-success` rules (light, focus, dark). The `dcf-select-success` class binding stays in the template and has no skin.
- `src/assets/core.css`: regenerated with `npm run build:lib-css` (stale after the theme change; `check:lib-css` passes).
- READMEs updated where they described a green success state: `input-field/README.md`, `select/README.md`, `text-area/README.md`.
- Specs (failing first, commit `32b0de11`): `form-field.directive.spec.ts`, `input-field.component.spec.ts`, `multi-input.component.spec.ts`, `pin.component.spec.ts`, `select.component.spec.ts` assert the default palette on success and no success skin on the ion branch.

### Flagged decisions

DECISION FLAGGED FOR REVIEW: removed `pinTheme.boxSuccess` from `IPinTheme`/`pinTheme` and the success branch in `DcfPinComponent.boxClasses` vs keeping an unused or fixed success slot — the default style of a pin box depends on whether the box has a value (`boxFilled` vs `boxIdle`), so one static slot cannot express "same as default"; no consumer references `boxSuccess`.

DECISION FLAGGED FOR REVIEW: `src/assets/core.css` regenerated with `npm run build:lib-css` vs leaving it stale — `npm run check:lib-css` failed on the committed bytes after the theme change; the untracked `src/assets/core.css.split` was not touched.

### Proofs (verbatim)

Before (`node <task>/evidence/css-probe.cjs before`, dev server 8110):

```
light input default=oklch(0.872 0.01 258.338) {"border":"rgb(0, 191, 165)","successClass":["border-success-500","focus:border-success-300","focus:ring-success-500/20","dark:text-success-400","dark:border-success-500","dark:focus:border-success-800"],"error":false} DIFF
light textarea default=oklch(0.872 0.01 258.338) {"border":"rgb(0, 191, 165)","successClass":["border-success-500","focus:border-success-300","focus:ring-success-500/20","dark:text-success-400","dark:border-success-500","dark:focus:border-success-800"],"error":false} DIFF
light select default=oklch(0.872 0.01 258.338) {"border":"rgb(0, 191, 165)","successClass":["border-success-500","focus:border-success-300","focus:ring-success-500/20","dark:text-success-400","dark:border-success-500","dark:focus:border-success-800"],"error":false} DIFF
light ion-select {"plain":"oklch(0.872 0.01 258.338)","success":"rgb(0, 191, 165)"} DIFF
dark input default=oklch(0.373 0.034 259.733) {"border":"rgb(0, 191, 165)","successClass":["border-success-500","focus:border-success-300","focus:ring-success-500/20","dark:text-success-400","dark:border-success-500","dark:focus:border-success-800"],"error":false} DIFF
dark textarea default=oklch(0.373 0.034 259.733) {"border":"rgb(0, 191, 165)","successClass":["border-success-500","focus:border-success-300","focus:ring-success-500/20","dark:text-success-400","dark:border-success-500","dark:focus:border-success-800"],"error":false} DIFF
dark select default=oklch(0.373 0.034 259.733) {"border":"rgb(0, 191, 165)","successClass":["border-success-500","focus:border-success-300","focus:ring-success-500/20","dark:text-success-400","dark:border-success-500","dark:focus:border-success-800"],"error":false} DIFF
dark ion-select {"plain":"oklch(0.373 0.034 259.733)","success":"color(srgb 0.2 0.799216 0.717647)"} DIFF
before: computed-style diffs: 8
```

After (`node <task>/evidence/css-probe.cjs after`, dev server 8110):

```
light input default=oklch(0.872 0.01 258.338) {"border":"oklch(0.872 0.01 258.338)","successClass":[],"error":false} MATCH
light textarea default=oklch(0.872 0.01 258.338) {"border":"oklch(0.872 0.01 258.338)","successClass":[],"error":false} MATCH
light select default=oklch(0.872 0.01 258.338) {"border":"oklch(0.872 0.01 258.338)","successClass":[],"error":false} MATCH
light ion-select {"plain":"oklch(0.872 0.01 258.338)","success":"oklch(0.872 0.01 258.338)"} MATCH
dark input default=oklch(0.373 0.034 259.733) {"border":"oklch(0.373 0.034 259.733)","successClass":[],"error":false} MATCH
dark textarea default=oklch(0.373 0.034 259.733) {"border":"oklch(0.373 0.034 259.733)","successClass":[],"error":false} MATCH
dark select default=oklch(0.373 0.034 259.733) {"border":"oklch(0.373 0.034 259.733)","successClass":[],"error":false} MATCH
dark ion-select {"plain":"oklch(0.373 0.034 259.733)","success":"oklch(0.373 0.034 259.733)"} MATCH
after: computed-style diffs: 0
```

Existing successful probe (`success-probe.cjs after`): last line `states with the success colour: 0`, `email invalid error shown` in light and dark.

Unit specs before the CSS change (commit `32b0de11`, failing first): `5 failed | 240 passed (247)` — 7 cases:
`formFieldTheme contract > should swap the state classes from the theme per disabled, error and success inputs`,
`DcfInputFieldComponent > renders success with the default palette when success=true (no colour change)`,
`DcfInputFieldComponent > keeps the outline suppressed in the error and success focus states`,
`DcfPinComponent > pinTheme contract > renders the filled, masked, error, success, disabled and solid-fill box slots`,
`DcfMultiInputComponent > keeps the outline suppressed and the state borders in the error and success focus states`,
`DcfMultiInputComponent > covers every row state palette through the component`,
`DcfSelectComponent > keeps the ion-select success class bound but paints no success colour (TICKET-22-12-2026-06)`.

Unit specs after (`npm run test:fast -- --include='**/form-field.directive.spec.ts' --include='**/input-field.component.spec.ts' --include='**/multi-input.component.spec.ts' --include='**/pin.component.spec.ts' --include='**/select.component.spec.ts'`): `Test Files 5 passed (5)`, `Tests 247 passed (247)`.

Consumer specs (`tokens.spec.ts`, `core-css.spec.ts`, `theme/tokens.spec.ts`): `Test Files 3 passed (3)`, `Tests 74 passed (74)`.

Gates: `npx tsc -p tsconfig.spec.json --noEmit` no output (exit 0); `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` no output (exit 0); `rtk proxy npm run lint` -> `All files pass linting.`; `npm run check:lib-css` -> all three assets `ok`.

### Not verified

- Full Vitest suite and Storybook build were not run (delegated scope: affected specs only).
- `tests/playwright/features/ion-select-focus.spec.ts` was not run; the ion-select focus ring is covered by the computed-style probe and the select unit spec.

### Screenshots

`workdocs/ai/reports/TICKET-22-12-2026-06-shots/css-after-light.png` and `css-after-dark.png` (git-ignored). Owner check on `http://localhost:8110/features/form-elements`: a valid changed and blurred field (text input, textarea, select) no longer turns green; the ion-select success class has no skin.

### Documented symbols

- `IFormFieldTheme` / `formFieldTheme` (`src/lib/directives/form-field/config.ts`)
- `DcfInputFieldComponent.elementClass` (`src/lib/components/form-elements/input-field/input-field.component.ts`)
- `IMultiInputRowStates` / `multiInputTheme` (`src/lib/components/form-elements/multi-input/theme.ts`)
- `DcfMultiInputComponent.rowStateClasses` (`src/lib/components/form-elements/multi-input/multi-input.component.ts`)
- `IPinTheme` / `pinTheme` (`src/lib/components/form-elements/pin/theme.ts`)

## Tokens

- planner: not available
- implementer: not available
