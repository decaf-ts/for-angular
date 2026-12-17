# Ionic page template (type B — accessory)

> Use when the user asks for an Ionic page, or the page has very complex logic, leaves the engine patterns or needs heavy customization (own Ionic shell, multi-step flows, many coordinated components): building it here avoids override logic against the library. Every other page is a page model: copy [`page-model-template.md`](./page-model-template.md). CRUD / form routes: [`page-types.md`](./page-types.md).

Replace the placeholders:

- `<name>` — kebab-case folder, selector and route (`dog-breeds`)
- `<Name>` — PascalCase class prefix (`DogBreeds`)
- `<key>` — i18n prefix (`dogBreeds`)

Files: `src/app/pages/<name>/<name>.page.ts`, `<name>.page.html`, `<name>.page.scss`. Imports come from the package (`@decaf-ts/for-angular`); a component from a secondary entry comes from `@decaf-ts/for-angular/<entry>`.

## `<name>.page.ts`

```ts
/**
 * @module app/pages/<name>/<name>.page
 * @description <Name> page.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import {
  DcfCardComponent,
  DcfCardTitleComponent,
  DcfContainerComponent,
  DcfPageComponent,
  DcfRendererComponent,
} from '@decaf-ts/for-angular';

/** <Name> page. */
@Component({
  selector: 'app-<name>',
  templateUrl: './<name>.page.html',
  styleUrl: './<name>.page.scss',
  imports: [IonContent, DcfContainerComponent, DcfCardComponent, DcfCardTitleComponent, DcfRendererComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Library components (Dcf*) go in `imports` only, never in `providers`: they self-register
  // through @Dynamic().
})
export class <Name>Page extends DcfPageComponent {
  // Signals and `handle*` methods for this page go here.
  // Overriding ngOnInit? call `await super.ngOnInit()` first.
}
```

`DcfPageComponent` (`ngx-decaf-page`, the default page of model routes) gives the page its route inputs (`modelName`, `operation`, `modelId`, `title`), the active `view()` with the route model, the model CRUD and `handleEvent`. The subclass replaces its template with its own `templateUrl`.

## `<name>.page.html`

```html
<ion-content
  [fullscreen]="true"
  data-testid="<name>-page"
>
  <ngx-decaf-container>
    <ngx-decaf-card>
      <ngx-decaf-card-title
        data-testid="<name>-title"
        [content]="'<key>.title'"
        [translatable]="true"
      />

      <ngx-decaf-renderer
        [tag]="view().tag"
        [model]="view().model"
        [operation]="operation()"
        [modelId]="modelId()"
        [globals]="view().globals ?? {}"
        [props]="props() ?? {}"
        [handlers]="handlers()"
        (listenEvent)="handleEvent($event, repository)"
      />
    </ngx-decaf-card>
  </ngx-decaf-container>
</ion-content>
```

- The page HAS a model: the route's `model` reaches the page and `view().model` exposes it. Never instantiate a model in the page.
- The card title is the page heading (level 1); section headings use `ariaLevel="2"`. Never pass `role`.
- Extra content around the renderer uses library components only (`ngx-decaf-button`, `ngx-decaf-searchbar`, `ngx-decaf-badge`, `ngx-decaf-empty-state`...), never native button/input/h2. Add each one to `imports`.
- Behavior (submit, login, navigation) lives in the model's `@uihandlers`. Override `handleEvent` only for events that must reach the page, and call `super.handleEvent(...)`.
- The route sends `title`, `operation`, `handlers`, `showMenu`, `showHeader` to the page; `page: {...}` keys (`card`, `fullscreen`, `size`, `props`) go ONLY to the default page, so set them in this template.

## More examples

### Page without CRUD in the route (login style)

The route has no `model`: the page creates the model instance and fixes the operation. Copied from `LoginPage`.

```ts
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { IonContent } from '@ionic/angular';
import { DcfRendererComponent, type KeyValue } from '@decaf-ts/for-angular';
import { LoginForm } from '../../forms/LoginForm';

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

  ngOnInit(): void {
    this.model = new LoginForm();
  }

  /** Events bubbled by the renderer: decide by `name` and `role`. */
  handleEvent(event: unknown): void {
    const payload = event as KeyValue;
    if (payload?.['name'] === 'login' && payload?.['role'] === 'submit') {
      void this.router.navigate(['/dashboard']);
    }
  }
}
```

```html
<ion-content
  [fullscreen]="true"
  data-testid="login-page"
>
  <ngx-decaf-container>
    <ngx-decaf-card>
      <img
        src="assets/images/logo.svg"
        alt="Logo"
        width="220"
      />
      <ngx-decaf-renderer
        [model]="model"
        [globals]="globals"
        [operation]="operation"
        (listenEvent)="handleEvent($event)"
      />
    </ngx-decaf-card>
  </ngx-decaf-container>
</ion-content>
```

Add `DcfContainerComponent` and `DcfCardComponent` to `imports`. Route:

```ts
@uipage({
  path: 'login',
  loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  showMenu: false,
  showHeader: false,
})
login!: IDcfUiRouteConfig;
```

The form and its fields stay in the model (`@uimodel('ngx-decaf-crud-form')` + `@uihandlers`): [`form-template.md`](./form-template.md).

### Page that calls a component directly (a list, no renderer)

The page binds the list component itself; the list fetches from the model's repository, paginates, searches and renders the items. Contract: the `ngx-decaf-list` README (`lib/components/list/README.md` in the package).

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { IonContent } from '@ionic/angular';
import {
  DcfCardComponent,
  DcfCardTitleComponent,
  DcfContainerComponent,
  DcfListComponent,
  type IBaseCustomEvent,
} from '@decaf-ts/for-angular';
import { <Name>Model } from '../../models/<Name>Model';

@Component({
  selector: 'app-<name>',
  templateUrl: './<name>.page.html',
  styleUrl: './<name>.page.scss',
  imports: [IonContent, DcfContainerComponent, DcfCardComponent, DcfCardTitleComponent, DcfListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class <Name>Page {
  protected readonly model = new <Name>Model();
  protected readonly operations = [OperationKeys.CREATE, OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE];
  private readonly router = inject(Router);

  /** Create button (needs `createButton` + CREATE in `operations`). */
  protected handleCreate(): void {
    void this.router.navigate(['/<name>', OperationKeys.CREATE]);
  }

  /** Item events not handled by the list bubble here. */
  protected handleItemEvent(event: IBaseCustomEvent): void {
    // decide by event.name / event.role
  }
}
```

```html
<ion-content data-testid="<name>-page">
  <ngx-decaf-container>
    <ngx-decaf-card>
      <ngx-decaf-card-title
        data-testid="<name>-title"
        content="<key>.title"
        [translatable]="true"
      />
      <ngx-decaf-list
        [model]="model"
        type="infinite"
        [operations]="operations"
        [createButton]="true"
        [route]="'<name>'"
        [empty]="{ title: '<key>.empty', icon: 'inbox' }"
        (createEvent)="handleCreate()"
        (listenEvent)="handleItemEvent($event)"
      />
    </ngx-decaf-card>
  </ngx-decaf-container>
</ion-content>
```

- `item` and `mapper` come from the model's `@uilistmodel` / `@uilistprop`; pass them only to override.
- `route` makes each item action navigate to `/<route>/<action>/<id>`: point it at the model's CRUD route. Without `route`, the item emits the action instead, and the page receives it in `(listenEvent)`.
- Data you already have instead of a repository: `[customSource]="true"` + `[data]="rows()"`.
- Same pattern for any other library component (`ngx-decaf-table`, `ngx-decaf-kanban-board`...): bind its inputs from its README, catch its outputs in the page.

## `<name>.page.scss`

Empty. Layout is Tailwind classes in the template.

## Route (`src/app/AppRoutes.ts`, inside the `children` of its menu group)

```ts
{
  path: '<name>',
  loadComponent: () => import('./pages/<name>/<name>.page').then((m) => m.<Name>Page),
  model: () => import('./models/<Name>Model').then((m) => m.<Name>Model), // the page's model
  isCrud: false,                                                         // unless it is a CRUD entity
  menu: { label: 'menu.<key>', icon: 'ti-<tabler-icon>' },
  // showMenu: false, showHeader: false   // full-screen pages such as login
},
```

Always a dynamic `import()`; never import the page at the top of `AppRoutes.ts`.

## i18n (`src/assets/i18n/en.json` and `pt.json`, same keys)

```json
{
  "menu": { "<key>": "Dog breeds" },
  "<key>": { "title": "Dog breeds" }
}
```

## Checklist

- [ ] The user asked for Ionic, or the page is too complex for a page model; the reason is in the file header.
- [ ] `OnPush`; library components only in `imports`; an app component rendered by tag goes in the route model's `static ngxProviders`, never in the page.
- [ ] Every string is an i18n key in both catalogs.
- [ ] Route opens; page and sidebar entry render.
