/**
 * @module app/components/chart-controls/chart-controls.component
 * @description Family-aware ECharts option controls for model-driven demos.
 */
import { ChangeDetectionStrategy, Component, model, output, computed, input } from '@angular/core';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { DcfBaseDirective } from 'src/lib/directives';
import { Dynamic } from 'src/lib/engine/decorators';
import type { ChartType } from '../../../charts/components/echarts/chart/theme';
import { appChartControlsTheme } from './theme';
import { DcfCheckboxComponent } from '../../../lib/components/form-elements/checkbox/checkbox.component';

/** Renders only the option switches supported by the active ECharts family. */
@Dynamic()
@Component({
  selector: 'app-chart-controls',
  standalone: true,
  imports: [DcfCheckboxComponent],
  styleUrl: './chart-controls.component.scss',
  template: `
    @if (family() === 'line') {
      <ngx-decaf-checkbox
        [class]="appChartControlsTheme.checkbox"
        label="chartsPage.smooth_label"
        [checked]="smooth()"
        (changeEvent)="smoothChangedEvent.emit($event)"
      />
      <ngx-decaf-checkbox
        [class]="appChartControlsTheme.checkbox"
        label="chartsPage.area_label"
        [checked]="area()"
        (changeEvent)="areaChangedEvent.emit($event)"
      />
    }
    @if (family() === 'bar') {
      <ngx-decaf-checkbox
        class="pb-3"
        label="chartsPage.stack_label"
        [checked]="stack()"
        (changeEvent)="stackChangedEvent.emit($event)"
      />
    }
    <ngx-decaf-checkbox
      [class]="appChartControlsTheme.checkbox"
      label="chartsPage.legend_label"
      [checked]="legend()"
      (changeEvent)="legendChangedEvent.emit($event)"
    />
    <ngx-decaf-checkbox
      [class]="appChartControlsTheme.checkbox"
      label="chartsPage.tooltip_label"
      [checked]="tooltip()"
      (changeEvent)="tooltipChangedEvent.emit($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppChartControlsComponent extends DcfBaseDirective {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  override readonly handlers = model<Record<string, UIFunctionLike>>({});
  override readonly events = model<Record<string, UIFunctionLike>>({});
  readonly family = model<ChartType>('line');
  readonly smooth = model(true);
  readonly area = model(false);
  readonly stack = model(false);
  readonly legend = model(true);
  readonly tooltip = model(true);
  readonly smoothChangedEvent = output<{ value?: unknown }>();
  readonly areaChangedEvent = output<{ value?: unknown }>();
  readonly stackChangedEvent = output<{ value?: unknown }>();
  readonly legendChangedEvent = output<{ value?: unknown }>();
  readonly tooltipChangedEvent = output<{ value?: unknown }>();

  protected readonly appChartControlsTheme = appChartControlsTheme;
}
