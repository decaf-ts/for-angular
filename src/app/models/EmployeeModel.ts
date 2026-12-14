import { pk } from '@decaf-ts/core';
import { model, ModelArg, required } from '@decaf-ts/decorator-validation';
import { HTML5InputTypes, uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { AppBaseModel } from './BaseModel';

const EMPLOYEE_OCCUPATIONS = [
  { text: 'Software Engineer', value: 'Software Engineer' },
  { text: 'Frontend Developer', value: 'Frontend Developer' },
  { text: 'Backend Developer', value: 'Backend Developer' },
  { text: 'QA Engineer', value: 'QA Engineer' },
  { text: 'Product Manager', value: 'Product Manager' },
];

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
    options: () => Promise.resolve(EMPLOYEE_OCCUPATIONS),
  })
  occupation!: string;

  @uilistprop('info')
  birthdate!: Date | string;

  hiredAt!: Date;

  constructor(args: ModelArg<EmployeeModel> = {}) {
    super(args);
  }
}
