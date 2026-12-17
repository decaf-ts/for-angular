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
 * @description Bar chart layout component.
 * @summary Renders bar charts from direct rows or a query-backed dataset and
 * shares the accessible chart template and configuration form with the base.
 * @class DcfBarChartComponent
 * @extends {DcfChartComponent}
 * @memberOf module:charts/components/echarts/bar/bar-chart.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-bar-chart',
  standalone: true,
  imports: [CommonModule, DcfRendererComponent, DcfEmptyStateComponent, DcfTranslatePipe],
  providers: [DcfCrudFormComponent, DcfCrudFieldComponent],
  templateUrl: '../chart/chart.component.html',
  styleUrl: '../chart/chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfBarChartComponent extends DcfChartComponent {
  /** Chart family rendered by this wrapper. */
  protected override get chartType(): ChartType {
    return 'bar';
  }
}
