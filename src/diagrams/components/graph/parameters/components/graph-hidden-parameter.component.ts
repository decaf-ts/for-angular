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
import type { GraphJsonValue, GraphParameterDefinition } from '@decaf-ts/as-graph/shared';
import type {
  GraphParameterFormContext,
  GraphParameterRendererContract,
  GraphParameterValueIssue,
} from '../GraphParameterRendererContract';

/**
 * Schema-driven renderer for `hidden` parameters: non-visual, preserves the stored value verbatim.
 * Implements {@link GraphParameterRendererContract}.
 */
/**
 * Hidden parameter renderer: renders nothing; the parameter's value is managed
 * outside the form (defaults, injected context).
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-hidden-parameter',
  standalone: true,
  template: '',
})
export class GraphHiddenParameterComponent implements OnChanges, GraphParameterRendererContract {
  @Input({ required: true }) parameter!: GraphParameterDefinition;
  @Input() value: GraphJsonValue | undefined;
  @Input() disabled = false;
  @Input() context: GraphParameterFormContext | undefined;
  @Output() valueChange = new EventEmitter<GraphJsonValue | undefined>();
  @Output() errorChangeEvent = new EventEmitter<GraphParameterValueIssue[]>();

  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  ngOnChanges(): void {
    this.changeDetectorRef.markForCheck();
  }
}
