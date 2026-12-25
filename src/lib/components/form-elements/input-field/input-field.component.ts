/**
 * @module lib/components/form-elements/input-field
 * @description Standalone general-purpose text/number input form element component.
 * @summary Exposes {@link DcfInputFieldComponent}, a dynamically renderable text/number input extending {@link DcfFormFieldDirective} with validation styling, reactive form binding, and standard input event outputs.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfFormFieldDirective } from '../../../directives/form-field/form-field.directive';
import { Dynamic } from '../../../engine/decorators';

import { ElementSizes } from '@decaf-ts/ui-decorators';
import type { InputFieldSize } from '../../../shared/types';
import { DcfIconComponent } from '../../icon/icon.component';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import type { IInputFieldTheme } from './theme';
import { INPUT_FIELD_CLEAR_BUTTON_TYPES, inputFieldTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Standalone form input field component.
 * @summary Extends {@link DcfFormFieldDirective} and decorated with {@link Dynamic} to provide a flexible input control supporting multiple HTML input types (text, number, email, etc.), validation status styling, reactive form group resolution, and Ionic-compatible event emissions.
 * @class DcfInputFieldComponent
 * @example
 * ```html
 * <ngx-decaf-input type="text" [placeholder]="'Enter name'" (inputEvent)="onInput($event)" (changeEvent)="onChange($event)"></ngx-decaf-input>
 * ```
 * @mermaid
 * sequenceDiagram
 *   User->>DcfInputFieldComponent: Type value into input element
 *   DcfInputFieldComponent->>DcfInputFieldComponent: handleInput(event)
 *   DcfInputFieldComponent->>DcfInputFieldComponent: value.set(...)
 *   DcfInputFieldComponent-->>User: inputEvent.emit({ value, event })
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-input',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslatePipe,
    DcfLabelComponent,
    DcfFieldErrorComponent,
    DcfIconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './input-field.component.html',
})
export class DcfInputFieldComponent extends DcfFormFieldDirective {
  /**
   * @description Template class slots of the input field component.
   * @summary Carries the theme map consumed by the template (read-only branch, per-branch group
   * wrappers, the clear button and icon of the browser date and time picker types, hint text).
   *
   * @type {IInputFieldTheme}
   * @memberOf DcfInputFieldComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IInputFieldTheme>>}
   */
  readonly theme = input<Partial<IInputFieldTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IInputFieldTheme>}
   */
  protected readonly resolvedTheme = computed<IInputFieldTheme>(() =>
    mergeTheme<IInputFieldTheme>(inputFieldTheme, this.theme())
  );

  /**
   * @description Internal fallback control of the no-form branch.
   * @summary Binds the single input template's `[formControl]` when neither a forwarded
   * `formControl` nor a group control resolves, so the shared `ng-template` needs no
   * `formControlName`. Created in the constructor (never as a field initializer, whose
   * import binding can be lost at template render under the TS 6 emit, L-251). The
   * `disabled()` input of the no-form branch applies through this control, never through
   * the native attribute: a native disabled attribute next to a reactive form directive
   * fires the reactive-forms disabled warning. Real controls are never touched here —
   * their disabled state stays owned by the caller, exactly as before.
   * @type {FormControl}
   * @memberOf DcfInputFieldComponent
   */
  protected internalControl!: FormControl;

  /**
   * @description Resolves the FormControl bound to the single input template.
   * @summary Takes the forwarded `formControl` when set, else the field's control from the
   * resolved FormGroup looked up by `path() || name()`, else the internal fallback control
   * of the no-form branch. The standalone `[formControl]` directive replaces the previous
   * `formControlName`: inside a shared `ng-template` `formControlName` resolves its parent
   * ControlContainer at the DECLARATION site (NG01050), and a directive cannot be switched
   * off by a falsy binding value. A nested lookup result that is not a `FormControl` is
   * still forwarded, matching the `formControlName` behaviour this replaces.
   * @return {FormControl} The control driving the rendered input.
   * @memberOf DcfInputFieldComponent
   */
  protected readonly resolvedControl = computed<FormControl>(() => {
    const forwarded = this.formControl();
    if (forwarded) return forwarded;
    const group = this.resolvedFormGroup;
    if (group) {
      const resolved = group.get(this.controlLookupPath());
      if (resolved) return resolved as FormControl;
    }
    return this.internalControl;
  });

  /**
   * @description Whether the configured input type renders the inline clear button.
   * @summary `true` for the browser picker types listed in
   * {@link INPUT_FIELD_CLEAR_BUTTON_TYPES}, compared in lower case as `crud-field` does;
   * every other type never renders the button.
   * @type {Signal<boolean>}
   * @memberOf DcfInputFieldComponent
   */
  protected readonly clearableType = computed<boolean>(() => {
    const type = String(this.type() ?? '').toLowerCase();
    return (INPUT_FIELD_CLEAR_BUTTON_TYPES as readonly string[]).includes(type);
  });

  /**
   * @description Controls the height of the input control.
   * @summary `'small'` renders the compact variant (`--dcf-control-height` minus 0.5rem);
   * `'default'` renders the standard height (`--dcf-control-height`); `'large'` renders the
   * taller variant (`--dcf-control-height` plus 0.75rem). Defaults to `'default'`.
   * @type {InputFieldSize}
   * @default 'default'
   * @memberOf DcfInputFieldComponent
   */
  readonly size = input<InputFieldSize>(ElementSizes.default);

  /** IDs of elements describing the native input, in addition to its validation error. */
  readonly ariaDescribedBy = input<string | undefined>(undefined);

  /**
   * Combines caller descriptions with the validation error and the helper without
   * duplicate IDs. Order is always: caller ids, then `<inputId>-error` while `error()` is
   * set (the component renders its own error element standalone, and inside a crud-field
   * the wrapper renders it with the same id), then `<inputId>-helper` LAST — whatever its
   * source. This element draws the helper standalone with that id; inside a crud-field
   * the wrapper draws it with the same id and passes it in through the `ariaDescribedBy`
   * input, and the id is moved out of the caller position to the end so the order is the
   * same wrapped and unwrapped. Attribute omitted when empty.
   */
  /** Whether the inline clear button shows. */
  protected readonly showClear = computed(
    () =>
      !this.disableClear() &&
      this.clearableType() &&
      (this.clearInput() || (!this.required() && !!this.value())) &&
      !!this.value() &&
      !this.disabled() &&
      !this.readonly()
  );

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
   * @description Computes CSS class names for styling the input element.
   * @summary Combines layout, border, theme tokens, and dynamic state classes based on disabled,
   * error, or default states; success paints the default palette (no colour change). The dark
   * surface lives in each state entry, never in the base list: a base background competes with
   * the state entry and Tailwind's emitted order decides the winner (the reference control
   * paints `gray-900`, `gray-800` when disabled).
   */
  override get elementClass(): string {
    let inputClasses = `${this.resolvedTheme().size[this.size()]} w-full rounded-lg border appearance-none px-4 shadow-theme-xs placeholder:text-gray-500 focus:outline-hidden focus:ring-3 dark:text-white/90 dark:placeholder:text-white/50 ${this.className()}`;

    if (this.disabled()) {
      inputClasses += ` text-gray-500 border-gray-300 bg-gray-100 cursor-not-allowed opacity-40 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700`;
    } else if (this.error()) {
      inputClasses += ` bg-transparent border-error-500 focus:border-error-500 focus:ring-error-500/20 dark:bg-gray-900 dark:text-error-400 dark:border-error-500 dark:focus:border-error-400`;
    } else {
      inputClasses += ` bg-transparent text-gray-800 border-gray-300 focus:border-primary-500 focus:ring-primary-500/20 dark:bg-gray-900 dark:border-gray-700 dark:text-white/90 dark:focus:border-primary-300`;
    }
    return inputClasses;
  }

  constructor() {
    super();
    this.internalControl = new FormControl();
    effect(() => {
      if (this.resolvedControl() !== this.internalControl) return;
      // Keep the fallback control equal to the [value] contract. The native input has ONE
      // writer — the bound FormControl (BUG-25-12-2026-01) — so skip the write when the control
      // already holds the value the user just typed (a partial number such as "-" or "1e" would
      // otherwise be wiped, and "1." rewritten).
      const next = this.value() ?? '';
      if (!this.matchesInternalControl(next)) {
        this.internalControl.setValue(next as string, { emitEvent: false });
      }
      if (this.disabled()) this.internalControl.disable({ emitEvent: false });
      else this.internalControl.enable({ emitEvent: false });
    });
  }

  /**
   * @description Whether the internal fallback control already represents the given value.
   * @summary Compares the incoming value with the control's current value. String forms match
   * exactly; for `type="number"` numeric equivalents match too, so the browser's own sanitized
   * text (`"1"` for `"1."`, `"1e3"` for 1000, `""` for a partial `"-"`) is never rewritten
   * while the user types. Empty and `null`/`undefined` are the same empty value.
   * @param {unknown} value - The value to compare (the component's `value()` signal).
   * @return {boolean} `true` when the fallback control already holds this value.
   * @memberOf DcfInputFieldComponent
   */
  private matchesInternalControl(value: unknown): boolean {
    const incoming = value === null || value === undefined ? '' : value;
    const current = this.internalControl.value;
    const existing = current === null || current === undefined ? '' : current;
    if (String(incoming) === String(existing)) return true;
    if (String(this.type() ?? '').toLowerCase() !== 'number') return false;
    if (incoming === '' || existing === '') return false;
    const a = Number(incoming);
    const b = Number(existing);
    return !Number.isNaN(a) && !Number.isNaN(b) && a === b;
  }

  /**
   * @description Clears the current value and the control driving the native input.
   * @summary Resets the `value` signal to undefined and writes `null` to the real control
   * resolved by {@link resolvedControl} (a forwarded `formControl` or the `[formGroup]` control
   * looked up by `path() || name()`), marking it dirty. With only `[formGroup]` + `name` the
   * forwarded `formControl` input is empty, so writing the resolved control is what clears both
   * the screen and the form (BUG-25-12-2026-01 review). In the no-form branch the value effect
   * clears the internal fallback control.
   * @param {Event} [event] Optional click event from the clear button.
   * @return {void}
   */
  override handleClearValue(event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    this.value.set(undefined);
    const control = this.resolvedControl();
    if (control === this.internalControl) return;
    control.setValue(null);
    control.markAsDirty();
  }

  /**
   * @description Handles native input events and converts the input string to appropriate type.
   * @summary Parses numeric value if type is number, otherwise preserves string value, sets the reactive value model signal, and emits inputEvent. The native input text is owned by the bound FormControl, so typing never rewrites it (partial numbers such as `-`, `1e` or `1.` keep the browser's text; BUG-25-12-2026-01).
   * @param {Event} event The native DOM input event.
   * @return {void} Does not return a value.
   */
  handleInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const rawVal = target.value;
    const val = this.type() === 'number' ? (rawVal === '' ? null : +rawVal) : rawVal;
    this.value.set(val);
    this.inputEvent.emit({ value: rawVal, event });
  }

  /**
   * @description Handles native change events when user commits an input change.
   * @summary Updates the value model and emits the changeEvent with the committed value and event.
   * @param {Event} event The native DOM change event.
   * @return {void} Does not return a value.
   */
  handleChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const rawVal = target.value;
    const val = this.type() === 'number' ? (rawVal === '' ? null : +rawVal) : rawVal;
    this.value.set(val);
    this.changeEvent.emit({ value: rawVal, event });
  }

  /**
   * @description Handles blur events when the input loses focus.
   * @summary Emits the blurEvent output to parent listeners.
   * @param {FocusEvent} event The native DOM focus event.
   * @return {void} Does not return a value.
   */
  handleBlur(event: FocusEvent): void {
    this.blurEvent.emit(event);
  }

  /**
   * @description Handles focus events when the input receives focus.
   * @summary Emits the focusEvent output to parent listeners.
   * @param {FocusEvent} event The native DOM focus event.
   * @return {void} Does not return a value.
   */
  handleFocus(event: FocusEvent): void {
    this.focusEvent.emit(event);
  }
}
