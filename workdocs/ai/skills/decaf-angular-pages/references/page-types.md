# Page types: which one to build, where each piece lives

Read this FIRST when you must create a page. There are three ways to build a screen with this library. Pick one by the table, then copy its template.

| # | Type | Pick it when | Page class? | Template |
| --- | --- | --- | --- | --- |
| A | **Page model** (`decaf-page-model`: the model builds the whole layout) | **Default for every page** (owner rule: Decaf is ours, Ionic is an accessory) | **No** | [`page-model-template.md`](./page-model-template.md) |
| B | **Ionic page class** (custom component) | Accessory: when the user says Ionic, or the page has very complex logic, leaves the engine patterns or needs heavy customization (avoids override logic against the library) | Yes | [`template.md`](./template.md) and the login example below |
| C | **CRUD / form model route** | The screen is a persisted model (list + create/read/update/delete) or one form | No | [`model-decorators.md`](../../decaf-angular-renderer/references/model-decorators.md) + CRUD recipe in [`route-declaration-variants.md`](./route-declaration-variants.md#writing-a-route-in-approutests) |

**Type A (page model) is the default for every page** (owner rule): Decaf is ours, Ionic is an accessory. Use C for a persisted model or one form. Use B (Ionic page class) when the user asks for Ionic or the page is too complex for a page model; say in the file header why B was chosen.

**When to use an Ionic page instead of a page model:** pages with very complex logic, that leave the engine patterns, or that need heavy customization are built as an Ionic page (`src/app/pages/<name>/`), so the library is not bent by override logic. Do not force them into a page model with handlers that work around the engine. The Ionic page still uses library components and models (render the model with `ngx-decaf-renderer` or bind a component such as `ngx-decaf-list` directly).

## Where each piece lives

| Piece | Type A | Type B | Type C |
| --- | --- | --- | --- |
| Route | `AppRoutes.ts`, `model: () => import('./models/<Name>PageModel').then((m) => m.<Name>PageModel)` + `isCrud: false` | `src/app/AppRoutes.ts`, `loadComponent: () => import('./pages/<name>/<name>.page')` | `AppRoutes.ts`, `model: () => import(...)`; CRUD children are generated |
| Screen definition | `src/app/models/<Name>PageModel.ts` (root + one child model per block, same file) | `src/app/pages/<name>/<name>.page.{ts,html,scss}` | `src/app/models/<Name>Model.ts` (persisted, has `@pk()`/`@id()`) or `src/app/forms/<Name>Form.ts` (no `@pk()`/`@id()`) |
| Behavior | Static handler `src/app/handlers/<Name>Handler.ts` | Methods on the page class | Handler classes bound with `@uihandlers` / `@uion*` |
| Shell | `DcfPageComponent` (default page) wraps the render | You write it (`ion-content`, container, card) | `DcfPageComponent` |
| Registration of tags | Route root model `static ngxProviders` | Library `Dcf*`: `imports` only. | Route root model `static ngxProviders` |
| Strings | App catalogs `src/assets/i18n/en.json` + `pt.json` | same | same |
| Spec | handler spec `src/app/handlers/<Name>Handler.spec.ts` + `ngx-providers.spec.ts` | `<name>.page.spec.ts` beside the page | model spec |

Imports in every example come from the package: `@decaf-ts/for-angular` and `@decaf-ts/for-angular/<entry>` (`/scrum`, `/kanban`, ...). See `decaf-angular` for bootstrap, providers and styles order.

---

## Type A — Page model (the model builds the whole layout) — OUR DEFAULT

No page class, no template. The route points at a decorated model; the default `DcfPageComponent` renders it through `ngx-decaf-renderer`. Full copy-paste template (model, handler, route, i18n): [`page-model-template.md`](./page-model-template.md).

### Where to learn each part

| Part | Teaches it |
| --- | --- |
| Route keys, lazy vs eager, groups, `page`/`menu`/`title`, recipes from `AppRoutes.ts` | [`route-declaration-variants.md` → Writing a route](./route-declaration-variants.md#writing-a-route-in-approutests) |
| `views` / `list` / `crud`, route `handlers`, no-operation models | [`route-views-and-handlers.md`](./route-views-and-handlers.md) |
| Guarding the route, hiding elements (`@uiguard`, `*visibleWhen`) | skill `decaf-angular-route-access` |
| Writing a form (model without repository) and its submit handler, or an Ionic page that owns the form flow | [`form-template.md`](./form-template.md) |
| Entity with repository (list + CRUD), list handlers, persisting submit | [`model-template.md`](./model-template.md) |
| Modals (form in modal, by tag, confirm) | [`modal-template.md`](./modal-template.md) |
| App component or app service | [`app-component-template.md`](../../decaf-angular/references/app-component-template.md) |
| How to use each model decorator (signatures, examples by shape) | [`model-decorators.md`](../../decaf-angular-renderer/references/model-decorators.md) |
| What each decorator produces (`@uimodel`, `@uielement`, `@uilayout`, `@uilayoutprop`, `@uichild`, `@uihandlers`, `@uion*`) and precedence | [`decorators-engine-contract.md`](../../decaf-angular-renderer/references/decorators-engine-contract.md) (skill `decaf-angular-renderer`) |
| Handler class driving state (render hook, statics, `model()` signals) | [`handler-driven-state.md`](../../decaf-angular-renderer/references/handler-driven-state.md) |
| Inputs of each hosted component (`label`, `size`, `fill`...) | that component's `README.md` in `src/lib/components/<name>/` or `src/<entry>/components/<name>/` |
| Which tags go in `static ngxProviders` | [`route-declaration-variants.md` → Component registration](./route-declaration-variants.md#component-registration) |
| Converting an existing hand-written page | [`model-version-of-a-page.md`](./model-version-of-a-page.md) |
| Consumer app bootstrap, providers, styles order | skill `decaf-angular` |
| Specs for the handler and the route | skill `decaf-angular-testing` |

Order of work: model file in `src/app/models/<Name>PageModel.ts` → handler in `src/app/handlers/<Name>Handler.ts` (only if the screen has state or actions) → route inside the right group's `children` in `src/app/AppRoutes.ts` → i18n keys in `src/assets/i18n/en.json` + `pt.json` → open the route live.

### 1. Route

```ts
@uipage({
  path: 'scrum',
  model: () => import('./models/ScrumPageModel').then((m) => m.ScrumPageModel),
  isCrud: false,                       // a loader's decoration is unreadable at declaration
  title: 'menu.features.scrum',        // i18n key; omit when the model renders its own card-title
  menu: { label: 'menu.features.scrum', icon: 'ti-layout-kanban' },
})
scrumModel!: IDcfUiRouteConfig;
```

The route lists no component. The lazy model chunk registers what it imports. Place it in the `children` of the menu group it belongs to: the demo feature page models sit in the `features` group (`path: 'features'`), so the URL is `/features/scrum`. Every key and more recipes: [`route-declaration-variants.md`](./route-declaration-variants.md#writing-a-route-in-approutests).

### 2. Smallest model: one section, a title and a button

Excerpt (full version in [`page-model-template.md`](./page-model-template.md)):

```ts
@uilayout('ngx-decaf-section', true)
@model()
export class HelloPageModel extends Model {
  constructor(args: ModelArg<HelloPageModel> = {}) { super(args); }

  @uielement('ngx-decaf-card-title', { content: 'hello.title', translatable: true })
  @uilayoutprop('full', 1)            // 'full' = whole row, 1 = order
  title!: string;

  @uielement('ngx-decaf-button', { label: 'hello.action', type: 'button' })
  @uionclick(() => HelloHandler)      // handler owns the click
  @uilayoutprop('auto', 2)            // 'auto' = keeps its own width
  action!: string;
}
```

Property type is `string`: the value is unused, the decorators render the component.

### 3. Sections: root model + one child model per block

Example — a scrum board page: each block is its own small `@model()` class, the root links them with `@uichild`.

```ts
@uilayout('ngx-decaf-section', true)
@model()
export class ScrumBacklogModel extends Model {            // child block
  constructor(args: ModelArg<ScrumPageModel> = {}) { super(args); }

  @uielement('ngx-decaf-card-title', { ariaLevel: '2', content: 'scrumPage.backlog', translatable: true })
  @uilayoutprop('auto')
  title!: string;

  @uielement('ngx-decaf-scrum-backlog', { items: INITIAL_TASKS, config: SCRUM_CONFIG, sprints: SPRINTS })
  @uionrender(() => ScrumHandler)                         // render hook: handler gets the component
  @uilayoutprop('full')
  backlog!: string;
}

@uilayout('ngx-decaf-section', true)
@model()
export class ScrumPageModel extends Model {              // root, the route model
  static ngxProviders = [DcfSprintSelectorComponent, DcfScrumBacklogComponent, DcfScrumSprintBoardComponent];

  constructor(args: ModelArg<ScrumPageModel> = {}) { super(args); }

  @uichild(ScrumControlsModel.name, 'ngx-decaf-section', { flexMode: true, framed: true, className: 'w-full' })
  @uilayoutprop(1)
  controls?: ScrumControlsModel;

  @uichild(ScrumBacklogModel.name, 'ngx-decaf-section', { flexMode: true, framed: true, className: 'w-full' })
  @uilayoutprop('full')
  backlogSection?: ScrumBacklogModel;
}
```

### 4. Handler: behavior without a page class

`ScrumHandler` extends `NgxEventHandler`. The engine calls `render(component)` once per decorated component; the handler recognizes each control by its shape, stores it in a `static`, subscribes to its outputs and writes `model()` signals.

```ts
export class HelloHandler extends NgxEventHandler {
  static badge?: { content: { set(v: string): void } };

  override async render(component: unknown): Promise<void> {
    const c = component as { content?: { set(v: string): void } };
    if (c.content) HelloHandler.badge = c as typeof HelloHandler.badge;
  }

  // @uionclick: called as (component, event, prop, uid, model); the handler owns the click
  override async handleClick(_component: unknown, _event?: unknown, prop?: unknown): Promise<void> {
    if (prop === 'action') HelloHandler.badge?.content.set('clicked');
  }
}
```

Handler rules (full recipe: [`handler-driven-state.md`](../../decaf-angular-renderer/references/handler-driven-state.md)):

- Members are called bound to the rendered component: never use `this`, keep state in `static` members, never name a static `apply`.
- A handler can only write `model()` signals of the hosted component, not `input()`. A component outside `DcfBaseDirective` needs `handlers` / `events` `model()` signals or its `render` hook never fires.
- Non-submit outputs do not reach handlers by name: subscribe to the output inside `render`.
- Guard against repeated `render` calls (the Scrum handler keeps a `WeakSet` of wired outputs).

### 5. The rules that bite

- **`@uichild` replaces the child model's class props wholesale** (shallow `Object.assign`). Put `className`, `flexMode`, `framed`, `outline`, `rounded`, `padding`, `centered` on the `@uichild` props, never on the child's `@uilayout`; they silently never arrive otherwise.
- **`static ngxProviders` goes on the ROOT model only**, and lists only what the route renders by tag that is NOT already served: library components outside the `components/index.ts` barrel, secondary entry points (`src/scrum`, `src/charts`, `src/kanban`, ...) and app components. Never list section, card-title, button, searchbar, checkbox, badge (boot barrel). Named value import of the defining component file, once per route.
- **No conditional rendering** in a model route: a block that the hand-written page showed or hid conditionally always renders. Record the divergence in the model's JSDoc .
- **Title**: `ngx-decaf-card-title` needs `content` + `translatable: true` in its `@uielement` props. A route `title` plus a model `card-title` duplicates the header: use one.
- **Strings** are i18n keys in `src/assets/i18n/en.json` + `pt.json`; never in `src/lib/i18n/data/*.json`.
- **Demo data** inside the model (`INITIAL_TASKS`) is fine; never add seeds to `src/app/ram/seed.ts` unless asked.
- Section knobs: `section/README.md`. Each hosted component's inputs: its own README under `src/lib/components/<name>/` or `src/<entry>/components/<name>/`.

Step-by-step when converting an existing hand-written page: [`model-version-of-a-page.md`](./model-version-of-a-page.md). Route form matrix: [`route-declaration-variants.md`](./route-declaration-variants.md).

---

## Type B — Ionic page class (accessory)

The page owns the Ionic shell and hosts one `ngx-decaf-renderer`.

Route (hides menu and header, the page draws its own chrome):

```ts
@uipage({
  path: 'login',
  loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  showMenu: false,
  showHeader: false,
})
login!: IDcfUiRouteConfig;
```

Page class: the form is a model, the page only passes it and reacts to bubbled events.

```ts
@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
  imports: [IonContent, DcfRendererComponent],
})
export class LoginPage implements OnInit {
  model!: LoginForm;
  readonly operation = OperationKeys.CREATE;
  readonly globals = { action: 'login' };
  private readonly router = inject(Router);

  ngOnInit() { this.model = new LoginForm(); }

  handleEvent(event: unknown): void {
    const p = event as KeyValue;
    if (p?.['name'] === 'login' && p?.['role'] === 'submit') void this.router.navigate(['/dashboard']);
  }
}
```

Template:

```html
<ion-content [fullscreen]="true" data-testid="login-page">
  <ngx-decaf-renderer [model]="model" [globals]="globals" [operation]="operation" (listenEvent)="handleEvent($event)" />
</ion-content>
```

Rules:

- No logic the model can carry: fields, validation and the submit handler live in the form model (`LoginForm` with `@uimodel` + `@uihandlers({ login: LoginHandler })`).
- Library `Dcf*` components go in `imports`, never in `providers`.
- For a page with the standard header block (container → card → title) start from [`template.md`](./template.md) instead.
- Page SCSS starts empty; layout is Tailwind classes in the template.

---

## Type C — CRUD / form model route

The route model is a persisted model or a form; the page and renderer pick list/create/read/update/delete from its decorators.

```ts
// CRUD: list + :operation + :operation/:modelId are generated
@uipage<DcfPageComponent>({
  path: 'Categories',
  model: () => import('./models/CategoryModel').then((m) => m.CategoryModel),
})
categories!: IDcfUiRouteConfig;

// Form-only model: one form, no list. isCrud:false because the loader hides the decoration
@uipage<DcfPageComponent>({
  path: 'login-form',
  model: () => import('./forms/LoginForm').then((m) => m.LoginForm),
  isCrud: false,
  views: { crud: { tag: 'ngx-decaf-crud-form' } },
})
loginForm!: IDcfUiRouteConfig;
```

Model vs form: a MODEL has a repository and `@pk()`/`@id()`, lives in `src/app/models`; a FORM is a model without a repository (no `@pk()`/`@id()`), lives in `src/app/forms`, class named like the file. Route views, handlers and no-operation models: [`route-views-and-handlers.md`](./route-views-and-handlers.md).

---

## Checklist before saying done

- [ ] Type chosen by the table; its template copied, not written from memory.
- [ ] Route added (lazy loader), `menu.<key>` and every string in both app catalogs.
- [ ] Type A: handler has no `this`, state is static, `ngxProviders` only on the root and only unserved tags.
- [ ] `npx tsc -p tsconfig.app.json --noEmit` clean; `npx ng build for-angular-app --configuration development` compiles (templates only fail there).
- [ ] Route opened live: page AND sidebar entry render; every control of the screen does its job.
