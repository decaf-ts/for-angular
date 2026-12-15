/**
 * @module app/layouts/DashboardLayout
 * @description Model-driven dashboard: a root `ngx-decaf-layout` with three titled rows.
 * @summary Rendered by the `/dashboard` model route through the default page.
 */
import { OperationKeys } from '@decaf-ts/db-decorators';
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uielement, uilayout, uilayoutprop } from '@decaf-ts/ui-decorators';
import { CategoryModel } from '../models/CategoryModel';
import { EmployeeModel } from '../models/EmployeeModel';

@uilayout(
  'ngx-decaf-layout',
  3,
  ['layouts.dashboard.first_title', 'layouts.dashboard.second_title', 'layouts.dashboard.third_title'],
  {
    // Spacing is declared by this grid (grid.scss contract): the medium gap gives the column gutter
    // and the space between row grids; the row gap spaces the row title from its content.
    gap: 'medium',
  }
)
@model()
export class DashboardLayout extends Model {
  @uielement('ngx-decaf-empty-state', {
    title: 'First component - full width',
    subtitle: 'Using all layout columns',
  })
  @uilayoutprop('full', 1)
  main!: string;

  @uilayoutprop(3, 2)
  @uichild(EmployeeModel.name, 'ngx-decaf-crud-form', { card: 'default', flexMode: true })
  employee!: EmployeeModel;

  @uielement('ngx-decaf-empty-state', { match: true })
  @uilayoutprop(1, 3)
  employeeRight!: string;

  @uilayoutprop(1, 3)
  @uichild(CategoryModel.name, 'ngx-decaf-crud-form', { card: 'default', operation: OperationKeys.CREATE })
  category!: CategoryModel;

  @uielement('ngx-decaf-empty-state', {
    title: 'Segundo componente',
    subtitle: 'Subtítulo do segundo componente',
    className: 'dcf-card-default',
  })
  @uilayoutprop(1, 3)
  categoryRight!: string;

  constructor(args: ModelArg<DashboardLayout> = {}) {
    super(args);
  }
}
