# REPORT - BUG-22-12-2026-08 form reset erases the model value of a display element

**Base commit:** 40356803 (BUG-22-12-2026-07 is closed there: fix `c4212b94`, archive `4368f75a`)

**Route:** bug. The open artifact is the source.

## Playbook: bug-fix

Reproduced with a unit spec, compared with master at runtime, fix prototyped in a scratch copy outside the repository.
The planner ran as a subagent, so it wrote the proposals itself. Evidence files are local (git-ignored) in `evidence/`.

## Root cause

`NgxFormService.reset` (`src/lib/services/NgxFormService/NgxFormService.ts:1008-1012`) writes `''` to every control
that is not a check type, without asking whether the user can edit it. `getFormData` then sends `''`, and `Model.merge`
ignores only `undefined` and `null`, so the stored value is overwritten.

Reach: `handleReset` calls `reset` only when `allowClear` is on, outside READ and DELETE
(`src/lib/directives/form/form.directive.ts:233-244`). `allowClear` is `false` by default (`:128`), and the page
directive passes `false` unless the view `props` override it (`src/lib/directives/page/page.directive.ts:153`).
Every `allowClear` found in ew-frontend is `false`. No data loss was found in a current consumer.

## Master comparison (owner request)

Master: `/home/demerson/development/_outros/for-angular`, read only. **Master has the same defect; the migration did
not introduce it.**

| Point | Master | Local |
| --- | --- | --- |
| `reset` writes `''` to every non-check control | `src/lib/services/NgxFormService.ts:1110-1126` | same |
| Every visible child gets a control, display or not | `src/lib/engine/NgxRenderingEngine.ts:287-289` | same |
| `''` is emitted by `getFormData` | `src/lib/services/NgxFormService.ts:729` onwards | same |
| Reset only with `allowClear`, not on READ/DELETE | `src/lib/engine/NgxFormDirective.ts:288-293`, default `false` at `:181` | same, plus a `FormGroup` check |

Runtime proof (`evidence/master-probe.log`), stored values `text: t`, `badge: active`:
`afterReset: {"master":{"text":"","badge":""},"local":{"text":"","badge":""}}`.

History: until master commit `3f186104` (2025-09-05), `reset` wrote `undefined`, which `Model.merge` ignores. Since then
it writes `''`. Going back to `undefined` for all controls is not an option: a field the user cleared would keep its old
value.

## Hypotheses

- **H1 - `reset` ignores who owns the control. Confirmed** by the failing spec.
- **H2 - the migration broke it. Refuted** by the master probe.
- **H3 - skipping every control BUG-07 marked is enough. Refuted.** A field that receives `formControl` through a plain
  property is marked too and stopped being cleared (`plain: "p"` instead of `""` in the first prototype run).

## Decision

**P1: `reset` keeps the value of an enabled display control that is outside a collection row.** Everything else in
`reset` stays: pristine, untouched, errors cleared, validity updated. Master `src/lib/services/NgxFormService.ts:1110-1126`
has the same defect, so this is a flagged divergence (below), not a restored behaviour.

1. `NgxFormService`: a private `keepsValueOnReset(control)`; `reset` skips only `setValue` when it is true.
2. `NgxFormService.markAsField(control)` removes the display mark. `NgxRenderingEngine.hydrate` calls it when
   `applyToInstance` delivers `formControl` to a public property. This closes H3 where the delivery is known. Side
   effect: such a field emits its key for `null` or `undefined` again, as master does.

Why the two limits:

- **Collection rows are still cleared.** The row filters count any value as content. Keeping the badge would make a
  cleared row stay in the payload with blank fields. Today the cleared row is left out.
- **Disabled controls are still cleared.** A disabled nested model is left out when it is empty; keeping the badge
  would send it with blank fields.

Three spec cases pin these limits; they pass before and after the fix.

Rejected:

- **P2, at the boundary** - omit display values in `getFormData` after a reset. It needs extra state and loses nested
  values, because `Model.merge` is shallow (measured in BUG-07).
- **P3, structural** - reset every control to its initial model value. It changes what "clear" means for every field,
  against master.

### Flagged decisions

- **DECISION FLAGGED FOR REVIEW: fix it here and diverge from master vs keep master parity and close the bug as known
  behaviour.** Master has the same defect (proof above), so any fix is a new rule. Recommended: fix. It prevents silent
  data loss, clears every real field as before, and acts only where `reset` runs. Keeping parity costs nothing today,
  because no consumer found turns `allowClear` on. Either way, report it to master.

## Files to change

- src/lib/services/NgxFormService/NgxFormService.ts
- src/lib/engine/NgxRenderingEngine.ts
- src/lib/engine/contract/form-display-elements-contract.spec.ts
- src/lib/components/crud-form/README.md
- src/lib/components/fieldset/README.md
- workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md

## Baseline and prototype gates

| Gate | Result |
| --- | --- |
| Contract spec with the new cases, before the fix | 2 failed, 31 passed |
| Same, with `prototype.patch` | 33 passed |
| `tsc --noEmit`, lib and spec projects, prototype | no errors |
| ESLint on the two changed source files, prototype | 0 errors |
| `npm run test:fast`, prototype on a scratch copy | 8762 passed, 8 failed, 68 skipped; 5 files failed |

The copy was taken from a commit where other sessions had failing-first specs. The failing files are `tokens.spec.ts`,
`graph-design.tokens.spec.ts`, `file-input.component.spec.ts`, `crud-field.component.spec.ts` (one file-input case) and
`route-access-doc-contract.spec.ts`, which reads `workdocs/`, absent from the copy. Their messages concern tokens, file
inputs and that missing file, not reset. The same suite was not run without the prototype, so the implementer
confirms it at the head. The scoped net and the app suite were not run.

## Complexity

**5** - two source files and a small condition, but the form service and the engine are shared by every form.

## Regression test

**required:** `src/lib/engine/contract/form-display-elements-contract.spec.ts`, new `form reset` block (5 cases, from
`evidence/contract-spec.patch`). It guards the kept display value, the clearing of fields, cleared rows and disabled
nested models.

## Resolution

**Commits:** `c82403a7` test(forms): reproduce the reset of a display value; `e2c8dd43` fix(forms): keep the display value on form reset.

**What changed.** `NgxFormService.reset` skips `setValue` for an enabled display control outside a collection row
(private `keepsValueOnReset`); pristine, untouched, errors and validity are still applied to every control.
`NgxFormService.markAsField` is called by `NgxRenderingEngine.hydrate` when `formControl` reaches a public property, so
such a field is still cleared. JSDoc of `reset` and `isDisplayOnly` updated; crud-form and fieldset READMEs and the
contract table now say a custom field declares `formControl` as an input (preferred) or an initialized public property.

**Contract spec** (`src/lib/engine/contract/form-display-elements-contract.spec.ts`):
- before the fix: `Tests 2 failed | 31 passed (33)` (status kept `""` instead of `"open"`)
- after the fix: `Tests 33 passed (33)`

**Gates.** Scoped net: before commit, 9 failed in file-input, crud-field (file READ case) and select specs, all files of
other sessions' work in progress (file row / ion-select focus), none about reset. At the final head: `npm run test:fast`
614 files, 8879 passed, 1 skipped, 1 todo; `npm run test:app` 68 files, 398 passed; `tsc --noEmit` lib and spec: no
errors; `rtk proxy npm run lint`: all files pass.

**Documented symbols:** `NgxFormService.reset`, `keepsValueOnReset`, `markAsField`, `NgxRenderingEngine.isDisplayOnly`.

**DECISION FLAGGED FOR REVIEW:** owner chose to fix here. This diverges from master
(`src/lib/services/NgxFormService.ts:1110-1126`), which has the same defect; report it to master. Side effect: a field
that receives `formControl` through a property emits its key for `null`/`undefined` again, as master does.

## Tokens

- planner: not available
- implementer: not available
