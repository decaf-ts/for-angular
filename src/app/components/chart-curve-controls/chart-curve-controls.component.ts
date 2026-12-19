/**
 * @module app/components/chart-curve-controls/chart-curve-controls.component
 * @description Model-driven curve editor controls.
 */
import { ChangeDetectionStrategy, Component, model, output, computed, input } from '@angular/core';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { DcfBaseDirective } from 'src/lib/directives';
import { Dynamic } from 'src/lib/engine/decorators';
import type { CurveInterpolation } from '../../../charts/components/echarts/curve-editor/curve-interpolation';
import { appChartCurveControlsTheme, INTERPOLATION_OPTIONS } from './theme';
import { DcfBadgeComponent } from '../../../lib/components/badge/badge.component';
import { DcfInputFieldComponent } from '../../../lib/components/form-elements/input-field/input-field.component';
import { DcfSelectComponent } from '../../../lib/components/form-elements/select/select.component';

/** Renders the same interpolation/formula/count row as the charts demo page. */
@Dynamic()
@Component({
  selector: 'app-chart-curve-controls',
  standalone: true,
  imports: [DcfSelectComponent, DcfInputFieldComponent, DcfBadgeComponent],
  template: `
    <div [class]="appChartCurveControlsTheme.row">
      <ngx-decaf-select
        [class]="appChartCurveControlsTheme.interpolation"
        label="chartsPage.interpolation_label"
        [options]="interpolationOptions"
        [translatable]="true"
        [value]="interpolation()"
        (valueChange)="interpolationChangedEvent.emit($event)"
      />
      <ngx-decaf-input
        [class]="appChartCurveControlsTheme.formula"
        label="chartsPage.formula_label"
        placeholder="chartsPage.formula_placeholder"
        for="charts-model-formula"
        [value]="formula()"
        (inputEvent)="formulaInputEvent.emit($event)"
      />
      <ngx-decaf-badge
        [class]="appChartCurveControlsTheme.pointsCount"
        color="light"
        size="small"
        [content]="pointsCount()"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppChartCurveControlsComponent extends DcfBaseDirective {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  override readonly handlers = model<Record<string, UIFunctionLike>>({});
  override readonly events = model<Record<string, UIFunctionLike>>({});
  readonly interpolation = model<CurveInterpolation>('monotonic');
  readonly formula = model('');
  readonly pointsCount = model('5 control points');
  readonly interpolationChangedEvent = output<{ value?: unknown }>();
  readonly formulaInputEvent = output<{ value?: unknown }>();
  protected readonly appChartCurveControlsTheme = appChartCurveControlsTheme;
  protected readonly interpolationOptions = INTERPOLATION_OPTIONS;
}
