# Page model template (type A — the default page)

Copy these blocks to create a page. Replace `<Name>` (PascalCase, `DogBreeds`), `<name>` (kebab-case, `dog-breeds`) and `<key>` (i18n prefix, `dogBreeds`). Delete the blocks the page does not need.

A Decaf page has four pieces and NO page class, NO template, NO scss:

| Piece | File |
| --- | --- |
| Model (the whole layout) | `src/app/pages/<name>/<name>Page.ts` |
| Handler (state and actions; only when the page has any) | `src/app/handlers/<Name>Handler.ts` |
| Route + menu entry | `src/app/AppRoutes.ts` |
| Strings | `src/assets/i18n/en.json` and `pt.json` |

## 1. Smallest page: one section with a title, a text and a button

```ts
/**
 * @module app/pages/<name>/<name>Page
 * @description Route model for the <name> page.
 */
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilayout, uilayoutprop, uionclick } from '@decaf-ts/ui-decorators';
import { <Name>Handler } from '../../handlers/<Name>Handler';

@uilayout('ngx-decaf-section', true)
@model()
export class <Name>PageModel extends Model {
  constructor(args: ModelArg<<Name>PageModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-title', { content: '<key>.title', translatable: true })
  @uilayoutprop('full', 1)
  title!: string;

  @uielement('ngx-decaf-card-description', { content: '<key>.description', translatable: true })
  @uilayoutprop('full', 2)
  description!: string;

  @uielement('ngx-decaf-button', { label: '<key>.action', type: 'button' })
  @uionclick(() => <Name>Handler)
  @uilayoutprop('auto', 3)
  action!: string;
}
```

Property values are unused: the decorators render the components. Every string is an i18n key.

## 2. Page with sections (root model + one child model per block)

Each block is its own small model in the SAME file; the root links them with `@uichild`. Section knobs (`flexMode`, `framed`, `className`, `gap`, `match`) go on the `@uichild` props: they REPLACE the child class props, so putting them on the child's `@uilayout` does nothing.

```ts
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uielement, uilayout, uilayoutprop, uionrender } from '@decaf-ts/ui-decorators';
import { <Name>Handler } from '../../handlers/<Name>Handler';

/** Controls block: a reset button, a search field and a status badge in one row. */
@uilayout('ngx-decaf-section', true)
@model()
export class <Name>ControlsModel extends Model {
  constructor(args: ModelArg<<Name>ControlsModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-button', { label: '<key>.reset', size: 'small', fill: 'outline', type: 'button' })
  @uionrender(() => <Name>Handler)
  @uilayoutprop('auto')
  reset!: string;

  @uielement('ngx-decaf-searchbar', { placeholder: '<key>.search', debounce: 200 })
  @uionrender(() => <Name>Handler)
  @uilayoutprop('expand')                    // takes the free space of the row
  search!: string;

  @uielement('ngx-decaf-badge', { color: 'light', size: 'small', content: '' })
  @uionrender(() => <Name>Handler)
  @uilayoutprop('auto')                      // sits at the far end, after the 'expand' item
  status!: string;
}

/** Content block: a heading and the main component. */
@uilayout('ngx-decaf-section', true)
@model()
export class <Name>ContentModel extends Model {
  constructor(args: ModelArg<<Name>ContentModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-title', { ariaLevel: '2', content: '<key>.content', translatable: true })
  @uilayoutprop('auto')
  title!: string;

  @uielement('ngx-decaf-<main-component>', { /* its inputs, from its README */ })
  @uionrender(() => <Name>Handler)
  @uilayoutprop('full')
  main!: string;
}

/** Root: the route model. */
@uilayout('ngx-decaf-section', true)
@model()
export class <Name>PageModel extends Model {
  /** Tags NOT served at boot: components from a secondary entry (`@decaf-ts/for-angular/<entry>`) or
   *  created in this app. Never list core library components (button, section, card-title, searchbar...). */
  static ngxProviders = [/* Dcf<MainComponent>Component, App<X>Component */];

  constructor(args: ModelArg<<Name>PageModel> = {}) {
    super(args);
  }

  @uichild(<Name>ControlsModel.name, 'ngx-decaf-section', { flexMode: true, framed: true, className: 'w-full' })
  @uilayoutprop('full')
  controls?: <Name>ControlsModel;

  @uichild(<Name>ContentModel.name, 'ngx-decaf-section', { flexMode: true, framed: true, className: 'w-full' })
  @uilayoutprop('full')
  content?: <Name>ContentModel;
}
```

Layout values of `@uilayoutprop(col, row)`: `'full'` whole row, `'auto'` keeps its width, `'expand'` takes the free space, a number = column span; `row` = order.

## 3. Handler

The engine calls the handler members BOUND TO THE RENDERED COMPONENT: never use `this`; keep state in `static` members. `render` runs once per component that has `@uionrender`; recognize each component by its shape, keep it, subscribe to its outputs, and write its `model()` signals.

```ts
/**
 * @module app/handlers/<Name>Handler
 * @description State and actions of the <name> page.
 */
import { NgxEventHandler } from '@decaf-ts/for-angular';

interface IWritable<T> { (): T; set(value: T): void }
interface IOutput<E> { subscribe(fn: (event: E) => void): unknown }

export class <Name>Handler extends NgxEventHandler {
  static badge?: { content: IWritable<string | undefined> };
  static search = '';

  /** Outputs already subscribed: `render` may run again, never subscribe twice. */
  private static readonly wired = new WeakSet<object>();

  override async render(component: unknown): Promise<void> {
    const c = component as Partial<{
      content: IWritable<string | undefined>;
      searchEvent: IOutput<string | undefined>;
      label: IWritable<string>;
      clickEvent: IOutput<unknown>;
    }>;

    if (c.searchEvent) {
      <Name>Handler.wire(c.searchEvent, (value) => {
        <Name>Handler.search = value ?? '';
        <Name>Handler.report(`search: ${<Name>Handler.search}`);
      });
    } else if (c.label?.() === '<key>.reset' && c.clickEvent) {
      <Name>Handler.wire(c.clickEvent, () => <Name>Handler.reset());
    } else if (c.content) {
      <Name>Handler.badge = c as { content: IWritable<string | undefined> };
    }
  }

  /** `@uionclick` target: called as (component, event, prop, uid, model); `prop` is the model property clicked. */
  override async handleClick(_component: unknown, _event?: unknown, prop?: unknown): Promise<void> {
    if (prop !== 'action') return;
    <Name>Handler.report('clicked');
  }

  static reset(): void {
    <Name>Handler.search = '';
    <Name>Handler.report('reset');
  }

  static report(text: string): void {
    <Name>Handler.badge?.content.set(text);
  }

  private static wire<E>(output: IOutput<E>, fn: (event: E) => void): void {
    if (<Name>Handler.wired.has(output as object)) return;
    <Name>Handler.wired.add(output as object);
    output.subscribe(fn);
  }
}
```

A handler can only change inputs declared as `model()` on the component (check its README). Never name a static `apply`.

## 4. Route (inside the `children` of the menu group it belongs to)

```ts
{
  path: '<name>',
  model: () => import('./pages/<name>/<name>Page').then((m) => m.<Name>PageModel),
  isCrud: false,                         // required with a lazy model: no CRUD children
  title: 'menu.<key>',                   // header text (i18n key); omit if the model renders its own title
  menu: { label: 'menu.<key>', icon: 'ti-<tabler-icon>' },
},
```

Options: `page: { card: 'blank' }` removes the card frame; `page: { fullscreen: true }` uses the full viewport height. All route keys: [`route-declaration-variants.md`](./route-declaration-variants.md#writing-a-route-in-approutests).

## 5. i18n (`en.json` and `pt.json`, same keys)

```json
{
  "menu": { "<key>": "Dog breeds" },
  "<key>": {
    "title": "Dog breeds",
    "description": "Browse and filter dog breeds.",
    "action": "Add breed",
    "reset": "Reset",
    "search": "Search breeds",
    "content": "Breeds"
  }
}
```

## 6. Page that lists and edits records

When the page shows data that is created, edited or deleted, the page is a Decaf model with `@pk()`/`@id()` + a CRUD route (type C), not a page model: see [`model-decorators.md` → Entity](../../decaf-angular-renderer/references/model-decorators.md) and the CRUD recipe in [`route-declaration-variants.md`](./route-declaration-variants.md#writing-a-route-in-approutests).

## Known limits

- No conditional rendering: every declared block renders. Hide/show by feature with `@hideFor` / `@showFor` / `@renderIf`, or by operation with `@hideOn`.
- A component the handler drives must expose `model()` inputs and, outside `DcfBaseDirective`, `handlers` / `events` `model()` signals, or its `render` hook never fires.

## Done

- [ ] Route opens; page and sidebar entry render; every control does its job.
- [ ] No `No Component registered under <selector>` in the console (missing `ngxProviders` entry).
- [ ] Every string translated in both catalogs.
