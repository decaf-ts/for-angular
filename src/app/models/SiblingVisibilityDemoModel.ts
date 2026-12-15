/** @module app/models/SiblingVisibilityDemoModel */
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, uielement, uihandlers, uimodel, uion } from '@decaf-ts/ui-decorators';
import { SiblingVisibilityDemoHandler, SiblingVisibilitySubmitHandler } from '../handlers/SiblingVisibilityDemoHandler';

/**
 * @description Demo model for switch-driven sibling field visibility.
 * @summary A `switcher` checkbox controls the `street` and `city` siblings through a property-level
 * change handler; the submit handler shows the payload toast.
 * @class SiblingVisibilityDemoModel
 * @extends {Model}
 */
@uimodel('ngx-decaf-crud-form', {})
@uihandlers({ [ComponentEventNames.Submit]: SiblingVisibilitySubmitHandler })
@model()
export class SiblingVisibilityDemoModel extends Model {
  /** @description Controlling switch for the sibling fields. */
  @uielement('ngx-decaf-crud-field', {
    label: 'visibilityDemo.hasAddress',
    type: 'checkbox',
    switcher: true,
  })
  @uion({ [ComponentEventNames.Change]: () => SiblingVisibilityDemoHandler })
  hasAddress!: boolean;

  /** @description Sibling text field hidden when `hasAddress` is off. */
  @uielement('ngx-decaf-crud-field', { label: 'visibilityDemo.street', type: 'text' })
  street!: string;

  /** @description Sibling text field hidden when `hasAddress` is off. */
  @uielement('ngx-decaf-crud-field', { label: 'visibilityDemo.city', type: 'text' })
  city!: string;

  /** @param {ModelArg<SiblingVisibilityDemoModel>} [args] - Initial model values. */
  constructor(args: ModelArg<SiblingVisibilityDemoModel> = {}) {
    super(args);
  }
}
