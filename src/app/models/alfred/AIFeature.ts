/**
 * @module app/models/alfred/AIFeature
 * @description Ported Alfred AI feature definition.
 * @summary Upstream model describing one AI capability chosen from the `AIFeatures` option list,
 * keyed by its own name as the primary key.
 *
 * MIGRATION NOTES (upstream: src/alfred/AIFeature.ts, moved 2026-12-09 so `src/app` self-contains
 * every model it imports; the 42-byte `src/alfred/AI/AIFeature.ts` re-export stays behind).
 */

import { column, pk } from '@decaf-ts/core';
import { model, option, required, type, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { AIFeatures } from './constants';
import { BaseModel } from './BaseModel';

@uimodel('ngx-decaf-crud-form')
@uilistmodel('ngx-decaf-list-item', {
  icon: 'globe-outline',
  className: 'testing',
})
@model()
export class AIFeature extends BaseModel {
  @pk({ type: String })
  @option(AIFeatures)
  @type(String)
  @uielement('ngx-decaf-crud-field', {
    label: 'tier.id.label',
    placeholder: 'tier.id.placeholder',
    type: 'select',
    options: Object.values(AIFeatures).map((item) => ({
      text: item,
      value: item,
    })),
  })
  @uilistprop('title')
  name!: AIFeatures;

  @column()
  @required()
  @uilistprop('description')
  description!: string;

  public constructor(arg?: ModelArg<AIFeature>) {
    super(arg);
  }

  override toString(): string {
    return `${this.name} feature`;
  }
}
