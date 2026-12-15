/**
 * @module app/forms/FormElementsDynamicForm
 * @description Form model of the dynamic (late-joined input) validation section.
 * @summary Renders as an `ngx-decaf-crud-form` hosting one multiple `ngx-decaf-fieldset` whose
 * linked item model declares its required text directly on the `ngx-decaf-input` tag. The
 * purpose is to prove the input's control resolution when the row control joins the form group
 * after the first render; no record is persisted (see {@link FormElementsSubmitHandler}).
 */
import { Cascade, oneToMany } from '@decaf-ts/core';
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, uichild, uihandlers, uimodel } from '@decaf-ts/ui-decorators';
import { FormElementsSubmitHandler } from '../handlers/FormElementsSubmitHandler';
import { FormElementsDynamicItem } from './FormElementsDynamicItem';

/**
 * @description Form owning the dynamic multiple fieldset.
 * @summary Mirrors the `FieldSetModel.category` declaration (`@oneToMany` + array `@uichild`)
 * with a required fieldset, so the entry form opens on render and the add path stores each row
 * typed into the direct `ngx-decaf-input` tag.
 * @class FormElementsDynamicForm
 * @extends {Model}
 * @memberOf module:app/forms/FormElementsDynamicForm
 */
@uimodel('ngx-decaf-crud-form', { buttons: { clear: false } })
@uihandlers({ [ComponentEventNames.Submit]: FormElementsSubmitHandler })
@model()
export class FormElementsDynamicForm extends Model {
  /**
   * @description Rows of the dynamic multiple fieldset (no maximum, required entry form).
   */
  @oneToMany(() => FormElementsDynamicItem, { update: Cascade.CASCADE, delete: Cascade.CASCADE }, true)
  @uichild(
    FormElementsDynamicItem.name,
    'ngx-decaf-fieldset',
    {
      title: 'formElementsPage.dynamic_fieldset_title',
      required: true,
    },
    true
  )
  items!: FormElementsDynamicItem[];

  /**
   * @description Instantiates the form with defaults.
   * @param {ModelArg<FormElementsDynamicForm>} [args={}] Optional constructor arguments.
   */
  constructor(args: ModelArg<FormElementsDynamicForm> = {}) {
    super(args);
  }
}
