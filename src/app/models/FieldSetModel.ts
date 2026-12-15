import { Cascade, oneToMany, pk } from '@decaf-ts/core';
import { model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { AppBaseModel } from './BaseModel';
import { CategoryModel } from './CategoryModel';

@uilistmodel('ngx-decaf-list-item', { icon: 'ti-cup' })
@uimodel('ngx-decaf-crud-form')
@model()
export class FieldSetModel extends AppBaseModel {
  @pk({ type: Number })
  @uilistprop('title')
  id!: number;

  // @list(CategoryModel, 'Array')
  @oneToMany(() => CategoryModel, { update: Cascade.CASCADE, delete: Cascade.CASCADE }, true)
  @uichild(CategoryModel.name, 'ngx-decaf-fieldset', { max: 2, borders: false, required: true }, true)
  @uilistprop('description')
  category!: CategoryModel[];

  constructor(args: ModelArg<FieldSetModel> = {}) {
    super(args);
  }
}
