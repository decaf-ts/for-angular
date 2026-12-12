/**
 * @module lib/components/form-elements/text-area
 * @description Standalone multi-line text area form element component.
 * @summary Exposes {@link DcfTextAreaComponent}, a multi-line text input control extending {@link DcfFormFieldDirective} with rows, hint, and stateful styling.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, effect, input, viewChild } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Dynamic } from '../../../engine/decorators';
import { DcfFormFieldDirective } from '../../../directives/form-field/form-field.directive';

import { DcfIconComponent } from '../../icon/icon.component';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import { textAreaTheme } from './theme';
import type { ITextAreaTheme } from './theme';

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
  protected override get theme(): ITextAreaTheme {
    return textAreaTheme;
  }

  /**
   * @description Number of visible text lines.
   * @summary Input signal controlling the textarea rows attribute, defaulting to 3.
   */
  private readonly textareaControl = viewChild<ElementRef<HTMLTextAreaElement>>('textareaControl');

  constructor() {
    super();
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
