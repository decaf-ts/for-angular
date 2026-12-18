/**
 * @module lib/components/form-elements/password-field
 * @description Standalone password form element component with toggleable show/hide visibility.
 * @summary Exposes {@link DcfPasswordFieldComponent}, a secure password input control extending {@link DcfFormFieldDirective} with interactive visibility toggle and full reactive form validation.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, signal, computed} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DcfFormFieldDirective } from '../../../directives/form-field/form-field.directive';
import { Dynamic } from '../../../engine/decorators';
import { DcfIconComponent } from '../../icon/icon.component';

import { DcfInputFieldComponent } from '../input-field/input-field.component';
import { inputFieldTheme } from '../input-field/theme';
import type { IInputFieldTheme } from '../input-field/theme';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import { passwordFieldTheme } from './theme';
import type { IPasswordFieldTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Standalone password field component with toggleable visibility.
 * @summary Extends {@link DcfFormFieldDirective} to render a secure password input with visibility toggle (eye/eye-off), read-only masking, and reactive form validation.
 * @class DcfPasswordFieldComponent
 * @example
 * ```html
 * <ngx-decaf-password-field [label]="'Password'" [(value)]="userPassword"></ngx-decaf-password-field>
 * ```
 * @mermaid
 * sequenceDiagram
 *   User->>DcfPasswordFieldComponent: Click toggle visibility button
 *   DcfPasswordFieldComponent->>DcfPasswordFieldComponent: togglePasswordVisibility()
 *   DcfPasswordFieldComponent-->>User: Toggle between 'password' and 'text' input type
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-password-field',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    DcfIconComponent,
    DcfLabelComponent,
    DcfFieldErrorComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './password-field.component.html',
})
export class DcfPasswordFieldComponent extends DcfInputFieldComponent {
  /**
   * @description Template class slots of the password field component.
   * @summary Carries the theme map consumed by the template (read-only branch, per-branch group
   * wrappers, actions overlay, clear and toggle icon palettes, hint text).
   *
   * @type {IPasswordFieldTheme}
   * @memberOf DcfPasswordFieldComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IInputFieldTheme & IPasswordFieldTheme>>}
   */
  override readonly theme = input<Partial<IInputFieldTheme & IPasswordFieldTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IInputFieldTheme & IPasswordFieldTheme>}
   */
  protected override readonly resolvedTheme = computed<IInputFieldTheme & IPasswordFieldTheme>(() => mergeTheme<IInputFieldTheme & IPasswordFieldTheme>({ ...inputFieldTheme, ...passwordFieldTheme } as unknown as IInputFieldTheme & IPasswordFieldTheme, this.theme()));

  /**
   * @description Reactive signal tracking password plain-text visibility.
   */
  showPassword = signal<boolean>(false);

  /**
   * @description Autocomplete attribute specifying browser autofill behavior (e.g. current-password or new-password).
   */
  override autocomplete = input<string>('current-password');

  /**
   * @description Whether to display the show/hide password toggle button.
   */
  showToggle = input<boolean>(true);

  /**
   * @description Puts the control into read-only mode.
   */
  override readonly = input(false);

  /**
   * @description Whether to display an inline clear button when a value is present.
   */
  override clearInput = input<boolean>(false);

  /**
   * @description Toggles between masked password and plain text.
   */
  togglePasswordVisibility(): void {
    if (!this.disabled() && !this.readonly()) {
      this.showPassword.update((visible) => !visible);
    }
  }
}
