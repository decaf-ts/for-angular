# Reference page: dashboard

Verbatim copy of the former `src/app/pages/dashboard/` page (owner-set pattern, 2026-09-26). The page was removed on 2026-12-10, when `/dashboard` became a model route. Kept as a reference only: new pages start from [`../template.md`](../template.md).

## dashboard.page.ts

```ts
/**
 * @module app/pages/dashboard/dashboard.page
 * @description Dashboard route rendering the metadata-driven dashboard layout.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import '../../../lib/components';
import { DcfContainerComponent } from '../../../lib/components';
import { DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfLayoutComponent } from '../../../lib/components/layout/layout.component';
import { NgxRenderingEngine } from '../../../lib/engine/NgxRenderingEngine';
import { DashboardLayout } from '../../layouts/DashboardLayout';

/** Dashboard host for the end-to-end layout demonstration. */
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
  imports: [IonContent, DcfCardTitleComponent, DcfContainerComponent, DcfLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  readonly model = new DashboardLayout();
  readonly definition = NgxRenderingEngine.instance().getDecorators(this.model, {});
}
```

## dashboard.page.html

```html
<ion-content data-testid="dashboard-page">
  <div class="dcf-dashboard-page">
    <ngx-decaf-container size="expand">
      <ngx-decaf-card-title
        data-testid="dashboard-title"
        [content]="'Dashboard'"
      />
      <ngx-decaf-layout
        [children]="definition.children || []"
        [rows]="definition.props['rows'] || 1"
        [cols]="definition.props['cols'] || 1"
        breakpoint="medium"
      />
    </ngx-decaf-container>
  </div>
</ion-content>
```

## dashboard.page.scss

```scss
.dcf-dashboard-page {
  display: flex;
  justify-content: center;
  padding: 1.5rem 1rem;

  .dcf-page-container {
    width: 100%;
    max-width: 56rem;
  }
}
```
