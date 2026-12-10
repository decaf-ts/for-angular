/**
 * @module app/pages/charts/charts.page
 * @description Charts demo page for the ECharts chart families, the ApexCharts bar chart and the curve editor.
 * @summary Hosts an editable demo dataset that feeds one ECharts chart (line, bar, pie or scatter) and the
 * ApexCharts bar chart with the same rows, plus a curve editor with interpolation and formula controls.
 */
import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import {
  CHART_TYPES,
  DcfApexBarChartComponent,
  DcfBarChartComponent,
  DcfCurveEditorComponent,
  DcfLineChartComponent,
  DcfPieChartComponent,
  DcfScatterChartComponent,
} from '../../../charts/public-api';
import type {
  BarChartConfig,
  ChartConfig,
  ChartRow,
  ChartType,
  CurveInterpolation,
  CurvePoint,
} from '../../../charts/public-api';
import { DcfBadgeComponent } from '../../../lib/components/badge/badge.component';
import { DcfButtonComponent } from '../../../lib/components/button/button.component';
import {
  DcfCardDescriptionComponent,
  DcfCardComponent,
  DcfCardTitleComponent,
} from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfCheckboxComponent } from '../../../lib/components/form-elements/checkbox/checkbox.component';
import { DcfInputFieldComponent } from '../../../lib/components/form-elements/input-field/input-field.component';
import { DcfSelectComponent } from '../../../lib/components/form-elements/select/select.component';
import { DcfIconComponent } from '../../../lib/components/icon/icon.component';
import type { InputInputEventDetail } from '../../../lib/directives/form-field/form-field.directive';

/** Editable column of the demo dataset table. */
interface DemoChartColumn {
  /** Row property edited by the column. */
  readonly key: 'category' | 'value' | 'weight' | 'series';
  /** Translation key of the column header and of the accessible name of its inputs. */
  readonly labelKey: string;
  /** Native input type of the column cells. */
  readonly type: 'text' | 'number';
}

/** Row of the demo dataset. */
interface DemoChartRow {
  category: string;
  value: number;
  weight: number;
  series: string;
}

const COLUMNS: DemoChartColumn[] = [
  { key: 'category', labelKey: 'chartsPage.column_category', type: 'text' },
  { key: 'value', labelKey: 'chartsPage.column_value', type: 'number' },
  { key: 'weight', labelKey: 'chartsPage.column_weight', type: 'number' },
  { key: 'series', labelKey: 'chartsPage.column_series', type: 'text' },
];

const INITIAL_ROWS: DemoChartRow[] = [
  { category: 'Week 1', value: 18, weight: 4, series: 'Revenue' },
  { category: 'Week 2', value: 26, weight: 6, series: 'Revenue' },
  { category: 'Week 3', value: 21, weight: 5, series: 'Revenue' },
  { category: 'Week 4', value: 34, weight: 8, series: 'Revenue' },
  { category: 'Week 5', value: 30, weight: 7, series: 'Revenue' },
];

const INITIAL_POINTS: CurvePoint[] = [
  { x: 0, y: 0 },
  { x: 0.25, y: 0.15 },
  { x: 0.5, y: 0.6 },
  { x: 0.75, y: 0.85 },
  { x: 1, y: 1 },
];

/** Family shown until another one is picked, and again when the family selector is emptied. */
const DEFAULT_FAMILY: ChartType = 'line';

/** Interpolation applied until another one is picked, and again when its selector is emptied. */
const DEFAULT_INTERPOLATION: CurveInterpolation = 'monotonic';

/** Whether a selector value names a chart family. */
function isChartFamily(value: unknown): value is ChartType {
  return CHART_TYPES.some((type) => type === value);
}

/** Whether a selector value names a curve interpolation. */
function isCurveInterpolation(value: unknown): value is CurveInterpolation {
  return value === 'linear' || value === 'monotonic';
}

/** Charts demo page. */
@Component({
  selector: 'app-charts',
  templateUrl: './charts.page.html',
  styleUrl: './charts.page.scss',
  imports: [
    IonContent,
    TranslatePipe,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfCardDescriptionComponent,
    DcfSelectComponent,
    DcfCheckboxComponent,
    DcfInputFieldComponent,
    DcfButtonComponent,
    DcfBadgeComponent,
    DcfIconComponent,
    DcfLineChartComponent,
    DcfBarChartComponent,
    DcfPieChartComponent,
    DcfScatterChartComponent,
    DcfApexBarChartComponent,
    DcfCurveEditorComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartsPage {
  /** Operation handed to every hosted chart: the charts render without their configuration form. */
  protected readonly readOperation = OperationKeys.READ;

  /** Editable columns of the dataset table, in display order. */
  protected readonly columns = COLUMNS;

  /** Chart families offered by the family selector. */
  protected readonly familyOptions = CHART_TYPES.map((type) => ({
    value: type,
    text: `chartsPage.type_${type}`,
  }));

  /** Interpolation strategies offered by the curve editor selector. */
  protected readonly interpolationOptions = [
    { value: 'monotonic', text: 'chartsPage.interpolation_monotonic' },
    { value: 'linear', text: 'chartsPage.interpolation_linear' },
  ];

  /** Shared `[min, max]` domain of the curve editor axes; a constant so the editor is not re-rendered per change detection. */
  protected readonly unitRange: [number, number] = [0, 1];

  /** Chart family rendered by the ECharts chart. */
  protected readonly family = signal<ChartType>(DEFAULT_FAMILY);

  /** Editable rows backing every chart of the page. */
  protected readonly rows = signal<DemoChartRow[]>(INITIAL_ROWS);

  /** Whether the line chart joins the points with a monotone cubic curve. */
  protected readonly smooth = signal(true);

  /** Whether the line chart fills the area under the line. */
  protected readonly area = signal(false);

  /** Whether the bar charts stack their series. */
  protected readonly stack = signal(false);

  /** Whether the charts render their legend. */
  protected readonly legend = signal(true);

  /** Whether the charts render their tooltip. */
  protected readonly tooltip = signal(true);

  /** Control points of the curve editor. */
  protected readonly points = signal<CurvePoint[]>(INITIAL_POINTS);

  /** LaTeX formula of the curve editor. */
  protected readonly formula = signal('');

  /** Interpolation applied to the curve editor points. */
  protected readonly interpolation = signal<CurveInterpolation>(DEFAULT_INTERPOLATION);

  /** Latest rendering failure reported by the ECharts chart. */
  protected readonly chartError = signal<unknown>(null);

  /** Latest rendering failure reported by the ApexCharts chart. */
  protected readonly apexChartError = signal<unknown>(null);

  private readonly familySelect = viewChild.required<DcfSelectComponent>('familySelect');

  private readonly interpolationSelect = viewChild.required<DcfSelectComponent>('interpolationSelect');

  /** Rows handed to the charts. */
  protected readonly chartData = computed<ChartRow[]>(() => this.rows() as unknown as ChartRow[]);

  /** Configuration rebuilt for the selected ECharts family. It carries no title: the section heading labels the
   * chart, and the kit would draw a canvas title over the legend. */
  protected readonly chartConfig = computed<ChartConfig>(() => {
    const common = {
      seriesField: 'series',
      legend: this.legend(),
      tooltip: this.tooltip(),
    };
    switch (this.family()) {
      case 'bar':
        return {
          ...common,
          xField: 'category',
          yField: 'value',
          stack: this.stack(),
          horizontal: false,
        };
      case 'pie':
        return {
          nameField: 'category',
          valueField: 'value',
          radius: '62%',
          legend: this.legend(),
          tooltip: this.tooltip(),
        };
      case 'scatter':
        return {
          ...common,
          xField: 'value',
          yField: 'weight',
          symbolSize: 14,
        };
      case 'line':
      default:
        return {
          ...common,
          xField: 'category',
          yField: 'value',
          smooth: this.smooth(),
          area: this.area(),
        };
    }
  });

  /** Configuration of the ApexCharts bar chart: the same rows mapped like the ECharts bar family. */
  protected readonly apexConfig = computed<BarChartConfig>(() => ({
    xField: 'category',
    yField: 'value',
    seriesField: 'series',
    stack: this.stack(),
    horizontal: false,
    legend: this.legend(),
    tooltip: this.tooltip(),
  }));

  /** DOM id shared by one dataset input and its visually hidden label. */
  protected cellId(column: DemoChartColumn, rowIndex: number): string {
    return `charts-${column.key}-${rowIndex}`;
  }

  /** Applies the family picked in the family selector. The kit clear button empties the selector without emitting
   * a change event: the page then falls back to the default family and selects it again, so the selector never shows
   * an empty value while a chart is rendered. */
  protected handleFamilyValue(value: unknown): void {
    const family = isChartFamily(value) ? value : DEFAULT_FAMILY;
    this.family.set(family);
    if (family !== value) this.familySelect().handleSelect(family);
  }

  /** Applies the interpolation picked in its selector, restoring the default when the selector is emptied. */
  protected handleInterpolationValue(value: unknown): void {
    const interpolation = isCurveInterpolation(value) ? value : DEFAULT_INTERPOLATION;
    this.interpolation.set(interpolation);
    if (interpolation !== value) this.interpolationSelect().handleSelect(interpolation);
  }

  /** Stores one dataset cell edit; numeric cells coerce anything that is not a finite number to zero. */
  protected handleCellInput(index: number, column: DemoChartColumn, event: InputInputEventDetail): void {
    const raw = event.value ?? '';
    this.patchRow(index, { [column.key]: column.type === 'number' ? this.numberOf(raw) : raw });
  }

  /** Appends an empty row to the dataset. */
  protected handleAddRow(): void {
    const index = this.rows().length + 1;
    this.rows.update((rows) => [...rows, { category: `Week ${index}`, value: 0, weight: 0, series: 'Revenue' }]);
  }

  /** Removes one dataset row. */
  protected handleRemoveRow(index: number): void {
    this.rows.update((rows) => rows.filter((_, current) => current !== index));
  }

  /** Stores the formula typed for the curve editor. */
  protected handleFormulaInput(event: InputInputEventDetail): void {
    this.formula.set(event.value ?? '');
  }

  /** Records a rendering failure of the ECharts chart. */
  protected handleChartError(error: unknown): void {
    this.chartError.set(error);
  }

  /** Records a rendering failure of the ApexCharts chart. */
  protected handleApexChartError(error: unknown): void {
    this.apexChartError.set(error);
  }

  /** Replaces the given properties of one dataset row. */
  private patchRow(index: number, patch: Record<string, string | number>): void {
    this.rows.update((rows) => rows.map((row, current) => (current === index ? { ...row, ...patch } : row)));
  }

  /** Parses a cell value, falling back to zero instead of NaN. */
  private numberOf(value: string): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
}
