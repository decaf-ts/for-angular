# DcfPasswordFieldComponent (`ngx-decaf-password-field`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Password input with an eye/eye-off visibility toggle. Extends
`DcfInputFieldComponent` (so it inherits the full text-input contract: state styling,
form/standalone branches, event outputs, number coercion — harmless here), narrowing
defaults for password semantics. Registered for dynamic rendering via `@Dynamic()` under
the single `ngx-decaf-password-field` tag; the engine resolves it by that exact tag
(`NgxRenderingEngine.components('ngx-decaf-password-field')`, spec: "registers under
the ngx-decaf-password-field tag for dynamic rendering"), so `@uielement('ngx-decaf-password-field', ...)`
renders it directly without the crud-field wrapper.

## Consumer API

```html
<ngx-decaf-password-field
  [name]="'password'"
  [formGroup]="group" [formControl]="ctrl"
  [label]="'Password'" [required]="true"
  [placeholder]="'Your password'"
  [size]="'small'"                     <!-- inherits InputFieldSize: small | default | large -->
  [showToggle]="true"                  <!-- show/hide button; default true -->
  [autocomplete]="'current-password'"  <!-- override e.g. 'new-password' -->
  [clearInput]="false"                 <!-- inherited; no effect (password fields render no clear button) -->
  [readonly]="false"
  [hint]="'Minimum 8 characters'"
  [operation]="operation()"            <!-- READ/DELETE or [readonly] -> masked text view -->
  (inputEvent)=".." (changeEvent)=".." (blurEvent)=".." (focusEvent)=".."
/>
```

- Visibility: `showPassword` signal flips `type` between `password` and `text`;
  the toggle is inert while disabled or readonly and renders the translated
  `common.show_password` / `common.hide_password` aria-label.
- READ/DELETE operations and `readonly` render label + a **masked** value
  (dots), never the plain text.

### Behavior contracts

- **Required announcement**: `required` renders `aria-required="true"` on the native `<input>`; no native `required` attribute is emitted.
- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls use the
  shared `DISABLED_FIELD_CLASSES` palette (`gray-600` on `gray-100` light, `gray-400` on
  `gray-800` dark, no opacity, 4.5:1) and the toggle icon paints disabled with
  `disabled:cursor-not-allowed disabled:text-gray-600! dark:disabled:text-gray-400!`.
- **Icon roles**: the show/hide eye is an 18px icon inside the actions overlay; there is
  no clear X.

- All value/event behavior is inherited from `DcfInputFieldComponent` (`handleInput`,
  `handleChange`, blur/focus forwarding, inherited `handleClearValue`). The password
  field never renders the clear button of its parent, so `clearInput` has no effect.
- `size` is inherited from `DcfInputFieldComponent`; it accepts `'small'`, `'default'`
  or `'large'` and defaults to `'default'`.
- The toggle button is disabled together with the input; `showToggle` removes it
  entirely.
- ONE shared `<ng-template #fieldBody>` renders the control and the message lines in
  both wrappers (with/without `resolvedFormGroup`); the wrappers only carry the block
  layout (`theme.group.form` / `theme.group.standalone`). The input binds the standalone
  `[formControl]` directive to the control the inherited `resolvedControl()` resolves
  (`formControl` → group control by `path() || name()` → internal fallback), never
  `formControlName` — a shared template resolves its parent ControlContainer at the
  declaration site (NG01050).

## Gotchas (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

1. **Read-only rendering must stay masked** (spec: "masks value in read-only mode") —
   showing the stored password in READ/DELETE or `readonly` is a security regression.
2. `readonly`/`autocomplete` are deliberate overrides of the base defaults; changing the
   base input defaults silently changes this component too. `clearInput` stays inherited
   and has no effect: the password field never renders a clear button
   (TICKET-22-12-2026-08).
3. The actions overlay (`theme.actionsWrap`) must stay inside `theme.inputWrap`, the
   wrapper that contains only the control. Anchored to the outer `group`, its `top-1/2`
   centres on control + hint, so the eye drops out of vertical centre exactly in the
   error state (BUG item 5).
4. The error and the helper are INDEPENDENT blocks: while `error() && !inCrudField` the
   shared `ngx-decaf-field-error` renders the validation message, and the neutral
   `theme.hint` (id `<inputId>-helper`) keeps rendering below it. The error text never falls
   back to the helper text. `aria-describedby` lists caller ids (the `ariaDescribedBy` input), then `<inputId>-error`
   while in error, then `<inputId>-helper` last; the attribute is omitted when empty.
5. **The host fills its column by default** — the shared global rule in
   `src/assets/main.no-core.scss` (`@layer base`) makes the host a `display: block` +
   `width: 100%` box, so it fills a flex cell instead of shrink-wrapping; utilities
   (`hidden`, `w-*`) win by layer order (TICKET-12-12-2026-03, proof:
   `src/lib/components/form-elements/host-width.spec.ts`).

## Testing

Spec: `password-field.component.spec.ts` — creation, label, masked default +
`showPassword=false`, toggle button behavior, typing/inputEvent, changeEvent,
read-only masking, `handleClearValue`, no clear button with `clearInput` and a value /
none without `showToggle`, theme contract (readonly branch, both edit branches, hint).
Run:

```bash
npm test -- --include="**/password-field.component.spec.ts"
```

Stories: `src/lib/components/form-elements/password-field/password-field.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-password-field [theme]="{ inputWrap: 'custom-class' }">…</ngx-decaf-password-field>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
