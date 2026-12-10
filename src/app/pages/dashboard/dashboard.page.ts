/**
 * @module app/pages/dashboard/dashboard.page
 * @description Dashboard route rendering the metadata-driven dashboard layout.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import '../../../lib/components';
import { DcfContainerComponent } from '../../../lib/components';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfLayoutComponent } from '../../../lib/components/layout/layout.component';
import { NgxRenderingEngine } from '../../../lib/engine/NgxRenderingEngine';
import { DashboardLayout } from '../../layouts/DashboardLayout';

/** Dashboard host for the end-to-end layout demonstration. */
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
  imports: [IonContent, DcfCardComponent, DcfCardTitleComponent, DcfContainerComponent, DcfLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  readonly model = new DashboardLayout();
  readonly definition = NgxRenderingEngine.instance().getDecorators(this.model, {});
}
