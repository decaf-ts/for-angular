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
import { DcfSelectComponent } from '@decaf-ts/for-angular';
import type { SelectOption } from '@decaf-ts/for-angular';
import type { GraphCredentialReference, GraphJsonValue, GraphParameterDefinition } from '@decaf-ts/as-graph/shared';
import type {
  GraphParameterFormContext,
  GraphParameterRendererContract,
  GraphParameterValueIssue,
} from '../GraphParameterRendererContract';
import { parameterControlValueOf } from './parameter-control';

/**
 * Schema-driven renderer for `credential` parameters: a select over the credential references authorized in the form context.
 * Implements {@link GraphParameterRendererContract}.
 */
/**
 * Credential parameter renderer: selects a stored credential reference for the
 * parameter on the kit select instead of accepting a raw secret value.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-credential-parameter',
  standalone: true,
  imports: [DcfSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './graph-credential-parameter.component.html',
})
export class GraphCredentialParameterComponent implements OnChanges, GraphParameterRendererContract {
  @Input({ required: true }) parameter!: GraphParameterDefinition;
  @Input() value: GraphJsonValue | undefined;
  @Input() disabled = false;
  @Input() context: GraphParameterFormContext | undefined;

  @Output() valueChange = new EventEmitter<GraphJsonValue | undefined>();
  @Output() errorChangeEvent = new EventEmitter<GraphParameterValueIssue[]>();

  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  get credentialOptions(): GraphCredentialReference[] {
    const options = this.context?.credentialOptions ?? [];
    return options.filter((reference) => reference.credentialType === this.credentialType);
  }

  /** Authorized credentials (and the unset option) shaped for `ngx-decaf-select`. */
  get credentialSelectOptions(): SelectOption[] {
    return [
      { value: '', text: 'Unset' },
      ...this.credentialOptions.map((reference) => ({
        value: reference.credentialId,
        text: reference.credentialId,
      })),
    ];
  }

  get credentialType(): string {
    return (this.parameter as { credentialType?: string }).credentialType ?? '';
  }

  get credentialId(): string {
    const value = this.value;
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return '';
    return typeof (value as Record<string, unknown>)['credentialId'] === 'string'
      ? ((value as Record<string, unknown>)['credentialId'] as string)
      : '';
  }

  ngOnChanges(): void {
    this.changeDetectorRef.markForCheck();
  }

  /**
   * Applies a credential selection from either a native event or the kit select's
   * emitted value.
   *
   * @param event - Native event or raw credential id; empty clears the reference.
   */
  onCredentialChange(event: Event | string | undefined): void {
    const credentialId = parameterControlValueOf(event);
    const next =
      typeof credentialId === 'string' && credentialId
        ? { credentialId, credentialType: this.credentialType }
        : undefined;
    this.changeDetectorRef.markForCheck();
    this.valueChange.emit(next);
  }
}
