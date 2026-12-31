# DcfCronSelectorFieldComponent (`ngx-decaf-cron-selector-field`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

CRUD form field wrapping `ngx-decaf-cron-builder`. Extends `DcfCrudFieldComponent`, so
it inherits the whole `DcfFormFieldDirective` / `DcfBaseDirective` contract (form control
resolution, validation state, CRUD operation context). It declares `implements IDecafComponent`,
satisfied by the inherited members: `className`, `uid` and `enableDarkMode` inputs, the `locale`
and `refreshing` models, and the `elementClass` getter. The field is optional unless the inherited
`required` input is set. Optional fields always allow empty values, preserve their initial value,
and open the builder when a saved cron exists. The default cron is seeded only for required fields on CREATE; otherwise the builder starts blank (`cronValue` is `''`).
Registered for dynamic rendering via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-cron-selector-field
  [parentForm]="formGroup"    <!-- inherited when no session form group exists -->
  [name]="'schedule'"
  [label]="'Schedule'"
  [required]="true"           <!-- inherited; drives default/toggle behavior -->
  [operation]="operation()"   <!-- READ/DELETE or [readonly] render read-only -->
  [allowEmpty]="true"         <!-- required fields may start closed; default false -->
  [collapsable]="false"      <!-- builder always open, optional value gets a clear button; default true -->
  [hideDaily]="true"          <!-- forwarded to the builder; default false -->
  [hideInterval]="true"       <!-- forwarded to the builder; default false -->
  [hideWeekly]="true"         <!-- forwarded to the builder; default false -->
  [hideFields]="true"         <!-- forwarded to the builder; default false -->
  [compact]="true"            <!-- forwarded to the builder; default false -->
  [describeCron]="false"      <!-- human-readable description; default false here -->
  [multiple]="true"           <!-- semicolon-joined expressions; default true (overrides base) -->
/>
```

The builder itself is `DcfCronBuilderComponent` (`ngx-decaf-cron-builder`,
`../cron-builder/`), also `@Dynamic()` registered; the field is its intended form-field
wrapper. Default cron (`defaultCron`, `'0 9 * * *'`) applies only to required fields on CREATE.

The root element joins `theme.field`, the active `operation()` and the inherited `elementClass`
(`${baseClassName} ${className}`), so caller classes and a base class reach the rendered DOM.
With default inputs the rendered class set is unchanged.

### Behavior contracts

- `ngOnInit` seeds `defaultCron` only for required empty fields on CREATE and never changes an optional
  field's initial value. Required fields open only when `allowEmpty` is false; optional fields
  open when a saved cron exists. Optional fields always allow the toggle behavior.
- `allowEmpty` is effectively true for every non-required field, even when its input is false.
- Eye button (`ti-eye` / `ti-eye-off`) toggles the builder. Closing: required fields keep the cron value; optional fields clear it (`setValue('')`).
- `showSelector` = builder visible unless the field is optional and still empty.
- READ, DELETE operations and `readonly` render the builder's read-only view, drop the
  header/toggle entirely, and `handleCronChange` becomes a no-op.
- Label, required mark and error text are translated (`TranslatePipe`,
  `component.cron_selector.*` keys); the field error renders via
  `ngx-decaf-field-error` only outside read-only operations.

## Gotchas (do not regress)

- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

## Testing

Spec: `cron-selector-field.component.spec.ts` — engine registration, the inherited
`IDecafComponent` surface, the theme slot walk, collapsed/expanded states, required vs optional
toggle behavior, flag forwarding, read-only suppression, `cronValue` fallback, `showSelector`,
and form submit acceptance/blocking with the builder closed. Run:

```bash
npm run test:fast -- --include='**/cron-selector-field.component.spec.ts'
```

Stories: `src/cron/components/cron-selector-field/cron-selector-field.stories.ts`.
