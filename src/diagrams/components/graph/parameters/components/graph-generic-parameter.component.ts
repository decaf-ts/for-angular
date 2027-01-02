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

/** Generic fallback renderer used when a manifest parameter type has no registered
 *  frontend component. Keeps the value a JSON string so complex values stay editable. */
/**
 * Fallback schema-driven renderer for parameter types without a dedicated component.
 * Implements {@link GraphParameterRendererContract}.
 */
/**
 * Fallback parameter renderer used when no schema-specific renderer is
 * registered for a parameter's type. Built on the kit standard: kit input and
 * text area, with no component stylesheet.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-generic-parameter',
  standalone: true,
  imports: [DcfInputFieldComponent, DcfTextAreaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './graph-generic-parameter.component.html',
})
export class GraphGenericParameterComponent implements OnChanges, GraphParameterRendererContract {
  @Input({ required: true }) parameter!: GraphParameterDefinition;
  @Input() value: GraphJsonValue | undefined;
  @Input() disabled = false;
  @Input() context: GraphParameterFormContext | undefined;

  @Output() valueChange = new EventEmitter<GraphJsonValue | undefined>();
  @Output() errorChangeEvent = new EventEmitter<GraphParameterValueIssue[]>();

  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  get isStructured(): boolean {
    return (
      typeof this.value === 'object' ||
      (this.value !== undefined && this.value !== null && typeof this.value !== 'string')
    );
  }

  get textValue(): string {
    if (typeof this.value === 'string') return this.value;
    if (this.value === undefined || this.value === null) return '';
    return JSON.stringify(this.value, null, 2);
  }

  get placeholder(): string {
    return this.parameter?.placeholder ?? '';
  }

  ngOnChanges(): void {
    this.changeDetectorRef.markForCheck();
  }

  /**
   * Applies a generic edit from either a native event or the kit control's
   * `valueChange` string.
   *
   * @param event - Native event or raw emitted text; empty clears the value.
   */
  onTextInput(event: Event | string | undefined): void {
    const value = parameterControlValueOf(event);
    const raw = (value === undefined || value === null ? '' : String(value)).trim();
    this.changeDetectorRef.markForCheck();
    this.valueChange.emit(raw === '' ? undefined : raw);
  }
}
