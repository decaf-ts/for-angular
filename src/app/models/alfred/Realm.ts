/**
 * @module app/models/alfred/Realm
 * @description Ported Alfred Realm definition.
 * @summary Upstream model representing a realm within an account, with tier and account relations.
 *
 * MIGRATION NOTES (upstream: the-alfred-ai/modules/core/core/src/shared/model/accounts/Realm.ts, ported 2026-09-26):
 * - `@uses(TypeORMFlavour)` dropped: this demo persists through the SessionRamAdapter.
 * - `@pk({ type: String })` made explicit (upstream uses a bare `@pk()` on a string id).
 */

import { ModelArg, model, required, type } from '@decaf-ts/decorator-validation';
import { Cascade, column, manyToOne, pk, table } from '@decaf-ts/core';
import { description } from '@decaf-ts/decoration';
import { Model } from '@decaf-ts/decorator-validation';
import { Tier } from './Tier';
import { Account } from './Account';
import { ActivatableModel } from './ActivatableModel';

/**
 * @class Realm
 * @extends ActivatableModel
 * @description Realm domain model ported from Alfred.
 * @memberOf module:app/models/alfred/Realm
 */
@description('Represents a realm within an account')
@table('realms')
@model()
export class Realm extends ActivatableModel {
  /**
   * @description Realm name; must be unique and match the namespace strings.
   */
  @description('Name of the realm. must be unique and match the namespace strings')
  @pk({ type: String })
  id!: string;

  /**
   * @description The realm description.
   */
  @description('The realm description')
  @column()
  @required()
  description!: string;

  /**
   * @description Tier associated with the realm.
   */
  @description('Tier associated with the realm')
  @manyToOne(
    () => Tier,
    {
      update: Cascade.NONE,
      delete: Cascade.NONE,
    },
    false
  )
  @required()
  tier!: Tier;

  /**
   * @description The account that owns the realm.
   */
  @description('The account that owns the realm')
  @manyToOne(
    () => Account,
    {
      update: Cascade.NONE,
      delete: Cascade.NONE,
    },
    false
  )
  @type([() => Account, Number])
  account!: number | Account;

  constructor(arg?: ModelArg<Realm>) {
    super(arg);
  }
}

Model.register(Realm, 'Realm');
