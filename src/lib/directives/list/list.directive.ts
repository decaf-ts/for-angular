/**
 * @module lib/directives/list.directive
 * @description List-aware base directive for Decaf Angular components.
 * @summary Provides the common behavior every list component shares — pagination and infinite
 * scrolling state, repository and preloaded-data fetching, optional live snapshot subscriptions,
 * search and filter handling, result mapping, and in-memory create/update/delete reactions to
 * repository events. Rendering concerns
 * (Ionic refresher/infinite-scroll DOM events, item templates, pagination controls) stay in the
 * concrete components, which wrap these methods with their own event handlers.
 *
 * The directive is headless on purpose: it never touches the DOM, so any component — Ionic list,
 * table, virtual scroll — can derive from it and only supply the view-specific wiring.
 * @link {@link DcfListDirective}
 */

import {
  computed,
  Directive,
  effect,
  HostListener,
  inject,
  input,
  InputSignalWithTransform,
  model as ngModel,
  NgZone,
  OnDestroy,
  signal,
  untracked,
  WritableSignal,
} from '@angular/core';
import { Condition } from '@decaf-ts/core';
import { CrudOperations, OperationKeys, PrimaryKeyType } from '@decaf-ts/db-decorators';
import { Constructor } from '@decaf-ts/decoration';
import { Model, Primitives } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, UIFunctionLike } from '@decaf-ts/ui-decorators';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { CrudOperationRoles, ListComponentsTypes } from '../../shared/constants';
import { getByPath, itemMapper, mapperProperty } from '../../shared/helpers';
import { IBaseCustomEvent, IFilterQuery, IListItemCustomEvent, IPaginationCustomEvent } from '../../shared/interfaces';
import type { KeyValue, MapperEntry, MapperLike } from '../../shared/types';
import { DcfRepositoryDirective } from '../repository/repository.directive';
import { escapeRegExp } from '@decaf-ts/logging';

/** @description Live snapshot source exposing the current records and a change subscription. */
interface IListSnapshotSource {
  data(): KeyValue[];
  refresh(listener: () => void): () => void;
}

/*
 * MIGRATION NOTES (from for-angular list.component.ts + cmx CmxListDirective):
 * 1. Bookmark/cursor paginator internals (`_bookmark`, `_recordCount`, `_totalPages`) are not
 *    part of the public `Paginator` type on either side. The keyed reads now live in one place —
 *    `DcfRepositoryDirective.page`, which normalizes them into the typed `IPageResult` markers
 *    this directive consumes (2026-09-21).
 * 2. The upstream list mutated `sortBy`/`sortDirection` (plain fields there) when a filter query
 *    carried a sort. Here they are read-only inputs on `DcfRepositoryDirective`, so the filter's
 *    sort is composed into the query's `orderBy` chain at the call site instead (2026-09-21).
 * 3. Model decoration metadata (pk, property types) lives on the ORIGINAL registered constructor.
 *    `repository.class` is decaf's per-instance derived proxy subclass, which carries none —
 *    `Model.pk(repo.class)` and `Metadata.type(repo.class, prop)` return nothing. All metadata
 *    reads here go through `getModelConstrutor` first (2026-09-21).
 * 4. Upstream routed plain-string searches to `repo.find(term, direction)`. Cursor-flavoured
 *    adapters (RAM) ignore the term and return the full result set, so the string search now
 *    travels through the same condition pipeline as structured filters — `parseConditions`
 *    compares the primary key by equality and each indexed field by equality (numeric/date) or
 *    an escaped regexp (string), combined with `or`, making the search adapter-agnostic
 *    (2026-09-21; equality for structured `Contains`/`Not Contains` since 2026-12-21).
 */

/**
 * @description Abstract base directive carrying the common behavior of list components.
 * @summary Extends {@link DcfRepositoryDirective} with the shared list data lifecycle: paged and
 * infinite fetches from a repository or from preloaded data, search and structured-filter handling,
 * sort application, result mapping, pagination bookkeeping (including bookmark/cursor paginators)
 * and in-memory create/update/delete updates driven by repository observation events.
 *
 * Derived components supply the view: item templates, refresher and infinite-scroll event
 * completion, pagination controls and click routing. The directive exposes the state those
 * controls bind to (`items`, `pages`, `loadMoreData`, `refreshing`, `searching`) and the methods
 * they call (`handlePaginate`, `handleSearch`, `handleFilter`, `clearSearch`, `refresh`).
 *
 * Members marked as mirroring `DcfBaseDirective` duplicate a base-directive member on purpose:
 * `DcfBaseDirective` and `DcfRepositoryDirective` declare colliding members (`model`, `modelId`,
 * `handlers`) and therefore cannot share a chain. If the two bases are ever consolidated, these
 * mirrors should be deleted in favor of the inherited ones.
 *
 * @template M - Model type handled by the list.
 * @class DcfListDirective
 * @extends {DcfRepositoryDirective}
 * @example
 * ```typescript
 * @Dynamic()
 * @Component({ selector: 'ngx-decaf-list', templateUrl: './list.component.html' })
 * class DcfListComponent extends DcfListDirective<Product> {
 *   async handleRefresh(event?: CustomEvent): Promise<void> {
 *     await this.refresh(true);
 *     (event?.target as HTMLIonRefresherElement)?.complete();
 *   }
 * }
 * ```
 * @mermaid
 * sequenceDiagram
 *   participant C as Component
 *   participant L as DcfListDirective
 *   participant R as Repository
 *   C->>L: refresh(force)
 *   L->>L: getFromModel(force)
 *   alt Active search
 *     L->>R: find / select with parsed conditions
 *   else No search
 *     L->>R: paginate() and read current page
 *   end
 *   R-->>L: Raw results or paginator page
 *   L->>L: parseResult() maps items and updates pages/loadMoreData
 *   L-->>C: items signal updated, refreshEvent emitted
 */
@Directive()
export abstract class DcfListDirective<M extends Model> extends DcfRepositoryDirective<M> implements OnDestroy {
  /**
   * @description Extra properties merged into every mapped list item.
   * @summary Mirrors `DcfBaseDirective.item`. Values are spread into the `props` passed to the
   * mapper so item renderers receive template metadata (tag, icon, actions) alongside record data.
   * @type {ModelSignal<KeyValue>}
   */
  override item = ngModel<KeyValue>({ tag: '' });

  /**
   * @description The display mode for the list.
   * @summary Selects how pages accumulate: `INFINITE` appends each fetched page to the previous
   * ones, `PAGINATED` replaces the rendered items with the requested page on every fetch.
   * @type {InputSignal<ListComponentsTypes>}
   * @default ListComponentsTypes.PAGINATED
   */
  type = input<'infinite' | 'paginated'>(ListComponentsTypes.PAGINATED);

  /**
   * @description Controls whether more data can be loaded.
   * @summary Maintained by `getMoreData` from the fetched totals; derived components bind loading
   * affordances (infinite scroll, next-page buttons) to it. Can also be preset by the caller.
   * @type {ModelSignal<boolean>}
   * @default true
   */
  loadMoreData = ngModel<boolean>(true);

  /**
   * @description Forces the preloaded-data path even when a repository resolves.
   * @summary When set without `source`, `data` is treated as the only source — pagination and
   * search run client-side over it — and the configured repository is never queried. A live
   * `source` takes precedence when both inputs are set.
   * @type {InputSignal<boolean>}
   * @default false
   */
  customSource = input(false);

  /**
   * @description Optional live snapshot source for preloaded list records.
   * @summary Seeds `data` from `data()` and replaces it on every subscription notification;
   * each notification also refreshes the rendered items. When set, this source takes precedence
   * over `customSource` and repository fetching.
   * @type {InputSignal<IListSnapshotSource | undefined>}
   * @default undefined
   */
  readonly source = input<IListSnapshotSource | undefined>(undefined);

  /**
   * @description Preloaded records used as a local data source.
   * @summary Holds caller-supplied records for lists without a repository. The rendered list is
   * `items`, never this signal: fetch results accumulate into `items` while `data` stays the
   * untouched source. Unlike the upstream list, fetched pages are not written back into it.
   * @type {ModelSignal<KeyValue[]>}
   * @default []
   */
  data = ngModel<KeyValue[]>([]);

  /**
   * @description The records currently rendered by the list.
   * @summary Holds the mapped display items: the current page in `PAGINATED` mode, the accumulated
   * pages in `INFINITE` mode. View templates iterate this signal.
   * @type {WritableSignal<KeyValue[]>}
   * @default []
   */
  items: WritableSignal<KeyValue[]> = signal<KeyValue[]>([]);

  /**
   * @description Available CRUD operations for this component instance.
   * @summary Declares which operations the hosting page grants, so views can gate action buttons
   * and routes through {@link DcfRepositoryDirective.isAllowed}. Declared here rather than on the
   * list directive because every repository-backed component gates on it.
   * @type {InputSignal<CrudOperations[]>}
   */
  override operations: InputSignalWithTransform<CrudOperations[], CrudOperations[] | undefined> = input<
    CrudOperations[],
    CrudOperations[] | undefined
  >(CrudOperationRoles, { transform: (operations) => operations ?? CrudOperationRoles });

  /** @description Mapper derived from the active model's list decorations. */
  private readonly derivedMapper = signal<MapperLike | undefined>(undefined);
  /** Item tag written by the last derivation, so a model switch can replace it but an explicit tag is kept. */
  private derivedTag?: string;

  /** @description Explicit mapper input takes precedence over the model-derived mapper. */
  protected readonly effectiveMapper = computed(() => this.mapper() ?? this.derivedMapper());

  /** @description Operations allowed by the caller and the model's form support. */
  readonly effectiveOperations = computed<CrudOperations[]>(() => {
    const operations = this.operations();
    const source = this.model() ?? this.modelName();
    const support = source ? NgxRenderingEngine.modelSupport(source) : undefined;
    return support?.form === false ? operations.filter((operation) => operation === OperationKeys.READ) : operations;
  });

  /**
   * @description The current page cursor.
   * @summary One-based page number used to read pages through `DcfRepositoryDirective.page` and
   * to slice preloaded data. Advanced by infinite-scroll loads and set by `handlePaginate` and
   * search resets. Named `currentPage` because the base directive exposes the repository page API
   * as the `page()` method.
   * @type {WritableSignal<number>}
   * @default 1
   */
  currentPage: WritableSignal<number> = signal(1);

  /**
   * @description The total number of pages available.
   * @summary Calculated by `getMoreData` from paginator totals or preloaded-data length.
   * Pagination controls bind their page count to this signal.
   * @type {WritableSignal<number>}
   * @default 0
   */
  pages: WritableSignal<number> = signal(0);

  /**
   * @description The page to restore when a search is cleared.
   * @summary Stores the page active before a search reset the cursor, so clearing the search
   * returns the user to where they were instead of the first page.
   * @type {WritableSignal<number>}
   * @default 1
   */
  lastPage: WritableSignal<number> = signal(1);

  /**
   * @description Indicates whether a search or filter is currently active.
   * @summary Set by `handleSearch` and `clearSearch`; drives `hasSearch`-gated fetch branches and
   * lets views distinguish search results from unfiltered pages.
   * @type {WritableSignal<boolean>}
   * @default false
   */
  searching: WritableSignal<boolean> = signal(false);

  /**
   * @description Latches bookmark-style paginator detection.
   * @summary Bookmark/cursor paginators never expose a resolvable total, and the emptiness of the
   * current bookmark means "no next page", not "not in bookmark mode". Latched once detected so
   * page accounting stops re-deriving it — re-derivation flipped `loadMoreData` on the last page
   * in the upstream list. Public so derived components' templates can bind paginators
   * reactively (same exposure as `nextBookmark`).
   * @type {WritableSignal<boolean>}
   */
  bookMarkPagination: WritableSignal<boolean> = signal(false);

  /** @description Bookmark cursor identifying the next page, or an empty string when absent. */
  nextBookmark: WritableSignal<string> = signal('');

  /** @description Unsubscriber for the current live snapshot source. */
  private sourceUnsubscribe?: () => void;
  private readonly zone = inject(NgZone);

  constructor() {
    super();
    effect((onCleanup) => {
      const source = this.source();
      if (!source) return;

      this.data.set([...source.data()]);
      const unsubscribe = source.refresh(() => {
        this.zone.run(() => {
          this.data.set([...source.data()]);
          void this.refresh(true);
        });
      });
      this.sourceUnsubscribe = unsubscribe;
      onCleanup(() => {
        if (this.sourceUnsubscribe === unsubscribe) {
          this.sourceUnsubscribe = undefined;
          unsubscribe();
        }
      });
    });
    effect(() => {
      const source = this.model() ?? this.modelName();
      if (!source) return;
      untracked(() => this.deriveListMetadata(source));
    });
  }

  /** @description Resolves the current route and initializes the inherited list/model state.
   * @summary Stores the current router URL as the list route when available, then delegates data
   * source and repository setup to the base directive.
   * @return {Promise<void>} Resolves when inherited initialization completes.
   */
  override async initialize(): Promise<void> {
    // this.finalTile = await getComponentFinalTitle(
    //   this.title(),
    //   this.locale(),
    //   this.translatable(),
    //   this.translateService
    // );
    // Upstream parity (NgxPageDirective): the router URL only DEFAULTS the route — an
    // explicitly declared route input (active page view props, tests) always wins. Unconditional
    // assignment clobbers the declaration (e.g. router.url '/' resolving to '').
    if (!this.route() && this.router.url) {
      this.route.set(this.router.url.replace(/^\//, ''));
    }
    await super.initialize();
  }

  /**
   * @description Whether a search filter is currently active.
   * @summary Centralizes the "is there an active search" check used across the fetch pipeline:
   * a search is active when `searchValue` is a non-empty string or a filter query object.
   * @return {boolean} Whether a search value is present.
   */
  get hasSearch(): boolean {
    const value = this.searchValue;
    return typeof value === 'string' ? value.length > 0 : !!value;
  }

  /**
   * @description Fills omitted item-renderer metadata from the decorated model.
   * @summary Resolves the registered constructor for the current model source and derives the
   * `@uilistmodel` tag and `@uilistprop` mapper, keeping explicit caller values authoritative: an
   * explicit `item.tag` is kept, and the decorated tag only fills an empty tag or replaces the one
   * derived last (so switching the model still re-derives).
   * @param {Model | string} source - Current model instance or registered model name.
   * @return {void} Does not return a value.
   */
  private deriveListMetadata(source: Model | string): void {
    const metadata = NgxRenderingEngine.toItemDefinition(source);
    // A registry miss never re-triggers the owning effect (only the source signals do), so leave
    // a trace — the symptom would otherwise be a silent tag-less list with the default mapper.
    if (!metadata) {
      this.derivedMapper.set(undefined);
      this.log
        .for(this.deriveListMetadata)
        .debug(`Model ${String(source)} is not registered; list metadata not derived.`);
      return;
    }
    this.derivedMapper.set(metadata.mapper);
    const mapper = this.mapper() ?? metadata.mapper;
    const currentTag = this.item()['tag'] as string | undefined;
    if (metadata.tag?.length && (!currentTag || currentTag === this.derivedTag)) {
      this.item.set({ ...this.item(), tag: metadata.tag });
    }
    this.derivedTag = metadata.tag?.length ? metadata.tag : undefined;
    if (mapper && !this.item()['mapper']) {
      this.item.set({ ...this.item(), mapper });
    }
  }

  /**
   * @description Tears down the list state on destruction.
   * @summary Clears fetched state so a destroyed list never holds onto stale pages. Observation teardown is inherited: subscriptions unwind via `takeUntilDestroyed` and
   * the base `ngOnDestroy` detaches the repository observer. Re-entering the list creates a new
   * instance, which reconnects on its own first fetch.
   * @return {Promise<void>} Resolves after teardown completes.
   */
  override async ngOnDestroy(): Promise<void> {
    this.sourceUnsubscribe?.();
    this.sourceUnsubscribe = undefined;
    // Reset the model signals BEFORE the super teardown: Angular destroys the OutputRefs (and
    // `model()` is one) as soon as the hook returns, so any `set()` after the awaited base
    // destruction warns NG0953 (emit on a destroyed OutputRef).
    this.items.set([]);
    this.data.set([]);
    this.currentPage.set(1);
    this.pages.set(0);
    this.lastPage.set(1);
    this.searching.set(false);
    this.searchValue = undefined;
    this.bookMarkPagination.set(false);
    await super.ngOnDestroy();
  }

  /**
   * @description Refreshes the list data from the configured source.
   * @summary Fetches through `getFromModel`, emits the refresh event with the resulting items and
   * toggles `refreshing` around the whole operation. Repository observation starts after the
   * first successful fetch, because the repository context is resolved by the fetch itself. In
   * `INFINITE` mode the page cursor advances after a successful unfiltered load so the next fetch
   * reads the following page; `loadMoreData` remains owned by `getMoreData`, the single source of
   * truth for it.
   * @param {boolean} [force=false] - Bypasses the rendered-items cache and refetches.
   * @return {Promise<void>} Resolves after the fetch, event emission and state updates complete.
   * @mermaid
   * sequenceDiagram
   *   participant C as Component
   *   participant L as DcfListDirective
   *   C->>L: refresh(force)
   *   L->>L: refreshing = true, observe repository
   *   L->>L: getFromModel(force)
   *   L-->>C: refreshEvent with items
   *   L->>L: refreshing = false, advance INFINITE cursor
   */
  override async refresh(force: boolean = false): Promise<void> {
    this.refreshing.set(true);
    try {
      const list = await this.getFromModel(force);
      // Observe only after the fetch: getFromModel resolves the repository context on first use,
      // and observing before that is a silent no-op.
      this.observe();
      this.refreshEventEmit(list);
      if (this.type() === ListComponentsTypes.INFINITE && !this.hasSearch && this.pages()) {
        if (this.currentPage() < this.pages()) {
          this.currentPage.update((current) => current + 1);
        }
      }
    } finally {
      this.refreshing.set(false);
      this.changeDetectorRef.markForCheck();
    }
  }

  /**
   * @description Fetches the next list window from the active source.
   * @summary Routes to the repository when a model source is available, or to the preloaded-data
   * path otherwise. Searches run against the repository with parsed conditions; unfiltered fetches
   * read the current page through `DcfRepositoryDirective.page`. Mapped results land in `items` —
   * appended in `INFINITE` mode, replaced in `PAGINATED` mode and under an active search — and
   * `loadMoreData` is recomputed from the observed totals.
   * @param {boolean} [force=false] - Forces a refetch even when items are already rendered.
   * @return {Promise<KeyValue[]>} The mapped items for the current fetch.
   * @mermaid
   * sequenceDiagram
   *   participant L as DcfListDirective
   *   participant R as Repository
   *   L->>L: repository getter resolves context
   *   alt Model source available
   *     alt hasSearch
   *       L->>R: page(condition) — find(string) or the ordered query API
   *     else No search
   *       L->>R: page(current) through the cached paginator
   *     end
   *     R-->>L: Raw results
   *   else No model source
   *     L->>L: getFromRequest() over preloaded data
   *   end
   *   L->>L: parseResult() then mapResults()
   */
  protected async getFromModel(force: boolean = false): Promise<KeyValue[]> {
    const repo = this.repository;
    const isInfinite = this.type() === ListComponentsTypes.INFINITE;
    const hasModelSource = !this.source() && !this.customSource() && !!(this.model() || this.modelName() || repo);
    if (!hasModelSource) {
      return this.getFromRequest(force);
    }

    let request: KeyValue[] = [];
    if (!this.items().length || force || this.hasSearch) {
      try {
        if (!this.hasSearch) {
          if (!isInfinite) {
            this.data.set([]);
          }
          const pageResult = await this.page(this.currentPage());
          request = await this.parseResult(pageResult.records as KeyValue[]);
          this.getMoreData(pageResult.total, pageResult.bookmark);
        } else {
          if (isInfinite) {
            this.items.set([]);
          }
          const search = this.searchValue;
          // Both plain terms and structured filters travel through the condition pipeline:
          // building the or-chain regexp condition locally keeps the search adapter-agnostic
          // (cursor adapters like RAM ignore a term passed to `repo.find` and return everything).
          const condition = this.parseConditions(
            typeof search === 'string' || typeof search === 'number' ? search : (search as IFilterQuery)
          );
          const filterQuery = typeof search === 'string' ? undefined : (search as IFilterQuery);
          const pageResult = await this.page(
            this.currentPage(),
            this.limit(),
            filterQuery?.sort?.direction || this.sortDirection(),
            condition,
            (filterQuery?.sort?.value || this.sortBy() || this.pk()) as keyof M
          );
          request = await this.parseResult(pageResult.records as KeyValue[]);
          this.getMoreData(pageResult.total, pageResult.bookmark);
          this.data.set([]);
        }
        if (!request.length) {
          this.items.set([]);
          return [];
        }
      } catch (error: unknown) {
        this.log.for(this.getFromModel).warn((error as Error)?.message || `Unable to fetch list data`);
        return this.items();
      }
    } else {
      return this.items();
    }

    const list = isInfinite && !this.hasSearch && this.items().length ? [...this.items(), ...request] : [...request];
    this.items.set(list);
    if (this.hasSearch && list.length <= this.limit()) {
      this.loadMoreData.set(false);
    }
    if (!this.hasSearch && request.length > 0 && request.length < this.limit()) {
      // A partial page is the last page: no paginator internals required to know it. Runs after
      // getMoreData so cursor-paginator bookkeeping never overrides a conclusively short page.
      this.loadMoreData.set(false);
    }
    return list;
  }

  /**
   * @description Fetches the next list window from the preloaded data.
   * @summary Applies pagination and search client-side over `data`: unfiltered fetches slice the
   * current page window (`(page - 1) * limit` to `page * limit`, correcting the upstream
   * `slice(start, limit)` that rendered an empty second page), plain-string searches filter every
   * field case-insensitively, and structured `IFilterQuery` selections narrow rows with the same
   * condition semantics as the repository path (see `matchesFilterQuery`) — upstream's preloaded
   * branch never interpreted structured filters, so a filter selection left the full data set
   * visible (BUG-22-09-2026-09). Search results are then sliced to the current page window — an
   * un-sliced filtered result rendered every match at once — so every fetch window is `limit`
   * sized:
   * upstream derived the `INFINITE` window from the full `source.length`, which rendered the
   * whole source at once and let later scroll loads append already-rendered rows
   * (BUG-22-09-2026-10). Pagination markers come from the pre-sliced filtered row count on search
   * fetches and the source length otherwise, and the search conclusion (`loadMoreData`) is decided
   * by that same pre-sliced count — the sliced window is always `limit` sized, so deciding on it
   * disabled loading while a second page of matches still existed. Mapped results accumulate in
   * `INFINITE` mode only without an active search; under an active search the page replaces the
   * rendered items even in `INFINITE` mode, as upstream, which clears the rendered rows before
   * re-rendering from the filtered set — accumulating a new filtered query on top of a previous
   * accumulation would append unrelated result sets.
   * @param {boolean} [force=false] - Present for signature parity with `getFromModel`; the local
   * source is static, so refetching always re-derives from `data`.
   * @return {Promise<KeyValue[]>} The mapped items for the current window.
   */
  protected async getFromRequest(force: boolean = false): Promise<KeyValue[]> {
    const source = [...(this.data() || [])];
    if (!source.length) {
      this.items.set([]);
      return [];
    }

    const search = this.searchValue;
    const isInfinite = this.type() === ListComponentsTypes.INFINITE;
    let request: KeyValue[];
    let total: number;
    if (this.hasSearch && typeof search === 'string') {
      const term = search.toLowerCase();
      request = source.filter((item) =>
        Object.values(item).some((value) => typeof value !== 'boolean' && `${value}`.toLowerCase().includes(term))
      );
      total = request.length;
    } else if (this.hasSearch && !!(search as IFilterQuery)?.query?.length) {
      request = source.filter((item) => this.matchesFilterQuery(item, search as IFilterQuery));
      total = request.length;
    } else {
      const offset = this.currentPage() > 1 ? (this.currentPage() - 1) * this.limit() : this.start();
      request = source.slice(offset, offset + this.limit());
      total = source.length;
    }
    if (this.hasSearch) {
      // Every fetch window is limit-sized (BUG-22-09-2026-10): a filtered result larger than the
      // limit is sliced to the current page window instead of rendering every match at once.
      const offset = this.currentPage() > 1 ? (this.currentPage() - 1) * this.limit() : this.start();
      request = request.slice(offset, offset + this.limit());
    }
    request = await this.parseResult(request);
    this.getMoreData(total);

    const list = isInfinite && !this.hasSearch ? [...this.items(), ...request] : [...request];
    this.items.set(list);
    if (this.hasSearch && total <= this.limit()) {
      // Conclusive by the pre-sliced filtered count: the sliced window length is always <= limit,
      // so deciding on it disabled loading while a second page of matches still existed.
      this.loadMoreData.set(false);
    }
    return list;
  }

  /**
   * @description Compares two values with string coercion for filter equality.
   * @summary Both sides are stringified before comparing so a filter value coming from the UI as
   * a string matches number/boolean record fields (`{ age: 30 }` matches `"30"`); `null` and
   * `undefined` only equal themselves, never each other. Limitation (deliberate, kept): both
   * sides go through `String()`, so non-primitive values degrade to their string form — objects
   * compare as `"[object Object]"` unless they define `toString`, and a `Date` instance never
   * equals its own ISO string (`String(date)` vs `"2026-09-23T..."` do not match), so date
   * filters over preloaded rows must send values in the record's own stringified shape.
   * @param {unknown} value - The record field value.
   * @param {unknown} target - The filter value to compare against.
   * @return {boolean} Whether the two values are equal after string coercion.
   */
  private looseEquals(value: unknown, target: unknown): boolean {
    if (value == null || target == null) {
      return value === target;
    }
    return String(value) === String(target);
  }

  /**
   * @description Evaluates a structured filter query against a preloaded record.
   * @summary In-memory counterpart of the structured branch of `parseConditions`, applied when a
   * `customSource` list carries a filter selection: each query entry narrows the record with the
   * same semantics the repository path builds conditions with (`Equal`, `Not Equal`, `Contains`,
   * `Not Contains`, `Greater Than` mapped to greater-or-equal and `Less Than` to less-or-equal,
   * preserving the upstream condition mapping) combined with `and`. `Equal`/`Not Equal` compare
   * stringified values — the filter value arrives from the UI as a string while preloaded data
   * carries number/boolean fields, so strict identity would never match (e.g. `{ age: 30 }`
   * against an `age Equal "30"` selection). `Contains`/`Not Contains` are case-insensitive,
   * matching the string-search branch of `getFromRequest`. The
   * sort carried by the query is not applied here; `customSource` lists render the source order.
   * @param {KeyValue} item - The preloaded record under evaluation.
   * @param {IFilterQuery} filterQuery - The structured filter selection.
   * @return {boolean} Whether the record satisfies every query entry.
   */
  private matchesFilterQuery(item: KeyValue, filterQuery: IFilterQuery): boolean {
    return (filterQuery.query || []).every((entry) => {
      const value = (item as KeyValue)[entry.index as string];
      const target = entry.value;
      switch (entry.condition) {
        case 'Equal':
          return this.looseEquals(value, target);
        case 'Not Equal':
          return !this.looseEquals(value, target);
        case 'Contains':
          return `${value}`.toLowerCase().includes(`${target}`.toLowerCase());
        case 'Not Contains':
          return !`${value}`.toLowerCase().includes(`${target}`.toLowerCase());
        case 'Greater Than':
          return (value as unknown as number) >= (target as unknown as number);
        case 'Less Than':
          return (value as unknown as number) <= (target as unknown as number);
        default:
          return `${value}`.includes(`${target}`);
      }
    });
  }

  /**
   * @description Maps a fetch result through the configured mapper.
   * @summary Pure transformation step: pagination bookkeeping lives at the call sites (which know
   * the marker source — repository page result or preloaded-data length), this only normalizes
   * records into renderable items. Empty results map to empty arrays.
   * @param {KeyValue[]} result - Raw records to map.
   * @return {Promise<KeyValue[]>} The mapped records ready for rendering.
   */
  protected async parseResult(result: KeyValue[]): Promise<KeyValue[]> {
    if (!result || !result.length) {
      return [];
    }
    return this.mapResults(result);
  }

  /**
   * @description Updates pagination state from observed pagination markers.
   * @summary Recomputes `pages` and `loadMoreData` from the `total` and `bookmark` markers
   * normalized by `DcfRepositoryDirective.page` (or the record length of local fetches). A
   * cursor-style result — no resolvable total and a bookmark — latches `bookMarkPagination` on
   * first sight, freezing page math permanently, while `loadMoreData` keeps following the live
   * bookmark on every call (an empty bookmark means "no next page"). Page counts use ceiling
   * division, correcting the upstream `length * limit` computation and its inverted `>= limit`
   * comparison that disabled loading on full pages.
   * @param {number} [total] - Normalized total (paginator total, `_totalPages`, `_recordCount`
   * or local record length); `undefined` selects the bookmark branch.
   * @param {string} [bookmark] - Live cursor of bookmark-style paginators.
   * @return {void} Does not return a value.
   */
  protected getMoreData(total?: number, bookmark?: string): void {
    this.nextBookmark.set(bookmark ?? '');
    if (this.bookMarkPagination()) {
      // Latched cursor mode: page math is frozen, but loadMoreData still follows the live
      // cursor so reaching the last page (empty bookmark) re-enables the state on this call.
      this.loadMoreData.set(!!bookmark?.length);
      return;
    }
    const limit = this.limit();
    if (this.type() === ListComponentsTypes.INFINITE) {
      if (total === undefined) {
        this.loadMoreData.set(!!bookmark?.length);
        return;
      }
      this.pages.set(Math.ceil(total / limit));
      this.loadMoreData.set(this.currentPage() < this.pages() && total > limit);
    } else if (total === undefined) {
      // Bookmark/cursor paginators never expose a resolvable total; latch once (see above).
      this.bookMarkPagination.set(true);
      this.loadMoreData.set(!!bookmark?.length);
    } else {
      const pages = Math.ceil(total / limit);
      this.pages.set(pages);
      this.loadMoreData.set(this.currentPage() < pages);
    }
  }

  /**
   * @description Resolves the declared metadata type of a model field for condition building.
   * @summary Reads from the original registered constructor — the repository-facing class is a
   * derived proxy subclass with no decoration metadata, and `getModelPropertyType` returns
   * `undefined` for it. Defaults to an empty type (matched as text) when unresolvable.
   * @param {string} index - Model field name whose declared type is needed; typed `keyof M`.
   * @return {string} Lowercased metadata type name, or an empty string when unknown.
   */
  private metadataTypeOf(index: keyof M): string {
    try {
      const original = this.getModelConstrutor((this.model() as Model) ?? this.modelName() ?? '');
      if (!original) {
        return '';
      }
      return (this.getModelPropertyType(original as Constructor<M>, index) ?? '').toLocaleLowerCase();
    } catch (error: unknown) {
      this.log.for(this.metadataTypeOf).info((error as Error)?.message);
      return '';
    }
  }

  /**
   * @description Converts a search value or structured filter into a repository condition.
   * @summary Plain strings search across the primary key and every indexed field — numeric
   * fields compare by equality, date fields by date equality, everything else by an escaped
   * regular expression — combined with `or`. Structured filter queries map each item's condition
   * (`Equal`, `Not Equal`, `Contains`, `Not Contains`, `Greater Than`, `Less Than`) with `and`.
   * The sort carried by a filter query is NOT applied here — `sortBy`/`sortDirection` are
   * read-only inputs on the repository directive — so callers compose it into their `orderBy`
   * chain, as `getFromModel` does.
   * @param {string | number | IFilterQuery} value - Raw search term or structured filter query.
   * @return {Condition<M>} The repository condition representing the search.
   */
  parseConditions(value: string | number | IFilterQuery): Condition<M> {
    let condition: Condition<M>;
    if (typeof value === 'string' || typeof value === 'number') {
      const term = typeof value === 'string' && this.pkType().toLocaleLowerCase() !== 'number' ? value : Number(value);
      condition = Condition.attribute<M>(this.pk() as keyof M).eq(term as PrimaryKeyType);
      for (const index of this.indexes() as (keyof M)[]) {
        if (index === this.pk()) {
          continue;
        }
        const type = this.metadataTypeOf(index);
        let orCondition: Condition<M>;
        if ([Primitives.NUMBER, Primitives.BIGINT].includes(type as Primitives)) {
          orCondition = Condition.attribute<M>(index).eq(Number(value));
        } else if (type === 'date') {
          orCondition = Condition.attribute<M>(index).eq(new Date(`${value}`));
        } else {
          orCondition = Condition.attribute<M>(index).regexp(escapeRegExp(`${value}`));
        }
        condition = condition.or(orCondition);
      }
      return condition;
    }

    const { query } = value as IFilterQuery;
    condition = Condition.attribute<M>(this.pk() as keyof M).dif('null' as unknown as PrimaryKeyType);
    if (query?.length) {
      condition = undefined as unknown as Condition<M>;
    }
    (query || []).forEach((item) => {
      const index = item.index as keyof M;
      let val = item.value as string | number | Date;
      const type = this.metadataTypeOf(index);
      if ([Primitives.NUMBER, Primitives.BIGINT].includes(type as Primitives)) {
        val = Number(val);
      }
      if (type === 'date') {
        val = new Date(`${val}`);
      }
      let orCondition: Condition<M>;
      switch (item.condition) {
        case 'Equal':
          orCondition = Condition.attribute<M>(index).eq(val as PrimaryKeyType);
          break;
        case 'Not Equal':
          orCondition = Condition.attribute<M>(index).dif(val as PrimaryKeyType);
          break;
        // regexp compiles to a `findBy<Attr>Matches...` statement that backends don't expose,
        // so 'Contains' falls back to equality (filter options carry the exact value)
        case 'Not Contains':
          orCondition = Condition.attribute<M>(index).dif(val as PrimaryKeyType);
          break;
        case 'Contains':
          orCondition = Condition.attribute<M>(index).eq(val as PrimaryKeyType);
          break;
        case 'Greater Than':
          orCondition = Condition.attribute<M>(index).gte(val);
          break;
        case 'Less Than':
          orCondition = Condition.attribute<M>(index).lte(val);
          break;
        default:
          orCondition = Condition.attribute<M>(index).regexp(escapeRegExp(`${val}`));
      }
      condition = (!condition ? orCondition : condition.and(orCondition)) as Condition<M>;
    });
    return condition as Condition<M>;
  }

  /**
   * @description Maps fetched records through the configured mapper.
   * @summary Object mappers run each record through the shared `itemMapper` helper (dot-notation
   * paths and date formatting) merged with the `item` metadata and the active operations. Mapping
   * functions receive the raw record and are awaited individually. Every mapped entry carries
   * `pk`, the raw record as `model`, and `isModalChild` so item renderers can act on them.
   * @param {KeyValue[]} data - Raw records to map.
   * @return {Promise<KeyValue[]>} The mapped records, or the input untouched when no mapper is set.
   */
  protected async mapResults(data: KeyValue[]): Promise<KeyValue[]> {
    if (!data || !data.length) {
      return [];
    }
    const mapper = this.mapper();
    const source = this.model() ?? this.modelName();
    const effectiveMapper =
      this.effectiveMapper() ?? (source ? NgxRenderingEngine.toItemDefinition(source)?.mapper : undefined);
    const hasValueParser =
      !!effectiveMapper &&
      typeof effectiveMapper !== 'function' &&
      Object.values(effectiveMapper).some(
        (entry) =>
          typeof entry === 'object' &&
          entry !== null &&
          typeof (entry as MapperEntry & { valueParserFn?: unknown }).valueParserFn === 'function'
      );
    if (!hasValueParser && (!mapper || (typeof mapper !== 'function' && !Object.keys(mapper).length))) {
      return data;
    }
    const props: KeyValue = {
      operations: this.effectiveOperations(),
      ...Object.entries(this.item()).reduce((acc: KeyValue, [key, value]) => {
        acc[key] = value;
        return acc;
      }, {}),
    };
    const pk = this.pk();
    const isModalChild = this.isModalChild();
    if (hasValueParser && effectiveMapper && typeof effectiveMapper !== 'function') {
      return Promise.all(
        data.map(async (record) => {
          const mapped = itemMapper(record, effectiveMapper as KeyValue, props);
          for (const [slot, entry] of Object.entries(effectiveMapper)) {
            if (typeof entry !== 'object' || entry === null || typeof entry.valueParserFn !== 'function') continue;
            const property = mapperProperty(entry as MapperEntry, slot);
            const rawValue = property.includes('.') ? getByPath(record, property) : record[property];
            try {
              mapped[slot] = await entry.valueParserFn(this, property, rawValue, record);
            } catch (error: unknown) {
              mapped[slot] = rawValue;
              const detail = error instanceof Error ? error.message : String(error);
              this.log.for(this.mapResults).warn(`List value parser failed for ${property}: ${detail}`);
            }
          }
          return { ...mapped, pk, model: record, isModalChild };
        })
      );
    }
    if (typeof mapper === 'function') {
      return Promise.all(
        data.map(async (record) => ({
          item: (await (mapper as UIFunctionLike)(record)) as KeyValue,
          model: record,
          pk,
          isModalChild,
        }))
      );
    }
    return data.reduce((accum: KeyValue[], record) => {
      accum.push({
        ...itemMapper(record, mapper as KeyValue, props),
        pk,
        model: record,
        isModalChild,
      });
      return accum;
    }, []);
  }

  /**
   * @description Handles repository observation events by updating the rendered list in place.
   * @summary Creates prepend the new item, updates patch the matching item and deletes remove it;
   * a create without a primary key falls back to a forced refetch. Non-create events also emit the
   * refresh event so parents stay in sync with in-memory changes.
   * @param {unknown} [data] - The affected model instance, when the event carried one.
   * @param {UIFunctionLike} [constructor] - The model constructor reported by the repository.
   * @param {OperationKeys} [event] - The operation performed (`CREATE`, `UPDATE` or `DELETE`).
   * @param {string | number} [uid] - The primary key of the affected record.
   * @return {Promise<void>} Resolves after the list state has been updated.
   */
  override async handleObserveEvent(
    data?: unknown,
    constructor?: UIFunctionLike,
    event?: OperationKeys,
    uid?: string | number
  ): Promise<void> {
    if (event === OperationKeys.CREATE) {
      if (uid) {
        await this.handleCreate(data as M, uid);
      } else {
        await this.refresh(true);
      }
      return;
    }
    if (event === OperationKeys.UPDATE) {
      await this.handleUpdate(data as M, uid as PrimaryKeyType);
    }
    if (event === OperationKeys.DELETE) {
      this.handleDelete(uid as PrimaryKeyType);
    }
    this.refreshEventEmit();
  }

  /**
   * @description Prepends a created record to the rendered list.
   * @summary Maps the supplied model — reading it from the repository when the event carried no
   * data — and inserts the mapped item at the top of `items`, keeping new records visible without
   * refetching the current page.
   * @param {M} model - The created model instance, when available.
   * @param {PrimaryKeyType} uid - The primary key of the created record.
   * @return {Promise<void>} Resolves after the item has been prepended.
   */
  async handleCreate(model: M, uid: PrimaryKeyType): Promise<void> {
    let source = model;
    if (!source || !Object.keys(source).length) {
      source = await this.read(uid);
    }
    const [item] = await this.mapResults([source as unknown as KeyValue]);
    this.items.set([item, ...this.items()]);
  }

  /**
   * @description Patches an updated record inside the rendered list.
   * @summary Resolves the updated model — reading it from the repository when the event carried no
   * data — and replaces the matching item in place with a new object, so signal consumers and
   * `trackItemFn` see an immutable update. One change-detection touch replaces the upstream
   * clear-then-refill sequence that forced two synchronous detections.
   * @param {M} model - The updated model instance, when available.
   * @param {PrimaryKeyType} uid - The primary key of the updated record.
   * @return {Promise<void>} Resolves after the item has been replaced.
   */
  async handleUpdate(model: M, uid: PrimaryKeyType): Promise<void> {
    let source = model;
    if (!source || !Object.keys(source).length) {
      source = await this.read(uid);
    }
    const [mapped] = await this.mapResults([source as unknown as KeyValue]);
    const items = [...this.items()];
    const index = items.findIndex(
      (item) => `${this.resolveUid(item['uid'] ?? item[this.pk()])}`.trim() === `${uid}`.trim()
    );
    if (index > -1) {
      items[index] = { ...items[index], ...mapped, model: source as unknown as KeyValue };
      this.items.set(items);
    }
  }

  /**
   * @description Removes a deleted record from the rendered list.
   * @summary Filters the item whose `uid` (or primary-key field) matches the deleted identifier.
   * Clearing the list also clears the active search and resets the page cursor, mirroring the
   * upstream behavior of starting over from an empty, unfiltered list.
   * @param {PrimaryKeyType} modelId - The primary key of the deleted record.
   * @param {string} [pk] - Primary-key field to match on; defaults to the configured primary key.
   * @return {void} Does not return a value.
   */
  handleDelete(modelId: PrimaryKeyType, pk?: string): void {
    const key = pk || this.pk();
    const remaining = this.items().filter(
      (item) => `${this.resolveUid(item['uid'] ?? item[key])}`.trim() !== `${modelId}`.trim()
    );
    this.items.set(remaining);
    if (!remaining.length) {
      this.searchValue = undefined;
      this.currentPage.set(1);
      this.lastPage.set(1);
      this.searching.set(false);
    }
  }

  /**
   * @description Handles search events from a search bar or filter component.
   * @summary Accepts a raw term, a structured filter query, or a `CustomEvent` whose `detail`
   * carries the value (the `window:searchbarEvent` broadcast shape); `undefined` clears the
   * search. In `PAGINATED` mode a new term resets the cursor to the first page and stores the
   * previous page in `lastPage`, so `clearSearch` returns the user to where they were — the
   * upstream list kept the old page for new searches, landing on mid-list result pages. In
   * `INFINITE` mode clearing resets the accumulation.
   * @param {string | IFilterQuery | CustomEvent} [rawValue] - The search value, filter query,
   * broadcast event, or `undefined` to clear the search.
   * @return {Promise<void>} Resolves after the refetch completes.
   */
  async handleSearch(rawValue?: string | IFilterQuery | CustomEvent): Promise<void> {
    const value =
      rawValue instanceof CustomEvent ? ((rawValue.detail as KeyValue | undefined)?.['value'] as string) : rawValue;
    const isInfinite = this.type() === ListComponentsTypes.INFINITE;
    this.searching.set(value !== undefined);
    if (isInfinite) {
      this.loadMoreData.set(value === undefined);
      if (value === undefined) {
        this.currentPage.set(1);
        this.items.set([]);
      }
      this.searchValue = value;
      await this.refresh(true);
    } else {
      this.loadMoreData.set(true);
      if (value === undefined) {
        this.currentPage.set(this.lastPage());
      } else {
        this.lastPage.set(this.currentPage());
        this.currentPage.set(1);
      }
      this.searchValue = value;
      await this.refresh(true);
    }
  }

  /**
   * @description Handles filter events from the filter component.
   * @summary Bridges structured filter queries into the search pipeline; the filter query travels
   * as the search value and `parseConditions` converts it for repository queries.
   * @param {IFilterQuery | undefined} [value] - The filter query, or `undefined` to clear filters.
   * @return {Promise<void>} Resolves after the refetch completes.
   */
  async handleFilter(value?: IFilterQuery): Promise<void> {
    await this.handleSearch(value);
  }

  /**
   * @description Clears the current search and restores the pre-search page.
   * @summary Convenience wrapper around `handleSearch(undefined)`.
   * @return {Promise<void>} Resolves after the refetch completes.
   */
  async clearSearch(): Promise<void> {
    await this.handleSearch(undefined);
  }

  /**
   * @description Handles pagination events from a pagination control.
   * @summary Accepts a bare page number or a pagination custom event, moves the cursor and
   * refetches the requested page.
   * @param {IPaginationCustomEvent | number} event - The pagination event or target page number.
   * @return {Promise<void>} Resolves after the page fetch completes.
   */
  async handlePaginate(event: IPaginationCustomEvent | number): Promise<void> {
    this.currentPage.set(typeof event === 'number' ? event : event.data.page);
    await this.refresh(true);
  }

  /**
   * @description Handles click events raised by list item renderers.
   * @summary Entry point components bind their item-click listeners to; the payload is debounced
   * before `clickEvent` emits, so burst clicks produce one event.
   * @param {IListItemCustomEvent | IBaseCustomEvent | unknown} event - The raw item-click event.
   * @return {void} Does not return a value.
   */
  @HostListener('window:ListItemClickEvent', ['$event'])
  override async handleClick(event: IListItemCustomEvent | IBaseCustomEvent | unknown): Promise<void> {
    this.clickSubject$.next(event as IListItemCustomEvent | IBaseCustomEvent);
  }

  /**
   * @description Emits a refresh event with the current items.
   * @summary Wraps the rendered items in the shared refresh event shape; suppressed while the list
   * is a modal child to avoid chaining parent refreshes.
   * @param {KeyValue[]} [data] - Items to emit; defaults to the current `items`.
   * @return {void} Does not return a value.
   */
  refreshEventEmit(data?: KeyValue[]): void {
    if (!this.isModalChild()) {
      this.refreshEvent.emit({
        name: ComponentEventNames.Refresh,
        data: data ?? this.items(),
        component: this.name() || this.constructor.name,
      });
    }
  }

  /**
   * @description Produces a stable tracking key for rendered list items.
   * @summary Builds the key from the item's `uid` (or primary-key field) instead of the index, so
   * moves and in-place updates keep their DOM nodes instead of re-rendering the whole list.
   * Primitives fall back to the value-index pair. Declared without `override` because
   * `DcfRepositoryDirective` carries no default; it replaces `DcfBaseDirective.trackItemFn` for
   * components on this chain.
   * @param {number} index - Item position in the rendered list.
   * @param {KeyValue | string | number} item - The rendered item.
   * @return {string | number} The stable tracking key.
   */
  override trackItemFn(index: number, item: KeyValue | string | number): string | number {
    if (typeof item === 'string' || typeof item === 'number') {
      return `${item}-${index}`;
    }
    return `${this.resolveUid(item['uid'] ?? item[this.pk()])}-${index}`;
  }

  /**
   * @description Renders a human-readable form of the active search value.
   * @summary Plain terms pass through; structured filter queries render as `index condition value`
   * pairs joined by commas, suitable for empty-result messages and test assertions.
   * @return {string} The display form of the current search value.
   */
  parseSearchValue(): string {
    if (typeof this.searchValue === 'string') {
      return this.searchValue || '';
    }
    const searchValue = this.searchValue as IFilterQuery | undefined;
    if (!searchValue || searchValue.query === undefined) {
      this.searchValue = '';
      return '';
    }
    return (searchValue.query as { index: unknown; condition: unknown; value: unknown }[])
      .map((item) => `${item.index} ${item.condition} ${item.value}`)
      .join(', ');
  }

  /**
   * @description Resolves a comparable primitive from a raw primary-key value.
   * @summary Primary keys read from mapped items may arrive as plain primitives or wrapped as
   * `{ value }` objects by some repository key wrappers; centralizes that narrowing so uid
   * comparisons do not repeat it.
   * @param {unknown} uid - The raw key value to narrow.
   * @return {string | number} The comparable primitive value.
   */
  private resolveUid(uid: unknown): string | number {
    if (typeof uid === 'string' || typeof uid === 'number') {
      return uid;
    }
    return ((uid as KeyValue | undefined)?.['value'] ?? '') as string | number;
  }
}
