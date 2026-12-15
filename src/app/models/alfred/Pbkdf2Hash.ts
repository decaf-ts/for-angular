/**
 * @module app/models/alfred/Pbkdf2Hash
 * @description Ported Alfred PBKDF2 password hash definition.
 * @summary Upstream model storing hashes and their parameters for comparison/upgrade.
 *
 * MIGRATION NOTES (upstream: the-alfred-ai/modules/core/core/src/shared/model/accounts/Hash.ts, ported 2026-09-26):
 * - `@uses(TypeORMFlavour)` dropped: this demo persists through the SessionRamAdapter.
 */

import { column, pk, table } from '@decaf-ts/core';
import { description } from '@decaf-ts/decoration';
import { Model, type ModelArg, model, required } from '@decaf-ts/decorator-validation';
import { BaseModel } from './BaseModel';

/**
 * @class Pbkdf2Hash
 * @extends BaseModel
 * @description PBKDF2 hash domain model ported from Alfred.
 * @memberOf module:app/models/alfred/Pbkdf2Hash
 */
@description('Stores Hashes and their parameters for comparison/upgrade')
@table('hashes')
@model()
export class Pbkdf2Hash extends BaseModel {
  /**
   * @description Hash record primary key.
   */
  @pk({ type: Number })
  id!: number;

  /**
   * @description Base64-encoded salt.
   */
  @description('The base64 encoded salt')
  @column()
  @required()
  saltB64!: string;

  /**
   * @description Base64-encoded derived key.
   */
  @description('The base64 encoded derived key')
  @column()
  @required()
  hashB64!: string;

  /**
   * @description Iteration count used.
   */
  @description('Iteration count used')
  @column()
  @required()
  iterations!: number;

  /**
   * @description Derived key length in bytes.
   */
  @description('Derived key length in bytes')
  @column()
  @required()
  dkLen!: number;

  constructor(arg?: ModelArg<Pbkdf2Hash>) {
    super(arg);
  }
}

Model.register(Pbkdf2Hash, 'Pbkdf2Hash');
