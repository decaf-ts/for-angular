/**
 * @module lib/handlers/NgxTransactionHandler
 * @description Read and transaction pipeline for model directives.
 * @summary Resolves direct and wrapper reads, transaction context and operation; runs before,
 * persistence and after steps; and finishes submit outcomes. An application may register a
 * subclass with {@link provideDecafModelTransactionHandler}; a per-directive input instance takes
 * precedence, then the registered class, then this default handler. Reads, hook execution, model
 * construction, context resolution and finalization are overridable.
 */
import { CrudOperations, OperationKeys, PrimaryKeyType } from '@decaf-ts/db-decorators';
import { DecorationKeys, Metadata } from '@decaf-ts/decoration';
import { Model, Primitives } from '@decaf-ts/decorator-validation';
import { UIKeys } from '@decaf-ts/ui-decorators';
import { getModelAndRepository } from '../engine/helpers';
import type { DcfModelDirective } from '../directives/model/model.directive';
import { ErrorCodesTranslationKeys } from '../shared/constants';
import type {
  IDcfResolvedTransactionContext,
  IDcfResolvedWrapperRepository,
  IDcfTransactionContext,
  IDcfTransactionFinishContext,
  IModelComponentSubmitEvent,
} from '../shared/interfaces';
import type {
  CrudEvent,
  DecafRepository,
  DecafRepositoryAdapter,
  KeyValue,
  TransactionResponse,
} from '../shared/types';
import { getLogger } from '../shared/helpers';
import { getNgxToast } from '../utils/NgxToast';
import { NgxEventHandler } from './NgxEventHandler';

/**
 * @description Default handler for the complete model submit pipeline.
 * @summary Override {@link NgxTransactionHandler.read} to own direct or wrapper reads,
 * {@link NgxTransactionHandler.getTransactionContext} to choose repository and payload,
 * `transactionBegin`/`transactionEnd`/`buildTransactionModel` for transaction hooks and model
 * construction, or {@link NgxTransactionHandler.finish} to shape feedback and outcomes. Pass an
 * instance through the directive's `transactionHandler` input to replace the application-provided
 * or default pipeline.
 * @class NgxTransactionHandler
 * @extends {NgxEventHandler}
 * @template M - Model type the pipeline persists.
 * @param {DcfModelDirective<M>} host - Directive that hosts this handler instance.
 * @example
 * ```typescript
 * class ProductTransactionHandler extends NgxTransactionHandler<Product> {
 *   override async read(uid: PrimaryKeyType, ctx: IDcfTransactionContext<Product>): Promise<Product | undefined> {
 *     return super.read(uid, ctx);
 *   }
 * }
 *
 * provideDecafModelTransactionHandler(ProductTransactionHandler);
 * ```
 * @mermaid
 * sequenceDiagram
 *   participant D as Model directive
 *   participant H as Transaction handler
 *   D->>H: submit(event, redirect, ctx) or read(uid, ctx)
 *   H->>H: Resolve context and run hooks
 *   H->>D: Update modelId or bind hook callbacks when needed
 *   H-->>D: Return read value or finalized submit outcome
 */
export class NgxTransactionHandler<M extends Model> extends NgxEventHandler<DecafRepositoryAdapter, M> {
  /**
   * @description The directive hosting this handler.
   * @summary Retains the concrete directive host so the handler remains nominally typed and
   * application providers can require subclasses of this class. Transaction state is read from
   * each call's {@link IDcfTransactionContext}, not from this property.
   * @type {DcfModelDirective<M>}
   */
  constructor(protected readonly host: DcfModelDirective<M>) {
    super();
  }

  /**
   * @description Runs and finalizes a complete submit.
   * @summary Resolves repository and payload (including asynchronous overrides), selects the
   * operation, merges event hooks over context hooks, runs transaction steps and persistence, then
   * delegates outcomes and feedback to {@link NgxTransactionHandler.finish}.
   * @param {CrudEvent<M>} event - Submit event and payload.
   * @param {boolean} redirect - Whether a successful submission should navigate back.
   * @param {IDcfTransactionContext<M>} ctx - Directive instance and optional repository override.
   * @return {Promise<IModelComponentSubmitEvent<M>>} Completed submit outcome.
   * @mermaid
   * sequenceDiagram
   *   participant D as Model directive
   *   participant H as Transaction handler
   *   participant R as Repository
   *   D->>H: process(event, redirect, ctx)
   *   H->>H: Resolve context and operation
   *   H->>R: Run before, persistence and after steps
   *   H->>H: Finish outcome and feedback
   *   H-->>D: Submit result
   */
  override async process(
    event: CrudEvent<M>,
    redirect: boolean,
    ctx: IDcfTransactionContext<M>
  ): Promise<IModelComponentSubmitEvent<M>> {
    let resolved: IDcfResolvedTransactionContext<M> | undefined;
    let resolvedEvent = event;
    let operation: CrudOperations | undefined;
    let result: M | M[] | null = null;
    let error: unknown;
    let failed = false;

    try {
      resolved = await this.getTransactionContext(event, ctx);
      if (resolved.data !== event.data) resolvedEvent = { ...event, data: resolved.data as M };
      operation = (resolvedEvent.role || ctx.operation || OperationKeys.READ) as CrudOperations;
      const transactionContext = {
        ...ctx,
        handlers: { ...ctx.handlers, ...(event.handlers ?? {}) },
      };
      result = await this.runTransaction(resolved, operation, transactionContext);
    } catch (caught: unknown) {
      error = caught;
      failed = true;
    }

    return this.finish({
      event: resolvedEvent,
      redirect,
      ctx,
      repository: resolved?.repository,
      operation,
      result,
      error,
      failed,
    });
  }

  /**
   * @description Resolves the repository and payload for a submit.
   * @summary Uses the repository captured by the directive, then the first repository-backed
   * property for layout-wrapper models. Override this to choose another target or payload; the
   * directive awaits either a direct or promised context.
   * @param {CrudEvent<M>} event - Submit event and payload.
   * @param {IDcfTransactionContext<M>} ctx - Directive instance and optional repository override.
   * @return {IDcfResolvedTransactionContext<M> | Promise<IDcfResolvedTransactionContext<M>>} Repository and transaction payload.
   * @mermaid
   * sequenceDiagram
   *   participant H as Transaction handler
   *   participant C as Captured context
   *   participant R as Repository registry
   *   H->>C: Check explicit repository
   *   alt Direct repository exists
   *     H-->>H: Pair repository with event data
   *   else Wrapper model
   *     H->>R: Find first repository-backed child
   *     H-->>H: Select child payload
   *   end
   */
  getTransactionContext(
    event: CrudEvent<M>,
    ctx: IDcfTransactionContext<M>
  ): IDcfResolvedTransactionContext<M> | Promise<IDcfResolvedTransactionContext<M>> {
    const directRepository = ctx.repository;
    if (directRepository) return { repository: directRepository as DecafRepository<M>, data: event.data as M };

    const wrapper = this.getWrapperRepository(ctx);
    if (wrapper) {
      const eventData = (event.data as KeyValue) || {};
      return {
        repository: wrapper.repository as DecafRepository<M>,
        data: (eventData[wrapper.property] ?? eventData) as KeyValue,
      };
    }
    throw new Error(`No repository resolved for model ${ctx.modelName}`);
  }

  /**
   * @description Finds the first repository-backed property of a wrapper model.
   * @summary Reads reflected property types and falls back to the `@uichild` child name when
   * production metadata omits `design:type`; submit context resolution and wrapper reads share
   * this walk so they select the same child repository.
   * @param {IDcfTransactionContext<M>} ctx - Captured model identity and directive state.
   * @return {IDcfResolvedWrapperRepository | undefined} First child repository context, if found.
   * @mermaid
   * sequenceDiagram
   *   participant H as Transaction handler
   *   participant M as Model metadata
   *   participant R as Repository registry
   *   H->>M: Read wrapper properties and child types
   *   alt Reflected type is absent
   *     H->>M: Read @uichild name
   *   end
   *   H->>R: Resolve child repository and key metadata
   *   H-->>H: Return first matching property
   */
  protected getWrapperRepository(ctx: IDcfTransactionContext<M>): IDcfResolvedWrapperRepository | undefined {
    const constructor = ctx.modelName ? Model.get(ctx.modelName) : undefined;
    if (!constructor) return undefined;
    const properties = (Metadata.properties(constructor) as string[]) ?? [];
    for (const property of properties) {
      let type = Metadata.type(constructor, property)?.name;
      if (!type) {
        const childKey = Metadata.key(UIKeys.REFLECT, DecorationKeys.PROPERTIES, property, UIKeys.CHILD);
        const child = (Metadata.get(constructor.prototype, childKey) ?? Metadata.get(constructor, childKey)) as
          { props?: { name?: string } } | undefined;
        type = child?.props?.name;
      }
      const context = (type && getModelAndRepository(type)) || getModelAndRepository(property);
      if (context?.repository) {
        return {
          property,
          repository: context.repository as DecafRepository<Model>,
          pk: String(context.pk),
          pkType: context.pkType || '',
        };
      }
    }
    return undefined;
  }

  /**
   * @description Reads a model directly or through a layout-wrapper property.
   * @summary Resolves the repository from the captured context, coerces the requested key, runs
   * the READ after-hook and rebuilds wrapper models with the loaded child. An absent after-hook
   * result falls back to the loaded record, matching the prior directive behavior. Read failures
   * are logged and returned as `undefined` instead of rejecting the directive refresh.
   * @param {PrimaryKeyType} uid - Primary key of the requested record.
   * @param {IDcfTransactionContext<M>} ctx - Captured directive state and optional repository.
   * @return {Promise<M | undefined>} Read model or wrapper, or undefined when absent or failed.
   * @mermaid
   * sequenceDiagram
   *   participant D as Model directive
   *   participant H as Transaction handler
   *   participant R as Repository
   *   D->>H: read(uid, ctx)
   *   H->>H: Resolve direct or wrapper repository
   *   H->>R: Read parsed key
   *   H->>H: Run READ after hook
   *   alt Wrapper read
   *     H->>H: Rebuild wrapper around child
   *   end
   *   H-->>D: Return model or undefined
   */
  async read(uid: PrimaryKeyType, ctx: IDcfTransactionContext<M>): Promise<M | undefined> {
    const repository = ctx.repository;
    const wrapper = repository ? undefined : this.getWrapperRepository(ctx);
    const targetRepository = repository || wrapper?.repository;
    if (!targetRepository) return undefined;
    const pk = wrapper?.pk || ctx.pk || (Model.pk(targetRepository.class) as string);
    const pkType = wrapper?.pkType || ctx.pkType || Metadata.type(targetRepository.class, pk)?.name || '';
    try {
      if (!ctx.instance.pk()) {
        if (wrapper) {
          ctx.instance.pk.set(wrapper.pk);
          ctx.instance.pkType.set(wrapper.pkType || '');
        } else {
          ctx.instance.pk.set(Model.pk(targetRepository.class) as string);
        }
      }
      const record = await targetRepository.read(ctx.instance.parsePkValue(uid, pkType));
      if (!record) return undefined;
      if (wrapper) {
        const child = Model.build(record as KeyValue, targetRepository.class.name) as Model;
        const afterRead = await this.transactionEnd(
          child as unknown as M,
          targetRepository as DecafRepository<M>,
          OperationKeys.READ,
          ctx
        );
        return Model.build({ [wrapper.property]: afterRead ?? child } as KeyValue, ctx.modelName) as M;
      }
      const afterRead = await this.transactionEnd(
        record as M,
        targetRepository as DecafRepository<M>,
        OperationKeys.READ,
        ctx
      );
      return (afterRead ?? record) as M;
    } catch (error: unknown) {
      getLogger(ctx.instance)
        .for(this.read)
        .info(`Error getting model instance with id ${uid}: ${(error as Error).message}`);
      return undefined;
    }
  }

  /**
   * @description Shapes the submit outcome and performs directive feedback.
   * @summary Owns success/abort/error results, modelId updates, optional redirect, translated
   * messages, logging, notifications and modal-child completion through `listenEvent`. Override
   * to own the final outcome.
   * @param {IDcfTransactionFinishContext<M>} outcome - Transaction result and submit context.
   * @return {Promise<IModelComponentSubmitEvent<M>>} Final submit event.
   * @mermaid
   * sequenceDiagram
   *   participant H as Transaction handler
   *   participant D as Model directive
   *   participant U as Toast service
   *   H->>H: Map abort, success or error
   *   opt Successful result
   *     H->>D: Set modelId and optional redirect
   *   end
   *   opt Modal child
   *     H->>D: Emit final outcome with persisted data or undefined
   *   end
   *   opt Notifications enabled
   *     H->>U: Show success or error message
   *   end
   *   H-->>D: Return final submit event
   */
  async finish(outcome: IDcfTransactionFinishContext<M>): Promise<IModelComponentSubmitEvent<M>> {
    const { event, redirect, ctx, repository, operation, result } = outcome;
    const instance = ctx.instance;
    if (!outcome.failed && !result) {
      const aborted = {
        ...event,
        success: false,
        aborted: true,
        model: null,
        message: 'Operation aborted by before hook',
      };
      if (event.isModalChild || instance.isModalChild()) instance.listenEvent.emit({ ...aborted, data: undefined });
      return aborted;
    }

    let success = false;
    let message = '';
    try {
      if (outcome.failed) throw outcome.error;
      if (!repository || !operation) throw new Error(`No repository resolved for model ${instance.modelName()}`);
      success = !!result;
      if (success) {
        const modelResult = result as KeyValue;
        if (modelResult[instance.pk()]) instance.modelId.set(modelResult[instance.pk()] as PrimaryKeyType);
        if (redirect && !event.isModalChild) instance.location.back();
      }
      const pk = Model.pk(repository.class) as keyof M;
      message = (await instance.translateService.translate(`operations.${operation}.${success ? 'success' : 'error'}`, {
        '0': repository.class.name || pk,
        '1': instance.modelId() || '',
      })) as string;
    } catch (error: unknown) {
      getLogger(instance)
        .for(instance.submit)
        .error(
          `Error during ${instance.operation()} operation: ${error instanceof Error ? error.message : String(error)}`
        );
      const code = (error as KeyValue | null)?.['code'];
      if (code) {
        message = 'errors.generic';
        if (Object.keys(ErrorCodesTranslationKeys).includes(`${code}`)) {
          message = ErrorCodesTranslationKeys[`${code}`];
        }
      } else {
        message = error instanceof Error ? error.message : String(error);
      }
      success = false;
    }

    if (instance.notification()) {
      const toast = getNgxToast();
      if (success) await toast.success(message).catch(() => undefined);
      else await toast.error(message).catch(() => undefined);
    }
    const finalOutcome = { ...event, success, message, model: result, aborted: false };
    if (event.isModalChild || instance.isModalChild()) {
      instance.listenEvent.emit({ ...finalOutcome, data: success ? (result ?? undefined) : undefined });
    }
    return finalOutcome;
  }

  /**
   * @description Builds transaction data and runs the operation's before hook.
   * @summary Converts raw payloads to model instances, then invokes the matching captured
   * `before<Operation>` callback with the model, repository and current model identifier. A false
   * result, missing result or hook error vetoes the transaction.
   * @param {KeyValue | M | M[] | undefined} data - Submitted transaction data.
   * @param {DecafRepository<M>} repository - Repository whose model describes the payload.
   * @param {CrudOperations} operation - Operation being prepared.
   * @param {IDcfTransactionContext<M>} ctx - Captured state and merged handlers.
   * @return {Promise<M | M[] | PrimaryKeyType | undefined>} Prepared model or delete key, or undefined when vetoed.
   * @mermaid
   * sequenceDiagram
   *   participant H as Transaction handler
   *   participant D as Model directive
   *   H->>H: Build model or parsed delete key
   *   opt Before hook exists
   *     H->>D: Invoke hook bound to directive
   *     alt Hook vetoes or throws
   *       H-->>H: Return undefined
   *     else Hook transforms data
   *       H-->>H: Return transformed data
   *     end
   *   end
   *   H-->>H: Return prepared transaction value
   */
  protected async transactionBegin(
    data: KeyValue | M | M[] | undefined,
    repository: DecafRepository<M>,
    operation: CrudOperations,
    ctx: IDcfTransactionContext<M>
  ): Promise<M | M[] | PrimaryKeyType | undefined> {
    try {
      const hook = `before${operation.charAt(0).toUpperCase() + operation.slice(1)}`;
      const handler = ctx.handlers[hook];
      const model = this.buildTransactionModel((data || {}) as KeyValue, repository, operation, ctx);
      if (typeof handler === 'function') {
        const result = await handler.bind(ctx.instance)(model, repository, ctx.modelId);
        if (result === false) return undefined;
        return result as M;
      }
      return model as M;
    } catch (error: unknown) {
      getLogger(ctx.instance)
        .for(ctx.instance)
        .error((error as Error)?.message || String(error));
      return undefined;
    }
  }

  /**
   * @description Runs the operation's after hook.
   * @summary Invokes the captured `after<Operation>` callback bound to the model directive; its
   * result replaces the persisted model, while false or an error returns undefined.
   * @param {M} model - Model returned by persistence.
   * @param {DecafRepository<M>} repository - Repository that completed the operation.
   * @param {CrudOperations} operation - Completed operation.
   * @param {IDcfTransactionContext<M>} ctx - Captured state and merged handlers.
   * @return {Promise<TransactionResponse<M>>} Transformed model, original model, or undefined on veto/error.
   * @mermaid
   * sequenceDiagram
   *   participant H as Transaction handler
   *   participant D as Model directive
   *   opt After hook exists
   *     H->>D: Invoke hook bound to directive
   *     alt Hook vetoes or throws
   *       H-->>H: Return undefined
   *     else Hook transforms model
   *       H-->>H: Return transformed model
   *     end
   *   end
   *   H-->>H: Return model
   */
  protected async transactionEnd(
    model: M,
    repository: DecafRepository<M>,
    operation: CrudOperations,
    ctx: IDcfTransactionContext<M>
  ): Promise<TransactionResponse<M>> {
    try {
      const hook = `after${operation.charAt(0).toUpperCase() + operation.slice(1)}`;
      const handler = ctx.handlers[hook];
      if (typeof handler === 'function') {
        const result = await handler.bind(ctx.instance)(model, repository, ctx.modelId);
        if (result === false) return undefined;
        return result as M;
      }
      return model;
    } catch (error: unknown) {
      getLogger(ctx.instance)
        .for(ctx.instance)
        .error((error as Error)?.message || String(error));
      return undefined;
    }
  }

  /**
   * @description Builds model data or a primary key for transaction steps.
   * @summary Normalizes READ to DELETE data preparation, recursively builds arrays, uses captured
   * loaded data and identifiers to retain typed keys and relation values, and returns a parsed key
   * for DELETE operations. It writes `modelId` once when the context has no identifier.
   * @param {KeyValue | KeyValue[]} data - Raw model data or data array.
   * @param {DecafRepository<M>} repository - Repository model used for construction.
   * @param {CrudOperations} operation - Operation selected by the transaction pipeline.
   * @param {IDcfTransactionContext<M>} ctx - Captured model data, identifier and key metadata.
   * @return {TransactionResponse<M>} Built model(s), primary key, or undefined.
   * @mermaid
   * sequenceDiagram
   *   participant H as Transaction handler
   *   participant D as Model directive
   *   participant M as Model metadata
   *   H->>H: Normalize operation and recurse arrays
   *   H->>M: Resolve primary-key metadata
   *   H->>D: Read captured values and parse key
   *   opt Context has no model identifier
   *     H->>D: Set public modelId signal
   *   end
   *   H-->>H: Build model or return delete key
   */
  protected buildTransactionModel(
    data: KeyValue | KeyValue[],
    repository: DecafRepository<M>,
    operation: CrudOperations,
    ctx: IDcfTransactionContext<M>
  ): TransactionResponse<M> {
    operation = (
      [OperationKeys.READ, OperationKeys.DELETE].includes(operation as OperationKeys)
        ? OperationKeys.DELETE
        : operation.toLowerCase()
    ) as CrudOperations;

    if (Array.isArray(data)) {
      return data.map((item) => this.buildTransactionModel(item, repository, operation, ctx)) as M[];
    }

    const pk = Model.pk(repository.class) as string;
    const pkType = ctx.pkType || Metadata.type(repository.class, pk)?.name || '';
    const loaded = ctx.current;
    const readPk =
      operation !== OperationKeys.CREATE && loaded && !Array.isArray(loaded) ? (loaded as KeyValue)[pk] : undefined;
    const modelId = (readPk ?? (ctx.modelId || data[pk])) as Primitives;
    if (!ctx.modelId) ctx.instance.modelId.set(modelId as PrimaryKeyType);
    const uid = ctx.instance.parsePkValue(operation === OperationKeys.DELETE ? data[pk] : modelId, pkType);
    if (operation !== OperationKeys.DELETE) {
      const properties = Metadata.properties(repository.class) as string[];
      const selfPk = ctx.pk;
      const relation = pk === selfPk ? {} : properties.includes(selfPk) && !data[selfPk] ? { [selfPk]: modelId } : {};
      if (!String(data?.[pk] || '').trim().length) data[pk] = undefined;
      return Model.build(
        Object.assign(
          data || {},
          relation,
          modelId && !data[selfPk] ? { [selfPk]: pk === selfPk ? uid : modelId } : {}
        ),
        repository.class.name
      ) as M;
    }
    return uid as PrimaryKeyType;
  }

  /**
   * @description Runs the before, persistence and after steps for one operation.
   * @summary Routes CREATE and UPDATE through their overridable hooks, other operations through
   * the shared hook builders, then persists and applies the matching after hook.
   * @param {IDcfResolvedTransactionContext<M>} context - Repository and payload resolved for the operation.
   * @param {CrudOperations} operation - Operation selected for this transaction.
   * @param {IDcfTransactionContext<M>} ctx - Captured directive state and merged hook registry.
   * @return {Promise<M | M[] | null>} Persisted result, or null when a before hook vetoes.
   * @mermaid
   * sequenceDiagram
   *   participant H as Transaction handler
   *   participant R as Repository
   *   H->>H: Run before hook and prepare value
   *   alt Before hook vetoes
   *     H-->>H: Return null
   *   else Prepared value exists
   *     H->>R: Create, update or delete
   *     H->>H: Run after hook
   *     H-->>H: Return persisted result
   *   end
   */
  protected async runTransaction(
    context: IDcfResolvedTransactionContext<M>,
    operation: CrudOperations,
    ctx: IDcfTransactionContext<M>
  ): Promise<M | M[] | null> {
    const { repository, data } = context;
    const pk = String(Model.pk(repository.class));
    let model: M | M[] | PrimaryKeyType | undefined;
    switch (operation) {
      case OperationKeys.CREATE:
        model = await this.beforeCreate(data, repository, ctx);
        break;
      case OperationKeys.UPDATE:
        model = await this.beforeUpdate(data, repository, ctx);
        break;
      default:
        model = await this.transactionBegin(data, repository, operation, ctx);
    }
    if (!model) return null;

    let result: M | M[] | null;
    switch (operation) {
      case OperationKeys.CREATE:
        result = await this.create(repository, model as M | M[]);
        break;
      case OperationKeys.UPDATE:
        result = await this.update(repository, model as M | M[], pk, ctx);
        break;
      default:
        result = await this.delete(model as M | M[], repository);
    }

    if (result && !Array.isArray(result)) {
      let transformed: TransactionResponse<M>;
      switch (operation) {
        case OperationKeys.CREATE:
          transformed = await this.afterCreate(result, repository, ctx);
          break;
        case OperationKeys.UPDATE:
          transformed = await this.afterUpdate(result, repository, ctx);
          break;
        default:
          transformed = await this.transactionEnd(result, repository, operation, ctx);
      }
      result = (transformed ?? result) as M;
    }
    return result;
  }

  /**
   * @description Runs the CREATE pre-operation hook and builds transaction data.
   * @summary Uses the handler-owned hook runner with captured directive state; subclasses may
   * override this step to customize CREATE preparation.
   * @param {KeyValue | M | M[] | undefined} data - Submitted CREATE data.
   * @param {DecafRepository<M>} repository - Repository that will persist the model.
   * @param {IDcfTransactionContext<M>} ctx - Captured directive state and hooks.
   * @return {Promise<M | M[] | PrimaryKeyType | undefined>} Prepared data or undefined when vetoed.
   */
  override async beforeCreate(
    data: KeyValue | M | M[] | undefined,
    repository: DecafRepository<M>,
    ctx: IDcfTransactionContext<M>
  ): Promise<M | M[] | PrimaryKeyType | undefined> {
    return this.transactionBegin(data, repository, OperationKeys.CREATE, ctx);
  }

  /**
   * @description Runs the UPDATE pre-operation hook and builds transaction data.
   * @summary Uses the handler-owned hook runner with captured directive state; subclasses may
   * override this step to customize UPDATE preparation.
   * @param {KeyValue | M | M[] | undefined} data - Submitted UPDATE data.
   * @param {DecafRepository<M>} repository - Repository that will persist the model.
   * @param {IDcfTransactionContext<M>} ctx - Captured directive state and hooks.
   * @return {Promise<M | M[] | PrimaryKeyType | undefined>} Prepared data or undefined when vetoed.
   */
  override async beforeUpdate(
    data: KeyValue | M | M[] | undefined,
    repository: DecafRepository<M>,
    ctx: IDcfTransactionContext<M>
  ): Promise<M | M[] | PrimaryKeyType | undefined> {
    return this.transactionBegin(data, repository, OperationKeys.UPDATE, ctx);
  }

  /**
   * @description Runs the CREATE post-operation hook.
   * @summary Uses the handler-owned hook runner; subclasses may transform or veto the result.
   * @param {M} model - Persisted model.
   * @param {DecafRepository<M>} repository - Repository that persisted the model.
   * @param {IDcfTransactionContext<M>} ctx - Captured directive state and hooks.
   * @return {Promise<TransactionResponse<M>>} Hook result or original model.
   */
  override async afterCreate(
    model: M,
    repository: DecafRepository<M>,
    ctx: IDcfTransactionContext<M>
  ): Promise<TransactionResponse<M>> {
    return this.transactionEnd(model, repository, OperationKeys.CREATE, ctx);
  }

  /**
   * @description Runs the UPDATE post-operation hook.
   * @summary Uses the handler-owned hook runner; subclasses may transform or veto the result.
   * @param {M} model - Persisted model.
   * @param {DecafRepository<M>} repository - Repository that persisted the model.
   * @param {IDcfTransactionContext<M>} ctx - Captured directive state and hooks.
   * @return {Promise<TransactionResponse<M>>} Hook result or original model.
   */
  override async afterUpdate(
    model: M,
    repository: DecafRepository<M>,
    ctx: IDcfTransactionContext<M>
  ): Promise<TransactionResponse<M>> {
    return this.transactionEnd(model, repository, OperationKeys.UPDATE, ctx);
  }

  /**
   * @description Persists a CREATE through the repository.
   * @summary Single model or bulk, mirroring upstream's create/createAll split.
   */
  async create(repository: DecafRepository<M>, model: M | M[]): Promise<M | M[] | null> {
    return (
      ((await (!Array.isArray(model) ? repository.create(model as M) : repository.createAll(model as M[]))) as
        M | M[]) ?? null
    );
  }

  /**
   * @description Persists an UPDATE through the repository.
   * @summary Uses a matching record already loaded into the transaction context; otherwise reads
   * to preserve UPDATE-as-upsert behavior for unknown primary keys.
   */
  async update(
    repository: DecafRepository<M>,
    model: M | M[],
    pk: string,
    ctx?: IDcfTransactionContext<M>
  ): Promise<M | M[] | null> {
    const models = (!Array.isArray(model) ? [model] : model) as M[];
    let result: M | undefined;
    const wrapper = ctx && ctx.modelName !== repository.class.name ? this.getWrapperRepository(ctx) : undefined;
    const contextCurrent = ctx?.current;
    const cachedCurrent =
      wrapper && contextCurrent && !Array.isArray(contextCurrent)
        ? (contextCurrent as KeyValue)[wrapper.property]
        : contextCurrent;
    const cachedModels = Array.isArray(cachedCurrent) ? cachedCurrent : cachedCurrent ? [cachedCurrent] : [];
    for (const m of models) {
      const uid = m[pk as keyof M] as PrimaryKeyType;
      const alreadyLoaded =
        !!uid &&
        cachedModels.some(
          (cached) => typeof cached === 'object' && cached !== null && String((cached as KeyValue)[pk]) === String(uid)
        );
      const check = alreadyLoaded || (uid ? await repository.read(uid) : false);
      result = await (!check ? repository.create(m as M) : repository.update(m as M));
    }
    return (result as M) ?? null;
  }

  /**
   * @description Persists a DELETE through the repository.
   * @summary The built transaction model for DELETE is the primary key itself.
   */
  override async delete(model: M | M[], repository: DecafRepository<M>): Promise<M | M[] | null> {
    return (
      ((await (!Array.isArray(model)
        ? repository.delete(model as unknown as PrimaryKeyType)
        : repository.deleteAll(model as M[] as []))) as unknown as M | M[]) ?? null
    );
  }
}
