import { pk } from '@decaf-ts/core';
import { model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { HTML5InputTypes, uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { AppBaseModel } from './BaseModel';
import { CategoryModel } from './CategoryModel';

@uilistmodel('ngx-decaf-list-item', { icon: 'ti-user' })
@uimodel('ngx-decaf-crud-form', { rows: 1, cols: 1 })
@model()
export class EmployeeModel extends AppBaseModel {
  @uilistprop('uid')
  @uielement('ngx-decaf-crud-field', {
    label: 'employee.id.label',
    placeholder: 'employee.id.placeholder',
  })
  @pk({ type: Number })
  id!: number;

  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'employee.name.label',
    placeholder: 'employee.name.placeholder',
  })
  @uilistprop('title')
  name!: string;

  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'employee.occupation.label',
    placeholder: 'employee.occupation.placeholder',
    type: HTML5InputTypes.SELECT,
    options: () => CategoryModel,
    optionsMapper: (category: CategoryModel) => ({ text: category.name, value: String(category.id) }),
  })
  occupation!: string;

  @uilistprop('info')
  birthdate!: Date | string;

  hiredAt!: Date;

  constructor(args: ModelArg<EmployeeModel> = {}) {
    super(args);
  }
}
