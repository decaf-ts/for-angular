/**
 * @module app/models/CategoryModel
 * @description Ported CategoryModel definition.
 * @summary Upstream model representing a category with list and form UI decorators,
 * validation rules, and primary key definition.
 */

import { index, pk } from '@decaf-ts/core';
import { OperationKeys, readonly } from '@decaf-ts/db-decorators';
import { Model, model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import {
  hideOn,
  HTML5InputTypes,
  uielement,
  uilayout,
  uilayoutprop,
  uilistmodel,
  uilistprop,
  UIMediaBreakPoints,
} from '@decaf-ts/ui-decorators';
import { AppBaseModel } from './BaseModel';

export const CATEGORY_PERIOD_OPTIONS = [
  { text: 'category.period.options.all', value: 'all' },
  { text: 'category.period.options.fifteen', value: 'fifteen' },
  { text: 'category.period.options.month', value: 'month' },
  { text: 'category.period.options.year', value: 'year' },
];

/**
 * @class CategoryModel
 * @extends Model
 * @description Category domain model ported from upstream for-angular.
 * @memberOf module:app/models/CategoryModel
 */
@uilistmodel('ngx-decaf-list-item', { icon: 'ti-cup' })
@uilayout('ngx-decaf-crud-form', true, 1, {
  borders: false,
  gap: UIMediaBreakPoints.XLARGE,
})
@model()
export class CategoryModel extends AppBaseModel {
  /**
   * @description Numeric primary key; list uid; hidden on CREATE.
   */
  @pk({ type: Number })
  @hideOn(OperationKeys.CREATE)
  @uilistprop('uid')
  @readonly()
  @uielement('ngx-decaf-crud-field', {
    label: 'category.id.label',
    placeholder: 'category.id.placeholder',
  })
  id!: number;

  /**
   * @description Required name; list title.
   */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'category.name.label',
    placeholder: 'category.name.placeholder',
  })
  @uilistprop('title')
  name!: string;

  /**
   * @description Period radio selection defaulting to `all`.
   */
  @required()
  @uilayoutprop('expand')
  @uielement('ngx-decaf-crud-field', {
    label: 'category.period.label',
    type: HTML5InputTypes.RADIO,
    translatable: true,
    justify: 'start',
    labelPlacement: 'end',
    options: CATEGORY_PERIOD_OPTIONS,
  })
  sets?: string;

  /**
   * @description Optional description textarea; list description.
   */
  @uielement('ngx-decaf-crud-field', {
    label: 'category.description.label',
    placeholder: 'category.description.placeholder',
    type: 'textarea',
  })
  @uilistprop('description')
  @index()
  @uilayoutprop(2, 3)
  description!: string;

  constructor(args: ModelArg<CategoryModel> = {}) {
    super(args);
  }
}
