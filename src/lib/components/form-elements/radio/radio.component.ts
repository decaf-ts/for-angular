/**
 * @module lib/components/form-elements/radio
 * @description Standalone radio button form element component.
 * @summary Exposes {@link DcfRadioComponent}, a radio button input control extending {@link DcfFormSelectorFieldDirective} with custom styling and model synchronization.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input } from '@angular/core';
import type { InputSignalWithTransform } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { DcfFormSelectorFieldDirective } from '../../../directives/form-selector-field/form-selector-field.directive';
import { Dynamic } from '../../../engine/decorators';

import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import type { IRadioTheme, RadioMode } from './theme';
import { radioModes, radioTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Standalone radio button component.
 * @summary Extends {@link DcfFormSelectorFieldDirective} to render stylized radio option(s) that update the reactive value model signal on selection.
 * @class DcfRadioComponent
 * @example
 * ```html
 * <ngx-decaf-radio [value]="optionValue" [(checked)]="isSelected"></ngx-decaf-radio>
 * ```
 * @mermaid
 * sequenceDiagram
 *   User->>DcfRadioComponent: Click radio button
 *   DcfRadioComponent->>DcfRadioComponent: handleChange()
 *   DcfRadioComponent->>DcfRadioComponent: value.set(currentValue)
 *   DcfRadioComponent-->>User: Value synced
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-radio',
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, DcfLabelComponent, DcfFieldErrorComponent],
  templateUrl: './radio.component.html',
  styleUrl: './radio.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfRadioComponent extends DcfFormSelectorFieldDirective {
  /**
   * @description Template class slots of the radio component.
   * @summary Carries the theme map consumed by the template (read-only branch, the options
   * group appearance and the single-box appearance with their per-size and state entries).
   *
   * @type {IRadioTheme}
   * @memberOf DcfRadioComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IRadioTheme>>}
   */
  readonly theme = input<Partial<IRadioTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IRadioTheme>}
   */
  protected readonly resolvedTheme = computed<IRadioTheme>(() => mergeTheme<IRadioTheme>(radioTheme, this.theme()));

  /**
   * @description Controls the layout of a radio options group.
   * @summary Defaults to false (vertical list). When true, options render horizontally; the
   * setting does not affect a single radio control.
   */
  readonly inline = input<boolean>(false);

  /**
   * @description Hint classes of the current rendering branch.
   * @summary The options group keeps the message aligned to the group; the single box
   * indents it under the drawn control. Derived from the same signal the template branches
   * on, so the shared message template receives the right margin without an outlet context.
   * @return {string} The hint class string of the active branch.
   */
  protected get hintClasses(): string {
    return this.options()?.length ? this.resolvedTheme().hint.options : this.resolvedTheme().hint.single;
  }

  /** IDs of elements describing the control, in addition to its validation error. */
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

  /**
   * @description Guards the one-time first-option auto-selection on CREATE.
   */
  private autoSelected = false;

  constructor() {
    super();
    // CREATE parity: a required radio group starts with the first option checked.
    effect(() => {
      if (this.autoSelected || this.operation() !== OperationKeys.CREATE || !this.required()) return;
      const options = this.options();
      if (!options?.length) return;
      const val = this.value();
      if (val != null && val !== '') return;
      this.autoSelected = true;
      this.value.set(options[0].value);
      this.formControl()?.setValue(options[0].value);
    });
  }

  /**
   * @description If true, allows deselecting the current radio value back to empty (ion-radio-group).
   */
  allowEmptySelection = input<boolean>(false);

  /**
   * @description Controls the layout and text size of the radio options.
   * @summary `'md'` renders the default control and text sizes (control 5/9 of `--dcf-control-height`, label 7/18);
   * `'sm'` renders the compact variant (control 4/9, label 1/3). Defaults to `'md'`.
   * In the `'checkbox'` and `'switcher'` modes the drawn control keeps the checkbox component's
   * own sizes and the `size` input applies to the label text only.
   */
  size = input<'md' | 'sm'>('md');

  /**
   * @description Visual mode of the drawn radio control.
   * @summary `'default'` (default) keeps today's radio circle and dot. `'checkbox'` renders
   * each option with the checkbox box appearance (bordered box with the check mark); `'switcher'`
   * renders the checkbox toggle-switch appearance (track and sliding knob). Only the drawn
   * control changes: the native `input type="radio"`, the single-choice behavior, the keyboard
   * handling, the events and the ARIA semantics (radiogroup/radio) stay the same in every mode.
   * An unknown value falls back to `'default'`.
   * @type {InputSignalWithTransform.<RadioMode, string>}
   */
  mode: InputSignalWithTransform<RadioMode, string> = input<RadioMode, string>('default', {
    transform: (value: string): RadioMode =>
      (radioModes as readonly string[]).includes(value) ? (value as RadioMode) : 'default',
  });

  /**
   * @description Active palette of the radio control and dot.
   * @summary Accepts 'blue' (primary brand palette) or 'gray' (neutral dark palette). Defaults
   * to 'blue'.
   */
  color = input<'blue' | 'gray'>('blue');

  /**
   * @description Where the label sits relative to the control (ion-radio `labelPlacement`).
   * @summary `'end'` (default) renders the label after the control; `'start'` places it before;
   * `'fixed'` reserves a fixed label width with the control pushed after it; `'stacked'` puts
   * the label above the control. `'floating'` (accepted by the base field contract) falls back
   * to the `'end'` layout — it has no meaning for a radio.
   */
  override labelPlacement = input<'start' | 'end' | 'floating' | 'stacked' | 'fixed'>('end');

  /**
   * @description Cross-axis alignment of the control row (ion-radio `alignment`).
   * @summary Overrides the base default: controls align centered, like ion-radio.
   */
  override alignment = input<'start' | 'center' | 'end'>('center');

  /**
   * @description Layout classes resolving `justify`, `alignment` and `labelPlacement` for a
   * control row (ion-radio parity).
   * @summary Applied on every control `<label>`; the control/label spans receive the matching
   * `order` classes ({@link controlOrderClasses} / {@link labelOrderClasses}). The base label
   * classes carry no `items-*` classes anymore — this getter is the single source.
   * @return {string} The composed row classes.
   */
  get layoutRowClasses(): string {
    const placement = this.labelPlacement();
    const row = [`flex ${this.resolvedTheme().justify[this.justify()]}`];
    if (placement === 'stacked') {
      row.push('flex-col', this.resolvedTheme().alignment[this.alignment()]);
    } else {
      row.push(this.resolvedTheme().alignment[this.alignment()]);
    }
    return row.join(' ');
  }

  /**
   * @description Order classes of the drawn control for the current {@link labelPlacement}.
   * @summary The control is first in the DOM, so every placement that shows the label first
   * (start, fixed) or above it (stacked) pushes the control to `order-2`.
   * @return {string} Order classes ('' keeps the DOM order: control first, label to its right).
   */
  get controlOrderClasses(): string {
    const placement = this.labelPlacement();
    return placement === 'end' || placement === 'floating' ? '' : 'order-2';
  }

  /**
   * @description Order/width classes of the label for the current {@link labelPlacement}.
   * @return {string} Classes resolving label position ('' keeps the DOM order: label last).
   */
  get labelOrderClasses(): string {
    switch (this.labelPlacement()) {
      case 'start':
      case 'stacked':
        return 'order-1';
      case 'fixed':
        return 'order-1 w-40 shrink-0';
      default:
        return '';
    }
  }

  /**
   * @description Active-state classes of the drawn control for the current {@link color}.
   * @return {string} The checked control classes.
   */
  get controlColorClasses(): string {
    return this.resolvedTheme().controlChecked[this.color()];
  }

  /**
   * @description Active-state classes of the inner dot for the current {@link color}.
   * @return {string} The enabled dot classes.
   */
  get dotColorClasses(): string {
    return this.resolvedTheme().dotEnabled[this.color()];
  }

  /**
   * @description Native radio input classes for the current {@link mode}.
   * @summary `'default'` keeps the hidden `input` slot; `'checkbox'` renders the checkbox box
   * input composed with the checked palette for the current {@link color} (the native
   * `:checked` variants drive the box fill); `'switcher'` reuses the checkbox hidden input
   * (its `peer` class feeds the track's focus ring).
   * @return {string} The composed input class string.
   */
  get modeInputClasses(): string {
    if (this.mode() === 'checkbox') {
      return `${this.resolvedTheme().modeInput.checkbox} ${this.resolvedTheme().modeChecked[this.color()]}`;
    }
    if (this.mode() === 'switcher') {
      return this.resolvedTheme().modeInput.switcher;
    }
    return this.resolvedTheme().input;
  }

  /**
   * @description Switcher-mode track classes for a checked state.
   * @summary Joins the theme track wrapper (checkbox track base plus `relative`) with either
   * the disabled entry or the active palette selected by the {@link color} input and the given
   * checked state.
   * @param {boolean} isChecked Whether the option (or the single radio) is checked.
   * @return {string} The composed track class string.
   */
  modeSwitchTrackClasses(isChecked: boolean): string {
    if (this.disabled()) {
      return `${this.resolvedTheme().modeControl.switcher} ${this.resolvedTheme().modeSwitchTrackDisabled}`;
    }
    return `${this.resolvedTheme().modeControl.switcher} ${this.resolvedTheme().modeSwitchTrack[this.color()][isChecked ? 'on' : 'off']}`;
  }

  /**
   * @description Switcher-mode knob classes for a checked state.
   * @summary Joins the theme knob base (position, size, shape, shadow — without it the knob
   * div has no size and renders invisible) with the on/off position palette; the knob is on
   * (right position) when the given checked state is true.
   * @param {boolean} isChecked Whether the option (or the single radio) is checked.
   * @return {string} The composed knob class string.
   */
  modeSwitchKnobClasses(isChecked: boolean): string {
    return `${this.resolvedTheme().modeSwitchKnobBase} ${this.resolvedTheme().modeSwitchKnob[isChecked ? 'on' : 'off']}`;
  }

  /**
   * @description Handles radio selection change events.
   * @summary Updates the value signal when the radio input is checked, provided the control is not disabled.
   * @param {Event} [event] Optional native DOM change event.
   * @return {void} Does not return a value.
   */
  handleChange(event?: Event): void {
    if (!this.disabled()) {
      const val = this.value();
      this.formControl()?.setValue(val);
      this.formControl()?.markAsDirty();
      this.changeEvent.emit({ value: val != null ? String(val) : undefined, event });
    }
  }

  /**
   * @description Handles option selection for radio groups.
   * @param {unknown} optionValue The value of the selected option.
   * @param {Event} [event] Optional native DOM event.
   */
  handleSelectOption(optionValue: unknown, event?: Event): void {
    if (!this.disabled() && !this.readonly()) {
      if (this.allowEmptySelection() && this.compareValues(this.value(), optionValue)) {
        this.value.set(undefined);
        this.formControl()?.setValue(null);
      } else {
        this.value.set(optionValue as string | number | Date | string[]);
        this.formControl()?.setValue(optionValue);
      }
      this.formControl()?.markAsDirty();
      this.changeEvent.emit({ value: optionValue != null ? String(optionValue) : undefined, event });
    }
  }

  /**
   * @description Handles blur events.
   * @param {FocusEvent} event The native DOM focus event.
   */
  handleBlur(event: FocusEvent): void {
    this.blurEvent.emit(event);
  }

  /**
   * @description Handles focus events.
   * @param {FocusEvent} event The native DOM focus event.
   */
  handleFocus(event: FocusEvent): void {
    this.focusEvent.emit(event);
  }
}
