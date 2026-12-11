/**
 * @module app/forms/SteppedForm
 * @description Multi-step demo form model rendered by `ngx-decaf-crud-wizard`.
 * @summary Ported from upstream `src/app/forms/SteppedForm.ts` and adapted to our local wizard tag
 * (`ngx-decaf-crud-wizard`), translated `demo.*` option labels, and {@link StepsFormHandler}
 * submit handling so it runs cleanly on both `/features/steps-form` and `/models/steps-form-model`.
 */
import { date, email, minlength, model, Model, type ModelArg, required, url } from '@decaf-ts/decorator-validation';
import {
  ComponentEventNames,
  HTML5InputTypes,
  uichild,
  uielement,
  uihandlers,
  uilayoutprop,
  uipageprop,
  uisteppedmodel,
} from '@decaf-ts/ui-decorators';

import { DcfCrudWizardComponent } from '../../lib/components/crud-wizard/crud-wizard.component';
import { StepsFormHandler } from '../handlers/StepsFormHandler';
import { CategoryModel } from '../models/CategoryModel';

/**
 * @description Three-step demo form combining a nested category fieldset and contact/profile fields.
 * @class SteppedForm
 * @extends {Model}
 * @memberOf module:app/forms/SteppedForm
 */
@uisteppedmodel(
  'ngx-decaf-crud-wizard',
  [
    { title: 'stepped-form.step1.title', description: 'stepped-form.step1.description' },
    { title: 'stepped-form.step2.title', description: 'stepped-form.step2.description' },
    { title: 'stepped-form.step3.title', description: 'stepped-form.step3.description' },
  ],
  true,
  { cols: 2, rows: 2 }
)
@uihandlers({
  [ComponentEventNames.Submit]: StepsFormHandler,
})
@model()
export class SteppedForm extends Model {
  /**
   * @description Component this form renders by tag that is not served at boot: the wizard, outside
   * the boot barrel. The rendering engine does not read this property; the reference keeps the
   * component's import alive, so evaluating this module runs its `@Dynamic()` and registers its
   * selector.
   */
  static ngxProviders = [DcfCrudWizardComponent];

  /** @description Step 1 nested category group rendered inside a bordered fieldset. */
  @uilayoutprop(2, 1)
  @uipageprop(1)
  @uichild(CategoryModel.name, 'ngx-decaf-fieldset', { borders: true })
  category!: CategoryModel;

  /** @description Step 2 preferred contact period selector. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.contact.label',
    type: HTML5InputTypes.SELECT,
    options: [
      { value: 'morning', text: 'demo.contact.options.morning' },
      { value: 'afternoon', text: 'demo.contact.options.afternoon' },
      { value: 'evening', text: 'demo.contact.options.evening' },
      { value: 'all', text: 'demo.contact.options.all' },
    ],
  })
  @uipageprop(2)
  contact!: string;

  /** @description Step 2 required full name (minimum 2 characters). */
  @required()
  @minlength(2)
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.name.label',
    placeholder: 'demo.name.placeholder',
  })
  @uipageprop(2)
  @uilayoutprop(1)
  name!: string;

  /** @description Step 2 required email address. */
  @required()
  @email()
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.email.label',
    placeholder: 'demo.email.placeholder',
  })
  @uipageprop(2)
  @uilayoutprop(1)
  email!: string;

  /** @description Step 2 required gender radio group. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.gender.label',
    type: HTML5InputTypes.RADIO,
    options: [
      { value: 'Male', text: 'demo.gender.options.male' },
      { value: 'Female', text: 'demo.gender.options.female' },
    ],
  })
  @uipageprop(2)
  @uilayoutprop(2, 1)
  gender!: string;

  /** @description Step 3 required birth date (`yyyy-MM-dd`). */
  @required()
  @date('yyyy-MM-dd')
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.birthdate.label',
  })
  @uipageprop(3)
  birthdate!: Date;

  /** @description Step 3 optional favorite website URL. */
  @url()
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.website.label',
    placeholder: 'demo.website.placeholder',
    type: HTML5InputTypes.URL,
  })
  @uipageprop(3)
  website!: string;

  /** @description Step 3 required terms and conditions acceptance checkbox. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.agree.label',
    type: HTML5InputTypes.CHECKBOX,
  })
  @uipageprop(3)
  agree!: boolean;

  constructor(arg?: ModelArg<SteppedForm>) {
    super(arg);
  }
}
