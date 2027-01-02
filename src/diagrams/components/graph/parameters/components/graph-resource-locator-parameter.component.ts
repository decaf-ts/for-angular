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
import { DcfInputFieldComponent, DcfSelectComponent } from '@decaf-ts/for-angular';
import type { SelectOption } from '@decaf-ts/for-angular';
import type { GraphJsonValue, GraphParameterDefinition } from '@decaf-ts/as-graph/shared';
import type {
  GraphParameterFormContext,
  GraphParameterRendererContract,
  GraphParameterValueIssue,
} from '../GraphParameterRendererContract';
import type { IGraphParameterTheme } from './theme';
import { graphParameterTheme } from './theme';
import { parameterControlValueOf } from './parameter-control';

/**
 * Schema-driven renderer for `resourceLocator` parameters: a mode-specific resource reference input.
 * Implements {@link GraphParameterRendererContract}.
 */
/**
 * Resource-locator parameter renderer: edits the mode (url/id/binary/…) plus
 * the mode's value for n8n-style resource locators on kit controls.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-resource-locator-parameter',
  standalone: true,
  imports: [DcfSelectComponent, DcfInputFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './graph-resource-locator-parameter.component.html',
})
export class GraphResourceLocatorParameterComponent implements OnChanges, GraphParameterRendererContract {
  /** Tailwind class map of the parameter renderers (`theme.ts`). */
  protected readonly theme: IGraphParameterTheme = graphParameterTheme;

  @Input({ required: true }) parameter!: GraphParameterDefinition;
  @Input() value: GraphJsonValue | undefined;
  @Input() disabled = false;
  @Input() context: GraphParameterFormContext | undefined;

  @Output() valueChange = new EventEmitter<GraphJsonValue | undefined>();
  @Output() errorChangeEvent = new EventEmitter<GraphParameterValueIssue[]>();

  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  get locatorValue(): Record<string, GraphJsonValue> | undefined {
    return typeof this.value === 'object' && this.value !== null && !Array.isArray(this.value)
      ? (this.value as Record<string, GraphJsonValue>)
      : undefined;
  }

  get mode(): 'list' | 'dynamic' {
    return this.locatorValue?.['mode'] === 'dynamic' ? 'dynamic' : 'list';
  }

  get locatorText(): string {
    const value = this.locatorValue?.['value'];
    return typeof value === 'string' ? value : value === undefined || value === null ? '' : String(value);
  }

  get locatorModes(): ('list' | 'dynamic')[] {
    return (this.parameter as { modes?: ('list' | 'dynamic')[] }).modes ?? ['list'];
  }

  /** Locator modes shaped for `ngx-decaf-select`. */
  get modeSelectOptions(): SelectOption[] {
    return this.locatorModes.map((mode) => ({ value: mode, text: mode }));
  }

  get placeholder(): string {
    return this.parameter?.placeholder ?? '';
  }

  ngOnChanges(): void {
    this.changeDetectorRef.markForCheck();
  }

  /**
   * Applies a locator mode change from either a native event or the kit select's
   * emitted value, preserving the current value.
   *
   * @param event - Native event or raw mode value.
   */
  onModeChange(event: Event | string | undefined): void {
    const mode = parameterControlValueOf(event) === 'dynamic' ? 'dynamic' : 'list';
    const record: Record<string, GraphJsonValue> = { ...(this.locatorValue ?? {}), mode };
    if (!this.locatorText) {
      delete record['value'];
    }
    this.changeDetectorRef.markForCheck();
    this.valueChange.emit(record);
  }

  /**
   * Applies a locator value edit from either a native event or the kit input's
   * `valueChange` string, trimming it and dropping an empty value.
   *
   * @param event - Native event or raw emitted text.
   */
  onValuesChanged(event: Event | string | undefined): void {
    const raw = parameterControlValueOf(event);
    const text = (raw === undefined || raw === null ? '' : String(raw)).trim();
    const record: Record<string, GraphJsonValue> = { ...(this.locatorValue ?? {}), mode: this.mode };
    if (text) {
      record['value'] = text;
    } else {
      delete record['value'];
    }
    this.changeDetectorRef.markForCheck();
    this.valueChange.emit(record);
  }
}
