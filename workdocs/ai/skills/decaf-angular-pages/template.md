# Page template

Single source of truth for new pages under `src/app/pages`, derived from the dashboard page kept in [`references/dashboard-page.md`](./references/dashboard-page.md). Copy three blocks below into `<name>.page.ts` / `<name>.page.html` / `<name>.page.scss`, then replace placeholders:

- `<name>` — kebab-case route/folder name (`dashboard-builder`)
- `<Name>` — PascalCase class prefix (`DashboardBuilder`)
- `<Title>` — human page title shown in card header
- `<HostedComponent>` — component class page hosts (optional)

Sections marked OPTIONAL are add-ons — delete when page purely static.

## `<name>.page.ts`

```ts
/**
 * @module app/pages/<name>/<name>.page
 * @description <Description>.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
// OPTIONAL — hosted component that renders through the engine:
// import { <HostedComponent> } from '../../../lib/components/<path>/<hosted>.component';

/** <Name> page. */
@Component({
  selector: 'app-<name>',
  templateUrl: './<name>.page.html',
  styleUrl: './<name>.page.scss',
  imports: [IonContent, DcfCardComponent, DcfCardTitleComponent, DcfContainerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Hosted library components (Dcf*) go in `imports` only, never in `providers`: they
  // self-register through @Dynamic(). An APP component rendered by tag goes once in the route
  // model's `static ngxProviders`, not here (an eager route spreads it: `providers: [...XPageModel.ngxProviders]`).
})
export class <Name>Page {}
```

## `<name>.page.html`

```html
<ion-content data-testid="<name>-page">
  <main>
    <ngx-decaf-container>
      <ngx-decaf-card>
        <ngx-decaf-card-title data-testid="<name>-title" role="h1" [content]="'<Title>'" />

        <!-- page content; hosted component example:
        <ngx-decaf-<hosted> [operation]="createOperation" />
        -->
      </ngx-decaf-card>
    </ngx-decaf-container>
  </main>
</ion-content>
```

## `<name>.page.scss`

Empty by default — do not add page-level layout here.

```

```

## Checklist

- Route in `src/app/AppRoutes.ts` (+ lazy `loadComponent` for custom page). Shell menu
consumes `menu: {...}` route metadata; check visibility/access rules for sidebar item.
- `menu.<key>` + every page string in APP catalogs only (`src/assets/i18n/en.json` + `pt.json`)
— never in `src/lib/i18n/data/*.json` (component translations only).
- `ChangeDetectionStrategy.OnPush`; library components (`Dcf*`) never listed in `providers`
(self-register through `@Dynamic()`); APP component rendered by tag string listed once, in route model's `static ngxProviders`, never also in page or `app.config.ts`; route only references it through eager spread `providers: [...XPageModel.ngxProviders]` (always prefer lazy loader, which lists nothing).
- Live check: page renders, sidebar entry renders, hosted dynamic tree materializes.
