# REPORT - TICKET-22-12-2026-06-decide-the-automatic-success-colour-of-fields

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

## Resolution

**Commits:** `65d78a47` test(form-field): reproduce the automatic success state; `46872bc0` fix(form-field): show the
success state only when the caller sets it.

**What changed.** `syncErrorState` now only sets `error` (`validateControl(ctrl) && Object.keys(ctrl.errors ?? {}).length
> 0`) and never writes `success`; the public `success` model is set only by the caller. The ion select binds
`dcf-select-success` to `success() && !error()` on both branches, so error wins over success as the other fields already
do. The text-area, radio and select READMEs now describe the ownership (control status gives disabled/error/default;
success comes only from the caller's `success`; the effect keeps `error()` fresh, not `success()`). JSDoc updated in
`form-field.directive.ts`: module header, `success` model and `syncErrorState`.

**Changed files:**

- `src/lib/directives/form-field/form-field.directive.spec.ts` (5 new cases, "success state ownership")
- `src/lib/directives/form-field/form-field.directive.ts`
- `src/lib/components/form-elements/select/select.component.html`
- `src/lib/components/form-elements/text-area/README.md`
- `src/lib/components/form-elements/radio/README.md`
- `src/lib/components/form-elements/select/README.md`

**Test proof** (`npm run test:fast -- --include='lib/directives/form-field/**/*.spec.ts'`):

- before the fix: `Tests 5 failed | 60 passed (65)`, the 5 failures in `success state ownership`
- after the fix: `Tests 65 passed (65)`

**Probe proof** (`node <task>/evidence/success-probe.cjs after`, saved as `evidence/after-probe.log`):

- before (`evidence/before-probe.log`): last line `states with the success colour: 12`, both `email invalid error shown`
- after: last line `states with the success colour: 0`, both `email invalid error shown`

```
light input rest {"success":false,"error":false,"border":"oklch(0.872 0.01 258.338)"}
light input changed+left {"success":false,"error":false,"border":"oklch(0.872 0.01 258.338)"}
light input focused again {"success":false,"error":false,"border":"rgb(91, 46, 204)"}
light email rest {"success":false,"error":false,"border":"oklch(0.872 0.01 258.338)"}
light email changed+left {"success":false,"error":false,"border":"oklch(0.872 0.01 258.338)"}
light email focused again {"success":false,"error":false,"border":"rgb(91, 46, 204)"}
light textarea rest {"success":false,"error":false,"border":"oklch(0.872 0.01 258.338)"}
light textarea changed+left {"success":false,"error":false,"border":"oklch(0.872 0.01 258.338)"}
light textarea focused again {"success":false,"error":false,"border":"rgb(91, 46, 204)"}
light select rest {"success":false,"error":true,"border":"oklch(0.788551 0.107614 27.326)"}
light select changed+left {"success":false,"error":false,"border":"oklch(0.872 0.01 258.338)"}
light select focused again {"success":false,"error":false,"border":"rgb(91, 46, 204)"}
light email invalid error shown
dark input rest {"success":false,"error":false,"border":"oklch(0.373 0.034 259.733)"}
dark input changed+left {"success":false,"error":false,"border":"oklch(0.373 0.034 259.733)"}
dark input focused again {"success":false,"error":false,"border":"oklch(0.733012 0.111476 287.201)"}
dark email rest {"success":false,"error":false,"border":"oklch(0.373 0.034 259.733)"}
dark email changed+left {"success":false,"error":false,"border":"oklch(0.373 0.034 259.733)"}
dark email focused again {"success":false,"error":false,"border":"oklch(0.733012 0.111476 287.201)"}
dark textarea rest {"success":false,"error":false,"border":"oklch(0.373 0.034 259.733)"}
dark textarea changed+left {"success":false,"error":false,"border":"oklch(0.373 0.034 259.733)"}
dark textarea focused again {"success":false,"error":false,"border":"oklch(0.733012 0.111476 287.201)"}
dark select rest {"success":false,"error":true,"border":"oklch(0.259698 0.0968299 27.326)"}
dark select changed+left {"success":false,"error":false,"border":"oklch(0.373 0.034 259.733)"}
dark select focused again {"success":false,"error":false,"border":"oklch(0.733012 0.111476 287.201)"}
dark email invalid error shown
states with the success colour: 0
```

**Gates:**

- Affected net (56 files): `Tests 2 failed | 1182 passed | 1 todo (1185)`. Both failures belong to the clear-button
  session's work in progress, not this change: `form-field.directive.spec.ts:993` ("gives every inner action button a
  resolved focus outline...", expected 1 button per field, received 2) and `password-field.component.spec.ts:114`
  ("renders only the show/hide button...", expected length 1, received 2). All 5 `success state ownership` cases passed.
- `rtk proxy npx tsc --noEmit -p tsconfig.lib.json`: exit 0; `-p tsconfig.spec.json`: exit 0.
- `rtk proxy npm run lint`: `All files pass linting.`, exit 0.
- Shared code final head: `npm run test:fast`: 614 files, `Tests 8901 passed | 1 skipped | 1 todo (8903)`, exit 0;
  `npm run test:app`: 68 files, `Tests 398 passed (398)`.

**Documented symbols:** `DcfFormFieldDirective` module header, `DcfFormFieldDirective.success`,
`DcfFormFieldDirective.syncErrorState`.

**Deviations:** none. No file outside the listed scope changed. READMEs of `text-area` and `select` were clean when
edited.

**DECISION FLAGGED FOR REVIEW:** none new; the planner's flagged item (`[success]` on `ngx-decaf-crud-field` stays
unbound, as in master) stands unchanged, per the owner's decision.

## Tokens

- planner: not available
- implementer: not available
