import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  inject,
} from '@angular/core';
import {
  DcfInputFieldComponent,
  DcfMultiSelectComponent,
  DcfSelectComponent,
} from '@decaf-ts/for-angular';
import type { SelectOption } from '@decaf-ts/for-angular';
import type {
  GraphJsonValue,
  GraphJsonPrimitive,
  GraphParameterDefinition,
  GraphParameterOption,
} from '@decaf-ts/as-graph/shared';
import { isGraphJsonPrimitive, isGraphParameterOption, isGraphParameterOptionArray } from '@decaf-ts/as-graph/shared';
import type {
  GraphParameterFormContext,
  GraphParameterRendererContract,
  GraphParameterValueIssue,
} from '../GraphParameterRendererContract';
import { parameterControlValueOf } from './parameter-control';

/**
 * Schema-driven renderer for `options` parameters: a select whose options may load dynamically via `loadOptionsMethod`.
 * Implements {@link GraphParameterRendererContract}.
 */
let optionsParameterCounter = 0;

/**
 * Options parameter renderer: single- or multi-select from the parameter's
 * declared option list on the kit select controls.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-options-parameter',
  standalone: true,
  imports: [DcfSelectComponent, DcfMultiSelectComponent, DcfInputFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './graph-options-parameter.component.html',
})
export class GraphOptionsParameterComponent implements OnChanges, OnDestroy, GraphParameterRendererContract {
  /** Per-instance id prefix for the multi-select accessible label. */
  readonly selectId = `graph-option-multi-${(optionsParameterCounter += 1)}`;

  @Input({ required: true }) parameter!: GraphParameterDefinition;
  @Input() value: GraphJsonValue | undefined;
  @Input() disabled = false;
  @Input() context: GraphParameterFormContext | undefined;

  @Output() valueChange = new EventEmitter<GraphJsonValue | undefined>();
  @Output() errorChangeEvent = new EventEmitter<GraphParameterValueIssue[]>();

  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly _resolvedOptions: GraphParameterOption[] = [];
  private dynamicLoadToken = 0;

  get isMultiple(): boolean {
    return (this.parameter as { multiple?: boolean }).multiple === true;
  }

  get placeholder(): string {
    return this.parameter?.placeholder ?? '';
  }

  get options(): GraphParameterOption[] {
    const definition = this.parameter as { options?: unknown; loadOptionsMethod?: string };
    if (definition.options && isGraphParameterOptionArray(definition.options)) {
      return definition.options;
    }
    return this._resolvedOptions;
  }

  /**
   * Options shaped for the kit select controls: each declared option maps to a
   * numeric index so any JSON primitive value (including booleans and null) round-trips.
   */
  get selectOptions(): SelectOption[] {
    return this.options.map((entry, index) => ({ value: index, text: entry.label }));
  }

  /** Selected index of the single-select control, or `undefined` when unset/unmatched. */
  get selectedIndex(): number | undefined {
    const value = this.selected();
    if (value === undefined || Array.isArray(value)) return undefined;
    const index = this.options.findIndex((entry) => Object.is(entry.value, value));
    return index >= 0 ? index : undefined;
  }

  /** Selected indices of the multi-select control. */
  get selectedIndexes(): number[] {
    const value = this.selected();
    if (!Array.isArray(value)) return [];
    return this.options
      .map((entry, index) => (value.some((candidate) => Object.is(candidate, entry.value)) ? index : -1))
      .filter((index) => index >= 0);
  }

  isStaticOrResolved(): boolean {
    const definition = this.parameter as { options?: unknown; loadOptionsMethod?: string };
    if (definition.loadOptionsMethod) return this.options.length > 0;
    return true;
  }

  selected(): GraphJsonPrimitive | GraphJsonPrimitive[] | undefined {
    if (this.isMultiple) {
      return Array.isArray(this.value)
        ? (this.value.filter((entry) => isGraphJsonPrimitive(entry)) as GraphJsonPrimitive[])
        : undefined;
    }
    return isGraphJsonPrimitive(this.value) ? this.value : undefined;
  }

  ngOnChanges(changes: { parameter?: unknown; context?: unknown }): void {
    const definition = this.parameter as { loadOptionsMethod?: string };
    const contextChanged = 'context' in changes && !!changes['context'];
    if (definition.loadOptionsMethod && (contextChanged || !this._resolvedOptions.length)) {
      void this.loadDynamicOptions();
    }
    this.changeDetectorRef.markForCheck();
  }

  ngOnDestroy(): void {
    this.dynamicLoadToken += 1;
  }

  /**
   * Emits a selection from either a native event or a raw emitted value,
   * filtering multi-selects to JSON primitives.
   *
   * @param event - Native event or raw emitted selection value.
   */
  onSelectChange(event: Event | string | unknown[] | undefined): void {
    this.emitSelection(parameterControlValueOf(event));
  }

  /**
   * Applies the index selected in the single-select kit control.
   *
   * @param index - Selected option index emitted by `ngx-decaf-select`.
   */
  onSelectIndexChange(index: unknown): void {
    const numeric = Number(index);
    const entry = Number.isInteger(numeric) ? this.options[numeric] : undefined;
    this.emitSelection(entry ? entry.value : undefined);
  }

  /**
   * Applies the selected indices emitted by the multi-select kit control.
   *
   * @param indexes - Selected option indices emitted by `ngx-decaf-multi-select`.
   */
  onMultiSelectIndicesChange(indexes: unknown): void {
    const list = Array.isArray(indexes)
      ? indexes.map((index) => this.options[Number(index)]?.value)
      : [];
    this.emitSelection(list);
  }

  /**
   * Normalizes and emits a raw selection value.
   *
   * @param raw - Raw value selected by the user.
   */
  private emitSelection(raw: unknown): void {
    if (this.isMultiple) {
      const list = Array.isArray(raw) ? (raw as unknown[]) : [];
      this.changeDetectorRef.markForCheck();
      this.valueChange.emit(list.filter((entry) => isGraphJsonPrimitive(entry)) as GraphJsonValue[]);
      return;
    }
    this.changeDetectorRef.markForCheck();
    this.valueChange.emit(isGraphJsonPrimitive(raw) ? raw : undefined);
  }

  private async loadDynamicOptions(): Promise<void> {
    const definition = this.parameter as { loadOptionsMethod?: string } | undefined;
    const loadOptions = this.context?.loadOptions;
    if (!definition?.loadOptionsMethod || !loadOptions) return;

    const token = (this.dynamicLoadToken += 1);
    const node = this.context?.node;
    const response = await loadOptions(this.parameter, {
      method: definition.loadOptionsMethod,
      nodeId: node?.id ?? '',
    });
    if (token !== this.dynamicLoadToken) return;

    this._resolvedOptions.length = 0;
    if (Array.isArray(response)) {
      for (const entry of response) {
        if (isGraphParameterOption(entry)) {
          this._resolvedOptions.push(entry);
        } else if (isGraphJsonPrimitive(entry)) {
          this._resolvedOptions.push({ label: String(entry), value: entry });
        }
      }
    }
    this.changeDetectorRef.markForCheck();
  }
}
