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
import { DcfInputFieldComponent } from '@decaf-ts/for-angular';
import type { GraphJsonValue, GraphParameterDefinition } from '@decaf-ts/as-graph/shared';
import type {
  GraphParameterFormContext,
  GraphParameterRendererContract,
  GraphParameterValueIssue,
} from '../GraphParameterRendererContract';
import { parameterControlValueOf } from './parameter-control';

/**
 * Schema-driven renderer for `number` parameters: a numeric input honoring schema min/max/step.
 * Implements {@link GraphParameterRendererContract}.
 */
/**
 * Number parameter renderer: kit input honoring the parameter's declared
 * integer flag.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-number-parameter',
  standalone: true,
  imports: [DcfInputFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './graph-number-parameter.component.html',
})
export class GraphNumberParameterComponent implements OnChanges, GraphParameterRendererContract {
  @Input({ required: true }) parameter!: GraphParameterDefinition;
  @Input() value: GraphJsonValue | undefined;
  @Input() disabled = false;
  @Input() context: GraphParameterFormContext | undefined;

  @Output() valueChange = new EventEmitter<GraphJsonValue | undefined>();
  @Output() errorChangeEvent = new EventEmitter<GraphParameterValueIssue[]>();

  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  get integer(): boolean {
    return (this.parameter as { integer?: boolean }).integer === true;
  }

  get numberValue(): string {
    return typeof this.value === 'number' ? String(this.value) : '';
  }

  get placeholder(): string {
    return this.parameter?.placeholder ?? '';
  }

  ngOnChanges(): void {
    this.changeDetectorRef.markForCheck();
  }

  /**
   * Applies a numeric edit from either a native event or the kit control's
   * `valueChange` (string for text inputs, number or null for number inputs).
   *
   * @param event - Native event or raw emitted value; empty/invalid clears the value.
   */
  onNumberInput(event: Event | string | number | null | undefined): void {
    const raw = parameterControlValueOf(event);
    const text = raw === undefined || raw === null ? '' : String(raw).trim();
    if (!text) {
      this.valueChange.emit(undefined);
      return;
    }
    const parsed = Number(text);
    this.changeDetectorRef.markForCheck();
    this.valueChange.emit(Number.isFinite(parsed) ? parsed : undefined);
  }
}
