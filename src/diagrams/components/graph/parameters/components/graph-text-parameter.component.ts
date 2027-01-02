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
import { DcfInputFieldComponent, DcfTextAreaComponent } from '@decaf-ts/for-angular';
import type { GraphJsonValue, GraphParameterDefinition } from '@decaf-ts/as-graph/shared';
import type {
  GraphParameterFormContext,
  GraphParameterRendererContract,
  GraphParameterValueIssue,
} from '../GraphParameterRendererContract';
import { parameterControlValueOf } from './parameter-control';

/**
 * Schema-driven renderer for `text` parameters: a text input honoring schema constraints.
 * Implements {@link GraphParameterRendererContract}.
 */
/**
 * Text parameter renderer: single-line kit input or kit text area depending on
 * the parameter's declared length.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-text-parameter',
  standalone: true,
  imports: [DcfInputFieldComponent, DcfTextAreaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './graph-text-parameter.component.html',
})
export class GraphTextParameterComponent implements OnChanges, GraphParameterRendererContract {
  @Input({ required: true }) parameter!: GraphParameterDefinition;
  @Input() value: GraphJsonValue | undefined;
  @Input() disabled = false;
  @Input() context: GraphParameterFormContext | undefined;

  @Output() valueChange = new EventEmitter<GraphJsonValue | undefined>();
  @Output() errorChangeEvent = new EventEmitter<GraphParameterValueIssue[]>();

  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  get isMultiline(): boolean {
    return (this.parameter as { multiline?: boolean }).multiline === true;
  }

  get textValue(): string {
    return typeof this.value === 'string'
      ? this.value
      : this.value === undefined || this.value === null
        ? ''
        : String(this.value);
  }

  get placeholder(): string {
    return this.parameter?.placeholder ?? '';
  }

  ngOnChanges(): void {
    this.changeDetectorRef.markForCheck();
  }

  /**
   * Applies a text edit from either a native event or the kit control's
   * `valueChange` string.
   *
   * @param event - Native event or raw emitted text; empty clears the value.
   */
  onTextInput(event: Event | string | undefined): void {
    const raw = parameterControlValueOf(event);
    const next = raw === undefined || raw === null ? '' : String(raw);
    this.changeDetectorRef.markForCheck();
    this.valueChange.emit(next === '' ? undefined : next);
  }
}
