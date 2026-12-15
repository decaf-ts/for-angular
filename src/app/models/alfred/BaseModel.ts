/**
 * @module app/models/alfred/BaseModel
 * @description Ported Alfred base persistence model with common audit fields.
 * @summary Abstract root for all Alfred domain models: createdAt/updatedAt audit timestamps,
 * who-did-it fields, and an optimistic-locking version, extending the validation Model so every
 * concrete model shares consistent metadata.
 *
 * MIGRATION NOTES (upstream: the-alfred-ai/modules/core/core/src/shared/model/BaseModel.ts, ported 2026-09-26):
 * - `@uses(TypeORMFlavour)` dropped: the flavour constant belongs to the Alfred core, which
 *   targets TypeORM; this demo persists through the SessionRamAdapter.
 * - Audit fields carry this repository's audit convention (display-only): createdAt/updatedAt
 *   are hidden on CREATE and UPDATE forms so no form control ever submits them (the
 *   `NgxFormService.getFormData` corruption family, BUG-22-09-2026-08 follow-up), and
 *   createdBy/updatedBy/version are hidden on every rendered operation.
 * - `@uielement` labels added for the fields READ still renders.
 */

import { column, createdAt, updatedAt } from '@decaf-ts/core';
import { OperationKeys, version } from '@decaf-ts/db-decorators';
import { description } from '@decaf-ts/decoration';
import { Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { hideOn, uielement } from '@decaf-ts/ui-decorators';

/**
 * @description Base persistence model with common audit fields.
 * @summary Provides createdAt, updatedAt, and optimistic locking version fields for all domain
 * models, extending the core validation Model to ensure consistent metadata handling.
 * @param {ModelArg<BaseModel>} arg Optional initialization argument for the base model (propagated to the parent Model)
 * @class BaseModel
 */
@description('Alfred base model with audit fields')
export abstract class BaseModel<ASYNC extends boolean = false> extends Model<ASYNC> {
  /**
   * @description Timestamp marking when the record was created.
   */
  @description('Timestamp marking when the record was created')
  @column()
  @createdAt()
  @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  @uielement('ngx-decaf-crud-field', {
    label: 'alfred.createdAt.label',
    type: 'textarea',
    readonly: true,
  })
  createdAt!: Date;

  /**
   * @description Timestamp marking when the record was last updated.
   */
  @description('Timestamp marking when the record was last updated')
  @column()
  @updatedAt()
  @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  @uielement('ngx-decaf-crud-field', {
    label: 'alfred.updatedAt.label',
    type: 'textarea',
    readonly: true,
  })
  updatedAt!: Date;

  // /**
  //  * @description User who last updated the record.
  //  */
  // @description('User who last updated the record')
  // @column()
  // @updatedBy()
  // @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE, OperationKeys.READ)
  // updatedBy!: string;

  // /**
  //  * @description User who created the record.
  //  */
  // @description('User who created the record')
  // @column()
  // @createdBy()
  // @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE, OperationKeys.READ)
  // createdBy!: string;

  /**
   * @description Optimistic locking version field.
   */
  @description('Optimistic locking version field')
  @column()
  @version()
  version!: number;

  protected constructor(arg?: ModelArg<BaseModel>) {
    super(arg);
  }
}
