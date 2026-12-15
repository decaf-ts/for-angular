/**
 * @module app/models/alfred/AIPersonalityTrait
 * @description Ported Alfred AI personality trait definition.
 * @summary Upstream model describing a named personality trait with a 0-100 level and description,
 * rendered as a multiple-entry CRUD form.
 *
 * MIGRATION NOTES (upstream: src/alfred/AI/AIPersonalityTrait.ts, moved 2026-12-09 so `src/app`
 * self-contains every model it imports).
 */

import { column, pk } from '@decaf-ts/core';
import { max, maxlength, min, minlength, model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uielement, uilayoutprop, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { BaseModel } from './BaseModel';

@uimodel('ngx-decaf-crud-form', { multiple: true })
@model()
export class AIPersonalityTrait extends BaseModel {
  @pk()
  id!: number;

  @column()
  @maxlength(50)
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'personalityTrait.name.label' })
  @uilayoutprop(1)
  @uilistprop('title')
  name!: string;

  @column()
  @max(100)
  @min(0)
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'personalityTrait.level.label', type: 'number' })
  @uilayoutprop(1)
  level!: number;

  @column()
  @maxlength(200)
  @minlength(20)
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'personalityTrait.description.label', type: 'textarea' })
  @uilayoutprop(1)
  @uilistprop('description')
  description!: string;

  // eslint-disable-next-line @typescript-eslint/no-useless-constructor
  constructor(arg?: ModelArg<AIPersonalityTrait>) {
    super(arg);
  }
}
