/**
 * @module lib/components/form-elements/error-message
 * @description Form field validation error message display component.
 * @summary Exposes {@link DcfFieldErrorComponent}, a standalone error presentation component that renders localized or formatted error text.
 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Dynamic } from '../../../engine/decorators';
import type { IDecafComponent } from '../../../shared/interfaces';
import { errorMessageTheme } from './theme';
import type { IErrorMessageTheme } from './theme';

/**
 * @description Standalone form field error message component.
 * @summary Displays validation error feedback below or alongside form controls when an error message string is present.
 * @class DcfFieldErrorComponent
 * @example
 * ```html
 * <ngx-decaf-field-error [error]="errorMessage"></ngx-decaf-field-error>
 * ```
 * @mermaid
 * sequenceDiagram
 *   ParentForm->>DcfFieldErrorComponent: error input updated
 *   DcfFieldErrorComponent-->>Template: Render error message text
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-field-error',
  imports: [],
  templateUrl: './error.component.html',
  styleUrl: './error.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfFieldErrorComponent implements IDecafComponent {
  /**
   * @description Template class slots of the field error message component.
   * @summary Carries the theme map consumed by the template (the field wrapper and the error
   * text paragraph).
   * @type {IErrorMessageTheme}
   * @memberOf DcfFieldErrorComponent
   */
  protected readonly theme: IErrorMessageTheme = errorMessageTheme;

  className = input<string>('');

  /**
   * @description Error message text to be displayed.
   * @summary Reactive input signal receiving the validation error string; renders nothing when empty.
   */
  error = input<string>('');

  /**
   * @description DOM id for the rendered error element.
   * @summary Host controls reference this id through `aria-describedby` while the error renders
   * (the `<path>-error` contract, S4); absent when the hosting field does not supply one.
   */
  errorId = input<string>('');
}
