/**
 * @module lib/directives/model.directive
 * @description CRUD-page orchestration directive for Decaf models.
 * @summary Adds model CRUD orchestration on top of {@link DcfRepositoryDirective}: delegates
 * reads for READ/UPDATE/DELETE and submits to the configured transaction handler, and exposes an
 * empty instance for CREATE. The handler owns reads, transaction hooks, persistence and submit outcomes.
 * Ported from upstream `NgxModelPageDirective` (CRUD half only — `NgxPageDirective` is
 * deliberately out of scope) and renamed without the "Page" suffix.
 * @link {@link DcfModelDirective}
 */

import {
  computed,
  Directive,
  inject,
  input,
  type InputSignalWithTransform,
  signal,
  WritableSignal,
} from '@angular/core';
import { CrudOperations, OperationKeys, PrimaryKeyType } from '@decaf-ts/db-decorators';
import { Constructor } from '@decaf-ts/decoration';
import { Model } from '@decaf-ts/decorator-validation';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
// Direct-file import, not the components barrel: the barrel exports the shell, which extends
// this directive — a barrel import here makes DcfModelDirective still-undefined when the shell's
// `extends` clause evaluates (module-evaluation cycle, see shell part 2 report).
import { Location } from '@angular/common';
import { DcfToastComponent } from '../../components/toast/toast.component';
import { NgxTransactionHandler } from '../../handlers/NgxTransactionHandler';
import { DECAF_MODEL_TRANSACTION_HANDLER } from '../../shared/constants';
import type { IDcfTransactionContext, IModelComponentSubmitEvent } from '../../shared/interfaces';
import type { CrudEvent, DecafRepository } from '../../shared/types';
import { DcfRepositoryDirective } from '../repository/repository.directive';

/**
 * @description CRUD-page orchestration directive for a single Decaf model.
 * @summary Resolves repository-backed state, delegates record reads for READ/UPDATE/DELETE, exposes
 * an empty instance for CREATE, and delegates submissions. Extends {@link DcfRepositoryDirective}
 * directly — the local base/repository directives are siblings (both extend `LoggedClass`), so
 * extending the presentation base would duplicate repository state. The default transaction
 * handler receives captured values and owns reads, hook execution, persistence, outcome mapping,
 * navigation and feedback.
 * @template M - Model type orchestrated by the directive.
 * @class DcfModelDirective
 * @example
 * ```typescript
 * class ModelPage extends DcfModelDirective<Product> {}
 * ```
 */
@Directive({
  providers: [DcfToastComponent],
})
export abstract class DcfModelDirective<M extends Model> extends DcfRepositoryDirective<M> {
  /**
   * @description Error message for a failed page-level operation.
   * @summary Set when the configured `modelId` cannot be resolved to a record (not-found) or
   * repository access fails, and cleared on each successful refresh; the hosting page renders it.
   * @type {WritableSignal<string | undefined>}
   */
  readonly errorMessage: WritableSignal<string | undefined> = signal<string | undefined>(undefined);

  /**
   * @description Operation source set programmatically by hosting pages.
   * @summary The router binds the `operation` input asynchronously in some flows, so a page that
   * already resolved the operation from the route can publish it here; `refresh` and `submit`
   * fall back to it when the input is still empty.
   * @type {WritableSignal<CrudOperations | ''>}
   */
  protected readonly activeOperation: WritableSignal<CrudOperations | ''> = signal<CrudOperations | ''>('');

  /**
   * @description The single source of truth for the current operation.
   * @summary The `operation` input is the declaration (template/route binding) and
   * {@link DcfModelDirective.activeOperation} the programmatic fallback the router's late input
   * write cannot clobber (L-076); every consumer reads this computed instead of repeating the
   * `operation() || activeOperation()` fallback.
   * @type {Signal<CrudOperations | ''>}
   */
  readonly currentOperation = computed<CrudOperations | ''>(
    () => (this.operation() as CrudOperations) || this.activeOperation()
  );

  /**
   * @description Whether submit outcomes surface a generic toast.
   * @summary When enabled (default), every successful or failed submit shows a toast with the
   * generic per-operation message (`operations.<operation>.success|error`); pages that render
   * their own feedback can turn it off. Route-bound pages (`withComponentInputBinding`) receive
   * `undefined` for inputs the route does not carry, so the transform maps it back to the default;
   * `false` from a template binding or route `data` still turns the toast off.
   * @type {InputSignalWithTransform<boolean, boolean | undefined>}
   * @default true
   */
  readonly notification: InputSignalWithTransform<boolean, boolean | undefined> = input(true, {
    transform: (value: boolean | undefined) => value ?? true,
  });

  /**
   * @description Optional per-instance submit pipeline override.
   * @summary Precedence is this instance, then the application-wide class provided by
   * {@link DECAF_MODEL_TRANSACTION_HANDLER}, then the default {@link NgxTransactionHandler}.
   * @type {InputSignal<NgxTransactionHandler<M> | undefined>}
   */
  readonly transactionHandler = input<NgxTransactionHandler<M> | undefined>(undefined);

  /**
   * @description Transaction pipeline fallback for this directive instance.
   * @summary Instantiates the configured application class with this directive as its host, or
   * uses {@link NgxTransactionHandler} when no application provider exists.
   * @type {NgxTransactionHandler<M>}
   */
  protected readonly defaultTransactionHandler: NgxTransactionHandler<M> = new (
    inject(DECAF_MODEL_TRANSACTION_HANDLER, { optional: true }) ?? NgxTransactionHandler
  )(this) as NgxTransactionHandler<M>;

  /**
   * @description Angular Location service.
   * @summary Injected service that provides direct access to the browser's URL and history.
   * Unlike the Router, Location allows for low-level manipulation of the browser's history stack
   * and URL path, such as programmatically navigating back or forward, or updating the URL without
   * triggering a route change. This is useful for scenarios where you need to interact with the
   * browser history or URL outside of Angular's routing system, such as closing modals, handling
   * popstate events, or supporting custom navigation logic.
   *
   * @private
   * @type {Location}
   */
  override location: Location = inject(Location);

  // override async initialize(): Promise<void> {
  //   await this.refresh(this.modelId());
  // }

  /**
   * @description Loads the record targeted by the configured operation.
   * @summary For READ/UPDATE/DELETE, reads the record at `uid` (or the configured `modelId`)
   * through the resolved repository and stores it on `_data`; a missing or unresolvable record
   * surfaces `errors.not_found` on {@link DcfModelDirective.errorMessage} instead of throwing.
   * For CREATE, returns a new empty instance of the resolved model constructor. Other operations
   * are ignored.
   * @param {PrimaryKeyType} [uid] - Primary key of the record to load; defaults to `modelId`.
   * @return {Promise<M | undefined>} The loaded model, or `undefined` when unavailable.
   */
  protected async load(uid?: PrimaryKeyType): Promise<M | undefined> {
    this.errorMessage.set(undefined);
    this.refreshing.set(true);
    try {
      const operation = this.currentOperation() as CrudOperations;
      if (operation === OperationKeys.CREATE) {
        const repository = this.repository;
        return repository ? new (repository.class as Constructor<M>)() : undefined;
      }
      if (![OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE].includes(operation as OperationKeys)) {
        return undefined;
      }
      const id = (uid ?? this.modelId()) as PrimaryKeyType;
      if (!id || !`${id}`.trim().length) {
        this.errorMessage.set('errors.not_found');
        return undefined;
      }
      // A failed read must not leave the previous record behind as the current data.
      this._data.set(undefined);
      const record = await this.handleRead(id);
      if (!record) {
        this.errorMessage.set('errors.not_found');
        return undefined;
      }
      this._data.set(record);
      return record;
    } finally {
      this.refreshing.set(false);
    }
  }

  /**
   * @description Loads the model for the configured operation into the model input.
   * @summary Preserves the repository directive refresh contract for non-renderer callers.
   * @param {PrimaryKeyType} [uid] - Primary key of the record to load; defaults to `modelId`.
   * @return {Promise<void>} Resolves once the page state has been updated.
   */
  override async refresh(uid?: PrimaryKeyType): Promise<void> {
    const loaded = await this.load(uid);
    if (loaded) this.model.set(loaded);
  }

  /**
   * @description Reads and builds one model instance from the repository.
   * @summary Delegates direct and layout-wrapper reads to the configured transaction handler;
   * the handler resolves the repository, coerces the key, runs the READ after hook and returns
   * `undefined` for missing records or repository failures.
   * @param {PrimaryKeyType} uid - Primary key of the record to read.
   * @return {Promise<M | undefined>} The read model, or `undefined` when unavailable.
   */
  protected async handleRead(uid: PrimaryKeyType): Promise<M | undefined> {
    const handler = this.transactionHandler() ?? this.defaultTransactionHandler;
    return handler.read(uid, this.createTransactionContext());
  }

  /**
   * @description Captures directive values for a transaction-handler call.
   * @summary Collects the repository override, current data, model identity, primary-key metadata
   * and handlers so the handler can run without reading mutable directive state.
   * @param {DecafRepository<M>} [repository] - Optional submit repository override.
   * @return {IDcfTransactionContext<M>} Captured values plus the directive reference.
   */
  private createTransactionContext(repository?: DecafRepository<M>): IDcfTransactionContext<M> {
    const model = this.model();
    return {
      instance: this,
      repository: repository ?? this.repository,
      current: this._data(),
      modelId: this.modelId(),
      operation: this.currentOperation(),
      pk: this.pk(),
      pkType: this.pkType(),
      handlers: this.handlers() || {},
      modelName:
        this.modelName() || (model instanceof Model ? model.constructor.name : typeof model === 'string' ? model : ''),
    };
  }

  /**
   * @description Routes a renderer event to the matching orchestration handler.
   * @summary A custom handler with a role is bound to `instance || this` and receives that target
   * as its third argument; handled events return without bubbling. Without a handler, Submit
   * delegates to {@link DcfModelDirective.submit}; other events are emitted through `listenEvent`.
   * @param {unknown} evt - Event envelope bubbled from the rendering tree.
   * @param {DecafRepository<M>} [repository] - Optional repository for an unhandled Submit event.
   * @param {unknown} [instance] - Optional handler binding target; defaults to this directive.
   * @return {Promise<void>} Resolves after dispatch or bubbling completes.
   */
  override async handleEvent(evt: unknown, repository?: DecafRepository<M>, instance?: unknown): Promise<void> {
    const event = evt as CrudEvent<M>;
    const { name, handler, role } = event;
    if (handler && role) {
      const clazz = instance || this;
      return handler.bind(clazz)(event, event.data || {}, clazz, role);
    }
    switch (name) {
      case ComponentEventNames.Submit:
        await this.submit(event, repository, true);
        break;
      default:
        this.listenEvent.emit(event);
    }
  }

  /**
   * @description Delegates a submit event to its transaction handler.
   * @summary Supplies the directive and optional repository override. The handler owns repository
   * resolution, transaction execution, outcome mapping, feedback and navigation.
   * @param {CrudEvent<M>} event - The submit event carrying the form data and role.
   * @param {DecafRepository<M>} [repository] - Repository override; defaults to the resolved one.
   * @param {boolean} [redirect=false] - Whether a successful submission navigates back.
   * @return {Promise<IModelComponentSubmitEvent<M>>} The submit outcome with `success`, `message`
   * and the persisted model.
   */
  override async submit(
    event: CrudEvent<M>,
    repository?: DecafRepository<M>,
    redirect: boolean = false
  ): Promise<IModelComponentSubmitEvent<M>> {
    const handler = this.transactionHandler() ?? this.defaultTransactionHandler;
    return handler.process(event, redirect, this.createTransactionContext(repository));
  }
}
