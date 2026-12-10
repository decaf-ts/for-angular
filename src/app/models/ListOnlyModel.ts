/**
 * @module app/models/ListOnlyModel
 * @description Minimal model for observing list-only decoration behavior.
 */

import { pk } from '@decaf-ts/core';
import { model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uielement, uilistmodel, uilistprop } from '@decaf-ts/ui-decorators';
import { AppBaseModel } from './BaseModel';

@uilistmodel('ngx-decaf-list-item')
@model()
export class ListOnlyModel extends AppBaseModel {
  @pk({ type: Number })
  id!: number;

  @required()
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', { label: 'name', type: 'text' })
  name!: string;

  constructor(args: ModelArg<ListOnlyModel> = {}) {
    super(args);
  }
}
