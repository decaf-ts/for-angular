/**
 * @module stories/models/StoryListOnlyModel
 * @description List-only model of the stories.
 * @summary Copy of the demo application's `ListOnlyModel`. A story outside `src/app` imports nothing of the demo application; it declares the same decorators and data, under its own registry and table name.
 */

import { pk } from '@decaf-ts/core';
import { model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uielement, uilistmodel, uilistprop } from '@decaf-ts/ui-decorators';
import { StoryBaseModel } from './StoryBaseModel';

@uilistmodel('ngx-decaf-list-item')
@model()
export class StoryListOnlyModel extends StoryBaseModel {
  @pk({ type: Number })
  id!: number;

  @required()
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', { label: 'name', type: 'text' })
  name!: string;

  constructor(args: ModelArg<StoryListOnlyModel> = {}) {
    super(args);
  }
}
