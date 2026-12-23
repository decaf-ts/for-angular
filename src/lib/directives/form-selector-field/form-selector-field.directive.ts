/**
 * @module lib/directives/form-selector-field.directive
 * @description Base directive for selection-based CRUD form fields in Decaf Angular applications.
 * @summary Extends {@link DcfFormFieldDirective} to provide shared selection capabilities across
 * select, checkbox, and radio controls (options mapping, comparator resolution, value equality, and label resolution).
 */
import { computed, Directive, inject, input, model } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { EMPTY } from 'rxjs';
import { UIFunctionLike } from '@decaf-ts/ui-decorators';
import type { SelectCompareFn } from '@ionic/core';
import { CheckboxOption, SelectOption } from '../../shared/types';
import { DcfFormFieldDirective } from '../form-field/form-field.directive';

/** i18n key of the generic label of an empty-value option that has no label. */
export const NO_SELECTION_KEY = 'component.select.no_selection';

/**
 * @description Abstract base directive for selector form controls (select, checkbox, radio).
 * @summary Houses common selector inputs (options, optionMapper, compareWith), value comparison helpers (compareValues, isSelected),
 * option label resolution (getSelectedOptionLabel), and common selection handler (handleSelect).
 * Component-specific behaviors (such as open/close overlays, indeterminate checkbox state, or radio deselection)
 * belong to their respective concrete components.
 * @class DcfFormSelectorFieldDirective
 * @extends DcfFormFieldDirective
 */
@Directive()
export abstract class DcfFormSelectorFieldDirective extends DcfFormFieldDirective {
  /**
   * @description Maps model properties to text and value keys.
   */
  optionMapper = input<Record<string, 'text' | 'value'> | UIFunctionLike>({});

  /**
   * @description Array of options available for selection.
   */
  options = model<(SelectOption | CheckboxOption)[] | undefined>();

  private readonly selectorLangChange = toSignal(inject(TranslateService, { optional: true })?.onLangChange ?? EMPTY);

  /**
   * @description Options as every consumer must read them: an option with an empty value (`''`, `null`
   * or `undefined`) and a blank label gets the generic, already translated `component.select.no_selection` label.
   * @summary Never mutates {@link options}; options that carry a label, and lists without an empty option, pass through
   * untouched (the component does not create an empty option).
   */
  readonly resolvedOptions = computed<(SelectOption | CheckboxOption)[]>(() => {
    this.selectorLangChange();
    const options = this.options() ?? [];
    if (!options.some((o) => this.isBlankEmptyOption(o))) return options;
    const label = String(this.translateService.instant(NO_SELECTION_KEY));
    return options.map((o) => (this.isBlankEmptyOption(o) ? { ...o, text: label } : o));
  });

  private isBlankEmptyOption(option: { text?: unknown; value?: unknown }): boolean {
    return (option.value == null || option.value === '') && !String(option.text ?? '').trim();
  }

  /**
   * @description Custom comparator function or property name to determine option equality.
   */
  compareWith = input<string | SelectCompareFn | null | undefined>(undefined);

  /**
   * @description Finds the display text corresponding to an option value.
   * @param {unknown} [val] Option value to look up, defaulting to current directive value.
   * @return {string} The text label or empty string if not found.
   */
  getSelectedOptionLabel(val: unknown = this.value()): string {
    if (val == null || val === '') return '';
    const opts = (this.options() || []) as { text?: string; value?: unknown }[];
    const match = opts.find((opt) => this.compareValues(opt.value, val));
    return match?.text ?? String(val);
  }

  /**
   * @description Whether a value matches an option that carries a label.
   * @summary Read-only views translate only such labels, never a raw value shown as a fallback.
   * @param {unknown} [val] - Value to look up; defaults to the current value.
   * @return {boolean} `true` when a labelled option matches.
   */
  hasSelectedOption(val: unknown = this.value()): boolean {
    if (val == null || val === '') return false;
    const opts = (this.options() || []) as { text?: string; value?: unknown }[];
    return opts.some((opt) => !!opt.text && this.compareValues(opt.value, val));
  }

  /**
   * @description Selects or updates an option value.
   * @param {unknown} optionValue Value to select.
   */
  handleSelect(optionValue: unknown): void {
    if (this.disabled()) return;
    this.value.set(optionValue as string | number | Date | string[]);
  }

  /**
   * @description Compares two option values using compareWith comparator or strict equality.
   * @param {unknown} a First value to compare.
   * @param {unknown} b Second value to compare.
   * @return {boolean} True if values match.
   */
  compareValues(a: unknown, b: unknown): boolean {
    const comparator = this.compareWith();
    if (typeof comparator === 'function') {
      return (comparator as SelectCompareFn)(a, b);
    }
    if (typeof comparator === 'string' && a && b && typeof a === 'object' && typeof b === 'object') {
      return (a as Record<string, unknown>)[comparator] === (b as Record<string, unknown>)[comparator];
    }
    return a === b;
  }

  /**
   * @description Checks if a specific option value is currently selected.
   * @param {unknown} optionValue Value to check.
   * @return {boolean} True if optionValue is selected.
   */
  isSelected(optionValue: unknown): boolean {
    const current = this.value();
    if (Array.isArray(current)) {
      return current.some((val) => this.compareValues(val, optionValue));
    }
    return this.compareValues(current, optionValue);
  }
}
