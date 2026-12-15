# Component map and recipes (consumer side)

Analogs are library-repository paths (`<lib-repo>/...`). Check every input in the installed `.d.ts` and the
component README (`<lib-repo>/src/lib/components/<name>/README.md`) before binding it.

## Need X, use Y

| Need | Use | Analog |
| --- | --- | --- |
| Entity screen (list + create/read/update/delete) | Model with `@uilistmodel('ngx-decaf-list-item', ...)`, `@uilistprop('title' / 'description' / 'uid')`, `@uielement('ngx-decaf-crud-field', ...)` fields, plus one `@uipage` with a lazy `model` loader; CRUD children expand under it | `src/app/models/CategoryModel.ts`, `categories` in `src/app/AppRoutes.ts` |
| Form screen | `@uimodel('ngx-decaf-crud-form', { buttons })` fields model + `@uihandlers({ <event>: Handler })`; route with `isCrud: false` | `src/app/forms/LoginForm.ts`, `src/app/handlers/LoginHandler.ts`, `login-form` route |
| Form with no list mode | `@uimodel` without `@uilistmodel`: resolves to CREATE, standard submit persists | `src/app/models/NoOperationDemoModel.ts` |
| Composed screen (blocks, columns, header row) | Root `@uilayout('ngx-decaf-layout', cols, rows, props)` with `@uichild(Model.name, '<tag>', props)` children and `@uilayoutprop(col, row)` | `src/app/layouts/ProductGridLayout.ts` (not the `ngx-decaf-section` models: see gaps) |
| Existing component as a whole page | Bare `@uimodel('<tag>', { ...inputs })` model, route with `isCrud: false` and `title` | `src/app/models/KanbanPageModel.ts`; `decaf-angular-pages/references/route-declaration-variants.md` |
| Custom page component | `loadComponent: () => import(...)` on the route; the class may extend `DcfPageDirective<M>` | `decaf-angular-pages` SKILL.md, "Route examples" |
| Page without card padding | route `page: { fullscreen: true }`; other page keys: `card` (card size), `size` (container width), `className` | `<lib-repo>/src/lib/components/page/page.component.ts` |
| Section heading | `ngx-decaf-card-title` (`ariaLevel`, `content`, `translatable`, `className`), never a raw `h2`/`h3` | `decaf-angular-pages` "Page content" table |
| Subtitle | `ngx-decaf-card-description` (`content`, `translatable`) | |
| Surface / box | `ngx-decaf-card` (`title`, `description`, `size`, `className`); never a hand-made bordered box | `decaf-code-smells` S1 |
| Button | `ngx-decaf-button` (`color`, `fill`, `size`, `startIcon`, `endIcon`, `label`, `ariaLabel`); icon-only needs `ariaLabel` (translated) | |
| Status chip | `ngx-decaf-badge` (`content`, `color`, `fill`, `startIcon`) | |
| List fed by a handler | `ngx-decaf-list` with `customSource: true` (or `source`), `type: 'infinite' | 'paginated'`, `limit`, `item: { tag }`, `empty` | `src/app/models/GraphListModels.ts` |
| Empty state | list `empty` input, or `ngx-decaf-empty-state` | |
| Single field outside a model form | `ngx-decaf-crud-field` (`type`: text, number, date, datetime-local, select, textarea, checkbox, radio, ...) | |
| Toggle switch | crud-field `type: 'checkbox'`, `switcher: true`; standalone: `ngx-decaf-checkbox [switcher]="true"` and listen to `(changeEvent)` (`{ value: 'true' | 'false' }`) | `src/app/models/SiblingVisibilityDemoModel.ts` |
| Conditional fields | `@uion({ [ComponentEventNames.Change]: () => Handler })` on the driver field; the handler finds siblings with `component.findComponent(name)`, sets `visibility.set({ hidden })` and disables the hidden control (a disabled control is not submitted) | `src/app/handlers/SiblingVisibilityDemoHandler.ts` |
| Static hide / show by operation | `@hideOn`, `@hideFor`, `@hidden`, `@showFor`, `@renderIf`; `includeHidden: true` keeps a hidden field submitted | `<lib-repo>/workdocs/5-HowToUse.md`, "Forms and hidden fields" |
| Disable submit while busy | the crud-form `disabledRegistry` model (`{ submit?, secondary? }`); a disabled submit never runs | `<lib-repo>/src/lib/components/crud-form/crud-form.component.ts` |
| View switcher | `ngx-decaf-tab` (`items`, `[(activeIndex)]`, `mode`: `default` / `toggle` / `button`, `tabChange`) | |
| Dialog | `getNgxModalComponent({ tag, title, globals }, ionicModalOptions, getDbAdapterEnvInjector())`; it presents itself; read the result with `await modal.onDidDismiss()` | `<lib-repo>/src/stories/modal.stories.ts` |
| Yes/no confirmation | `presentModalConfirm(props, role?, injector?)` | `<lib-repo>/src/lib/components/modal/modal-confirm.component.ts` |
| Toast | `getNgxToast().success(msg)` / `.error` / `.warn` / `.inform` / `.show`; `create(options)` presents itself, do not call `present()` again | `src/app/handlers/LoginHandler.ts` |
| Route and element access | `@uiguard`, `@uicanactivate`..., `*visibleWhen` | `decaf-angular-route-access` |
| Menu footer | items with `menu.footer: true`, or a component through `provideDecafMenu({ footer })` | `decaf-angular-pages/references/menu-footer.md` |
| Calendar, camera, scanner, charts, kanban, ... | the secondary entry point component (`@decaf-ts/for-angular/<entry>`), registered as below | the entry README |

## Recipes

**Route.** One `@uipage` field per route on a `@uiroutes()` class passed to `provideDecafRoutes`. Prefer a lazy
loader: `model: () => import('./models/XModel').then((m) => m.XModel)`. A loader's decoration is unreadable at
declaration, so a form-only or component model needs `isCrud: false` (or an `operation`). `menu: { label, icon }`
and `title` are i18n keys. The default page applies list defaults `type: 'infinite'` and `createButton: true`;
override them per route with `list: { props: { ... } }`. Full matrix: `decaf-angular-pages/references/route-declaration-variants.md`
and `route-views-and-handlers.md`.

**Handler.** Behaviour lives in an `NgxEventHandler` subclass, not in a component. `handle(event, data, instance)`
answers the event key it is mapped to in `@uihandlers` (or a route `handlers` key, which wins per key). A handler
mapped to `submit` owns persistence and must call `this.submit(event)`; one that only prepares persists nothing.
Load-time work goes in `@uionrender(() => Handler)` (runs once per node, not on Ionic page re-entry). Handler state
shared with a component is a static field or signal on the handler class (`decaf-angular-renderer/references/handler-driven-state.md`).

**Form.** The crud-form submit event key is `action` when set, else `login` when that handler exists, else the
only handler key, else `submit`. An explicit
`action` is also the button label as written (not translated), so keep the same string in `action`,
`@uihandlers` and `buttons`. Submitted `date` fields arrive as `Date` objects (see gaps).

**Registration.** A tag rendered by string (`@uielement('app-x')`, `item: { tag }`, a modal opened by `tag`) needs
its component module evaluated once, which runs its `@Dynamic()`:

- Main entry (`@decaf-ts/for-angular`) components are registered by importing the package. Never list them.
- App components and secondary-entry components: list the class once, in the `static ngxProviders` of the route's
  root model that renders it (`static ngxProviders = [AppXComponent];`). The engine never reads the property; the
  reference keeps the import alive. Drop it and TypeScript drops the import: `No Component registered under <tag>`.
- Never twice: not in `app.config.ts` and a model, not in two models of one route, not when another listed
  component already imports it. Static template children go in the host's `imports`, not in `ngxProviders`.
- Eager form (`model: XModel`) adds `providers: [...XModel.ngxProviders]` on the route; a lazy loader lists nothing.

**Callbacks.** The receiving component calls the function without your component as `this`
(`ngx-decaf-alert` runs `button.handler()`, lists run `mapper` / `valueParserFn`). Pass `fn.bind(this)` or an arrow
property, never a bare method.

**Events from app components.** An app component rendered by the engine reaches handlers through its outputs; the
output key is the event name. Do not emit a payload with a `name` property (see gaps).
