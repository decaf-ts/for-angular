# REPORT - BUG-22-12-2026-07 form data emits empty keys of display elements

**Base commit:** 011afccb

**Route:** bug. No earlier artifact covers it, no contract is broken, and it is a defect fix.

## Playbook: bug-fix

Reproduced with a unit spec, cause confirmed, two proposals prototyped and measured. The planner ran as a subagent, so
it wrote the proposals itself. All prototypes were reverted; no source change is committed. Evidence files are local
(git-ignored) in `evidence/`; the numbers that matter are repeated here.

## Hypotheses

- **H1 - every `@uielement` child gets a control and a key. Confirmed.** 23 of 23 `@uielement` children of the probe
  form got a `FormControl` and a key, among them card-title, badge, button, card, empty-state, alert, barcode, chart
  and section.
- **H2 - `name`, `path` or `UIKeys.ELEMENT` tells a field from a display element. Refuted.** All 23 are ELEMENT
  children with `name` and `path`.
- **H3 - `HTML5InputTypes` tells them apart. Refuted in both directions.** Badge, card-title, card, alert, empty-state,
  chart and section resolve to `type: text`, which is in the constant. `ngx-decaf-multi-input` over `string[]` resolves
  to `type: array`, which is not, so the filter would drop a real field.
- **H4 - master has a gate that was lost. Refuted.** Master `src/lib/services/NgxFormService.ts:470,685,729` and
  `src/lib/engine/NgxRenderingEngine.ts:287-289` skip only hidden children and READ/DELETE. `git log -S` on both files
  finds no commit that mentions `UIKeys.ELEMENT` there.

## The discriminator

**The component class declares a `formControl` input** (`reflectComponentType(type).inputs`). The engine delivers the
control through that input. At the base it already logs `Unmapped input properties for component DcfBadgeComponent: ...
formControl ...`: it offers the control and the component has nowhere to put it.

| Candidate | Result |
| --- | --- |
| `formControl` input | True for every field in `src/lib/components/form-elements`, crud-field, file-upload, math-input, cron-selector-field and cron-builder. False for every display element, chart, section and layout. |
| Extends `DcfFormFieldDirective` | Rejected: `ngx-decaf-cron-builder` is a field and does not extend it. |
| `parentForm` input | Rejected: charts, section, layout and modal declare it. |
| `props.type` | Rejected, H3. |

Consumer check (ew-frontend, read only): `app-select-field`, `app-boolean-field`, `app-expiry-date-field` and
`app-external-file-upload` extend library fields and inherit the input; `app-medication-schedule` is the cron selector
field. `app-leaflet-resolver-url-input` extends the fieldset, so it has no `formControl` input and is classified as
display, but it replaces the control with its own `FormArray`, which is never marked. A fixture with that shape gives
the same payload before and after.

## Decision

**P2: mark the control at registration and omit it from the form data only when its value is `null` or `undefined`.**

- `NgxRenderingEngine`: a private static decides from the definition (`component`, else the registry entry of `tag`;
  an unregistered tag counts as a field) and passes the answer to `addControlFromProps`.
- `NgxFormService.addControlFromProps(form, props, parentProps?, displayOnly = false)`: marks the control it creates.
  A field that shares the control always wins. Direct callers keep today's behaviour.
- `getFormData` and the disabled-`FormArray` arm leave out a marked control with no value.
- `cloneFormControl` and `reset` write `undefined` instead of `''` into a marked control that has no value; a clone
  keeps the mark. It must be `undefined`: the row filter counts `null` as content, and `new FormControl(undefined)` holds
  `null`. The first prototype submitted the untouched trailing row of a collection for that reason; two cases now guard it.
- `DcfFormDirective.submit` still emits when the data is empty only because display keys were omitted.

Why the control stays (P1 rejected, prototype `variant-a.patch` measured):

- **Data loss.** On UPDATE, with `status` shown by a badge in a nested model and in a collection, the merged record
  went from `rows: [{qty: 1, status: open}, {qty: 2, status: closed}]` to rows without `status`. `Model.merge` is
  shallow and the fieldset loads stored values into the controls after registration, so they need to exist.
- **Lost submit.** A form with only display elements emits `submitEvent` today and emitted nothing under P1.
- **Existing contracts.** Three specs of `src/lib/engine/NgxRenderingEngine.spec.ts` failed: `renderNode provisions form
  group for children and registers child controls`, `renderNode keeps owner session group` and `renders into a supplied
  parent form and preserves it through teardown (REV-09)`.

Layer: the engine owns the decision taken from the definition, the service owns the form data. Master parity: master has
the same defect, so this is a deliberate divergence.

Rejected: P3 (`type` filter, H3) and P4 (explicit marker: edits every consumer model and leaves the default wrong).

### Flagged decisions

- **DECISION FLAGGED FOR REVIEW: a display element with a stored value still sends it on UPDATE vs omitting it at the
  root** - this fix removes only the empty and invented values, so the owner's report is not covered in full. Omitting
  stored values everywhere erases them inside nested models and collections, as measured. Omitting them at the root only
  was safe in the measurement because `Model.merge` restored the value, but it depends on an update path that merges.
  Recommended: keep sending.
- **DECISION FLAGGED FOR REVIEW: diverge from master vs keep parity** - recommended: diverge and report it upstream.
- **DECISION FLAGGED FOR REVIEW: `@required` on a display element still makes the form invalid vs ignoring it** -
  recommended: leave as is; it is a model mistake and changing validation is another behaviour.

### What can change for a consumer

- Handlers no longer see empty keys of display elements in `event.data`. A `boolean` property shown by a badge stops
  being sent as `false` when it has no value.
- A custom field that receives `formControl` through a plain property or a signal that is not an input is classified as
  display. Typed values and `''` are still sent; only `null`/`undefined` is left out, and `Model.merge` ignores both.
  No component of ew-frontend has that shape. Declaring `formControl` as an input removes the limit.
- In ew-frontend the display `@uielement`s found (card, login splash, kibana frame, error, enroll, enroll token) sit on
  page models, not on persisted forms, so no persisted payload was found to change. Read from code, not run.

## Files to change

- src/lib/engine/NgxRenderingEngine.ts
- src/lib/services/NgxFormService/NgxFormService.ts
- src/lib/directives/form/form.directive.ts
- src/lib/engine/contract/form-display-elements-contract.spec.ts
- src/lib/components/crud-form/README.md
- src/lib/components/fieldset/README.md
- workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md

## Baseline gates (base 011afccb, clean tree)

| Gate | Result |
| --- | --- |
| Regression net (command below) | 84 files, 1537 passed, 1 todo |
| `npm run test:fast` | 613 files, 8797 passed, 1 skipped, 1 todo (about 160 s) |
| `npm run test:app` | 68 files, 398 passed |
| `rtk proxy npx tsc --noEmit -p tsconfig.lib.json` and `-p tsconfig.spec.json` | exit 0 |
| `rtk proxy npm run lint` | exit 0 |
| New contract spec at the base | 8 failed, 20 passed |

```bash
npm run test:fast -- --include='lib/services/NgxFormService/**/*.spec.ts' --include='lib/engine/**/*.spec.ts' --include='lib/directives/**/*.spec.ts' --include='lib/components/{crud-form,fieldset,section,crud-wizard,crud-field,layout,table,page,renderer,form-elements,modal,file-upload,list}/**/*.spec.ts'
```

Prototype of the chosen fix (`variant-b.patch`), measured with the contract spec in place: contract spec 28 passed;
`npm run test:fast` 614 files, 8825 passed (baseline plus 28), 0 failures; `npm run test:app` 398 passed; both tsc
projects and lint exit 0.

## Complexity

**6** - three source files, but the form service is shared by every form of every consumer and the wrong gate loses data.

## Regression test

**required:** `src/lib/engine/contract/form-display-elements-contract.spec.ts` (to write, from
`evidence/contract-spec.reference.txt`). It guards both sides: no empty key from a display element, and no change for
each field type, nested and collection values, wizard pages, the submit event, shared controls and READ/DELETE.

## Out of scope

`workdocs/ai/artifacts/BUG-22-12-2026-08-*.md`: form reset erases the model value of a display element.

## Tokens

- planner: not available

## Resolution

Implemented P2 as decided (`## Decision`), from `evidence/variant-b.patch`, rewritten with JSDoc on every touched symbol
(`isDisplayOnly`, `displayOnly`, `isEmptyDisplay`, `hasEmptyDisplay`, `addFormControl`, `addControlFromProps`,
`cloneFormControl`, `getFormData`, `getFormArrayControlsValue`, `reset`, `DcfFormDirective.submit`). The prototype's
misplaced helper (between the JSDoc of `registerComponent` and its method) was fixed.

- Contract spec `form-display-elements-contract.spec.ts`: before the fix 8 failed, 20 passed; after, 28 passed.
- Regression net: 85 files, 1568 passed, 5 failed. The 5 failures are in `crud-field.component.spec.ts` and
  `file-input.component.spec.ts`, files with uncommitted work of another session (file-input); not touched here.
- `tsc --noEmit` lib and spec: exit 0. `rtk proxy npm run lint`: exit 0.
- Full `test:fast` and `test:app` NOT run (the tree holds other sessions' uncommitted work); the prototype measured 8825 and 398 passed.
- Docs: crud-form and fieldset READMEs, one row in `decorators-engine-contract.md`.
- Commits: `ac62bfe0` test (spec alone), `c4212b94` fix. Deviations: none. BUG-22-12-2026-08 not touched.

## Tokens

- implementer: not available
