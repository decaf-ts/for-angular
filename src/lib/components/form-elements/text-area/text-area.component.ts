/**
 * @module lib/components/form-elements/text-area
 * @description Standalone multi-line text area form element component.
 * @summary Exposes {@link DcfTextAreaComponent}, a multi-line text input control extending {@link DcfFormFieldDirective} with rows, hint, and stateful styling.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, ElementRef, effect, input, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Dynamic } from '../../../engine/decorators';
import { DcfFormFieldDirective } from '../../../directives/form-field/form-field.directive';

import { DcfIconComponent } from '../../icon/icon.component';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import { textAreaTheme } from './theme';
import type { ITextAreaTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Standalone multi-line textarea input component.
 * @summary Extends {@link DcfFormFieldDirective} to provide a multi-line text input area with configurable rows, optional hint text, validation error styling, and reactive value synchronization.
 * @class DcfTextAreaComponent
 * @example
 * ```html
 * <ngx-decaf-text-area [rows]="4" [placeholder]="'Enter description'" [(value)]="desc"></ngx-decaf-text-area>
 * ```
 * @mermaid
 * sequenceDiagram
 *   User->>DcfTextAreaComponent: Enter text in textarea
 *   DcfTextAreaComponent->>DcfTextAreaComponent: handleInput(event)
 *   DcfTextAreaComponent->>DcfTextAreaComponent: value.set(target.value)
 *   DcfTextAreaComponent-->>User: Value synced
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-text-area',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    DcfLabelComponent,
    DcfFieldErrorComponent,
    DcfIconComponent,
  ],
  templateUrl: './text-area.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfTextAreaComponent extends DcfFormFieldDirective {
  /**
   * @description Template class slots of the text area component.
   * @summary Carries the theme map consumed by the template (read-only branch, per-branch group
   * wrappers, clear button and icon, hint base and its error/neutral palettes).
   *
   * @type {ITextAreaTheme}
   * @memberOf DcfTextAreaComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ITextAreaTheme>>}
   */
  readonly theme = input<Partial<ITextAreaTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ITextAreaTheme>}
   */
  protected readonly resolvedTheme = computed<ITextAreaTheme>(() => mergeTheme<ITextAreaTheme>(textAreaTheme, this.theme()));

  /**
   * @description Number of visible text lines.
   * @summary Input signal controlling the textarea rows attribute, defaulting to 3.
   */
  private readonly textareaControl = viewChild<ElementRef<HTMLTextAreaElement>>('textareaControl');

  /**
   * @description Internal fallback control of the no-form branch.
   * @summary Binds the shared template's `[formControl]` when neither a forwarded `formControl`
   * nor a group control resolves, so the shared `ng-template` needs no `formControlName`.
   * Created in the constructor (never as a field initializer, whose import binding can be lost
   * at template render under the TS 6 emit, L-251).
   * @type {FormControl}
   * @memberOf DcfTextAreaComponent
   */
  protected internalControl!: FormControl;

  /**
   * @description Resolves the FormControl bound to the shared textarea template.
   * @summary Takes the forwarded `formControl` when set, else the field's control from the
   * resolved FormGroup looked up by `path() || name()`, else the internal fallback control.
   * @return {FormControl} The control driving the rendered textarea.
   * @memberOf DcfTextAreaComponent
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

  /** IDs of elements describing the textarea, in addition to its validation error. */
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
    this.internalControl = new FormControl();
    effect(() => {
      if (this.resolvedControl() !== this.internalControl) return;
      // Keep the fallback control equal to the [value] contract: the FormControlDirective's
      // initial writeValue would otherwise clobber the [value] prefill.
      this.internalControl.setValue((this.value() ?? '') as string, { emitEvent: false });
      if (this.disabled()) this.internalControl.disable({ emitEvent: false });
      else this.internalControl.enable({ emitEvent: false });
    });
    effect(() => {
      if (this.autofocus()) this.textareaControl()?.nativeElement.focus();
    });
  }

  rows = input(3);

  /**
   * @description Number of visible text columns.
   * @summary Input signal controlling the textarea cols attribute.
   */
  cols = input<number | undefined>(undefined);

  /**
   * @description Whether the textarea automatically expands as content grows.
   * @summary Input signal enabling auto-grow behaviour.
   */
  autoGrow = input<boolean>(true);

  /**
   * @description Handles native input events from the textarea element.
   * @summary Reads current string value, sets reactive value model signal and emits inputEvent.
   * @param {Event} event The native DOM input event.
   * @return {void} Does not return a value.
   */
  handleInput(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.value.set(value);
    this.inputEvent.emit({ value, event });
  }

  /**
   * @description Handles change events on the textarea.
   * @param {Event} event The native DOM change event.
   */
  handleChange(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.value.set(value);
    this.changeEvent.emit({ value, event });
  }

  /**
   * @description Handles blur events on the textarea.
   * @param {FocusEvent} event The native DOM focus event.
   */
  handleBlur(event: FocusEvent): void {
    this.blurEvent.emit(event);
  }

  /**
   * @description Handles focus events on the textarea.
   * @param {FocusEvent} event The native DOM focus event.
   */
  handleFocus(event: FocusEvent): void {
    this.focusEvent.emit(event);
  }
}
