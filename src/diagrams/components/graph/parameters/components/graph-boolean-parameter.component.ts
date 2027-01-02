import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  inject,
} from '@angular/core';
import { DcfCheckboxComponent } from '@decaf-ts/for-angular';
import type { GraphJsonValue, GraphParameterDefinition } from '@decaf-ts/as-graph/shared';
import type {
  GraphParameterFormContext,
  GraphParameterRendererContract,
  GraphParameterValueIssue,
} from '../GraphParameterRendererContract';

/**
 * Schema-driven renderer for `boolean` parameters: an Ionic checkbox bound to the parameter value.
 * Implements {@link GraphParameterRendererContract}.
 */
/**
 * Boolean parameter renderer: a kit checkbox bound to the parameter's current
 * value, part of the pluggable parameter-renderer registry.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-boolean-parameter',
  standalone: true,
  imports: [DcfCheckboxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './graph-boolean-parameter.component.html',
})
export class GraphBooleanParameterComponent implements OnChanges, GraphParameterRendererContract {
  @Input({ required: true }) parameter!: GraphParameterDefinition;
  @Input() value: GraphJsonValue | undefined;
  @Input() disabled = false;
  @Input() context: GraphParameterFormContext | undefined;

  @Output() valueChange = new EventEmitter<GraphJsonValue | undefined>();
  @Output() errorChangeEvent = new EventEmitter<GraphParameterValueIssue[]>();

  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  get booleanValue(): boolean {
    return this.value === true;
  }

  ngOnChanges(): void {
    this.changeDetectorRef.markForCheck();
  }

  /**
   * Applies a checkbox toggle from either a native event (`target.checked`), the
   * kit checkbox `changeEvent` detail (`{ value: 'true' | 'false' }`), or a raw boolean.
   *
   * @param event - Native event, kit checkbox detail, or boolean value.
   */
  onCheckedChanged(event: Event | { value?: unknown } | boolean): void {
    const detail = event as { value?: unknown; target?: { checked?: boolean } };
    const checked =
      typeof event === 'boolean'
        ? event
        : detail?.value !== undefined
          ? detail.value === 'true' || detail.value === true
          : !!detail?.target?.checked;
    this.valueChange.emit(checked);
  }
}
