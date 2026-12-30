/**
 * @module stories/models/StoryCategoryModel
 * @description Category model of the stories.
 * @summary Copy of the demo application's `CategoryModel`. A story outside `src/app` imports nothing of the demo application; it declares the same decorators and data, under its own registry and table name.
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
import { StoryBaseModel } from './StoryBaseModel';

export const STORY_CATEGORY_PERIOD_OPTIONS = [
  { text: 'category.period.options.all', value: 'all' },
  { text: 'category.period.options.fifteen', value: 'fifteen' },
  { text: 'category.period.options.month', value: 'month' },
  { text: 'category.period.options.year', value: 'year' },
];

/**
 * @class StoryCategoryModel
 * @extends Model
 * @description Category domain model ported from upstream for-angular.
 * @memberOf module:stories/models/StoryCategoryModel
 */
@uilistmodel('ngx-decaf-list-item', { icon: 'ti-cup' })
@uilayout('ngx-decaf-crud-form', true, 1, {
  borders: false,
  gap: UIMediaBreakPoints.XLARGE,
})
@model()
export class StoryCategoryModel extends StoryBaseModel {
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
    options: STORY_CATEGORY_PERIOD_OPTIONS,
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

  constructor(args: ModelArg<StoryCategoryModel> = {}) {
    super(args);
  }
}
