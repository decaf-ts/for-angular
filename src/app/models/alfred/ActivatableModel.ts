/**
 * @module app/models/alfred/ActivatableModel
 * @description Ported Alfred base model for entities that can be enabled or disabled.
 * @summary Extends BaseModel with a boolean active flag to include or exclude records from
 * processing without deleting them.
 *
 * MIGRATION NOTES (upstream: the-alfred-ai/modules/core/core/src/shared/model/ActivatableModel.ts, ported 2026-09-26):
 * - `@uielement` label added so the flag renders a translated label instead of the raw prop name.
 */

import { column } from '@decaf-ts/core';
import { description } from '@decaf-ts/decoration';
import { type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uielement } from '@decaf-ts/ui-decorators';
import { BaseModel } from './BaseModel';

/**
 * @description Base model for entities that can be enabled or disabled.
 * @summary Introduces a boolean active flag; toggling it quickly disables a record without a delete.
 * @param {ModelArg<ActivatableModel>} arg Optional initialization argument for the base model
 * @class ActivatableModel
 */
@description('Alfred activatable base model')
export abstract class ActivatableModel<ASYNC extends boolean = false> extends BaseModel<ASYNC> {
  /**
   * @description Indicates whether the entity is currently active.
   */
  @description('Indicates whether the entity is currently active')
  @column()
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'alfred.active.label',
  })
  active: boolean = true;

  protected constructor(arg?: ModelArg<ActivatableModel>) {
    super(arg);
  }
}
