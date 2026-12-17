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
import { DcfChartComponent } from '../chart/chart.component';
import type { ChartType } from '../chart/theme';

/**
 * @description Scatter chart layout component.
 * @summary Renders scatter charts from direct rows or a query-backed dataset and
 * shares the accessible chart template and configuration form with the base.
 * @class DcfScatterChartComponent
 * @extends {DcfChartComponent}
 * @memberOf module:charts/components/echarts/scatter/scatter-chart.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-scatter-chart',
  standalone: true,
  imports: [CommonModule, DcfRendererComponent, DcfEmptyStateComponent, DcfTranslatePipe],
  providers: [DcfCrudFormComponent, DcfCrudFieldComponent],
  templateUrl: '../chart/chart.component.html',
  styleUrl: '../chart/chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfScatterChartComponent extends DcfChartComponent {
  /** Chart family rendered by this wrapper. */
  protected override get chartType(): ChartType {
    return 'scatter';
  }
}
