/**
 * @module app/models/NoOperationDemoModel
 * @description Form-only demo model for the default-operation route.
 * @summary `@uimodel` declares the render component; it does not require a CRUD form. Without
 * `@uilistmodel` the model has no list and the route does not expand CRUD children. With no
 * operation declared, `NgxRenderingEngine.resolveOperation` defaults to CREATE and the standard
 * form submit persists this model. To select another operation, put `operation` in the model's
 * own `@uimodel` props (as `ModelBuilderPageModel` does); that declaration wins over the default.
 */
import { pk } from '@decaf-ts/core';
import { OperationKeys, readonly } from '@decaf-ts/db-decorators';
import { Model, model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { hideOn, uielement, uimodel } from '@decaf-ts/ui-decorators';
import { AppBaseModel } from './BaseModel';

/** @description Form-only model; no `@uilistmodel`, `@createdBy` or `@updatedBy` decoration. */
@uimodel('ngx-decaf-crud-form')
@model()
export class NoOperationDemoModel extends AppBaseModel {
  /** @description Generated primary key, hidden on CREATE. */
  @pk({ type: Number })
  @hideOn(OperationKeys.CREATE)
  @readonly()
  @uielement('ngx-decaf-crud-field', {
    label: 'noOperationDemo.id.label',
    placeholder: 'noOperationDemo.id.placeholder',
  })
  id!: number;

  /** @description Required display name. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'noOperationDemo.name.label',
    placeholder: 'noOperationDemo.name.placeholder',
    type: 'text',
  })
  name!: string;

  /** @description Required department or team name. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'noOperationDemo.department.label',
    placeholder: 'noOperationDemo.department.placeholder',
    type: 'text',
  })
  department!: string;

  /** @description Optional notes. */
  @uielement('ngx-decaf-crud-field', {
    label: 'noOperationDemo.notes.label',
    placeholder: 'noOperationDemo.notes.placeholder',
    type: 'textarea',
  })
  notes?: string;

  constructor(args: ModelArg<NoOperationDemoModel> = {}) {
    super(args);
  }
}
