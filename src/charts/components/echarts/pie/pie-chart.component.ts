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
import { DcfChartComponent } from '../chart.component';
import type { ChartType } from '../theme';

/**
 * @description Pie chart layout component.
 * @summary Renders pie charts from direct rows or a query-backed dataset and
 * shares the accessible chart template and configuration form with the base.
 * @class DcfPieChartComponent
 * @extends {DcfChartComponent}
 * @memberOf module:charts/components/echarts/pie/pie-chart.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-pie-chart',
  standalone: true,
  imports: [CommonModule, DcfRendererComponent, DcfEmptyStateComponent, DcfTranslatePipe],
  providers: [DcfCrudFormComponent, DcfCrudFieldComponent],
  templateUrl: '../chart.component.html',
  styleUrl: '../chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfPieChartComponent extends DcfChartComponent {
  /** Chart family rendered by this wrapper. */
  protected override get chartType(): ChartType {
    return 'pie';
  }
}
