/**
 * @module app/models/HandlersDemoModel
 * @description Model used by the handler demonstration routes.
 * @summary Maps model UI hooks and CRUD transaction hooks to {@link RenderProbeHandler}.
 */
import { pk } from '@decaf-ts/core';
import { OperationKeys, readonly } from '@decaf-ts/db-decorators';
import { Model, model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import {
  ComponentEventNames,
  hideOn,
  TransactionHooks,
  uielement,
  uihandlers,
  uilistmodel,
  uilistprop,
  uimodel,
} from '@decaf-ts/ui-decorators';
import { RenderProbeHandler } from '../handlers/RenderProbeHandler';

/**
 * @description Persisted demo model for class-based `@uihandlers`.
 * @summary One handler class is mapped to render, submit and transaction-hook keys. Render hooks
 * show on CRUD render nodes and model-driven root lists; explicit tag+model direct-component
 * rendering does not apply model `@uihandlers`.
 * Submit handlers own persistence through the model directive. The `handle` fallback persists a
 * SubmitEvent and only shows a toast for unrelated fallback keys such as `validate`.
 * @class HandlersDemoModel
 * @extends {Model}
 * @memberOf module:app/models/HandlersDemoModel
 */
@uilistmodel('ngx-decaf-list-item', { icon: 'ti-puzzle' })
@uimodel('ngx-decaf-crud-form', {})
@uihandlers({
  [ComponentEventNames.Render]: RenderProbeHandler,
  [ComponentEventNames.Submit]: RenderProbeHandler,
  [TransactionHooks.BeforeCreate]: RenderProbeHandler,
  [TransactionHooks.AfterCreate]: RenderProbeHandler,
  [TransactionHooks.BeforeUpdate]: RenderProbeHandler,
  [TransactionHooks.AfterUpdate]: RenderProbeHandler,
  validate: RenderProbeHandler,
})
@model()
export class HandlersDemoModel extends Model {
  @pk({ type: Number })
  @hideOn(OperationKeys.CREATE)
  @uilistprop('uid')
  @readonly()
  @uielement('ngx-decaf-crud-field', { label: 'Id' })
  id!: number;

  @required()
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', { label: 'Name (create or update to see the transaction hooks)', type: 'text' })
  name!: string;

  constructor(args: ModelArg<HandlersDemoModel> = {}) {
    super(args);
  }
}
