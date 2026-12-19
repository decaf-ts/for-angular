# Model decorators: how to use them

Consumer-facing guide. What each decorator PRODUCES inside the engine, and the precedence between them, is pinned in [`decorators-engine-contract.md`](./decorators-engine-contract.md): read it when a result surprises you. Where the model file goes and how its route is written: [`page-types.md`](../../decaf-angular-pages/references/page-types.md) and [`route-declaration-variants.md`](../../decaf-angular-pages/references/route-declaration-variants.md#writing-a-route-in-approutests).

Imports: `model`, `Model`, `ModelArg` and validators (`required`, `minlength`, `email`, `date`, `password`...) from `@decaf-ts/decorator-validation`; `pk`, `index`, `createdAt`, `updatedAt` from `@decaf-ts/core`; `readonly`, `OperationKeys` from `@decaf-ts/db-decorators`; every `ui*` decorator, `hideOn`, `renderIf`, `UIKeys`, `ComponentEventNames` from `@decaf-ts/ui-decorators`.

Every model carries `@model()` as the last class decorator written (keep the order of the examples) and a constructor `constructor(args: ModelArg<X> = {}) { super(args); }`.

## Signatures

| Decorator | Signature | Where |
| --- | --- | --- |
| `@uimodel` | `(tag?, props?)` | class: the component that renders the model (`ngx-decaf-crud-form`, any component tag) |
| `@uilayout` | `(tag, colsMode?: number \| boolean, rows?: number \| string[], props?)` | class: root rendered as a layout (`ngx-decaf-section`, `ngx-decaf-crud-form`); `true` = flex mode |
| `@uisteppedmodel` | `(tag, pages?: number \| {title, description}[], paginated?, props?)` | class: wizard (`ngx-decaf-crud-wizard`) |
| `@uilistmodel` | `(itemTag?, props?)` | class: enables LIST mode; item tag (container is always `ngx-decaf-list`) |
| `@uihandlers` | `({ [event]: HandlerClass })` | class: behavior per event (`ComponentEventNames.Submit`, custom keys like `login`) |
| `@uielement` | `(tag, props?)` | property: one rendered component with its inputs |
| `@uichild` | `(ModelClass.name, tag, props?, isArray?)` | property: nested model block (section, fieldset); props REPLACE the child class props |
| `@uilayoutprop` | `(col?: number \| 'auto' \| 'expand' \| 'full', row?)` | property: position in the layout (lowest precedence) |
| `@uipageprop` | `(page)` | property: wizard step (1-based) |
| `@uiorder` | `(n \| UIKeys.FIRST \| UIKeys.LAST)` | property: render order |
| `@uilistprop` | `(slot, props?)` | property: list item slot (`uid`, `title`, `description`, `info`...); `{ valueParserFn }` formats |
| `@uitablecol` | `(sequence?, valueParserFn?)` | property: table column |
| `@uionclick` / `@uionrender` | `(() => HandlerClass)` | property: click handler / render hook |
| `@uion` | `({ [ComponentEventNames.Change]: () => Handler })` or `(event, handler)` | property: any event; stacking two `@uion*` on one property overwrites: use one `@uion({...})` |
| `@hideOn` | `(...OperationKeys)` | property: not rendered in those operations; REQUIRES a `@uielement` on the same property |
| `@hideFor` / `@showFor` / `@renderIf` | `(...namespaces)` | property: visibility / render gates by feature namespace |

## By shape

### 1. Form (no `@pk()`/`@id()`, `src/app/forms/`)

Full copy-paste template (every field type, columns, wizard, submit handler, Ionic page owning the flow): [`form-template.md`](../../decaf-angular-pages/references/form-template.md).

A form is a model without a repository (no `@pk()`/`@id()`): same `@model()` and decorators, lives in `src/app/forms/`.

Simplified from `LoginForm.ts` (the real file uses literal labels).

```ts
@uimodel('ngx-decaf-crud-form', { buttons: { clear: false } })
@uihandlers({ login: LoginHandler })          // handler owns the action
@model()
export class LoginForm extends Model {
  @required() @minlength(4)
  @uielement('ngx-decaf-crud-field', { label: 'login.username', placeholder: 'login.username.placeholder' })
  username!: string;

  @password() @required()
  @uielement('ngx-decaf-crud-field', { label: 'login.password' })
  password!: string;

  constructor(args: ModelArg<LoginForm> = {}) { super(args); }
}
```

No operation declared: resolves to CREATE. Route: `isCrud: false`.

### 2. Entity with list + CRUD (has `@pk()`/`@id()`, `src/app/models/`)

From `CategoryModel.ts`:

```ts
@uilistmodel('ngx-decaf-list-item', { icon: 'ti-cup' })     // list mode
@uilayout('ngx-decaf-crud-form', true, 1, { borders: false })
@model()
export class CategoryModel extends AppBaseModel {
  @pk({ type: Number })
  @hideOn(OperationKeys.CREATE)          // no id field on create
  @uilistprop('uid')
  @readonly()
  @uielement('ngx-decaf-crud-field', { label: 'category.id.label' })
  id!: number;

  @required()
  @uielement('ngx-decaf-crud-field', { label: 'category.name.label' })
  @uilistprop('title')
  name!: string;

  @uielement('ngx-decaf-crud-field', { label: 'category.description.label', type: 'textarea' })
  @uilistprop('description')
  @uilayoutprop(2, 3)
  description!: string;
}
```

Audit timestamps (`createdAt`, `updatedAt`): `@hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)` + `readonly: true`, shown only through `@uilistprop`. Demo app models never declare `@createdBy`/`@updatedBy`.

### 3. Wizard (stepped form)

Simplified from `SteppedForm.ts`:

```ts
@uisteppedmodel('ngx-decaf-crud-wizard',
  [{ title: 'stepped-form.step1.title', description: 'stepped-form.step1.description' }, /* ... */],
  true, { cols: 2, rows: 2 })
@uihandlers({ [ComponentEventNames.Submit]: StepsFormHandler })
@model()
export class SteppedForm extends Model {
  @uilayoutprop(2, 1)
  @uipageprop(1)
  @uichild(CategoryModel.name, 'ngx-decaf-fieldset', { borders: true })
  category!: CategoryModel;

  @uipageprop(2)
  @required() @email()
  @uielement('ngx-decaf-crud-field', { label: 'stepped-form.email' })
  email!: string;
}
```

### 4. Page model (default for every page)

Sections with `@uilayout('ngx-decaf-section', true)`, blocks with `@uichild`, components with `@uielement` + `@uilayoutprop`, behavior with `@uionrender`/`@uionclick` → handler. Full recipe: [`page-types.md` → Type A](../../decaf-angular-pages/references/page-types.md). Handler rules: [`handler-driven-state.md`](./handler-driven-state.md).

### 5. Component model (one component, no form, no list)

```ts
@uimodel('ngx-decaf-kanban-board', { items: TASKS, config: CONFIG })
@model()
export class KanbanPageModel extends Model {
  static ngxProviders = [DcfKanbanBoardComponent];   // tag outside the boot barrel
  constructor(args: ModelArg<KanbanPageModel> = {}) { super(args); }
}
```

### 6. Events on one field

```ts
@uielement('ngx-decaf-crud-field', { label: 'demo.trigger' })
@uion({ [ComponentEventNames.Change]: () => SiblingVisibilityDemoHandler })
trigger!: string;
```

## Rules that bite

- One decoration type per property: `@uiprop` + `@uielement` throws `Only one type of decoration is allowed`.
- `@uichild` props replace the child class props wholesale: section knobs (`className`, `flexMode`, `framed`) go on the `@uichild`.
- `@uilayoutprop(col, row)`: first arg is COL; props declared on the element win over it.
- Undeclared `type` on a `@uielement` is filled from the TS type (`string` → `'text'`): declare `type: 'button'` on buttons.
- Every user-visible string is an i18n key in the app catalogs.
- Library specs never import app models: define a local `@model()` fixture and reference it by `.name`.
