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
 * @description Line chart layout component.
 * @summary Renders line charts from direct rows or a query-backed dataset and
 * shares the accessible chart template and configuration form with the base.
 * @class DcfLineChartComponent
 * @extends {DcfChartComponent}
 * @memberOf module:charts/components/echarts/line/line-chart.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-line-chart',
  standalone: true,
  imports: [CommonModule, DcfRendererComponent, DcfEmptyStateComponent, DcfTranslatePipe],
  providers: [DcfCrudFormComponent, DcfCrudFieldComponent],
  templateUrl: '../chart/chart.component.html',
  styleUrl: '../chart/chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfLineChartComponent extends DcfChartComponent {
  /** Chart family rendered by this wrapper. */
  protected override get chartType(): ChartType {
    return 'line';
  }
}
