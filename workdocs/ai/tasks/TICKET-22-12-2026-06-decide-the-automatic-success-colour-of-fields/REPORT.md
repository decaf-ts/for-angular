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
