/**
 * @module lib/engine/NgxEventHandler
 * @description Event handler base class used by Decaf components.
 * @summary Defines {@link NgxEventHandler} which standardizes event handling logic and provides
 * logging support for handlers that process custom events emitted by components.
 */
import { ChangeDetectorRef, EnvironmentInjector, Renderer2 } from '@angular/core';
import { InternalError } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { DecafEventHandler } from '@decaf-ts/ui-decorators';
import { DcfModelDirective } from '../directives';
import { getDbAdapter } from '../shared/providers';
import { DecafRepositoryAdapter, KeyValue } from '../shared/types';

/**
 * @typedef {object} NgxEventHandlerSubmitHost
 * @description Contract the hosting form component publishes for handler-driven submits.
 * @summary Registered by the dispatching form component; `submit(event, repository?, redirect?)`
 * resolves the submit outcome through the hosting directive's transaction pipeline.
 * @property {Function} submit - Dispatches the submit on behalf of the consumer handler.
 */

/**
 * @typedef {object} NgxEventHandlerSubmitOutcome
 * @description Outcome of a handler-driven submit.
 * @summary Mirrors the hosting directive's submit result shape.
 * @property {boolean} success - Whether the transaction persisted.
 * @property {boolean} aborted - Whether a before hook cancelled the operation.
 * @property {string} message - User-facing outcome message.
 * @property {string | Error} [error] - Error detail when the transaction failed.
 * @property {unknown} model - The persisted model when applicable.
 */

/**
 * @description Abstract handler class extending DecafEventHandler for Angular environments.
 * @summary Integrates Angular's ChangeDetectorRef, Renderer2, and EnvironmentInjector with Decaf event routing.
 * @class NgxEventHandler
 * @extends {DecafEventHandler}
 * @template A - Application database adapter type.
 * @template M - Model type carried by CRUD form events.
 */
export abstract class NgxEventHandler<
  A extends DecafRepositoryAdapter = DecafRepositoryAdapter,
  M extends Model = Model,
> extends DecafEventHandler {
  _data: Model | KeyValue | KeyValue[] | null = null;
  declare changeDetectorRef: ChangeDetectorRef;
  renderer!: Renderer2;
  injector!: EnvironmentInjector;
  /**
   * @description The db adapter the application provided, read from the `DB_ADAPTER_PROVIDER_TOKEN` token
   * (through the handler's own injector when it has one, else the one captured at bootstrap).
   * @throws {InternalError} when no adapter was provided.
   */
  protected get adapter(): A {
    const adapter = getDbAdapter(this.injector);
    if (!adapter)
      throw new InternalError('No db adapter provided: add provideDecafDbAdapter(...) to the application providers.');
    return adapter as A;
  }

  override async render(...args: unknown[]): Promise<unknown> {
    this.log.for(this.handle).info(`Handle called with args:, ${args}`);
    return undefined;
  }

  override async handle<T extends DcfModelDirective<M>>(
    event: unknown,
    data?: M,
    instance?: T,
    ...args: unknown[]
  ): Promise<void> {
    this.log.for(this.handle).info(`Handle called with args: ${event}, ${data}, ${instance}, ${args}`);
  }

  from(...args: unknown[]): NgxEventHandler<A, M> {
    this.log.for(this.process).info(`Process called with args: ${args}`);
    return this as NgxEventHandler<A, M>;
  }

  async process(...args: unknown[]): Promise<unknown> {
    this.log.for(this.process).info(`Process called with args: ${args}`);
    return undefined;
  }

  async delete(...args: unknown[]): Promise<unknown> {
    this.log.for(this.delete).info(`Delete called with args: ${args}`);
    return undefined;
  }

  async batchOperation(...args: unknown[]): Promise<unknown> {
    this.log.for(this.batchOperation).info(`batchOperation called with args: ${args}`);
    return undefined;
  }

  async beforeCreate(...args: unknown[]): Promise<unknown> {
    this.log.for(this.beforeCreate).info(`beforeCreate called with args: ${args}`);
    return undefined;
  }

  async beforeUpdate(...args: unknown[]): Promise<unknown> {
    this.log.for(this.beforeUpdate).info(`beforeUpdate called with args: ${args}`);
    return undefined;
  }

  async afterCreate(...args: unknown[]): Promise<unknown> {
    this.log.for(this.afterCreate).info(`afterCreate called with args: ${args}`);
    return undefined;
  }

  async afterUpdate(...args: unknown[]): Promise<unknown> {
    this.log.for(this.afterUpdate).info(`afterUpdate called with args: ${args}`);
    return undefined;
  }
}
