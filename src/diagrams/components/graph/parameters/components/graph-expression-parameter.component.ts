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
 * Schema-driven renderer for `expression` parameters: expression-aware text editing of a value-reference expression.
 * Implements {@link GraphParameterRendererContract}.
 */
/**
 * Expression parameter renderer: raw expression text editing in a kit input.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-expression-parameter',
  standalone: true,
  imports: [DcfInputFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './graph-expression-parameter.component.html',
})
export class GraphExpressionParameterComponent implements OnChanges, GraphParameterRendererContract {
  @Input({ required: true }) parameter!: GraphParameterDefinition;
  @Input() value: GraphJsonValue | undefined;
  @Input() disabled = false;
  @Input() context: GraphParameterFormContext | undefined;

  @Output() valueChange = new EventEmitter<GraphJsonValue | undefined>();
  @Output() errorChangeEvent = new EventEmitter<GraphParameterValueIssue[]>();

  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  get expression(): string {
    return typeof this.value === 'string' ? this.value : '';
  }

  get placeholder(): string {
    return this.parameter?.placeholder ?? '';
  }

  ngOnChanges(): void {
    this.changeDetectorRef.markForCheck();
  }

  /**
   * Applies an expression edit from either a native event or the kit input's
   * `valueChange` string.
   *
   * @param event - Native event or raw emitted expression; empty clears the value.
   */
  onExpressionInput(event: Event | string | undefined): void {
    const raw = parameterControlValueOf(event);
    const next = (raw === undefined || raw === null ? '' : String(raw)).trim();
    this.changeDetectorRef.markForCheck();
    this.valueChange.emit(next === '' ? undefined : next);
  }
}
