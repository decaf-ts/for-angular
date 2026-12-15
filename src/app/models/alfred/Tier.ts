/**
 * @module app/models/alfred/Tier
 * @description Ported Alfred Tier definition.
 * @summary Upstream model representing an access tier with an enum select primary key.
 *
 * MIGRATION NOTES (upstream: the-alfred-ai/modules/core/core/src/shared/model/accounts/Tier.ts, ported 2026-09-26):
 * - `@uses(TypeORMFlavour)` dropped: this demo persists through the SessionRamAdapter.
 * - `@uilistmodel` icon adapted from Ionic's `globe-outline` to the tabler `ti-world` used by
 *   this library's list items.
 */

import { column, pk, table } from '@decaf-ts/core';
import { description } from '@decaf-ts/decoration';
import { Model, model, option, required, type, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { BaseModel } from './BaseModel';
import { Tiers } from './constants';

/**
 * @class Tier
 * @extends BaseModel
 * @description Access tier domain model ported from Alfred.
 * @memberOf module:app/models/alfred/Tier
 */
@description('Represents an access tier')
@table('tiers')
@uimodel('ngx-decaf-crud-form')
@uilistmodel('ngx-decaf-list-item', {
  icon: 'ti-world',
})
@model()
export class Tier extends BaseModel {
  /**
   * @description Tier identifier drawn from the Tiers enum; rendered as a select.
   */
  @description('Tier identifier')
  @pk({ type: String })
  @type(String)
  @option(Tiers)
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', {
    label: 'tier.id.label',
    placeholder: 'tier.id.placeholder',
    type: 'select',
    options: Object.values(Tiers).map((item) => ({ text: item, value: item })),
  })
  id!: Tiers;

  /**
   * @description The tier description.
   */
  @description('The tier description')
  @column()
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'tier.description.label',
    placeholder: 'tier.description.placeholder',
  })
  @uilistprop('description')
  description!: string;

  constructor(arg?: ModelArg<Tier>) {
    super(arg);
  }
}

Model.register(Tier, 'Tier');
