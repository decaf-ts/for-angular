/**
 * @module app/forms/LoginForm
 * @description User authentication form model.
 * @summary Defines the {@link LoginForm} model carrying username and password properties,
 * decorated with Decaf UI element and validation decorators.
 */
import { minlength, model, Model, type ModelArg, password, required } from '@decaf-ts/decorator-validation';
import { uielement, uihandlers, uimodel } from '@decaf-ts/ui-decorators';
import { LoginHandler } from '../handlers/LoginHandler';

/**
 * @description Login form data model.
 * @summary Renders as an `ngx-decaf-crud-form` binding {@link LoginHandler} to the `login` action.
 * Exposes username (text) and password (password) fields with baseline default values.
 *
 * @class LoginForm
 * @extends {Model}
 * @memberOf module:app/forms/LoginForm
 */
@uimodel('ngx-decaf-crud-form', { buttons: { clear: false } })
@uihandlers({
  login: LoginHandler,
})
@model()
export class LoginForm extends Model {
  /**
   * @description User identifier input field (required, minimum length 4).
   */
  @required()
  @minlength(4)
  @uielement('ngx-decaf-crud-field', {
    label: 'Username',
    placeholder: 'Type your username',
  })
  username!: string;

  /**
   * @description Secret password credentials input field.
   */
  @password()
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'Password',
    placeholder: 'Type your password',
  })
  password!: string;

  /**
   * @description Instantiates a LoginForm with spec-mandated baseline defaults.
   * @param {ModelArg<LoginForm>} [args={}] Optional constructor arguments overriding defaults.
   */
  constructor(args: ModelArg<LoginForm> = {}) {
    super(args);
  }
}
