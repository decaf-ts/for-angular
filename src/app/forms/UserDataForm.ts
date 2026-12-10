/**
 * @module app/forms/UserDataForm
 * @summary Stepped form model behind the `user-data` request modal.
 * @description Rendered through `ngx-decaf-renderer` (`DcfCrudWizardComponent`) so the library
 * engine wires the page FormGroups and per-field FormControls automatically.
 */
import { model, Model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uielement, uipageprop, uisteppedmodel } from '@decaf-ts/ui-decorators';

/**
 * @description Two-step user data collection model rendered inside the user-request modal.
 * @class UserDataForm
 * @extends {Model}
 * @memberOf module:app/forms/UserDataForm
 */
@uisteppedmodel(
  'ngx-decaf-crud-wizard',
  [
    { title: 'user-request.step1.title', description: 'user-request.step1.description' },
    { title: 'user-request.step2.title', description: 'user-request.step2.description' },
  ],
  true
)
@model()
export class UserDataForm extends Model {
  /** @description Step 1 required full name. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'user-request.name.label',
    placeholder: 'user-request.name.placeholder',
  })
  @uipageprop(1)
  name!: string;

  /** @description Step 2 required email address. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'user-request.email.label',
    placeholder: 'user-request.email.placeholder',
  })
  @uipageprop(2)
  email!: string;

  constructor(arg?: ModelArg<UserDataForm>) {
    super(arg);
  }
}
