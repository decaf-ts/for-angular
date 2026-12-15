/**
 * @module app/models/UserModel
 * @description Ported UserModel definition.
 * @summary Upstream model representing an application user with a nested CategoryModel child,
 * validation rules, and primary key definition. Dependency of the DemoModel `user` field.
 */

import { oneToOne, pk } from '@decaf-ts/core';
import { Model, model, password, required, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { AppBaseModel } from './BaseModel';
import { CategoryModel } from './CategoryModel';

/**
 * @class UserModel
 * @extends Model
 * @description User domain model ported from upstream for-angular.
 * @memberOf module:app/models/UserModel
 */
@uilistmodel('ngx-decaf-list-item', { icon: 'ti-user' })
@uimodel('ngx-decaf-crud-form')
@model()
export class UserModel extends AppBaseModel {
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
   * @summary No model-level match against the parent's `password`: `UserModel` is persisted as
   * its own entity through the `DemoModel.user` relation, where no parent exists. The match is
   * enforced by the parent form instead (see `DemoModel.password`).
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
  @oneToOne(CategoryModel)
  @uichild(CategoryModel.name, 'ngx-decaf-fieldset', { collapsable: false })
  category!: CategoryModel;

  constructor(args: ModelArg<UserModel> = {}) {
    super(args);
  }
}

Model.register(UserModel, 'UserModel');
