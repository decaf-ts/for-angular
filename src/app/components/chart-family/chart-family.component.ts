/**
 * @module app/components/chart-family/chart-family.component
 * @description Family-selectable ECharts host used by the model-driven charts demo.
 * @summary Keeps exactly one concrete chart wrapper in the view, so changing family changes the
 * rendered tag and avoids keeping hidden chart canvases alive.
 */
import { ChangeDetectionStrategy, Component, model, output, computed, input } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { DcfBaseDirective } from 'src/lib/directives';
import { Dynamic } from 'src/lib/engine/decorators';
import { DcfBarChartComponent } from '../../../charts/components/echarts/bar/bar-chart.component';
import { DcfLineChartComponent } from '../../../charts/components/echarts/line/line-chart.component';
import { DcfPieChartComponent } from '../../../charts/components/echarts/pie/pie-chart.component';
import { DcfScatterChartComponent } from '../../../charts/components/echarts/scatter/scatter-chart.component';
import type { ChartConfig, ChartRow, ChartType } from '../../../charts/components/echarts/chart/theme';

/** Hosts the active ECharts family selected by the model-route handler. */
@Dynamic()
@Component({
  selector: 'app-chart-family',
  standalone: true,
  imports: [DcfBarChartComponent, DcfLineChartComponent, DcfPieChartComponent, DcfScatterChartComponent],
  templateUrl: './chart-family.component.html',
  styleUrl: './chart-family.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppChartFamilyComponent extends DcfBaseDirective {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  /** Handler callbacks populated by the rendering engine for model routes. */
  override readonly handlers = model<Record<string, UIFunctionLike>>({});

  /** Event callbacks populated by the rendering engine for model routes. */
  override readonly events = model<Record<string, UIFunctionLike>>({});
  /** Active concrete chart family. */
  readonly family = model<ChartType>('line');

  /** Rows shared by the active chart. */
  readonly data = model<readonly ChartRow[]>([]);

  /** Active chart configuration. */
  readonly config = model<ChartConfig>({
    xField: 'category',
    yField: 'value',
    seriesField: 'series',
    smooth: true,
    area: false,
  });

  /** Height passed to the active chart. */
  readonly chartHeight = model<number>(360);

  /** Rendering failures from the active chart. */
  readonly chartErrorEvent = output<unknown>();

  /** READ operation keeps the chart configuration form hidden. */
  protected readonly readOperation = OperationKeys.READ;

  /** Forwards rendering failures from the active concrete chart. */
  protected handleChartError(error: unknown): void {
    this.chartErrorEvent.emit(error);
  }
}
