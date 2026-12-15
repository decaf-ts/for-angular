/**
 * @module app/models/alfred/Account
 * @description Ported Alfred Account definition.
 * @summary Upstream model representing an account with tier, realm and password-hash relations,
 * unique email/vat, validation rules, and primary key definition.
 *
 * MIGRATION NOTES (upstream: the-alfred-ai/modules/core/core/src/shared/model/accounts/Account.ts, ported 2026-09-26):
 * - `@uses(TypeORMFlavour)` dropped: the flavour constant belongs to the Alfred core, which
 *   targets TypeORM; this demo persists through the SessionRamAdapter.
 * - Relations (`tier`, `realms`, `passwordHash`) are not rendered (no `@uielement`; their `@hideOn`
 *   was dropped for ui-decorators 1.5.0, which rejects a visibility gate without a UI definition) and the
 *   `@required` on `tier`/`passwordHash` is dropped locally: nested forms are not wired yet
 *   (depth-2 fieldsets are a known defect), so a required relation would leave CREATE
 *   permanently invalid. Restore `@required` plus nested rendering when uichild fieldset
 *   wiring lands for this model.
 * - `@uilistmodel`/`@uilistprop` added: upstream Account carries no list decorators, and the
 *   list view resolves its item tag/mapper from them.
 * - `@pk({ type: Number })` made explicit so CREATE draws generated ids from the pk sequence.
 */

import { Cascade, column, manyToOne, oneToMany, oneToOne, pk, table, unique } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { description } from '@decaf-ts/decoration';
import { Model, type ModelArg, email, minlength, model, required, step } from '@decaf-ts/decorator-validation';
import { hideOn, uielement, uilayoutprop, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { ActivatableModel } from './ActivatableModel';
import { Pbkdf2Hash } from './Pbkdf2Hash';
import { Realm } from './Realm';
import { Tier } from './Tier';

/**
 * @class Account
 * @extends ActivatableModel
 * @description Account domain model ported from Alfred.
 * @memberOf module:app/models/alfred/Account
 */
@description('Represents an account')
@table('accounts')
@uimodel('ngx-decaf-crud-form')
@uilistmodel('ngx-decaf-list-item', {
  icon: 'ti-building',
})
@model()
export class Account extends ActivatableModel {
  /**
   * @description Numeric primary key; list uid; hidden on CREATE.
   */
  @description('Unique identifier for the account')
  @pk({ type: Number })
  @hideOn(OperationKeys.CREATE)
  @uilistprop('uid')
  @uielement('ngx-decaf-crud-field', {
    label: 'account.id.label',
    placeholder: 'account.id.placeholder',
  })
  id!: number;

  /**
   * @description Email associated with the account; list title.
   */
  @description('Email associated with account')
  @column()
  @unique()
  @email()
  @required()
  @uilistprop('title')
  @uilayoutprop(1, 2)
  @uielement('ngx-decaf-crud-field', {
    label: 'account.email.label',
    placeholder: 'account.email.placeholder',
  })
  email!: string;

  /**
   * @description Tax number of the account; list description.
   */
  @description('Tax number of the account')
  @unique()
  @column()
  @uilistprop('description')
  @uilayoutprop(1, 2)
  @uielement('ngx-decaf-crud-field', {
    label: 'account.vat.label',
    placeholder: 'account.vat.placeholder',
  })
  vat?: string;

  /**
   * @description Tier associated with the account.
   * @summary Not rendered: it has no `@uielement`, and ui-decorators 1.5.0 rejects a visibility gate without one (nested forms not wired, see MIGRATION NOTES).
   */
  @description('Tier associated with the account')
  @manyToOne(
    () => Tier,
    {
      update: Cascade.NONE,
      delete: Cascade.NONE,
    },
    false
  )
  tier!: Tier;

  /**
   * @description Realms owned by the account.
   * @summary Not rendered: it has no `@uielement`, and ui-decorators 1.5.0 rejects a visibility gate without one.
   */
  @description('Realm associated with the account')
  @oneToMany(
    () => Realm,
    {
      update: Cascade.CASCADE,
      delete: Cascade.CASCADE,
    },
    true
  )
  realms!: Realm[];

  /**
   * @description Percentage of discount applied to the account.
   */
  @description('Percentage of discount applied to the account')
  @column()
  @required()
  @step(0.01)
  @uilayoutprop(1, 2)
  @uielement('ngx-decaf-crud-field', {
    label: 'account.commercialDiscount.label',
    placeholder: 'account.commercialDiscount.placeholder',
  })
  commercialDiscount: number = 0;

  /**
   * @description The locale of the account owner.
   */
  @description('The locale of the user')
  @column()
  @required()
  @minlength(2)
  @uilayoutprop(1, 2)
  @uielement('ngx-decaf-crud-field', {
    label: 'account.locale.label',
    placeholder: 'account.locale.placeholder',
  })
  locale: string = 'pt-PT';

  /**
   * @description The country code of the account.
   */
  @description('The county code')
  @column()
  @required()
  @minlength(2)
  @uilayoutprop(1, 2)
  @uielement('ngx-decaf-crud-field', {
    label: 'account.countryCode.label',
    placeholder: 'account.countryCode.placeholder',
  })
  countryCode: string = 'PT';

  /**
   * @description The hash of the password.
   * @summary Not rendered: it has no `@uielement`, and ui-decorators 1.5.0 rejects a visibility gate without one; not required locally (see MIGRATION NOTES).
   */
  @description('The hash of the password')
  @oneToOne(
    () => Pbkdf2Hash,
    {
      update: Cascade.CASCADE,
      delete: Cascade.CASCADE,
    },
    false
  )
  passwordHash!: Pbkdf2Hash;

  constructor(arg?: ModelArg<Account>) {
    super(arg);
  }
}

Model.register(Account, 'Account');
