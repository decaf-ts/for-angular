/**
 * @module app/forms/FormElementsDynamicItem
 * @description Item model of the dynamic (late-joined input) validation section.
 * @summary One required text leaf rendered by the `ngx-decaf-input` tag itself, never through
 * the `ngx-decaf-crud-field` wrapper: the fieldset links this model and the input must resolve
 * its own row `FormControl` through its `resolvedControl` computed.
 */
import { model, Model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { HTML5InputTypes, uielement, uimodel } from '@decaf-ts/ui-decorators';

/**
 * @description Row payload of the dynamic fieldset.
 * @summary Carries the single required text value the validation page types into the dynamic
 * section. The class-level `@uimodel('')` gives `@uichild` the ui metadata it requires; the
 * declared fieldset tag replaces it when the model is rendered as a child.
 * @class FormElementsDynamicItem
 * @extends {Model}
 * @memberOf module:app/forms/FormElementsDynamicItem
 */
@uimodel('', {})
@model()
export class FormElementsDynamicItem extends Model {
  /**
   * @description Required text value of one dynamic row.
   * @summary Declared straight on the `ngx-decaf-input` tag (not the crud-field wrapper), so the
   * input component itself resolves the row control the fieldset registers after the first
   * render.
   */
  @required()
  @uielement('ngx-decaf-input', {
    label: 'formElementsPage.dynamic_item_label',
    placeholder: 'formElementsPage.dynamic_item_placeholder',
    hint: 'formElementsPage.dynamic_item_hint',
    type: HTML5InputTypes.TEXT,
  })
  value?: string;

  /**
   * @description Instantiates the row with defaults.
   * @param {ModelArg<FormElementsDynamicItem>} [args={}] Optional constructor arguments.
   */
  constructor(args: ModelArg<FormElementsDynamicItem> = {}) {
    super(args);
  }
}
