/**
 * @module lib/components/form-elements/range
 * @description Native range slider form element.
 * @summary Exposes {@link DcfRangeComponent}, a signal-driven slider extending
 * {@link DcfFormSelectorFieldDirective} with a native accessible range input.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input, model, signal } from '@angular/core';
import { type AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfFormSelectorFieldDirective } from '../../../directives/form-selector-field/form-selector-field.directive';
import { Dynamic } from '../../../engine/decorators';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { labelTheme } from '../label/theme';
import type { IRangeTheme, RangeSize } from './theme';
import { rangeTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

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
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe, DcfFieldErrorComponent],
  templateUrl: './range.component.html',
  styleUrl: './range.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfRangeComponent extends DcfFormSelectorFieldDirective {
  /**
   * @description Template class slots for the range track.
   * @summary Holds the immutable size and disabled class maps rendered by the template.
   * @type {IRangeTheme}
   * @memberOf DcfRangeComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IRangeTheme>>}
   */
  readonly theme = input<Partial<IRangeTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IRangeTheme>}
   */
  protected readonly resolvedTheme = computed<IRangeTheme>(() => mergeTheme<IRangeTheme>(rangeTheme, this.theme()));

  /**
   * @description Mirror of the bound form control's value.
   * @summary When a `FormControl` is attached (directly or found through the form group, the
   * control the template binds via `[formControlName]`), the control — not the model — drives
   * the native input; the mirror keeps the fill computed reactive to control changes (same
   * pattern as the select's `controlledFormValue`).
   * @type {unknown}
   * @memberOf DcfRangeComponent
   */
  private readonly controlValue = signal<unknown>(undefined);

  /** IDs of elements describing the slider, in addition to its validation error. */
  readonly ariaDescribedBy = input<string | undefined>(undefined);

  /**
   * Combines caller descriptions with the validation error and the helper without duplicate
   * IDs. Order is always: caller ids, then `<inputId>-error` while `error()` is set and the error element renders, then
   * `<inputId>-helper` LAST, matching the text input reference. Attribute omitted when empty.
   */
  protected readonly describedBy = computed(() => {
    const helperId = this.helperDomId();
    const callerIds = (this.ariaDescribedBy() ?? '').trim().split(/\s+/).filter(Boolean);
    const callerHasHelper = callerIds.includes(helperId);
    const ids = callerIds.filter((id) => id !== helperId);
    if (this.error() && (this.inCrudField || this.formControl())) ids.push(this.errorDomId());
    if (callerHasHelper || this.hint() || this.helperText()) ids.push(helperId);
    return [...new Set(ids)].join(' ') || null;
  });

  constructor() {
    super();
    effect((onCleanup) => {
      const control = this.activeControl();
      if (!control) return;
      this.controlValue.set(control.value);
      const subscription = control.valueChanges.subscribe((value) => this.controlValue.set(value));
      onCleanup(() => subscription.unsubscribe());
    });
  }

  /**
   * @description Resolves the form control this field's DOM input is bound to.
   * @summary The explicit `formControl` when present, otherwise the group control named by the
   * field (`resolvedFormGroup.get(controlLookupPath())`) — the one `[formControlName]` binds.
   * @return {AbstractControl | null | undefined} The bound control, when one exists.
   * @memberOf DcfRangeComponent
   */
  private activeControl(): AbstractControl | null | undefined {
    return this.formControl() ?? this.resolvedFormGroup?.get(this.controlLookupPath());
  }

  /**
   * @description Classes of the required asterisk.
   * @summary Reuses the shared label theme so the range marks required fields like the other fields.
   * @type {string}
   * @memberOf DcfRangeComponent
   */
  protected get requiredMarkClass(): string {
    return labelTheme.requiredMark;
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
   * @description The thumb position the native input actually draws.
   * @summary Reads the bound form control's value when one is attached (the control owns the DOM
   * through `[formControlName]`), otherwise the `value` model. An absent or non-numeric value
   * (`undefined` from an untouched CREATE record, `null` control) makes the browser draw the thumb
   * at its default position — the range midpoint — so that same midpoint is reported here; the
   * fill and `aria-valuenow` must agree with the drawn thumb even before the first interaction.
   * Never written back: an untouched range keeps submitting no value.
   * @return {number} The numeric thumb position.
   * @memberOf DcfRangeComponent
   */
  protected readonly effectiveValue = computed(() => {
    const min = this.min();
    const span = this.max() - min;
    const midpoint = min + (Number.isFinite(span) && span > 0 ? span / 2 : 0);
    const raw = this.activeControl() ? this.controlValue() : this.value();
    const parsed =
      typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : Number.NaN;
    return Number.isFinite(parsed) ? parsed : midpoint;
  });

  /**
   * @description Filled portion of the track, as a percentage of the value range.
   * @summary Drives the `--dcf-range-fill` custom property painted by the stylesheet gradient:
   * the track is covered with the primary color up to the thumb and stays neutral after it.
   * Percentages come from {@link effectiveValue}, so the fill matches the drawn thumb on first
   * render (including no initial value, where the browser puts the thumb at the midpoint).
   * A disabled range keeps the neutral track (no fill).
   * @return {string} A CSS percentage length (e.g. `'35%'`).
   * @memberOf DcfRangeComponent
   */
  protected readonly fillPercent = computed(() => {
    if (this.disabled()) return '0%';
    const min = this.min();
    const span = this.max() - min;
    if (!Number.isFinite(span) || span <= 0) return '0%';
    const percent = ((this.effectiveValue() - min) / span) * 100;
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
    const stateClasses = this.disabled() ? this.resolvedTheme().disabled : 'cursor-pointer bg-gray-200 dark:bg-gray-700';
    return `dcf-range-input w-full appearance-none rounded-full ${this.resolvedTheme().size[this.size()]} ${stateClasses} ${this.resolvedTheme().focus} ${this.className()}`.trim();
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
