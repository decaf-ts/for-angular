import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  DcfCrudFieldComponent,
  DcfCrudFormComponent,
  DcfEmptyStateComponent,
  DcfRendererComponent,
  DcfTranslatePipe,
  Dynamic,
} from '@decaf-ts/for-angular';
import { DcfApexChartComponent } from '../apex-chart/apex-chart.component';
import type { ApexChartType } from '../apex-options';

/**
 * @description ApexCharts bar chart layout component.
 * @summary Renders bar charts from direct rows or a query-backed dataset with the shared
 * accessible chart template and configuration form of the Apex base.
 * @class DcfApexBarChartComponent
 * @extends {DcfApexChartComponent}
 * @memberOf module:charts/components/apex/bar/apex-bar-chart.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-apex-bar-chart',
  standalone: true,
  imports: [CommonModule, DcfRendererComponent, DcfEmptyStateComponent, DcfTranslatePipe],
  providers: [DcfCrudFormComponent, DcfCrudFieldComponent],
  templateUrl: '../apex-chart/apex-chart.component.html',
  styleUrl: '../apex-chart/apex-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfApexBarChartComponent extends DcfApexChartComponent {
  /** Chart family rendered by this wrapper. */
  protected override get chartType(): ApexChartType {
    return 'bar';
  }
}
