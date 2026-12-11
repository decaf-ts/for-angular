/**
 * @module lib/components/form-elements/range
 * @description Native range slider form element.
 * @summary Exposes {@link DcfRangeComponent}, a signal-driven slider extending
 * {@link DcfFormSelectorFieldDirective} with a native accessible range input.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfFormSelectorFieldDirective } from '../../../directives/form-selector-field/form-selector-field.directive';
import { Dynamic } from '../../../engine/decorators';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import type { IRangeTheme, RangeSize } from './theme';
import { rangeTheme } from './theme';

/**
 * @description Standalone native range slider.
 * @summary Provides a two-way number model with min, max, and step constraints, accessible label
 * association, and the standard form input/change events.
 * @class DcfRangeComponent
 * @example
 * ```html
 * <ngx-decaf-range label="Volume" [min]="0" [max]="100" [(value)]="volume" />
 * ```
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-range',
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe, DcfFieldErrorComponent, DcfLabelComponent],
  templateUrl: './range.component.html',
  styleUrl: './range.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfRangeComponent extends DcfFormSelectorFieldDirective {
  /**
   * @description Whether the slider is rendered inside a CRUD field wrapper.
   * @summary Defers error message rendering to the wrapper when present, while retaining the
   * slider's own ARIA error state.
   * @memberOf DcfRangeComponent
   */
  protected readonly inCrudField = Boolean(inject(DCF_CRUD_FIELD_HOST, { optional: true }));

  /**
   * @description Template class slots for the range track.
   * @summary Holds the immutable size and disabled class maps rendered by the template.
   * @type {IRangeTheme}
   * @memberOf DcfRangeComponent
   */
  protected override get theme(): IRangeTheme {
    return rangeTheme;
  }

  /**
   * @description Current numeric slider value.
   * @summary Supports two-way binding and dynamic model handlers; defaults to the minimum range value.
   * @type {number}
   * @memberOf DcfRangeComponent
   */
  // @ts-expect-error Base ModelSignal<unknown> is invariant; this component intentionally narrows it to number.
  override value = model<number>(0);

  /**
   * @description Inclusive lower bound for the slider.
   * @summary Sets the native input's `min` attribute.
   * @type {number}
   * @memberOf DcfRangeComponent
   */
  // @ts-expect-error The inherited form-field min is string; the range API accepts numeric constraints.
  override min = input<number, number | string>(0, { transform: (value) => Number(value) });

  /**
   * @description Inclusive upper bound for the slider.
   * @summary Sets the native input's `max` attribute.
   * @type {number}
   * @memberOf DcfRangeComponent
   */
  // @ts-expect-error The inherited form-field max is string; the range API accepts numeric constraints.
  override max = input<number, number | string>(100, { transform: (value) => Number(value) });

  /**
   * @description Increment between selectable values.
   * @summary Sets the native input's `step` attribute.
   * @type {number}
   * @memberOf DcfRangeComponent
   */
  override step = input<number | undefined>(1);

  /**
   * @description Visual size of the slider track.
   * @summary Uses the small/default/large size vocabulary.
   * @type {RangeSize}
   * @memberOf DcfRangeComponent
   */
  size = input<RangeSize>('default');

  /**
   * @description Whether user interaction with the slider is disabled.
   * @summary Forwards disabled state to the native input and its muted track styling.
   * @type {boolean}
   * @memberOf DcfRangeComponent
   */
  override disabled = input(false);

  /**
   * @description Whether the live value readout is rendered below the track.
   * @summary Pairs with {@link valueSuffix}: the readout mirrors the model on every input event.
   * @type {boolean}
   * @memberOf DcfRangeComponent
   */
  showValue = input(false);

  /**
   * @description Suffix rendered right after the value in the live readout.
   * @summary Caller-supplied unit or symbol (e.g. `'×'`); rendered verbatim, never translated.
   * @type {string}
   * @memberOf DcfRangeComponent
   */
  valueSuffix = input('');

  /**
   * @description Filled portion of the track, as a percentage of the value range.
   * @summary Drives the `--dcf-range-fill` custom property painted by the stylesheet gradient:
   * the track is covered with the primary color up to the thumb and stays neutral after it.
   * A disabled range keeps the neutral track (no fill).
   * @return {string} A CSS percentage length (e.g. `'35%'`).
   * @memberOf DcfRangeComponent
   */
  protected readonly fillPercent = computed(() => {
    if (this.disabled()) return '0%';
    const min = this.min();
    const span = this.max() - min;
    if (!Number.isFinite(span) || span <= 0) return '0%';
    const percent = ((this.value() - min) / span) * 100;
    return `${Math.min(100, Math.max(0, percent))}%`;
  });

  /**
   * @description Resolves the native input's track classes for its current size and state.
   * @summary Uses one background and cursor state at a time so disabled utilities cannot be
   * overridden by the enabled track classes.
   * @return {string} The complete range input class string.
   * @memberOf DcfRangeComponent
   */
  override get elementClass(): string {
    const stateClasses = this.disabled() ? rangeTheme.disabled : 'cursor-pointer bg-gray-200 dark:bg-gray-700';
    return `dcf-range-input w-full appearance-none rounded-full ${rangeTheme.size[this.size()]} ${stateClasses} ${rangeTheme.focus} ${this.className()}`.trim();
  }

  /**
   * @description Updates the model and emits the standard input event.
   * @summary Reads the native numeric value, synchronizes an attached form control, and marks it
   * dirty before emitting the input detail.
   * @param {Event} event Native input event from the range element.
   * @return {void} Does not return a value.
   * @memberOf DcfRangeComponent
   */
  handleInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = target.valueAsNumber;
    this.value.set(value);
    this.formControl()?.setValue(value);
    this.formControl()?.markAsDirty();
    this.inputEvent.emit({ value: target.value, event });
  }

  /**
   * @description Emits the standard change event for a committed slider value.
   * @summary Keeps the model and an attached form control aligned with the native range value.
   * @param {Event} event Native change event from the range element.
   * @return {void} Does not return a value.
   * @memberOf DcfRangeComponent
   */
  handleChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = target.valueAsNumber;
    this.value.set(value);
    this.formControl()?.setValue(value);
    this.formControl()?.markAsDirty();
    this.changeEvent.emit({ value: target.value, event });
  }
}
