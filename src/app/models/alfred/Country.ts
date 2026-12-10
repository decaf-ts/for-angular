/**
 * @module app/models/alfred/Country
 * @description Ported Alfred country definition.
 * @summary Upstream model describing a country with code, name, English name and locale, used by
 * read-only reference lists.
 *
 * MIGRATION NOTES (upstream: src/alfred/user/Country.ts, moved 2026-12-09 so `src/app` self-contains
 * every model it imports):
 * - The createdAt/updatedAt audit re-declarations are kept so rendering is unchanged (audit labels
 *   and the list timestamp `subinfo` slot come from them).
 */

import { BaseModel } from './BaseModel';
import { column, index, pk } from '@decaf-ts/core';

import { model, type ModelArg, pattern, required } from '@decaf-ts/decorator-validation';
import { hideOn, uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { OperationKeys } from '@decaf-ts/db-decorators';

@uimodel('ngx-decaf-crud-form')
@uilistmodel('ngx-decaf-list-item', {
  icon: 'globe-outline',
  className: 'testing',
})
@model()
export class Country extends BaseModel {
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
  @uilistprop('uid')
  @uielement('ngx-decaf-crud-field', {
    label: 'country.id.label',
    placeholder: 'country.id.placeholder',
  })
  id!: number;

  @uielement('ngx-decaf-crud-field', {
    label: 'country.code.label',
    placeholder: 'country.code.placeholder',
  })
  @uilistprop('info')
  code!: string;

  @column()
  @index()
  @uielement('ngx-decaf-crud-field', {
    label: 'country.name.label',
    placeholder: 'country.name.placeholder',
  })
  @required()
  @uilistprop('title')
  name!: string;

  @column()
  @index()
  @uielement('ngx-decaf-crud-field', {
    label: 'country.englishName.label',
    placeholder: 'country.englishName.placeholder',
  })
  @required()
  englishName!: string;

  @uielement('ngx-decaf-crud-field', {
    label: 'country.locale.label',
    placeholder: 'country.locale.placeholder',
  })
  @uilistprop('description')
  @pattern(/[a-z]{2}(?:_[A-Z]{2})?/g)
  locale!: string;

  constructor(m?: ModelArg<Country>) {
    super(m);
  }
}
