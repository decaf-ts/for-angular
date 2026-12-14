# DcfCrudFieldComponent (`ngx-decaf-crud-field`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Model-driven CRUD field adapter. Extends `DcfFormFieldDirective` (which extends
`DcfBaseDirective`) and dispatches rendering to the production form elements based on
the `type` input: password, textarea, radio, select (+ `multiple` -> multi-select),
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
  [type]="'password'"          <!-- text | password | textarea | radio | select | checkbox | file -->
  [parentForm]="group"         <!-- or explicit parent FormGroup/FormControl -->
  [options]="options"          <!-- radio/select/checkbox choices -->
  [multiple]="false"           <!-- select -> multi-select, file -> file-upload -->
  [switcher]="false"          <!-- checkbox -> toggle-switch appearance; default false keeps the box -->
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

## Gotchas (do not regress)

1. **Control lookup must stay `path() || name()`** (`controlLookupPath`): nested fields
   under different child models can share the leaf `name`; a short-name lookup binds
   them all to the wrong control.
2. `multiple` is overloaded: select + multiple -> multi-select; file + multiple ->
   file-upload. Adding new type dispatches must respect both.
3. The wrapper renders only a visually hidden (sr-only) label — the visible label
   belongs to the delegated child element.
4. **Error and helper render independently**: two separate `@if` blocks — the helper stays
   visible while the error shows (owner-approved behavior, 2026-12-11; a previous round
   regressed this to `@else if`), and the error text is `getErrors() || errorMessage`, never
   the cached `errorMessage` first (it showed "required" after the value started violating
   `max`). Spec: "shows the error and the helper together while invalid" and "replaces the
   message when the failing validator changes".
5. **Registry options replace the whole list once resolved** (TICKET-14-12-2026-05):
   a `fieldOptionsRegistry` entry for this field's `name()` swaps the forwarded options in —
   the static `options` input only shows while no entry matched or a resolver is still
   pending. Rewriting the SAME resolver function reference does not re-trigger the load;
   the handler must write a new function (or an array) to re-run it. Spec:
   `field-options registry contract` in `crud-field.component.spec.ts`.

## Testing

Spec: `crud-field.component.spec.ts` — engine registration, session/parentForm control
resolution, every type dispatch (including multiple variants), file option forwarding,
event forwarding, dirty marking and the theme contract. Run:

```bash
npm test -- --include="**/crud-field.component.spec.ts"
```

Stories: `src/stories/crud-field.stories.ts`.

## Hidden fields

`props.visibility.hidden === true` creates nothing (no component, control, column or `render` hook); authored `props.hidden` is read only by the legacy rule kept by AD-024: a field hidden on CREATE renders as read-only text outside CREATE (differs from upstream Variant-B, which renders an editable control).
With `includeHidden: true` the node is created visually hidden, validated and submitted; the `render`
hook stays skipped. Both flags are inherited by the subtree. Shared rule: `resolveDefinitionVisibility`
(`src/lib/shared/helpers.ts`). Spec: `src/lib/engine/visibility.spec.ts`.
