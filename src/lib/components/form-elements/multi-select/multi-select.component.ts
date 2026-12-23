/**
 * @module lib/components/form-elements/multi-select
 * @description Standalone multi-select dropdown form element component.
 * @summary Exposes {@link DcfMultiSelectComponent}, a multi-value selection dropdown extending {@link DcfSelectComponent} with chips, tag removal, and dropdown toggling.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  model,
  OnInit,
  output,
  signal,
  input,
  computed,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { EMPTY } from 'rxjs';
import { Dynamic } from '../../../engine/decorators';
import { DcfSelectComponent } from '../select/select.component';
import { selectTheme } from '../select/theme';
import type { ISelectTheme } from '../select/theme';
import type { IMultiSelectTheme } from './theme';
import { multiSelectTheme } from './theme';

import { DcfLabelComponent } from '../label/label.component';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfIconComponent } from '../../icon/icon.component';
import { DcfOverlayPanelDirective } from '../../../directives/overlay-panel/overlay-panel.directive';
import { mergeTheme } from '../../../shared/helpers';
import type { InputSignal } from '@angular/core';

/**
 * @description Standalone multi-select dropdown component.
 * @summary Extends {@link DcfSelectComponent} and implements {@link OnInit} to provide multi-option selection with chips display, item addition/removal, dropdown open state management, and change emission.
 * @class DcfMultiSelectComponent
 * @example
 * ```html
 * <ngx-decaf-multi-select [options]="categories" [(selected)]="selectedCategories" (selectionChangeEvent)="onSelectionChange($event)"></ngx-decaf-multi-select>
 * ```
 * @mermaid
 * sequenceDiagram
 *   User->>DcfMultiSelectComponent: Click toggleDropdown()
 *   DcfMultiSelectComponent->>DcfMultiSelectComponent: isOpen.update(toggle)
 *   User->>DcfMultiSelectComponent: Click option via handleSelect(val)
 *   DcfMultiSelectComponent->>DcfMultiSelectComponent: Update selectedOptions signal
 *   DcfMultiSelectComponent-->>User: selectionChangeEvent.emit(next)
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-multi-select',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    DcfLabelComponent,
    DcfFieldErrorComponent,
    DcfIconComponent,
    DcfOverlayPanelDirective,
  ],
  templateUrl: './multi-select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfMultiSelectComponent extends DcfSelectComponent implements OnInit {
  private readonly languageChange = toSignal(inject(TranslateService, { optional: true })?.onLangChange ?? EMPTY);

  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ISelectTheme & IMultiSelectTheme>>}
   */
  // DECISION FLAGGED FOR REVIEW: InputSignal is invariant in its write type; a subclass whose
  // theme interface differs from the parent component's cannot narrow the inherited input.
  // The runtime input accepts the component's own partial theme; the static type matches the parent.
  override readonly theme = input<Partial<ISelectTheme>>() as unknown as InputSignal<Partial<ISelectTheme> | undefined>;

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ISelectTheme & IMultiSelectTheme>}
   */
  protected override readonly resolvedTheme = computed<ISelectTheme & IMultiSelectTheme>(() =>
    mergeTheme<ISelectTheme & IMultiSelectTheme>(
      { ...selectTheme, ...multiSelectTheme } as unknown as ISelectTheme & IMultiSelectTheme,
      this.theme() as Partial<ISelectTheme & IMultiSelectTheme>
    )
  );

  /**
   * @description Two-way bindable model signal holding the array of selected values.
   * @summary Stores array of selected string or numeric option values.
   */
  selected = model<(string | number)[]>([]);

  /**
   * @description Output event emitter emitting whenever selection array changes.
   * @summary Emits updated array of selected option values after addition or removal.
   */
  selectionChangeEvent = output<(string | number)[]>();

  /**
   * @description Internal reactive signal tracking active selected option values.
   * @summary Manages selection state locally for rendering and updates before or during synchronization.
   */
  selectedOptions = signal<(string | number)[]>([]);

  /**
   * @description Angular lifecycle hook invoked upon component initialization.
   * @summary Synchronizes initial selected model values into the local selectedOptions signal.
   * @return {void} Does not return a value.
   */
  ngOnInit() {
    this.selectedOptions.set(this.selected());
  }

  /**
   * @description Keeps the active option where the last navigation left it when the dropdown opens.
   * @summary The combobox keyboard model (`toggleDropdown`, `moveActive`, `setActive`,
   * `handleTriggerEnter`, `handleEscape`, `isOpen`, `activeIndex`, `comboboxEl`) is inherited from
   * {@link DcfSelectComponent}; only the opening position differs from the single select.
   * @return {number} The current active index.
   */
  protected override initialActiveIndex(): number {
    return this.activeIndex();
  }

  /**
   * @description Selects or deselects an option value by toggling its membership in the selection array.
   * @summary Appends or removes the specified option value from selectedOptions and emits the updated array via selectionChangeEvent.
   * @param {unknown} optionValue The option value to toggle.
   * @return {void} Does not return a value.
   */
  override handleSelect(optionValue: unknown) {
    const val = optionValue as string | number;
    const current = this.selectedOptions();
    const next = current.includes(val) ? current.filter((v) => v !== val) : [...current, val];
    this.selectedOptions.set(next);
    this.selected.set(next);
    this.value.set(next as unknown as string[]);
    this.formControl()?.setValue(next);
    this.formControl()?.markAsDirty();
    this.selectionChangeEvent.emit(next);
  }

  /**
   * @description Removes a specific option value from the selected list.
   * @summary Filters out the specified value from selectedOptions, updates the signal, and emits the updated array via selectionChangeEvent.
   * @param {string | number} value The option value to remove.
   * @return {void} Does not return a value.
   */
  removeOption(value: string | number) {
    const next = this.selectedOptions().filter((v) => v !== value);
    this.selectedOptions.set(next);
    this.selected.set(next);
    this.value.set(next as unknown as string[]);
    this.formControl()?.setValue(next);
    this.formControl()?.markAsDirty();
    this.selectionChangeEvent.emit(next);
  }

  /**
   * @description Computes human-readable display labels for currently selected options.
   * @summary Resolves selected labels through the dropdown's translation rules and filters out empty entries.
   */
  get selectedValuesText(): string[] {
    if (this.translatable()) this.languageChange();
    const opts = this.resolvedOptions() ?? [];
    return this.selectedOptions()
      .map((value) => this.optionLabel(opts.find((option) => option.value === value)?.text))
      .filter(Boolean);
  }
  /**
   * @description Resolves the trigger box classes for the current state.
   * @summary Appends the theme state entry matching the disabled/error inputs, the width slot and
   * the caller-supplied classes to the trigger base. The returned string is applied to the
   * `role="combobox"` element itself, which is the element that receives focus, so the `focus:`
   * state classes paint on it (a ring on a child never matches while the parent holds focus).
   * @return {string} CSS classes applied to the multi-select trigger box.
   */
  override get triggerClasses(): string {
    const state = this.disabled()
      ? this.resolvedTheme().trigger['disabled']
      : this.error()
        ? this.resolvedTheme().trigger['error']
        : this.resolvedTheme().trigger['default'];
    return `${this.resolvedTheme().trigger['base']} ${state} ${this.resolvedTheme().triggerWrap} ${this.className()}`.trim();
  }

  /**
   * @description Resolves the chevron icon classes including the open rotation.
   * @summary Appends the open-state rotation class while the dropdown is open.
   * @return {string} CSS classes applied to the chevron icon.
   */
  get chevronClasses(): string {
    return this.isOpen()
      ? `${this.resolvedTheme().chevron} ${this.resolvedTheme().chevronOpen}`
      : this.resolvedTheme().chevron;
  }

  /**
   * @description Resolves the option row accent classes for the given value.
   * @summary Returns the selected or unselected theme entry depending on whether the value is
   * among the selected options.
   * @param {unknown} value - Option value to resolve.
   * @return {string} CSS classes applied to the option row.
   */
  optionStateClasses(value: string | number): string {
    return this.selectedOptions().includes(value)
      ? this.resolvedTheme().optionSelected
      : this.resolvedTheme().optionUnselected;
  }
}
