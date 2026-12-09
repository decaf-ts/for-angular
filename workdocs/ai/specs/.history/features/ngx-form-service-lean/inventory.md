# NgxFormService inventory — captured BEFORE any edit

Snapshot of `src/lib/services/NgxFormService/NgxFormService.ts` at baseline (branch `refs#1_formServiceRefactor`, 2026-10-02).
Consumers were located with CodeGraph + repo grep across `src/lib`, `src/app`, `src/stories` (specs excluded from "external consumer" but noted where they pin a signature).
Baseline suite: `npx ng test app --no-watch` = 103 files / 1384 tests, all passing.

Legend for decision: KEEP (no change), KEEP+SIMPLIFY (behavior-identical slimming), documented per row.
Public methods with no repo caller are kept: the library is published through
`src/lib/public-apis.ts` (`export * from './services'` → `./NgxFormService/NgxFormService`), so external
consumers are unobservable here; the Landing one-way door forbids removing them without registering an
explicit compatibility decision.

## Static state (2)

- controls: WeakMap control -> FieldProperties, read by getPropsFromControl, written by register, cleared by unregister. Need: per-control metadata (type, format, checkbox flags) that drives getFormData conversions, fromProps initial values and reset's checkbox exception. Decision: KEEP — D-011 governs what is registered (only real field controls, never intermediate groups).
- formRegistry: Map formId -> FormParent, written by createForm/addRegistry, read by getOnRegistry/getControlFromForm, cleared by removeRegistry. Need: engine (`NgxRenderingEngine.ts:606-607`, teardown 303/1017) and components (crud-form.component.ts:157/252, crud-field.component.ts:170) resolve the shared form tree by id across independently materialized fields. Decision: KEEP.

## Methods (25)

- createForm: internal (addControlFromProps) + `NgxRenderingEngine.ts:606`. Need: idempotent FormGroup/FormArray bootstrap returning the registered instance. Decision: KEEP.
- addRegistry: internal (createForm) + `NgxRenderingEngine.ts:607` (re-register a caller-provided parentForm). Need: shared registry with duplicate-id guard. Decision: KEEP.
- getOnRegistry: `crud-form.component.ts:157,252`, `crud-field.component.ts:170`. Need: resolve an existing registered form without throwing. Decision: KEEP.
- removeRegistry: `NgxRenderingEngine.ts:303,1017` (session teardown), specs' beforeEach. Need: release the id so a re-rendered form can register again. Decision: KEEP.
- resolveParentGroup: internal (addFormControl). Need: walk/create intermediate groups and FormArrays along a dot path; stamps FORM_GROUP_COMPONENT_PROPS on intermediates (D-011 diverge comment lives here). Decision: KEEP+SIMPLIFY — drop tautological `|| false` on the isMultiple boolean.
- getComponentPropsFromGroupArray: internal (isUniqueOnGroup). Public, no repo caller. Need: read a FormArray's/FormGroup's FORM_GROUP_COMPONENT_PROPS (pk check on the array). Decision: KEEP — published API.
- addGroupToParent: `fieldset.component.ts:602,697`. Need: repeatable fieldset appends a cloned group. Decision: KEEP.
- getGroupFromParent: NO callers anywhere in the repo (internal or app). Public, exported via public-apis.ts. Decision: KEEP — Landing forbids removing a published method with unknown external consumers; removal would need a registered compatibility decision.
- cloneFormControl: internal (addGroupToParent). Need: deep-copy controls preserving validators while resetting values (fieldset add-row). Decision: KEEP — no native Reactive Forms clone.
- isUniqueOnGroup: `fieldset.component.ts:675`. Need: pk uniqueness across repeatable groups (CREATE and UPDATE share the rule). Decision: KEEP — `_operation` param is unread but part of the published signature.
- enableAllGroupControls: `form.directive.ts:210` (failed-submit path) + internal (getFormData tail). Need: re-enable nested GROUPS only (leaf disabled state survives), unlike native `form.enable()` which flips every leaf. Decision: KEEP+SIMPLIFY — Object.values iteration instead of keys+get; observable behavior unchanged (get(key) for a direct key is the direct child).
- addFormControl: internal (addControlFromProps). Need: create the leaf control, register it in the WeakMap, attach into group/array, and publish formControl/formGroup props back onto componentProps. Decision: KEEP+SIMPLIFY — drop tautological `|| false`.
- getControlFromForm: NO callers anywhere in the repo. Public, exported via public-apis.ts. Decision: KEEP — same rationale as getGroupFromParent (published API, unknown external consumers).
- addControlFromProps: `NgxRenderingEngine.ts:734` — the engine's only control-factory entry (fields created per materialized child). Need: page/group indexing, FormArray roots, nested paths. Decision: KEEP.
- getFormData: `form.directive.ts:215`, `crud-form.component.ts:307`, `crud-wizard.component.ts:147`. Need: THE payload contract (submitEvent.data). Not replaceable by `form.value`/`getRawValue()` — disabled-group omission, disabled-array `{index: value}` object shape, multiple-parent reset branch, per-type conversions and checkbox design-type coercion all diverge (Landing one-way door). Decision: KEEP+SIMPLIFY — dead branch after `getFormArrayControlsValue` (it always returns an Array) and the reduce built `{i: v}` replaced by the equivalent spread.
- nestedModel: internal (getFormData x2). Need: pass the nested model instance down so checkbox coercion resolves the NESTED model's design type (`Metadata.type`). Decision: KEEP.
- getFormArrayControlsValue: internal (getFormData, disabled-array branch). Need: compact value list of groups that carry a value. Decision: KEEP — public signature retained even though only internally used.
- controlHasValue: internal (getFormData disabled-group branch, getFormArrayControlsValue). Need: "has any non-empty value" test for disabled groups/arrays. Decision: KEEP.
- validateFields: `form.directive.ts:192`, `crud-wizard.component.ts:133`, `fieldset.component.ts:672`. Need: touched/dirty marking + optional-collection semantics (disable empty/invalid optional groups; required arrays validate children) — not equivalent to native `markAllAsTouched()` + `updateValueAndValidity()`. Decision: KEEP+SIMPLIFY — only the tautological `?.` on the `control?.disabled` tail dropped (`control` was already dereferenced above, the guards throw otherwise); the disabled-root semantics `disabled -> true` is INTENTIONAL baseline and preserved verbatim (Verifier finding, fixed in the follow-up commit). `pk` param is unread but part of the published signature.
- validatorsFromProps: internal (fromProps). Need: map decorator validation keys through ValidatorFactory, skipping `false`/null values (RequiredValidator would ignore the flag and make `required: false` mandatory). Decision: KEEP.
- fromProps: internal (addFormControl) + specs (`NgxFormService.spec.ts`, `DemoModel.spec.ts` controlFor) pin the public signature. Need: control creation with ValidatorFactory validators, initial value (DATE parse validation, CHECKBOX passthrough), disabled/updateOn config. Decision: KEEP+SIMPLIFY — remove the tautological `Array.isArray(props.value) ? props.value : props.value` ternary recorded as small debt in decisions D-001.
- getPropsFromControl: internal (getFormData x2, reset). Public. Need: WeakMap reader with empty-object fallback (unregistered groups). Decision: KEEP.
- register: internal (addFormControl) + `DemoModel.spec.ts` uses it to build coercion fixtures. Need: WeakMap writer. Decision: KEEP.
- unregister: `form.directive.ts:125` (ngOnDestroy). Need: drop the control's metadata with the directive. Decision: KEEP.
- reset: `form.directive.ts:169` (reset action) + internal (getFormData multiple-parent invalid branch). Need: clear values/errors per control keeping controls ENABLED and checkbox types untouched — not equivalent to native `formGroup.reset()` (which restores defaults from the control config and can disable). Decision: KEEP+SIMPLIFY — dead `continue` removed; `Object.values` iteration.

## What Angular Reactive Forms already does vs what this service adds

| Native Reactive Forms | Service adds (must survive) |
| --- | --- |
| `form.value` / `getRawValue()` | getFormData: per-type conversions (number parse, date parse, escapeHtml+trim, checkbox design-type coercion), disabled-group skip/recursion, disabled-array `{index: value}` object shape, multiple-parent valid-or-reset branch, post-extraction re-enable |
| `markAllAsTouched()` + `updateValueAndValidity()` | validateFields: markAsDirty, optional-array disable/keep semantics, required-array child validation |
| `form.reset()` | reset: sets '' (not config defaults), clears errors, keeps controls enabled, skips checkbox types |
| `form.enable()` | enableAllGroupControls: groups only, leaf state preserved, mixed emitEvent flags |
| `FormGroup/FormArray/FormControl` | createForm/addRegistry id-keyed shared trees; addControlFromProps page indexing; resolveParentGroup path walking with intermediate metadata (D-011) |
| `Validators.required/...` | validatorsFromProps -> ValidatorFactory (decorator-driven, `false`/null skipping) |
| — | cloneFormControl (no native clone), isUniqueOnGroup (pk uniqueness across repeatable groups) |
