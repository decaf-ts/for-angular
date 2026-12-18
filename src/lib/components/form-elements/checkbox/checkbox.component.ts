/**
 * @module lib/components/form-elements/checkbox
 * @description Standalone checkbox form element component.
 * @summary Exposes {@link DcfCheckboxComponent}, a checkbox control extending {@link DcfFormSelectorFieldDirective} for boolean or option-list form inputs.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input, InputSignal, model } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { DcfFormSelectorFieldDirective } from '../../../directives/form-selector-field/form-selector-field.directive';
import { Dynamic } from '../../../engine/decorators';

import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import type { ICheckboxTheme } from './theme';
import { checkboxTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Standalone checkbox input component.
 * @summary Extends {@link DcfFormSelectorFieldDirective} to provide a two-way bindable checkbox control with custom styling, indeterminate state, options group support, and integration with Angular forms and Decaf CRUD infrastructure.
 * When the `switcher` input is enabled the control renders with a toggle-switch appearance (hidden checkbox, drawn track, sliding knob) instead of the box, absorbing the former dedicated switch component presentation; the `color` input then varies the active track palette.
 * @class DcfCheckboxComponent
 * @example
 * ```html
 * <ngx-decaf-checkbox [checked]="isActive" [label]="'Accept Terms'" [(value)]="accepted"></ngx-decaf-checkbox>
 * ```
 * @example
 * ```html
 * <ngx-decaf-checkbox [switcher]="true" color="gray" [label]="'Enable notifications'" [(value)]="notifications"></ngx-decaf-checkbox>
 * ```
 * @mermaid
 * sequenceDiagram
 *   User->>DcfCheckboxComponent: Click checkbox element
 *   DcfCheckboxComponent->>DcfCheckboxComponent: handleChange(event)
 *   DcfCheckboxComponent->>DcfCheckboxComponent: checked.set(target.checked)
 *   DcfCheckboxComponent-->>User: Emits updated checked state
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-checkbox',
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, DcfLabelComponent, DcfFieldErrorComponent],
  templateUrl: './checkbox.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCheckboxComponent extends DcfFormSelectorFieldDirective {
  /**
   * @description Template class slots of the checkbox component.
   * @summary Carries the theme map consumed by the template (read-only badge palettes, box
   * appearance, toggle-switch appearance and per-branch hint margins).
   *
   * @type {ICheckboxTheme}
   * @memberOf DcfCheckboxComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ICheckboxTheme>>}
   */
  readonly theme = input<Partial<ICheckboxTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ICheckboxTheme>}
   */
  protected readonly resolvedTheme = computed<ICheckboxTheme>(() => mergeTheme<ICheckboxTheme>(checkboxTheme, this.theme()));

  /**
   * @description Controls the layout of a checkbox options group.
   * @summary Defaults to false (vertical list). When true, options render horizontally; the
   * setting does not affect a single checkbox or switcher mode.
   */
  readonly inline = input<boolean>(false);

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
   * @description Two-way bindable model signal tracking the checked boolean state.
   */
  override checked = model<boolean>(false);

  /**
   * @description Renders the checkbox with a toggle-switch appearance instead of the box.
   * @summary When true, the control draws a hidden `sr-only` checkbox input plus a track and sliding knob (the former switch component presentation); the options group is not rendered in this mode.
   */
  switcher: InputSignal<boolean> = input<boolean>(false);

  /**
   * @description Color theme variant for the active states.
   * @summary Accepts 'blue' (primary brand palette) or 'gray' (neutral dark palette). Drives the
   * switch track when `switcher` is true and the box checked palette otherwise.
   */
  color: InputSignal<'blue' | 'gray'> = input<'blue' | 'gray'>('blue');

  /**
   * @description Where the label sits relative to the control (ion-checkbox `labelPlacement`).
   * @summary `'end'` (default) renders the label after the control; `'start'` places it before;
   * `'fixed'` reserves a fixed label width with the control pushed after it; `'stacked'` puts
   * the label above the control. `'floating'` (accepted by the base field contract) falls back
   * to the `'end'` layout — it has no meaning for a checkbox.
   */
  override labelPlacement = input<'start' | 'end' | 'floating' | 'stacked' | 'fixed'>('end');

  /**
   * @description Cross-axis alignment of the control row (ion-checkbox `alignment`).
   * @summary Overrides the base default: controls align centered, like ion-checkbox.
   */
  override alignment = input<'start' | 'center' | 'end'>('center');

  /**
   * @description Layout classes resolving `justify`, `alignment` and `labelPlacement` for a
   * control row (ion-checkbox parity).
   * @summary Applied on every control `<label>`; the control/label spans receive the matching
   * `order` classes ({@link controlOrderClasses} / {@link labelOrderClasses}). Stacked rows
   * align to the LEFT (items-start), like ion-checkbox's stacked layout. The base label
   * classes carry no `items-*`/main-axis classes anymore — this getter is the single source.
   * @return {string} The composed row classes.
   */
  get layoutRowClasses(): string {
    const placement = this.labelPlacement();
    const row = [`flex ${this.resolvedTheme().justify[this.justify()]}`];
    if (placement === 'stacked') {
      row.push('flex-col', 'items-start');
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
   * @description Order/spacing classes of the label for the current {@link labelPlacement}.
   * @summary `start` (and the fixed-width variant) show the label first and get `mr-2` (space
   * to the control that follows); `end` (default) shows the label last and gets `ml-2` (space
   * from the control before it); `stacked` only orders the label above the control.
   * @return {string} Classes resolving label position and spacing.
   */
  get labelOrderClasses(): string {
    switch (this.labelPlacement()) {
      case 'start':
        return 'order-1 mr-2';
      case 'stacked':
        return 'order-1';
      case 'fixed':
        return 'order-1 w-40 shrink-0 mr-2';
      default:
        return 'ml-2';
    }
  }

  /**
   * @description Checked-state classes of the box input for the current {@link color}.
   * @return {string} The composed checked palette classes.
   */
  get boxColorClasses(): string {
    return this.resolvedTheme().boxChecked[this.color()];
  }

  /**
   * @description Hint classes of the current rendering branch.
   * @summary Each branch carries its own margin: the switcher row and the single box indent
   * the message under the drawn control, the options group keeps it aligned to the group.
   * Derived from the same signals the template branches on, so the shared message template
   * receives the right margin without a per-branch outlet context.
   * @return {string} The hint class string of the active branch.
   */
  protected get hintClasses(): string {
    if (this.switcher()) return this.resolvedTheme().hint.switcher;
    if (this.options()?.length) return this.resolvedTheme().hint.options;
    return this.resolvedTheme().hint.single;
  }

  constructor() {
    super();
    // Upstream parity: the Ionic value accessor drove checked from the control value.
    // Only a REAL value coerces checked (null/undefined/'false' are unchecked) so UPDATE/READ
    // reflect saved values — including truthy strings like a seeded gender. A null value must
    // NOT override the [checked] input: standalone checkbox usage binds checked directly.
    effect(() => {
      const val = this.value();
      if (val == null) return;
      this.checked.set(`${val}` !== 'false');
    });
    // CREATE parity: a required options group starts with the first option checked.
    effect(() => {
      if (this.autoSelected || this.operation() !== OperationKeys.CREATE || !this.required()) return;
      const options = this.options();
      if (!options?.length) return;
      const val = this.value();
      if (val != null && (!Array.isArray(val) || val.length)) return;
      this.autoSelected = true;
      this.value.set([options[0].value]);
      this.formControl()?.setValue([options[0].value]);
    });
  }

  /**
   * @description Guards the one-time first-option auto-selection on CREATE.
   */
  private autoSelected = false;

  /**
   * @description Translation key for the readonly badge text.
   * @summary Checkboxes (switcher false) read as yes/no; switches (switcher true) keep the
   * former switch wording enabled/disabled.
   * @return {string} i18n key under the `common` namespace.
   */
  get badgeTranslationKey(): string {
    if (this.switcher()) return this.checked() ? 'common.enabled' : 'common.disabled';
    return this.checked() ? 'common.yes' : 'common.no';
  }

  /**
   * @description Resolves the class set of the switch label row for the current state.
   * @summary Joins the theme `switchLabel.base` with the disabled/enabled state entry and the
   * caller classes.
   * @return {string} The composed label class string.
   * @memberOf DcfCheckboxComponent
   */
  get switchLabelClasses(): string {
    const state = this.disabled() ? this.resolvedTheme().switchLabel.disabled : this.resolvedTheme().switchLabel.enabled;
    return `${this.resolvedTheme().switchLabel.base} ${state} ${this.layoutRowClasses} ${this.className()}`;
  }

  /**
   * @description Resolves the class set of the switch track for the current state.
   * @summary Joins the theme track base with either the disabled entry or the active palette
   * selected by the `color` input and the checked state.
   * @return {string} The composed track class string.
   * @memberOf DcfCheckboxComponent
   */
  get switchTrackClasses(): string {
    if (this.disabled()) {
      return `${this.resolvedTheme().switch.trackBase} ${this.resolvedTheme().switch.trackDisabled}`;
    }
    return `${this.resolvedTheme().switch.trackBase} ${this.resolvedTheme().switchTrack[this.color()][this.checked() ? 'on' : 'off']}`;
  }

  /**
   * @description Resolves the class set of the sliding switch knob.
   * @summary Joins the theme knob base with the position palette keyed by the checked state.
   * @return {string} The composed knob class string.
   * @memberOf DcfCheckboxComponent
   */
  get switchKnobClasses(): string {
    return `${this.resolvedTheme().switch.knobBase} ${this.resolvedTheme().switchKnob[this.checked() ? 'on' : 'off']}`;
  }

  /**
   * @description Whether the checkbox is in an indeterminate visual state (ion-checkbox).
   */
  indeterminate = model<boolean>(false);

  /**
   * @description Toggles the checked boolean state (ion-checkbox toggleChecked).
   */
  toggleChecked(): void {
    if (this.disabled()) return;
    const next = !this.checked();
    this.checked.set(next);
    this.value.set(next);
    this.formControl()?.setValue(next);
    this.formControl()?.markAsDirty();
    if (this.indeterminate()) {
      this.indeterminate.set(false);
    }
    this.changeEvent.emit({ value: next ? 'true' : 'false' });
  }

  /**
   * @description Sets the checked state explicitly (ion-checkbox setChecked).
   * @param {boolean} isChecked Target checked state.
   */
  setChecked(isChecked: boolean): void {
    if (this.disabled()) return;
    this.checked.set(isChecked);
    this.value.set(isChecked);
    this.formControl()?.setValue(isChecked);
    this.formControl()?.markAsDirty();
    if (this.indeterminate()) {
      this.indeterminate.set(false);
    }
    this.changeEvent.emit({ value: isChecked ? 'true' : 'false' });
  }

  /**
   * @description Handles change events from the native checkbox input.
   * @summary Updates the checked model signal, synchronizes value with formControl if present, and emits changeEvent.
   * @param {Event} event The native DOM change event.
   */
  handleChange(event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.checked.set(isChecked);
    this.value.set(isChecked);
    if (this.indeterminate()) {
      this.indeterminate.set(false);
    }
    this.formControl()?.setValue(isChecked);
    this.formControl()?.markAsDirty();
    this.changeEvent.emit({ value: isChecked ? 'true' : 'false', event });
  }

  /**
   * @description Handles input events from the checkbox.
   * @param {Event} event The native DOM input event.
   */
  handleInput(event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.inputEvent.emit({ value: isChecked ? 'true' : 'false', event });
  }

  /**
   * @description Handles blur events on the checkbox.
   * @param {FocusEvent} event The native DOM focus event.
   */
  handleBlur(event: FocusEvent): void {
    this.blurEvent.emit(event);
  }

  /**
   * @description Handles focus events on the checkbox.
   * @param {FocusEvent} event The native DOM focus event.
   */
  handleFocus(event: FocusEvent): void {
    this.focusEvent.emit(event);
  }

  /**
   * @description Checks whether an option is part of the current array value (checkbox group).
   * @summary Mirrors upstream CrudFieldComponent.isOptionChecked: with options present the
   * field value is an array of the selected option values.
   * @param {unknown} optionValue The option value to test.
   * @return {boolean} True when the value array contains the option.
   */
  isOptionChecked(optionValue: unknown): boolean {
    const val = this.value();
    return Array.isArray(val) && val.includes(optionValue);
  }

  /**
   * @description Adds or removes an option from the array value on group checkbox change.
   * @summary Mirrors upstream CrudFieldComponent.toggleOptionSelection: checked appends the
   * option value, unchecked filters it out; the form control is kept in sync. Emits the FULL
   * selection array as the change detail — crud-field's `applyValue` re-applies `detail.value`
   * to the control, so a single-option string here would clobber the array (multi-select
   * contract: `{ value: (string | number)[] }`).
   * @param {unknown} optionValue The toggled option value.
   * @param {Event} event The native DOM change event.
   */
  toggleOptionSelection(optionValue: unknown, event: Event): void {
    if (this.disabled() || this.readonly()) return;
    const isChecked = (event.target as HTMLInputElement).checked;
    const current = Array.isArray(this.value()) ? [...(this.value() as unknown[])] : [];
    const next = isChecked ? [...current, optionValue] : current.filter((v) => v !== optionValue);
    this.value.set(next);
    this.formControl()?.setValue(next);
    this.formControl()?.markAsDirty();
    this.changeEvent.emit({ value: next as (string | number)[] });
  }
}
