/**
 * @module lib/directives/repository.directive
 * @description Repository-aware base directive for Decaf Angular components.
 * @summary Provides the data layer a component needs to talk to its
 * repository: query building, reads, deletes, pagination and repository change
 * observation. Component-facing configuration is exposed as signal inputs so derived directives
 * stay reactive under zoneless change detection.
 * @link {@link DcfRepositoryDirective}
 */

import {
  DestroyRef,
  Directive,
  inject,
  input,
  InputSignal,
  ModelSignal,
  model as ngModel,
  OnDestroy,
  signal,
  WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AttributeOption, Condition, Observer, OrderDirection, Paginator } from '@decaf-ts/core';
import { OperationKeys, PrimaryKeyType } from '@decaf-ts/db-decorators';
import { Constructor, Metadata } from '@decaf-ts/decoration';
import { Model, Primitives } from '@decaf-ts/decorator-validation';
import { debounceTime, Subject } from 'rxjs';
import { getModelAndRepository } from '../../engine/helpers';
import { DB_ADAPTER_PROVIDER_TOKEN } from '../../shared/constants';
import { IFilterQuery } from '../../shared/interfaces';
import { DecafRepository, DecafRepositoryAdapter, KeyValue } from '../../shared/types';
import { DcfBaseDirective } from '../base/base.directive';
import type { IPageResult, RepositoryObserverPayload } from './config';
/**
 * @description Repository-aware base directive for model-backed Angular components.
 * @summary Manages repository context, model identity, filtering, pagination, sorting, query
 * results, repository observers and primary-key state.
 * @template M - Model type handled by the directive.
 * @class DcfRepositoryDirective
 * @example
 * ```typescript
 * class ProductListComponent extends DcfRepositoryDirective<Product> {}
 * ```
 * @mermaid
 * sequenceDiagram
 *   Component->>DcfRepositoryDirective: initialize()
 *   DcfRepositoryDirective->>Repository: query configured model
 *   Repository-->>DcfRepositoryDirective: return data
 *   DcfRepositoryDirective-->>Component: update data and mark for check
 */
@Directive()
export abstract class DcfRepositoryDirective<M extends Model> extends DcfBaseDirective implements OnDestroy {
  /**
   * @description Explicit repository context assigned to this directive.
   * @summary Stores the repository supplied through the `repository` setter (or subclass code)
   * and takes precedence over lazy repository resolution.
   * @type {DecafRepository<M> | undefined}
   */
  protected context?: DecafRepository<M>;

  /** @description Model identity used when the repository context was lazily resolved. */
  private contextModelName?: string;

  /**
   * @description Cached paginator backing the {@link DcfRepositoryDirective.page} method.
   * @summary Kept across calls so cursor paginators keep their position; rebuilt when the page
   * size or sort direction changes.
   * @type {Paginator<M> | undefined}
   */
  private pagePaginator?: Paginator<M>;

  /**
   * @description Cache key of the current paginator (limit and sort direction).
   * @summary Detects configuration changes that require rebuilding {@link DcfRepositoryDirective.pagePaginator}.
   * @type {string | undefined}
   */
  private pagePaginatorKey?: string;

  /**
   * @description Store query results for the component.
   * @summary Holds an array of `Model` instances returned from repository queries.
   * This is used internally to cache query results that child components may bind to.
   * @type {InputSignal<M[]>}
   */
  _query: InputSignal<M[]> = input<M[]>([]);

  /**
   * @description Backing main model data supplied to the component.
   * @summary Holds the raw `Model` instance or a generic key-value payload that child
   * components may bind to. When provided, it represents the contextual data the
   * component should render or mutate.
   * @type {ModelSignal<M | M[] | KeyValue | KeyValue[] | undefined>}
   */
  _data: ModelSignal<M | M[] | KeyValue | KeyValue[] | undefined> = ngModel<
    M | M[] | KeyValue | KeyValue[] | undefined
  >({});

  /**
   * @description Primary key field name for the data model.
   * @summary Specifies which field in the model should be used as the primary key.
   * This is typically used for identifying unique records in operations like update and delete.
   * If not explicitly set, it defaults to the repository's configured primary key or 'id'.
   * @type {ModelSignal<string>}
   */
  override pk: ModelSignal<string> = ngModel<string>('');

  /**
   * @description Pre-built filtering expression applied to repository queries.
   * @summary Supply a custom `AttributeOption` to control how records are constrained. When omitted,
   * the directive derives a condition from `filterBy` or `pk`, comparing it against `modelId`.
   * @type {InputSignal<AttributeOption<M> | undefined>}
   */
  override filter: InputSignal<AttributeOption<M> | undefined> = input<AttributeOption<M> | undefined>();

  /**
   * @description Model field used when generating the default condition.
   * @summary Indicates which key should be compared to `modelId` when `filter` is not provided.
   * Defaults to the configured primary key; set it only when a custom lookup field is required.
   * @type {InputSignal<string>}
   */
  override filterBy: InputSignal<string> = input<string>('');

  /**
   * @description Primitive type descriptor for the primary key.
   * @summary Helps coerce `modelId` to the proper primitive before executing queries, ensuring numeric
   * identifiers are handled correctly when the repository expects number-based keys.
   * @type {WritableSignal<string>}
   */
  pkType: WritableSignal<string> = signal<string>('');

  /**
   * @description The current search query value.
   * @summary Stores free-text input or a structured filter query used to constrain repository reads.
   *
   * @type {string | IFilterQuery | undefined}
   */
  searchValue?: string | IFilterQuery | undefined;

  /**
   * @description The starting index for data fetching.
   * @summary Specifies the index from which to start fetching data. This is used
   * for pagination and infinite scrolling to determine which subset of data to load.
   *
   * @type {InputSignal<number>}
   * @default 0
   */
  start: InputSignal<number> = input<number>(0);

  /**
   * @description The number of items to fetch per page or load operation.
   * @summary Determines how many items are loaded at once during pagination or
   * infinite scrolling. This affects the size of data chunks requested from the source.
   *
   * @type {InputSignal<number>}
   * @default 10
   */
  limit: InputSignal<number> = input<number>(10);

  /**
   * @description Sorting parameters for data fetching.
   * @summary Specifies the direction used when ordering repository results.
   *
   * @type {InputSignal<OrderDirection>}
   * @default OrderDirection.DSC
   */
  sortDirection: InputSignal<OrderDirection> = input<OrderDirection>(OrderDirection.DSC);

  /**
   * @description Sorting parameters for data fetching.
   * @summary Names the model field used to order repository results.
   *
   * @type {InputSignal<string>}
   */
  sortBy: InputSignal<string> = input<string>('');

  /**
   * @description Available field indexes for filtering operations.
   * @summary Defines the list of field names that users can filter by. These represent
   * the data properties available for filtering operations. Each index corresponds to
   * a field in the data model that supports comparison operations.
   *
   * @type {ModelSignal<string[]>}
   * @default []
   */
  indexes: ModelSignal<string[]> = ngModel<string[]>([]);

  /**
   * @description Subject for debouncing repository observation events.
   * @summary Collects repository change events and re-emits them after 100 milliseconds without
   * a newer one, so bursts of repository changes produce a single `handleObserveEvent` call. Its
   * subscription is torn down automatically on component destruction via `takeUntilDestroyed`.
   * @type {Subject<RepositoryObserverPayload>}
   */
  protected repositoryObserverSubject: Subject<RepositoryObserverPayload> = new Subject<RepositoryObserverPayload>();

  /**
   * @description Observer object for repository change notifications.
   * @summary Implements the Observer interface to receive notifications when the
   * underlying data repository changes. This enables automatic list updates when
   * data is created, updated, or deleted through the repository.
   *
   * @type {Observer}
   */
  protected repositoryObserver!: Observer;

  /**
   * @description Angular destroy reference for automatic observable teardown.
   * @summary Handed to `takeUntilDestroyed` so the repository observation pipeline unwinds when
   * the host component is destroyed, replacing the manual teardown-subject pattern.
   * @type {DestroyRef}
   */
  protected readonly destroyRef: DestroyRef = inject(DestroyRef);

  /**
   * @description Optional database adapter injected for repository-backed operations.
   * @summary Provides the configured adapter when one is registered, or `null` when the application has no adapter provider.
   * @type {DecafRepositoryAdapter | null}
   */
  protected adapter: DecafRepositoryAdapter | null = inject(DB_ADAPTER_PROVIDER_TOKEN, { optional: true });

  /**
   * @description Initializes repository-backed state for the configured model identifier.
   * @summary Builds the configured filter, loads matching data, refreshes observation state, and marks the view for checking.
   * @return {Promise<void>} Resolves after initialization has completed or no usable model identifier was found.
   * @mermaid
   * sequenceDiagram
   *   participant D as Directive
   *   participant R as Repository
   *   participant C as ChangeDetectorRef
   *   D->>R: Build filter and query model
   *   R-->>D: Return matching data
   *   D->>D: Register observation and refresh state
   *   D->>C: Mark for check
   */
  override async initialize(): Promise<void> {
    await super.initialize();
    if (this.repository) {
      const filter = this.filter();
      if (filter) {
        const modelId = this.modelId();
        const value = !modelId || !`${modelId}`.trim().length ? null : modelId;
        if (value === null) {
          this._data.set([]);
          return;
        }
        this._data.set(await this.query(filter.eq(value as PrimaryKeyType)));
        if (this._data()) {
          await this.refresh();
        }
      }
    }
  }

  /**
   * @description Resolves the repository currently used by the directive.
   * @summary Returns the assigned context when present. On the first access without one, the
   * repository resolves from the configured model (or model name) and is stored back into the
   * context; that first resolution also fills the primary key, its declared primitive type and
   * the model indexes, so queries and condition building work without caller setup. Each value
   * is filled once; the pk/pkType pair must be ready before the first query, which orders by
   * the primary key.
   * @return {DecafRepository<M>} Active repository context, or an undefined cast when neither a
   * context nor a resolvable model source exists.
   */
  override get repository(): DecafRepository<M> {
    const source = this.model() ?? this.modelName();
    const sourceName = source
      ? typeof source === Primitives.STRING
        ? (source as string)
        : (source as Model).constructor.name
      : undefined;
    if (this.context && this.contextModelName !== undefined && this.contextModelName !== sourceName) {
      this.context = undefined;
      this.contextModelName = undefined;
    }
    if (!this.context) {
      // A string source is already the registered model name; routing it through Model.tableName
      // mangles the casing and breaks resolution. Only instances need the table-name mapping.
      const resolved = source
        ? typeof source === Primitives.STRING
          ? getModelAndRepository(source as string)
          : getModelAndRepository(Model.tableName(source as Model))
        : undefined;
      if (resolved?.repository) {
        this.context = resolved.repository as DecafRepository<M>;
        this.contextModelName = sourceName;
        if (!this.pk()) {
          this.pk.set(resolved.pk as string);
          this.pkType.set(resolved.pkType || '');
        }
        // The indexes signal cannot be trusted here: when the directive is hosted by a
        // route-bound component (withComponentInputBinding), inherited signal inputs that no
        // route param or template binding writes read as `undefined` at runtime, so guard
        // before reading `.length`.
        if (Array.isArray(this.indexes()) && !this.indexes().length && this.model()) {
          this.getIndexes(this.model() as M);
        }
      }
    }
    return this.context as DecafRepository<M>;
  }

  /**
   * @description Assigns the repository context explicitly.
   * @summary Stores the repository handed over by callers; an assigned repository takes
   * precedence over lazy resolution from the model.
   * @param {DecafRepository<M>} value - Repository used by this directive.
   * @return {void} Does not return a value.
   */
  override set repository(value: DecafRepository<M>) {
    this.context = value;
    this.contextModelName = undefined;
  }

  /**
   * @description Refreshes repository observation and optionally replaces the current model data.
   * @summary Ensures repository observation is active, then builds and stores a supplied model instance when the payload is a Decaf model.
   * @param {unknown} [model] - Optional model value to build and expose as the current data.
   * @return {Promise<void>} Resolves after refresh setup and optional model assignment complete.
   */
  override async refresh(model?: unknown): Promise<void> {
    if (this.repository) {
      this.observe();
    }
    if (model && Model.isModel(model)) {
      this.model.set(Model.build(model as M, this.modelName()));
      this._data.set(model as M);
    }
  }

  /**
   * @description Registers the directive as an observer of repository changes.
   * @summary Installs one repository observer and a debounced RxJS pipeline that routes repository
   * events to `handleObserveEvent`. Observation follows the component lifecycle: it connects when
   * the directive first fetches (the fetch resolves the repository context), the subscription is
   * torn down automatically on destruction via `takeUntilDestroyed` and `ngOnDestroy` detaches the
   * observer, and a future instance re-registers on its own first fetch. Idempotent per instance.
   * @return {void} Does not return a value.
   * @mermaid
   * sequenceDiagram
   *   participant D as Directive
   *   participant R as Repository
   *   participant S as Subject
   *   D->>R: Register repository observer
   *   R-->>D: Emit repository change
   *   D->>S: Queue event
   *   S-->>D: Debounced event
   *   D->>D: Handle observation event
   */
  observe(): void {
    if (this.repositoryObserver || !this.repository) {
      // Without a resolved repository there is nothing to observe: leave the flag unset so the
      // next call retries once the repository context is available.
      return;
    }
    this.repositoryObserver = {
      refresh: async (...args) => this.handleRepositoryRefresh(...args),
    };
    try {
      // Always register THIS instance's observer. The upstream check on the repository's private
      // `observerHandler.observers` skipped registration whenever any other consumer was already
      // observing the same repository, silently cutting this instance off from its events.
      this.repository.observe(this.repositoryObserver);
      this.log
        .for(this.observe)
        .info(`Registered repository observer for model ${this.modelName() || this.repository.class.name}`);

      this.repositoryObserverSubject
        .pipe(debounceTime(100), takeUntilDestroyed(this.destroyRef))
        .subscribe(([model, action, uid, data]) => this.handleObserveEvent(data, model, action, uid));
    } catch (error: unknown) {
      this.log.info((error as Error)?.message);
    }
  }

  /**
   * @description Builds the repository condition for the current model identifier.
   * @summary Selects an explicit filter or attribute, resolves a repository when necessary, coerces numeric keys,
   * and returns an equality or null-difference condition.
   * @param {string} [attr] - Model attribute to compare; defaults to `filterBy` or the primary key.
   * @return {Condition<M>} Condition used to constrain repository operations.
   * @mermaid
   * sequenceDiagram
   *   participant D as Directive
   *   participant R as Repository
   *   D->>D: Resolve filter attribute
   *   alt Repository missing
   *     D->>R: Resolve model repository
   *   end
   *   D->>D: Coerce model identifier
   *   D-->>R: Return equality or null condition
   */
  protected buildCondition(attr?: keyof M): Condition<M> {
    if (!attr) {
      attr = (this.filterBy() || this.pk()) as keyof M;
    }
    if (!this.repository) {
      // No resolvable repository context: return a neutral all-records condition instead of
      // coercing a model identifier that cannot be typed against model metadata.
      return Condition.attribute<M>(attr).dif(null as unknown as PrimaryKeyType);
    }
    const condition = this.filter() || Condition.attribute<M>(attr);
    const type = this.getModelPropertyType(this.repository.class, attr as keyof M);
    const modelId = this.modelId();
    if (modelId) {
      return condition.eq(
        [Primitives.NUMBER, Primitives.BIGINT].includes(type as Primitives)
          ? Number(modelId)
          : (modelId as PrimaryKeyType)
      );
    }
    return condition.dif(null);
  }

  /**
   * @description Reads one model instance from the repository.
   * @summary Delegates lookup of the supplied primary key to the active repository and returns the typed model result.
   * @param {PrimaryKeyType} uid - Primary key of the model to read.
   * @return {Promise<M>} Promise resolving to the requested model.
   */
  async read(uid: PrimaryKeyType): Promise<M> {
    return (await this.repository.read(uid)) as M;
  }

  /**
   * @description Deletes one or more model records from the repository.
   * @summary Normalizes model arrays or primary-key values into a primary-key list, then delegates bulk deletion to the active repository.
   * @param {PrimaryKeyType | PrimaryKeyType[] | M[]} data - Primary key values or models whose keys should be deleted.
   * @param {PrimaryKeyType} pk - Primary-key field used to extract keys from model objects.
   * @return {Promise<void>} Resolves after all selected records are deleted.
   */
  async delete(data: PrimaryKeyType | PrimaryKeyType[] | M[], pk: PrimaryKeyType): Promise<void> {
    if (Array.isArray(data)) {
      if (pk && this.context) {
        pk = Model.pk(this.context.class) as PrimaryKeyType;
      }
      data = data.map((item) => (item as KeyValue)[pk as string | number]).filter(Boolean) as PrimaryKeyType[];
    } else {
      data = [data] as PrimaryKeyType[];
    }
    await this.repository.deleteAll(data as PrimaryKeyType[]);
  }

  /**
   * @description Queries repository models with optional filtering and sorting.
   * @summary Builds a default condition when needed, delegates the query to the repository, and returns an empty array after logging failures.
   * @param {Condition<M>} [condition] - Repository condition applied to the query.
   * @param {string} [sortBy] - Model field used for ordering.
   * @param {OrderDirection} [sortDirection] - Ordering direction.
   * @return {Promise<M[]>} Promise resolving to matching models or an empty array when querying fails.
   */
  async query(
    condition?: Condition<M>,
    sortBy: keyof M = (this.sortBy() || this.pk()) as keyof M,
    sortDirection: OrderDirection = this.sortDirection()
  ): Promise<M[]> {
    if (!condition) {
      condition = this.buildCondition();
    }
    try {
      return (await this.repository.query(condition as Condition<M>, sortBy, sortDirection)) as M[];
    } catch (error: unknown) {
      this.log.for(this).error((error as Error)?.message || String(error));
      return [];
    }
  }

  /**
   * @description Creates a paginated repository query.
   * @summary Applies the configured sort field and direction, then returns a paginator limited to the requested page size.
   * @param {number} [limit] - Maximum number of models in each page.
   * @param {OrderDirection} [sortDirection] - Ordering direction for the page query.
   * @param {Condition<M>} [condition] - Optional condition retained for query construction.
   * @return {Promise<Paginator<M>>} Promise resolving to the configured model paginator.
   */
  async paginate(
    limit: number = this.limit(),
    sortDirection: OrderDirection = this.sortDirection(),
    condition?: Condition<M>
  ): Promise<Paginator<M>> {
    if (!condition) {
      condition = this.buildCondition();
    }
    // !! use where condition will make paginator ignores sortBy and col name
    return await this.repository
      .select()
      .orderBy((this.sortBy() || this.pk()) as keyof M, sortDirection)
      .paginate(limit);
    // .select()
    // .where(condition)
    // .orderBy([(this.sortBy || this.pk) as keyof M, sortDirection])
    // .paginate(limit);
  }

  /**
   * @description Reads one page of records from the repository.
   * @summary Reuses the underlying paginator across calls (cursor paginators keep their position;
   * a changed limit or sort direction rebuilds it), reads the requested page through the
   * repository's page API and normalizes the pagination markers into a {@link IPageResult}.
   * The paginator internals (`_totalPages`, `_recordCount`, `_bookmark`) are read here and only
   * here, so derived directives consume typed markers instead of poking private fields.
   * @param {number} [pageNumber=1] - One-based page number to read.
   * @param {number} [limit=this.limit()] - Page size; changing it rebuilds the paginator.
   * @param {OrderDirection} [sortDirection=this.sortDirection()] - Ordering direction; changing
   * it rebuilds the paginator.
   * @param {Condition<M>} [condition] - When present, the read runs through the ordered query
   * API instead of the paginator — decaf paginators drop their sort once a `where` is applied —
   * and the result is the complete match set (no cached paginator involved, so the unfiltered
   * cursor stays intact for when the search clears).
   * @param {string} [sortBy] - Field ordering the filtered read (typed `keyof M`); defaults to
   * the configured sort field or the primary key.
   * @return {Promise<IPageResult<M>>} The page records with the observed pagination markers;
   * filtered reads report the match length as `total` and carry no bookmark.
   * @throws {Error} When the paginator or query cannot read the requested page.
   */
  async page(
    pageNumber: number = 1,
    limit: number = this.limit(),
    sortDirection: OrderDirection = this.sortDirection(),
    condition?: Condition<M>,
    sortBy?: keyof M
  ): Promise<IPageResult<M>> {
    if (condition) {
      const records = (await this.repository
        .select()
        .where(condition)
        .orderBy((sortBy || this.sortBy() || this.pk()) as keyof M, sortDirection)
        .execute()) as M[];
      return { records, total: records.length };
    }
    const key = `${limit}:${sortDirection}`;
    if (!this.pagePaginator || this.pagePaginatorKey !== key) {
      this.pagePaginator = await this.paginate(limit, sortDirection);
      this.pagePaginatorKey = key;
    }
    const records = (await this.pagePaginator.page(pageNumber)) as M[];
    const internals = this.pagePaginator as Paginator<M> & KeyValue;
    const raw = internals.total;
    const recordCount = internals['_recordCount'];
    // _recordCount is a record total; `total` is a record total on offset paginators but a PAGE
    // count on cursor-flavoured ones (RAM), so the explicit record count wins when present.
    // `_totalPages` is never a record total and is ignored here.
    const total =
      typeof recordCount === 'number' && recordCount > 0
        ? recordCount
        : typeof raw === 'number' && raw > 0
          ? raw
          : undefined;
    const bookmark = `${internals['_bookmark'] ?? ''}`;
    return { records, total, bookmark: bookmark.length ? bookmark : undefined };
  }

  /**
   * @description Reads and stores the indexed fields of a model.
   * @summary Resolves model indexes from the supplied model or current model and updates the directive's indexes signal.
   * @param {M} model - Model whose index metadata should be read.
   * @return {string[]} Indexed model field names.
   */
  protected getIndexes(model: M): string[] {
    this.indexes.set(Object.keys(Model.indexes((model || this.model()) as Model) || {}));
    return this.indexes();
  }

  /**
   * @description Coerces a primary key to its declared primitive type.
   * @summary Converts numeric and bigint metadata types to numbers while preserving other
   * primary-key values. The transaction handler uses this public helper for read and write paths.
   * @param {PrimaryKeyType} value - Primary-key value to coerce.
   * @param {string} type - Declared primitive type name.
   * @return {PrimaryKeyType} Coerced primary-key value.
   */
  parsePkValue(value: PrimaryKeyType, type: string): PrimaryKeyType {
    return [Primitives.NUMBER, Primitives.BIGINT].includes(type.toLowerCase() as Primitives) ? Number(value) : value;
  }

  /**
   * @description Resolves the registered constructor for a model name or instance.
   * @summary Uses the model registry with either the supplied string or the instance constructor name.
   * @param {string | Model} model - Registered model name or model instance.
   * @return {Constructor<Model> | undefined} Registered model constructor when found.
   */
  protected getModelConstrutor(model: string | Model): Constructor<Model> | undefined {
    return Model.get(typeof model === Primitives.STRING ? String(model) : model?.constructor.name);
  }

  /**
   * @description Retrieves the declared properties of a model constructor.
   * @summary Reads model metadata and returns its property names with the directive's model key type.
   * @param {Constructor<M>} clazz - Model constructor whose metadata should be read.
   * @return {string[]} Model property names.
   */
  protected getModelProperties(clazz: Constructor<M>): (keyof M)[] {
    return Metadata.properties(clazz) as (keyof M)[];
  }

  /**
   * @description Resolves the metadata type of a model property.
   * @summary Reads property metadata and retries through the model table name when the initial constructor lookup fails.
   * @param {Constructor<M> | string} constructor - Model constructor or registered model name.
   * @param {string} prop - Property whose metadata type should be resolved.
   * @return {string} Metadata type name.
   */
  protected getModelPropertyType(constructor: Constructor<M> | string, prop: keyof M): string {
    try {
      return Metadata.type(constructor as Constructor<M>, prop as string)?.name;
    } catch (error: unknown) {
      this.log.for(this).info(`${(error as Error)?.message || String(error)}. Tryng get with table Name`);
      constructor = Model.get(Model.tableName(this.repository.class as Constructor<M>) as string) as Constructor<M>;
      return Metadata.type(constructor, prop as string)?.name;
    }
  }

  /**
   * @description Handles repository observation events with debouncing.
   * @summary Processes repository change notifications and routes them appropriately.
   * For CREATE events with a UID, handles them immediately. For other events,
   * passes them to the debounced observer subject to prevent excessive updates.
   *
   * @param {...unknown[]} args - The repository event arguments including table, event type, and UID
   * @return {Promise<void>} Resolves after the event is handled immediately or queued for debounced processing.
   * @mermaid
   * sequenceDiagram
   *   participant R as Repository
   *   participant D as Directive
   *   participant S as Subject
   *   R->>D: Notify refresh
   *   alt Create or delete with UID
   *     D->>D: Handle immediately
   *   else Other operation
   *     D->>S: Queue for debouncing
   *   end
   */
  async handleRepositoryRefresh(...args: unknown[]): Promise<void> {
    const [model, action, uid, data] = args as RepositoryObserverPayload;
    if ([OperationKeys.CREATE, OperationKeys.DELETE].includes(action as OperationKeys)) {
      // Creates and deletes bypass the debounce: list surfaces should reflect them immediately.
      return this.handleObserveEvent(data, model, action, uid as string | number);
    }
    return this.repositoryObserverSubject.next([model, action, uid, data]);
  }

  /**
   * @description Receives a debounced repository observation event.
   * @summary Logs the event arguments; derived directives can override this hook to update their rendered state.
   * @param {...unknown[]} args - Repository observation payload forwarded by the observer pipeline.
   * @return {Promise<void>} Resolves after the event has been logged.
   */
  async handleObserveEvent(...args: unknown[]): Promise<void> {
    this.log.for(this.handleObserveEvent).info(`Repository change observed with args: ${args}`);
  }
}
