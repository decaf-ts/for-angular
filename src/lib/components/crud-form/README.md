# DcfCrudFormComponent (`ngx-decaf-crud-form`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Dynamic CRUD form container. Extends `DcfFormDirective`; binds a reactive FormGroup,
renders nested child definitions through `ngx-decaf-layout` (engine-materialized), and
validates/dispatches submissions to registered handlers. Registered for dynamic
rendering via `@Dynamic()` — the renderer instantiates it for `@form()` decorated views.

## Consumer API

```html
<ngx-decaf-crud-form
  [parentForm]="group"          <!-- explicit group when no session group is supplied -->
  [children]="modelMetadata"    <!-- UIModelMetadata[] rendered by ngx-decaf-layout -->
  [session]="session"           <!-- engine session carries the root form group -->
  [operation]="operation()"     <!-- create | update | read | delete -->
  [action]="'login'"            <!-- overrides submit label + event name -->
  [handlers]="handlers"         <!-- event-name -> function or handler class -->
  [buttons]="{ submit: { label }, clear: { text }, delete: { text, icon } }"
  <!-- buttons.clear accepts `true` / `false` to show or remove the back/clear button;
       buttons.delete renders only on the read/delete branch with a model id;
       buttons.secondary adds one more handler-driven action beside submit (create/update only) -->
  [showCancelButton]="true"     <!-- back/clear button; unset by default (button renders) -->
  [className]="'my-form'"      <!-- appended to the always-rendered root (dcf-crud-form-component) -->
  [target]="'_self'"            <!-- native form target -->
  [isModalChild]="false"
  [card]="'blank'"              <!-- CardSize of the wrapping card; default blank -->
  [fullscreen]="false"          <!-- wraps the card in a fullscreen container; default false -->
  [gap]="'medium'"              <!-- default | small | medium | large | none; default medium -->
  [flexMode]="true"             <!-- flex rows; unset follows the model's flexMode prop, else grid -->
  (submitEvent)="onSubmit($event)"          <!-- ICrudFormEvent -->
  (submitInvalidEvent)="onInvalid()"        <!-- validation failure -->
  (listenEvent)="onEvent($event)"           <!-- child event bubbling -->
/>
```

The whole content (both branches) sits inside one `ngx-decaf-card` sized by `card`
(`blank | small | default | medium | large`; unset or `undefined` resolves to `blank`).
With `fullscreen` the card sits inside `ngx-decaf-container [fullscreen]="true"`; otherwise no
container is added. `card` and `fullscreen` are declared on `DcfFormDirective`; the body is one
`ng-template`, so keep a single `ng-content`.

Template-mounted usage (no `children`) projects content via `ng-content` inside the
same reactive form.

Spacing of the component's own layout grid: the `gap` input (`FormLayoutGap`, the
`FormLayoutGaps` values `default | small | medium | large | none`). Unset, the `gap` model prop
applies (`@uimodel`, `@uilayout` or `@uichild` props); a value outside the vocabulary (e.g.
`CategoryModel`'s `gap: 'xlarge'`) falls back to `medium`, the default. The preset follows the grid
contract (`src/assets/theme/utils/grid.scss`) through `FORM_LAYOUT_GRID_GAPS`: `default` = base
gutter with no modifier class, `small`/`medium`/`large` = `dcf-grid-<gap>`, `none` =
`dcf-grid-collapse` (no spacing). The row gap between wrapped fields of that same grid is the
`layoutRowGap` theme slot of the same value (`gap-y-3`, `gap-y-6`, `gap-y-8`, `default` =
`gap-y-6 min-[1200px]:gap-y-8`, `none` = none). Nested grids (child forms, fieldsets) declare
their own gap: nothing leaks into them.

Layout mode of the same grid: the `flexMode` input (declared on `DcfFormDirective`, so every
form, wizard, fieldset and section inherits it). Unset, the `flexMode` model prop applies
(`@uimodel`, `@uilayout` or `@uichild` props); else the layout stays in grid mode (`false`). An
explicit input value wins in both directions, so a `@uichild` declaring `flexMode` overrides the
linked model's own `@uilayout`. Proof: `src/lib/engine/contract/child-model-contract.spec.ts`.

- Submit label: explicit `action` renders as literal text; otherwise `login` handler, `buttons.submit.label`,
  operation (`create`, `update`, ...) or `submit` is translated under `locale` (default
  `component.crud_form`). A `buttons.submit.label` that already carries the `locale.` prefix is
  stripped before the key is composed, so `locale: 'login'` + `label: 'login.button'` resolves the
  `login.button` catalog key. Missing translation keys render the raw label.
- Event name resolution on submit (shared `DcfFormDirective.resolveSubmitEventName`): explicit event
  name -> `action` -> declared `login` handler key -> lone handler key when it is not a known
  non-submit event (`ComponentEventNames`/`TransactionHooks` values other than
  `ComponentEventNames.Submit`) -> `ComponentEventNames.Submit`. A model declaring only `beforeCreate`
  or `render` therefore still submits under `ComponentEventNames.Submit`.
- Back/clear button: `showCancelButton` `true` or a truthy `buttons.clear` shows it, each on its
  own. It is hidden only when one is `false` and the other does not ask for it; with neither set
  it renders. `buttons.clear.text`
  overrides the `common.back` translation key. Clear labels remain full translation keys for
  compatibility. The submit button always renders.
- Button icons: `buttons.submit.icon`, `buttons.clear.icon` and `buttons.delete.icon` (a tabler
  icon name, `ti-` prefix optional) render an `ngx-decaf-icon` inside the submit, back and delete
  buttons, in every branch that renders them. `iconSlot: 'end'` places it after the label; the
  default is before it. The icon is decorative (the button label is its accessible name). No icon
  configured on submit/clear: no icon element. The delete button defaults to the `trash` icon with
  no configuration. Spec: `buttons customization contract` in `crud-form.component.spec.ts`.
- Button presentation: `buttons.submit`, `buttons.clear` and `buttons.delete` each accept optional
  `expand`, `color` and `fill` (typed as the `ngx-decaf-button` inputs). Owner defaults when a
  prop is absent: submit `color: 'primary'` / `fill: 'solid'` with expand `action() ? 'block' :
  'default'`; clear `color: 'default'` / `fill: 'clear'`; delete `color: 'danger'` / `fill:
  'solid'`, label `common.delete` and the `trash` icon. A configured prop always overrides its
  default. Spec: `buttons customization contract` in `crud-form.component.spec.ts`.
- Secondary action: a `buttons.secondary` object renders ONE extra button beside submit, in the
  CREATE/UPDATE button bar only (flagged decision — not in the read/delete branch). Clicking it
  dispatches a submit event named by `event` (default `secondary`) through the same channel as the
  delete action, so a handler class resolves it by a member named like the key (or `handle`);
  it never reuses `action()` or the submit event name. `text` (else the event key) is translated
  like the other labels; `expand`/`color`/`fill` and `icon`/`iconSlot` behave like the other
  buttons (defaults `primary`/`solid`/`default`).
- Disabled contract (handler-controlled): ONE runtime registry `disabledRegistry` on the component
  (keys `submit` and `secondary`) is the handler's channel; each button resolves `runtime value ??
  configured value ?? false`, where the configured value is `buttons.secondary.disabled` — a
  boolean or `(ctx: { model, operation, formGroup }) => boolean` (secondary only). The form resets
  the registry on submit completion and on operation change. A disabled submit never reaches
  `submit()` (hard gate; `submitInvalidEvent` is not emitted by the gate). Reactivity caveat: the
  function form is only as reactive as the registry write — a closure reading a mutable external
  variable does not re-evaluate by itself; write the registry to trigger recomputation. Specs:
  `secondary action and handler-controlled disabled contract` in `crud-form.component.spec.ts`.
- Field-options registry: `fieldOptions` (a writable `model()` map keyed by the field `name()`)
  is the handler's channel for select/radio/checkbox options. A value is a ready options array
  or a `() => Promise<InputOption[]>` resolver the field re-invokes when a handler writes a NEW
  function reference (rewriting the same reference does not re-trigger). The registry signal
  reference travels through TWO channels (no new DI token): the render session globals
  (`fieldOptionsRegistry`) — reaching every crud-field of an engine tree at any depth — and the
  definition props of the CREATE/UPDATE children (the `parentForm` injection path), which
  covers template-mounted forms. Every field joins by its own name; the registry entry wins
  once resolved, and the field's static `options` input stays the initial/fallback source.
  Limits: READ/DELETE template usage (no parentForm injection) only joins through a session;
  two crud-forms sharing ONE render session overwrite the same globals key (last registration
  wins). Specs: crud-field `field-options registry contract` in `crud-field.component.spec.ts`
  and the publish test in `crud-form.component.spec.ts`.

### Behavior contracts

- CREATE/UPDATE render a real `<form>` (ngSubmit, `dcf-form-grid` + operation class);
  READ/DELETE render a `<section>` with only the layout and a back button.
- `submit()` preventDefaults, validates via `NgxFormService.validateFields`; invalid
  -> `appRef.tick()` + `submitInvalidEvent` + `false`; valid -> one `submitEvent` carrying
  `handler`, `role` and `handlers`. The model directive dispatches it. A matching handler
  owns persistence; without a handler, the model directive persists the submit itself.
  Handler classes resolve by event key (or `handle` fallback), and the renderer's model directive
  binds the callback to itself. Functions use the same target. A submit handler must call
  `this.submit(event)` when it wants that directive's transaction pipeline to persist.
  The transaction handler receives `event.handlers` over its captured handler registry, per key,
  so form-level before/after hooks reach persistence without changing the directive's registry.
  Handled events do not bubble; unhandled non-submit events bubble through `listenEvent`.
- CREATE/UPDATE children are re-published through the `decoratedChildren` signal with `parentForm`
  injected into each child's props, so crud-fields mount with the exact group the form validates;
  the renderer caches them to avoid re-materialization loops. READ/DELETE are not forms: they
  publish the raw children array without injecting a parent form or creating a fallback group.
  The engine does not copy parent handlers into
  children; each child inherits its linked model's class `@uihandlers`, with declared `@uichild`
  handlers replacing them wholesale (shallow props merge). Its own `@uion*` decorators populate `props.events`.
- Consumer handlers may extend `NgxEventHandler<Adapter, FormModel>` to type `this.adapter` and
  `event.data`; both generic parameters default to the existing library-wide types. `ICrudFormEvent`
  also accepts a model type, with `data` typed as that model or a partial model.
- `NgxToast.create(options)` creates and presents its toast, returning its typed lifecycle API.
  It uses `NgxRenderingEngine.createHostComponent` for component creation.
- Back button: with handlers -> emits `ActionRoles.cancel`; without -> resets the group
  via `NgxFormService.reset`.
- Display elements (components without a `formControl` input, e.g. badge, card, chart) keep their control, so a
  stored value still loads and shows, but `getFormData` omits the key while the value is `null` or `undefined`
  (rows and disabled arrays included; `''`, `false`, `0` are still sent). A form with only display elements still
  emits `submitEvent`. A custom field declares `formControl` as an input (preferred) or an initialized public property, or it is treated
  as display. `NgxFormService.reset` keeps the value of an enabled display control outside a collection row (the
  user cannot edit it); real fields, disabled controls and collection rows are still cleared.
  Spec: `src/lib/engine/contract/form-display-elements-contract.spec.ts`.

## Gotchas (do not regress)

1. **READ/DELETE have no form group**: `DcfFormDirective.isFormOperation` is the shared
   operation predicate. The crud-form keeps READ/DELETE children raw and does not resolve a
   fallback group; CREATE/UPDATE may use the fallback for their form template.
2. **`decoratedChildren` must stay a signal, not a computed per-CD-cycle**: fresh clones
   per change detection make the renderer re-materialize forever.
3. **Spacing is per grid** (TICKET-08-12-2026-02, 2026-12-10): do not reintroduce
   descendant spacing rules on `ngx-decaf-col` or a global `ngx-decaf-renderer > * > div`
   reset in the layout stylesheet; spacing comes from this component's `gap`.
4. **Root carries `className` in every branch**: the root `div` (`dcf-crud-form-component`) wraps
   the card, the fullscreen container and the read/delete section; `className` is applied there
   and never forwarded to child fields. Do not move the binding onto `<form>`/`<section>`, which
   exist only in one branch.
5. Invalid submit needs `appRef.tick()` — zoneless `markAsTouched` alone never
   re-renders engine-materialized fields.

## Testing

Spec: `crud-form.component.spec.ts` — engine registration, group binding, translated submit labels
derivation, invalid submit blocking + `submitInvalidEvent`, valid `submitEvent` emission,
reset/back, theme contract. Run:

```bash
npm test -- --include="**/crud-form.component.spec.ts"
```

Stories: `src/lib/components/crud-form/crud-form.stories.ts`.

## Hidden fields

`props.visibility.hidden === true` creates nothing (no component, control, column or `render` hook); authored `props.hidden` is read only by the legacy rule kept by AD-024: a field hidden on CREATE renders as read-only text outside CREATE (differs from upstream Variant-B, which renders an editable control).
With `includeHidden: true` the node is created visually hidden, validated and submitted; the `render`
hook stays skipped. Both flags are inherited by the subtree. Shared rule: `resolveDefinitionVisibility`
(`src/lib/shared/helpers.ts`). Spec: `src/lib/engine/visibility.spec.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-crud-form [theme]="{ buttonsGrid: 'custom-class' }">…</ngx-decaf-crud-form>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
