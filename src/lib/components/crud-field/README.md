# DcfCrudFieldComponent (`ngx-decaf-crud-field`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Model-driven CRUD field adapter. Extends `DcfFormFieldDirective` (which extends
`DcfBaseDirective`) and dispatches rendering to the production form elements based on
the `type` input: pin, password, textarea, radio, select (+ `multiple` -> multi-select),
checkbox, file (+ `multiple` -> file-upload), everything else -> text input. Owns the
reactive-form wiring: control resolution, value sync, dirty marking and error display.
Registered for dynamic rendering via `@Dynamic()` — this is the component the Decaf
renderer instantiates for `ui` decorated model properties.

## Consumer API

Usually rendered by the engine rather than by hand; direct use looks like:

```html
<ngx-decaf-crud-field
  [name]="'propName'"          <!-- control key (see path below) -->
  [path]="'child.propName'"    <!-- dot-notated control lookup path; overrides name -->
  [type]="'password'"          <!-- text | pin | password | textarea | radio | select | checkbox | file -->
  [parentForm]="group"         <!-- or explicit parent FormGroup/FormControl -->
  [options]="options"          <!-- radio/select/checkbox choices: CrudFormFieldOptions = array | sync/async resolver | model-class resolver -->
  [optionsMapper]="mapper"     <!-- option rows: (option) => InputOption or key map {text: 'name', value: 'id'}; default {} -->
  [multiple]="false"           <!-- value multiplicity: select -> multi-select, file -> file-upload; fieldset array-item context arrives as [arrayItem], never as multiple -->
  [switcher]="false"          <!-- checkbox -> toggle-switch appearance; default false keeps the box -->
  [length]="4"                 <!-- pin boxes; default 4 -->
  [isCodeHidden]="true"        <!-- pin masking; default true -->
  [onlyNumbers]="true"         <!-- pin digits only; default true -->
  [mustConfirmCode]="false"    <!-- pin two-step confirm; default false -->
  [reasonText]="'key'"         <!-- pin reason translation key -->
  [reasonPosition]="'above'"   <!-- pin reason placement: above | below -->
  [showIcon]="false"           <!-- pin lock icon -->
  [accept]="['image/*']"       <!-- file fields only -->
  [valueType]="'base64'"       <!-- file fields: 'base64' | 'files' -->
  [maxFileSize]="1"            <!-- file fields, MB -->
  [operation]="operation()"
  (inputEvent)="..." (changeEvent)="..." (blurEvent)="..." (focusEvent)="..."
/>
```

All base/directive inputs (`label`, `placeholder`, `value`, `required`, `readonly`,
`disabled`, `minlength`, `maxlength`, `pattern`, `hint`, `className`, ...) come from
`DcfFormFieldDirective`/`DcfBaseDirective` and are forwarded to the child element.
`helperText` is also a form-field input; when non-empty, the component renders it below the
control using the translated text, TOGETHER WITH the error message while the field is
invalid (the helper stays visible; the error belongs to this wrapper). The error and the
helper carry THIS wrapper's instance-unique ids (`<inputId>-error`, `<inputId>-helper` — the
crud-field's own `inputId()`, so two same-named fields on one page never share an id), and
the wrapper passes the helper id to the inner element through its `ariaDescribedBy` input on
every element branch, so the control references exactly the blocks this wrapper renders while
they render (the element keeps the helper id last, after the error id — same order wrapped and
unwrapped). The helper is styled by the `helper` theme slot, same classes as the
unwrapped elements' hint, keeping the `dcf-input-helper` hook.

- Control resolution order (`ngOnInit`): `session()?.formGroup`, then the `parentForm`
  input. Control is looked up with `path() || name()` — nested
  fields sharing a leaf `name` need `path` to bind correctly.
- `changeEvent` detail admits `{ value: (string|number)[] }` (multi-select selection
  and grouped-checkbox full selection array), not just Ionic's string-only
  `InputChangeEventDetail`. Grouped checkboxes MUST emit the full array —
  `applyValue` re-applies `detail.value` to the control, so a single-option string
  detail would clobber the array and uncheck the other options.
- Checkbox groups serialize as arrays even when the initial control value is a
  scalar. When that value is not already an array, options marked `checked: true`
  seed the initial selection; standalone checkboxes keep boolean values.
- `switcher` is forwarded to the dispatched `ngx-decaf-checkbox` (toggle-switch appearance);
  it is ignored by the other types. Default `false`.
- `options` accepts a ready array, a sync or async resolver (`() => InputOption[]`,
  `() => Promise<InputOption[]>`), or a resolver whose RESULT is a registered model class
  (`() => CategoryModel`) — the `CrudFormFieldOptions` union. A decorated model declares it on
  the field's `@uielement` props, and a direct template binding passes it the same way. This
  works on engine-rendered fields with no crud-form and no session (`hydrate` forwards the
  function prop unchanged).
- Options source precedence: ONE source, `registryEntry() ?? options()`. A matching crud-form
  registry entry (below) wins; otherwise the declared `options` applies. Removing the registry
  entry falls back to the declared options, which re-resolve when they are a resolver. A resolver
  source is invoked once and re-invoked only when a NEW function reference becomes the source.
  A settlement for a source that is no longer current, or after the field is destroyed, is
  dropped. A rejected resolver (or a model class with no registered repository, or a non-array
  result) keeps the fallback and never throws. Selectors always receive an array, never a
  function.
- **Options pipeline (master `getOptions` parity).** Every source — declared arrays AND
  resolved rows — passes through the same pipeline, in this order:
  1. Model-class resolution: a resolver result that is a registered model class queries its
     repository — `getModelAndRepository(name)` (WITHOUT the component instance) then
     `repository.select().orderBy(updatedAt | createdAt | pk, OrderDirection.DSC).execute()`,
     so the latest records surface first. With no `updatedAt`/`createdAt` on the model, the pk
     orders.
  2. `optionsMapper`: a function maps one row into an `InputOption`; a key-map object maps row
     properties through `dataMapper` (`{ text: 'name', value: 'id' }`). The default `{}` is a
     no-op, EXCEPT on the repository source, where `{}` (or absent) defaults to
     `{ value: pk, text: pk }`.
  3. Translation, when `translatable()` (default `true`): an option text that already contains
     `options` is translated as-is (locale keys like `category.period.options.all` keep
     working); otherwise the key is derived from the label — `label()` lowercased with `label`
     replaced by `options`, joined with the text (`employee.occupation.label` +
     `Software Engineer` → `employee.occupation.options.Software.Engineer`). Every text goes
     through `stripHTML` afterwards, and `disabled`/`checked`/`hidden` flags are normalized to
     `false` when absent.
  4. SELECT-only empty option: with no resolved options and `!required()`, the value is cleared
     to `''`; and `{ value: '', text: '', disabled: required() }` is PREPENDED when
     `!required() || (options.length > 1 && startEmpty())` (so a non-required select always
     offers the empty choice, and a required one with `startEmpty` (default `true`) and more
     than one option does too).
  While the pipeline runs, the raw declared array (if any) stays visible; the pipelined rows
  replace it once settled.
- String options (`options: 'some-config-key'`) render no choices and hide the field's
  `.dcf-grid-col` layout column (`dcf-hidden`); any non-string source re-shows it.
- Interface auto-switch (`> 10` options → `modal`, `<= 1` → `popover`) lives in the SELECT
  child (`select.component.ts` `resolvedInterface`), NOT here — do not duplicate.
- Field-options registry join: the hosting crud-form publishes its writable `fieldOptions`
  registry (`Record<name, CrudFormFieldOptions>`) through TWO channels — the render session
  globals (`fieldOptionsRegistry`, the registry SIGNAL reference, read through this field's own
  `session()`) and the definition props of form-operation children (`fieldOptionsRegistry`,
  the `parentForm` injection path). This field joins by its own `name()`: a matching entry wins
  once resolved (array immediately, `() => Promise<InputOption[]>` resolver when settled,
  re-invoked when a handler writes a NEW function reference); while absent or pending, and for
  every field with no matching entry, the static `options` input stays the initial/fallback
  source. No channel (READ/DELETE template usage, plain fields outside a crud-form) means
  static options only. Two fields sharing a `name()` share the entry — deterministic, but a
  name collision targets both.

### Behavior contracts

- Child events are forwarded through `handleChildInput/Change/Selection/Blur/Focus`;
  every value path updates both the `value` signal and the FormControl, marking it
  dirty when the value differs.
- Multi-select children emit `selectionChangeEvent` (a plain array) — never
  `changeEvent` — and the adapter re-wraps it as `{ value }`.
- Errors: when the `error` model is true, renders `ngx-decaf-field-error` with
  `getErrors() || errorMessage` ALONGSIDE the helper text (both render while the field is
  invalid); the error disappears when the field turns valid, leaving the helper alone.
  `getErrors()` comes first so the message follows the validator that fails now (the
  cached `errorMessage` is only cleared when the control turns valid). State sync subscribes to
  `StatusChangeEvent` / `TouchedChangeEvent` on the control.
- `validationMessage` (`ValidatorFactory.spawn`, `src/lib/shared/ValidatorFactory.ts`): with a
  `subType`, the message is that custom validator's failure text. WITHOUT a `subType`, a string
  message customizes the field's OWN type validation — the validator resolved from the declared
  type (email/url/password pattern validators, the generic TypeValidator, a customTypes
  mismatch). Every other validator (required, min, max, minlength, maxlength, pattern,
  comparisons, date) keeps its own translated message, and a non-string (array) message is
  ignored on the own-type path. Never default `subType` to the field type to make this work:
  resolving validators by type name makes `number`, `checkbox`, `select`, `textarea` and `time`
  fields always invalid. Proof: the `validationMessage` describe in
  `src/lib/shared/ValidatorFactory.spec.ts`.
- Multiple-file dispatch defaults `accept` to `['image/*']`.
- A single file (`ngx-decaf-file-input`) writes its own control (a `FileList` with `valueType: 'files'`) and
  its `changeEvent` carries only the name: `handleChildChange` forwards it without writing the control.
- `type: 'pin'` dispatches `<ngx-decaf-pin>` and forwards the pin prop set (`length`,
  `isCodeHidden`, `onlyNumbers`, `mustConfirmCode`, `reasonText`, `reasonPosition`, `showIcon`)
  plus the base inputs (`name`, `formGroup`, `formControl`, `label`, `value`, `readonly`,
  `disabled`, `required`, `className`, `operation`, `ariaDescribedBy`, `fill`). crud-field's
  dispatch `type` is never forwarded to the pin `type` input (pin defaults to `'tel'`).

## Gotchas (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

1. **Control lookup must stay `path() || name()`** (`controlLookupPath`): nested fields
   under different child models can share the leaf `name`; a short-name lookup binds
   them all to the wrong control.
2. `multiple` is the field's value multiplicity: select + multiple -> multi-select; file +
   multiple -> file-upload. Adding new type dispatches must respect both. A fieldset renders a
   child as an array item through the base directive's `arrayItem` marker, never by
   overwriting the declared `multiple` (BUG-22-12-2026-06; regression spec
   `crud-field-multiple-fieldset.spec.ts`).
3. The wrapper renders only a visually hidden (sr-only) label — the visible label
   belongs to the delegated child element.
4. **Error and helper render independently**: two separate `@if` blocks — the helper stays
   visible while the error shows (owner-approved behavior, 2026-12-11; a previous round
   regressed this to `@else if`), and the error text is `getErrors() || errorMessage`, never
   the cached `errorMessage` first (it showed "required" after the value started violating
   `max`). Spec: "shows the error and the helper together while invalid" and "replaces the
   message when the failing validator changes".
5. **Options replace the whole list once resolved** (TICKET-14-12-2026-05, TICKET-14-12-2026-15):
   a `fieldOptionsRegistry` entry for this field's `name()` swaps the forwarded options in and
   beats the model-declared `options` — the declared `options` only show while no entry matched
   or a resolver is still pending. Rewriting the SAME resolver function reference does not
   re-trigger the load; the handler (or the model) must write a new function (or an array) to
   re-run it. Specs: `field-options registry contract` and `model-declared options contract`
   in `crud-field.component.spec.ts`.
6. **The pipeline changes the forwarded rows** (round-2 parity): every select/radio/checkbox
   option list goes through mapper + translation (+ the SELECT empty option). Consequences:
   (a) a NON-REQUIRED select always carries the leading `{ value: '', text: '' }` row — exact
   array assertions must account for it; (b) a plain-text option under a `label` is translated
   through the label-derived `options` key — with the translation missing, the rendered text IS
   the derived key (e.g. `period.Plain.fallback`); give the key a translation or use an
   `options`-containing locale key. Specs: `options parity (master getOptions)` in
   `crud-field.component.spec.ts`.

## Divergences from master (owner-approved)

1. **No `this` overwrite** — the repository lookup calls `getModelAndRepository(name)` WITHOUT
   the component instance; the field's `repository/model/pk/modelName/pkType` members are never
   written (master wrote them).
2. **Result-based dispatch** — the resolver is called once and the dispatch happens on the
   RESOLVED result (array / promise-of-array / model-class function); master dispatched on
   function-NAME literals (`'options'`, `'function'`). This covers named functions returning a
   model class (which master silently failed to resolve) and inline arrows alike; master's
   literal-`'function'` name branch is an unreproducible edge and is not ported.
3. **`stripHTML` uniformly** — master kept raw text under the `MODAL` interface; the selector
   children never render option HTML (text interpolation only), so stripping applies uniformly.
   (crud-field cannot see the child's resolved interface, which is computed inside the child
   from the count.)
4. **Flags** — `InputOption` carries `disabled/checked/hidden`, normalized to defaults. Master's
   `selected`/`readonly` option flags are NOT added (the children do not consume them); master's
   select default-value seeding (`setValue(selected ?? first)`) and the `customSource` flag are
   likewise not ported.

## Testing

Spec: `crud-field.component.spec.ts` — engine registration, session/parentForm control
resolution, every type dispatch (including multiple variants), file option forwarding,
event forwarding, dirty marking and the theme contract. Run:

```bash
npm test -- --include="**/crud-field.component.spec.ts"
```

Stories: `src/lib/components/crud-field/crud-field.stories.ts`.

## Hidden fields

`props.visibility.hidden === true` creates nothing (no component, control, column or `render` hook); authored `props.hidden` is read only by the legacy rule kept by AD-024: a field hidden on CREATE renders as read-only text outside CREATE (differs from upstream Variant-B, which renders an editable control).
With `includeHidden: true` the node is created visually hidden, validated and submitted; the `render`
hook stays skipped. Both flags are inherited by the subtree. Shared rule: `resolveDefinitionVisibility`
(`src/lib/shared/helpers.ts`). Spec: `src/lib/engine/visibility.spec.ts`.

Runtime hiding (`visibility.set({ hidden })`) only affects an ALREADY-CREATED node: it hides the
field in the DOM (`[hidden]` + `dcf-hidden`) and does not change build-time registration or the
props WeakMap, so disable the sibling's `FormControl` to keep it out of validation and the submit
payload (see the recipe below). The typed value is KEPT while hidden.

## Recipe — switch-driven sibling field visibility

A change handler declared on the controlling field (for example a `switcher` checkbox) hides or
shows its sibling fields live. `visibility` is a writable `model()` on `DcfBaseDirective` (the
engine keeps writing it at build time), the handler gets the emitting field node bound as `this`
and receives `(component, event, name)`:

```ts
import { ComponentEventNames, uielement, uion } from '@decaf-ts/ui-decorators';
import { model, Model } from '@decaf-ts/decorator-validation';
import { NgxEventHandler, type DcfBaseDirective, type DcfCrudFieldComponent } from '@decaf-ts/for-angular';

export class AddressVisibilityHandler extends NgxEventHandler {
  // Member named like the resolved key (`ChangeEvent`) is the callback.
  ChangeEvent(component: DcfBaseDirective, event: { value?: unknown }): void {
    const hidden = String(event?.value) === 'true';
    for (const name of ['street', 'city']) {
      const sibling = component.findComponent(name)?.instance as DcfCrudFieldComponent | undefined;
      if (!sibling) continue;
      // Single show/hide mechanism: write the sibling visibility model.
      sibling.visibility.set({ hidden });
      // Disable preserves the typed value and keeps the field out of validation/submit;
      // enable restores it.
      const control = sibling.formControl();
      if (control) hidden ? control.disable() : control.enable();
    }
  }
}

@model()
class AddressForm extends Model {
  @uielement('ngx-decaf-crud-field', { label: 'Has address', type: 'checkbox', switcher: true })
  @uion({ [ComponentEventNames.Change]: () => AddressVisibilityHandler })
  hasAddress!: boolean;

  @uielement('ngx-decaf-crud-field', { label: 'Street', type: 'text' })
  street!: string;

  @uielement('ngx-decaf-crud-field', { label: 'City', type: 'text' })
  city!: string;
}
```

- **Declaration key.** The recommended spelling is `@uion({ [ComponentEventNames.Change]: () => Handler })`;
  the change output (`'changeEvent'`) resolves the raw output key first and then
  `ComponentEventNames.Change` (`'ChangeEvent'`) — the raw-key alternative
  `@uion({ changeEvent: () => Handler })` also works. Other outputs (focus/blur) never match the
  change key. The installed `@uion(event, handler)` single-key
  overload types `event` as a lifecycle name, so the object form is the type-safe way to declare a
  change key (no new decorator in this repo).
- **Handler binding.** The callback runs bound to the emitting field node as `(component, event, name)`
  (`name` is the field's `name()` property key). When a callback resolves the emission is consumed
  (no sink forward); without a declared handler the event bubbles unchanged. Submit keys
  (`ComponentEventNames.Submit`, raw `'submitEvent'`) are never node-dispatched — submit stays
  root-owned.
- **Sibling lookup.** `findComponent(name)` on `DcfBaseDirective` walks the session
  `componentRefs` by node `name()` and returns the sibling's `ComponentRef` (so a handler can reach
  the instance and also call `setInput`); it returns `undefined` without a session or match.
- **Disable/enable and DOM state.** `control.disable()` / `.enable()` keeps the typed value (disable
  preserves, re-enable restores) and Angular syncs the disabled state into the child input; the
  hidden sibling is omitted from `NgxFormService.getFormData` (and therefore from the submit
  payload) while disabled. The crud-field wrapper's `disabled` input (`formFieldTheme.disabled`
  styling) is not flipped by `control.disable()`: if that wrapper class matters, also call
  `component.findComponent('street')?.setInput('disabled', hidden)`. Both toggle directions are
  proven by `src/lib/engine/contract/node-change-dispatch-contract.spec.ts`.
- **Follow-up.** Automatic `showWhen` / `hiddenWhen` binding lands with ui-decorators
  TICKET-14-12-2026-01; `visibility` remains the single mechanism.

## Recipe — reaching a field's ref and control from a handler

Use the field's OWN render hook (`@uionrender(() => Handler)` on the field property, or
`@uihandlers({ render })` on its linked class). When it runs, both halves exist: the parent
registered the control in `session.formGroup` before creating any child
(`NgxRenderingEngine.prepareChildren`, `src/lib/engine/NgxRenderingEngine.ts:874`), and the field
ref was tracked (`:994`) and hydrated before `bindRegistries` runs the hook (`:1007`, `:1567`).

```ts
export class FieldReadyHandler extends NgxEventHandler {
  render(c: DcfCrudFieldComponent): void {
    const session = c.session();
    // Matches by instance, so two nodes sharing a leaf name never collide.
    const ref = session?.componentRefs.find((r) => r.instance === c);
    // Same lookup rule as DcfFormFieldDirective.controlLookupPath (form-field.directive.ts:191).
    const control = session?.formGroup?.get(c.path() || c.name());
    // ...feed the field through ref.setInput(...) / control.setValue(...)
  }
}
```

- Do not read `c.formControl()` here: the crud-field resolves it in `ngOnInit`, after the hook
  (`crud-field.component.ts:319`). Read the control from `session.formGroup`.
- An ANCESTOR hook (root, crud-form, layout `render`) only has the control
  (`session.formGroup.get(name)`, already registered); the child component may not exist yet, so
  `findComponent`/`findElement` can return `undefined` there. Move ref work into the child's hook.
- A hidden node (`visibility.hidden`, or `includeHidden`) never fires its render hook
  (`NgxRenderingEngine.ts:1565`), so nothing runs for it.
- READ/DELETE have no form group: `control` is `undefined`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-crud-field [theme]="{ field: 'custom-class' }">…</ngx-decaf-crud-field>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
