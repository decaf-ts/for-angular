/**
 * @module stories/models/StoryUserModel
 * @description User model nested in `StoryDemoModel`.
 * @summary Copy of the demo application's `UserModel`. A story outside `src/app` imports nothing of the demo application; it declares the same decorators and data, under its own registry and table name.
 */

import { oneToOne, pk } from '@decaf-ts/core';
import { Model, model, password, required, type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { StoryBaseModel } from './StoryBaseModel';
import { StoryCategoryModel } from './StoryCategoryModel';

/**
 * @class StoryUserModel
 * @extends Model
 * @description User domain model ported from upstream for-angular.
 * @memberOf module:stories/models/StoryUserModel
 */
@uilistmodel('ngx-decaf-list-item', { icon: 'ti-user' })
@uimodel('ngx-decaf-crud-form')
@model()
export class StoryUserModel extends StoryBaseModel {
  /**
   * @description Numeric primary key.
   */
  @pk({ type: Number })
  @uilistprop('uid')
  @uielement('ngx-decaf-crud-field', {
    label: 'user.id.label',
    placeholder: 'user.id.placeholder',
  })
  id!: number;

  /**
   * @description Required username.
   */
  @required()
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', {
    label: 'user.username.label',
  })
  username!: string;

  /**
   * @description Required secret.
   * @summary No model-level match against the parent's `password`: `StoryUserModel` is persisted as
   * its own entity through the `StoryDemoModel.user` relation, where no parent exists. The match is
   * enforced by the parent form instead (see `StoryDemoModel.password`).
   */
  @required()
  @password()
  @uielement('ngx-decaf-crud-field', {
    label: 'user.secret.label',
  })
  secret!: string;

  /**
   * @description Nested category group; rendered as a fieldset.
   */
  @oneToOne(StoryCategoryModel)
  @uichild(StoryCategoryModel.name, 'ngx-decaf-fieldset', { collapsable: false })
  category!: StoryCategoryModel;

  constructor(args: ModelArg<StoryUserModel> = {}) {
    super(args);
  }
}

Model.register(StoryUserModel, 'StoryUserModel');
