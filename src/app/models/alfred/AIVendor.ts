/**
 * @module app/models/alfred/AIVendor
 * @description Ported Alfred AI vendor definition.
 * @summary Upstream model describing an AI vendor, its interface option and its one-to-many list
 * of AI models.
 *
 * MIGRATION NOTES (upstream: src/alfred/AI/AIVendor.ts, moved 2026-12-09 so `src/app` self-contains
 * every model it imports):
 * - The createdAt/updatedAt audit re-declarations are kept so rendering is unchanged (audit labels
 *   and the list timestamp `subinfo` slot come from them).
 */

import { AIModel } from './AIModel';
import { minlength, model, option, required } from '@decaf-ts/decorator-validation';
import type { type ModelArg } from '@decaf-ts/decorator-validation';
import { Cascade, column, oneToMany, pk } from '@decaf-ts/core';
import { AIVendors } from './constants';
import { ActivatableModel } from './ActivatableModel';
import { hideOn, uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { OperationKeys } from '@decaf-ts/db-decorators';

@uimodel('ngx-decaf-crud-form')
@uilistmodel('ngx-decaf-list-item', {
  icon: 'globe-outline',
  className: 'testing',
})
@model()
export class AIVendor extends ActivatableModel {
  @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  @uielement('ngx-decaf-crud-field', {
    label: 'audit.createdAt.label',
    placeholder: 'audit.createdAt.placeholder',
    type: 'textarea',
    readonly: true,
  })
  declare createdAt: Date;

  @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  @uielement('ngx-decaf-crud-field', {
    label: 'audit.updatedAt.label',
    placeholder: 'audit.updatedAt.placeholder',
    type: 'textarea',
    readonly: true,
  })
  @uilistprop('subinfo')
  declare updatedAt: Date;

  // @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  // @uielement('ngx-decaf-crud-field', {
  // label: 'audit.createdBy.label',
  // placeholder: 'audit.createdBy.placeholder',
  // readonly: true,
  // })
  // override createdBy!: string;

  // @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  // @uielement('ngx-decaf-crud-field', {
  // label: 'audit.updatedBy.label',
  // placeholder: 'audit.updatedBy.placeholder',
  // readonly: true,
  // })
  // override updatedBy!: string;

  @pk()
  @uielement('ngx-decaf-crud-field', {
    label: 'tier.id.label',
    placeholder: 'tier.id.placeholder',
  })
  @uilistprop('title')
  name!: string;

  @column()
  @required()
  @option(AIVendors)
  @uielement('ngx-decaf-crud-field', {
    label: 'tier.interface.label',
    placeholder: 'tier.interface.placeholder',
    type: 'select',
    options: Object.values(AIVendors).map((item) => ({
      text: item,
      value: item,
    })),
  })
  @uilistprop('title')
  interface!: AIVendors;

  @oneToMany(
    () => AIModel,
    {
      update: Cascade.CASCADE,
      delete: Cascade.CASCADE,
    },
    true
  )
  @uielement('ngx-decaf-crud-field', {
    label: 'tier.id.label',
    placeholder: 'tier.id.placeholder',
    type: 'select',
    options: () => AIModel,
  })
  @uilistprop('title')
  @required()
  models!: AIModel[];

  @column()
  @minlength(1)
  url?: string;

  @column()
  @minlength(1)
  apiKey?: string;

  constructor(arg?: ModelArg<AIVendor>) {
    super(arg);
  }

  override toString(): string {
    return `${this.name} vendor`;
  }
}
