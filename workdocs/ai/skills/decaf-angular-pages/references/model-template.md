# Model template (with repository)

A model has a repository and a primary key (`@pk()` or `@id()`): its records are listed, created, read, updated and deleted. File `src/app/models/<Name>Model.ts`. Replace `<Name>`, `<name>`, `<key>`. A model WITHOUT repository is a form: [`form-template.md`](./form-template.md). Decorator reference: [`model-decorators.md`](../../decaf-angular-renderer/references/model-decorators.md).

## 1. Shared audit fields (once per app)

`src/app/models/BaseModel.ts`. Audit timestamps are display-only: hidden on CREATE and UPDATE, shown in the list through `@uilistprop`.

```ts
import { createdAt, updatedAt } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { hideOn, uielement, uilistprop, uiorder, UIKeys } from '@decaf-ts/ui-decorators';

export class AppBaseModel extends Model {
  @uielement('ngx-decaf-crud-field', { label: 'created.label', readonly: true })
  @uilistprop('info')
  @uiorder(UIKeys.LAST)
  @createdAt()
  @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  createdAt!: Date;

  @uielement('ngx-decaf-crud-field', { label: 'updated.label', readonly: true })
  @uiorder(UIKeys.LAST)
  @updatedAt()
  @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  updatedAt!: Date;
}
```

## 2. Entity: list + create / read / update / delete

```ts
/**
 * @module app/models/<Name>Model
 * @description <Name> entity.
 */
import { index, pk } from '@decaf-ts/core';
import { OperationKeys, readonly } from '@decaf-ts/db-decorators';
import { Model, model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import {
  hideOn,
  HTML5InputTypes,
  uielement,
  uilayout,
  uilayoutprop,
  uilistmodel,
  uilistprop,
  UIMediaBreakPoints,
} from '@decaf-ts/ui-decorators';
import { AppBaseModel } from './BaseModel';

export const <NAME>_STATUS_OPTIONS = [
  { text: '<key>.status.options.active', value: 'active' },
  { text: '<key>.status.options.inactive', value: 'inactive' },
];

@uilistmodel('ngx-decaf-list-item', { icon: 'ti-folder' })      // list mode + item tag
@uilayout('ngx-decaf-crud-form', true, 1, {                      // the CRUD form, flex layout
  borders: false,
  gap: UIMediaBreakPoints.XLARGE,
})
@model()
export class <Name>Model extends AppBaseModel {
  @pk({ type: Number })
  @hideOn(OperationKeys.CREATE)                  // the id does not exist yet on create
  @uilistprop('uid')
  @readonly()
  @uielement('ngx-decaf-crud-field', { label: '<key>.id.label' })
  id!: number;

  @required()
  @uielement('ngx-decaf-crud-field', { label: '<key>.name.label', placeholder: '<key>.name.placeholder' })
  @uilistprop('title')                           // list item title
  name!: string;

  @required()
  @uilayoutprop('expand')
  @uielement('ngx-decaf-crud-field', {
    label: '<key>.status.label',
    type: HTML5InputTypes.RADIO,
    options: <NAME>_STATUS_OPTIONS,
  })
  status?: string;

  @uielement('ngx-decaf-crud-field', { label: '<key>.description.label', type: 'textarea' })
  @uilistprop('description')                     // list item subtitle
  @index()
  @uilayoutprop(2, 3)
  description!: string;

  constructor(args: ModelArg<<Name>Model> = {}) {
    super(args);
  }
}
```

List slots of `ngx-decaf-list-item`: `uid`, `title`, `description`, `info`. Every `@hideOn` property also needs a `@uielement`.

Route (CRUD children `/<name>/create`, `/<name>/read/:id`, `/<name>/update/:id`, `/<name>/delete/:id` are generated):

```ts
{
  path: '<name>',
  model: () => import('./models/<Name>Model').then((m) => m.<Name>Model),
  locale: '<key>',                               // label prefix
  menu: { label: 'menu.<key>', icon: 'ti-folder' },
},
```

## 3. List-only model (read, no form)

```ts
import { pk } from '@decaf-ts/core';
import { model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uielement, uilistmodel, uilistprop } from '@decaf-ts/ui-decorators';
import { AppBaseModel } from './BaseModel';

@uilistmodel('ngx-decaf-list-item')              // no @uimodel / @uilayout: no create button
@model()
export class <Name>Model extends AppBaseModel {
  @pk({ type: Number })
  id!: number;

  @required()
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', { label: '<key>.name.label', type: 'text' })
  name!: string;

  constructor(args: ModelArg<<Name>Model> = {}) {
    super(args);
  }
}
```

## 4. Route variations

```ts
// Table instead of list, without search; helper text on the form
{
  path: '<name>',
  model: () => import('./models/<Name>Model').then((m) => m.<Name>Model),
  list: { tag: 'ngx-decaf-table', props: { showSearchbar: false } },
  views: { crud: { props: { helperText: '<key>.formHint' } } },
  menu: { label: 'menu.<key>' },
},

// List of one model, create/edit with another
{
  path: '<name>',
  model: () => import('./models/<Name>Model').then((m) => m.<Name>Model),
  crud: { model: () => import('./models/<Other>Model').then((m) => m.<Other>Model) },
  menu: { label: 'menu.<key>' },
},

// Table with custom columns, a filter select and sorting
{
  path: '<name>',
  model: () => import('./models/<Name>Model').then((m) => m.<Name>Model),
  list: {
    tag: 'ngx-decaf-table',
    props: {
      mapper: {
        title: { sequence: 0 },
        count: { sequence: 1, valueParserFn: async (_c: unknown, _p: string, value: unknown) => `${value ?? 0}` },
      },
      filterBy: 'status',
      filterModel: async () => [
        { value: 'active', text: '<key>.status.active' },
        { value: 'archived', text: '<key>.status.archived' },
      ],
      filterLabel: '<key>.filter.all',
      sortBy: 'updatedAt',
      disablePaginationPages: true,
    },
  },
  menu: { label: 'menu.<key>' },
},

// Table list, CRUD view rendered by an app component (listed in the model's ngxProviders)
{
  path: '<name>',
  model: () => import('./models/<Name>Model').then((m) => m.<Name>Model),
  crud: { tag: 'app-<name>-editor' },
  list: { tag: 'ngx-decaf-table' },
  menu: { label: 'menu.<key>' },
},
```

- A `mapper` replaces the columns derived from `@uitablecol`. Each entry: `sequence` (column order) and an optional
  `valueParserFn(component, prop, value, record)` that formats the cell; bind it if it reads `this`.
- `filterModel` is a model, a registered model name, or a function returning `{ value, text }` options; `filterBy` is
  the property it filters.
- A lazy `model` loader has no readable decoration when the route is declared, so the route defaults to CRUD (list plus
  `:operation` children). That is right for an entity; a form or page model needs `isCrud: false`.

## 5. Submit handler that persists

Without a submit handler the default transaction handler persists for you. Declare one only to run code around the save; it OWNS persistence and must call `this.submit(...)` (it runs bound to the model directive):

```ts
import type { CrudOperations } from '@decaf-ts/db-decorators';
import type { Model } from '@decaf-ts/decorator-validation';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { NgxEventHandler, type CrudEvent, type DcfModelDirective, type KeyValue } from '@decaf-ts/for-angular';

export class <Name>SubmitHandler extends NgxEventHandler {
  override async submit(
    this: DcfModelDirective<Model>,
    event: CrudEvent<Model>,
    _data: KeyValue,
    _instance: DcfModelDirective<Model>,
    _role: CrudOperations
  ): Promise<void> {
    // before save ...
    await this.submit(event, undefined, true);   // persistence, hooks, feedback, redirect
    // after save ...
  }
}

// on the model class:
// @uihandlers({ [ComponentEventNames.Submit]: <Name>SubmitHandler })
```

### Around the save: spinner, normalization, own redirect

The same handler class can also hold the transaction hooks. The transaction handler calls `before<Operation>`
bound to the model directive as `(model, repository, modelId)`; return the model to save, or `false` to cancel.

```ts
import { getNgxSpinner, getNgxToast, NgxEventHandler, type CrudEvent, type DcfModelDirective } from '@decaf-ts/for-angular';
import { ComponentEventNames, TransactionHooks } from '@decaf-ts/ui-decorators';

export class <Name>SubmitHandler extends NgxEventHandler {
  override async submit(this: DcfModelDirective<Model>, event: CrudEvent<Model>): Promise<void> {
    const spinner = getNgxSpinner();
    await spinner.show('<key>.saving');
    try {
      const result = await this.submit(event, undefined, false); // false: this handler navigates
      if (result?.success) await this.router.navigateByUrl('/<name>', { replaceUrl: true });
    } catch (error: unknown) {
      await getNgxToast().error(await this.translate('<key>.saveError') as string);
      throw error;
    } finally {
      if (spinner.isVisible()) await spinner.remove();
    }
  }

  override async beforeCreate(model: <Name>Model): Promise<<Name>Model> {
    model.title = model.title?.trim();
    return model;
  }

  override async beforeUpdate(model: <Name>Model): Promise<<Name>Model | false> {
    model.title = model.title?.trim();
    return model;
  }
}

// on the model class:
// @uihandlers({
//   [ComponentEventNames.Submit]: <Name>SubmitHandler,
//   [TransactionHooks.BeforeCreate]: <Name>SubmitHandler,
//   [TransactionHooks.BeforeUpdate]: <Name>SubmitHandler,
// })
```

- Pass `redirect = false` to `this.submit` when the handler runs code after the save; with `true` the pipeline
  redirects and shows its own feedback.
- Show the spinner before the work and remove it in `finally`.

## 6. List handlers

A root list receives the model's `@uihandlers`. A `render` hook runs once when the list is created:

```ts
// on the model class
@uihandlers({ render: <Name>ListHandler })

export class <Name>ListHandler extends NgxEventHandler {
  override async render(component: unknown): Promise<void> {
    // the list component: subscribe to its outputs, set model() inputs
  }
}
```

## Checklist

- [ ] `@pk()` or `@id()` declared; file in `src/app/models/`.
- [ ] Audit fields hidden on CREATE and UPDATE; never `@createdBy` / `@updatedBy` on an adapter without user identification.
- [ ] Every label is an i18n key in both catalogs.
- [ ] List, create, read, update, delete work from the route.
