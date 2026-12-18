/**
 * @module lib/components/table/table.component
 * @description Model-backed table component.
 * @summary Maps repository records into ordered table cells and provides filtering, pagination,
 * row actions and list-event handling.
 */
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  computed,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { OrderDirection } from '@decaf-ts/core';
import { CrudOperations, OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import type { Constructor } from '@decaf-ts/decoration';
import { ComponentEventNames, UIFunctionLike, UIKeys } from '@decaf-ts/ui-decorators';
import type { InfiniteScrollCustomEvent, InputChangeEventDetail } from '@ionic/angular';
import { IonInfiniteScroll, IonInfiniteScrollContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { resolveEventHandlers } from '../../directives/base/helpers';
import { ListComponentsTypes } from '../../shared/constants';
import { DcfTooltipDirective } from '../../directives/tooltip/tooltip.directive';
import { Dynamic } from '../../engine/decorators';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { getWindow, isDefinitionVisibilityHidden, resolveDefinitionVisibility } from '../../shared/helpers';
import type { IFilterQuery } from '../../shared/interfaces';
import type { KeyValue, MapperLike, SelectOption } from '../../shared/types';
import { DcfEmptyStateComponent } from '../empty-state/empty-state.component';
import { DcfSelectComponent } from '../form-elements/select/select.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfListComponent } from '../list/list.component';
import { DcfPaginationComponent } from '../pagination/pagination.component';
import { DcfSearchbarComponent } from '../searchbar/searchbar.component';
import type { ITableTheme } from './theme';
import { tableTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';
import type { InputSignal } from '@angular/core';
import { listTheme } from '../list/theme';
import type { IListTheme } from '../list/theme';

/*
 * MIGRATION NOTES (style alignment with the Tailwind reference, 2026-09-22):
 *
 * 1. The table filter previously rendered a decoy `ion-select` (its own option list was
 *    empty; a click opened `getNgxSelectOptionsModal` instead). The filter select now
 *    renders through the library's `ngx-decaf-select`, which owns the full choice set —
 *    `filterSelectOptions` prepends the "All" reset option (`value: ''`), whose label is a raw
 *    translation key resolved by the select's own `translate` pipe (`[translatable]="true"`) — and
 *    `handleFilterSelectChange` consumes the standard `changeEvent` detail
 *    (`InputChangeEventDetail`), mapping '' back to `undefined`/no filter. The
 *    select-options modal flow (`openFilterSelectOptions`) was removed along with its
 *    `getNgxSelectOptionsModal`, `ActionRoles` and `EnvironmentInjector` dependencies.
 *    The explicit clear button (`ti-input-x` → `clearFilter`) is kept: the select's
 *    built-in clear does not emit `changeEvent`.
 */

/**
 * @description Tabular renderer for model-backed lists.
 * @summary Extends list fetching and filtering with mapped columns, optional row actions,
 * filter controls, pagination and infinite scrolling. Inherits the live `source` snapshot input;
 * @template M - Model type represented by each table row.
 * @class DcfTableComponent
 * @extends DcfListComponent
 * @implements OnInit
 * @example
 * ```html
 * <ngx-decaf-table [model]="ProductModel" [allowOperations]="true" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-table',
  standalone: true,
  templateUrl: './table.component.html',
  styleUrl: './table.component.scss',
  imports: [
    TranslatePipe,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    DcfSelectComponent,
    DcfSearchbarComponent,
    DcfEmptyStateComponent,
    DcfPaginationComponent,
    DcfIconComponent,
    DcfTooltipDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfTableComponent<M extends Model = Model> extends DcfListComponent<M> implements OnInit {
  /** @description Maximum text length displayed in a cell before truncation. */
  readonly maxContentLength = input(-1);
  /** @description Property names retained when mapped rows are reduced to display values. */
  readonly preserve = input<string[]>(['userId']);
  /** @description Source for filter options: model, model name, or asynchronous option loader. */
  readonly filterModel = input<Model | string | (() => Promise<SelectOption[]>) | undefined>(undefined);
  /** @description Two-way bindable options displayed by the filter selector. */
  readonly filterOptions = model<SelectOption[]>([]);
  /** @description Label displayed alongside the table filter selector. */
  readonly filterLabel = input('');
  /** @description Optional mapper converting filter model records to selector options. */
  readonly filterOptionsMapper = input<((item: KeyValue) => SelectOption) | undefined>(undefined);
  /** @description Whether row-level CRUD operation controls are rendered. */
  readonly allowOperations = input(true);
  /** @description Current filter selector value, or undefined when no filter is selected. */
  readonly filterValue = signal<string | undefined>(undefined);
  /** @description Ordered property names used as table columns. */
  readonly cols = signal<string[]>([]);

  /*
   * Template-facing enum accessors. Plain class-field snapshots (`= ListComponentsTypes`)
   * capture the import binding at module-evaluation time, which is `undefined` under import
   * orders where a spec pulls `@decaf-ts/core` before this module chain; a getter reads the
   * binding at change-detection time, when initialization has settled.
   */
  /**
   * @description Lazily exposes the list component enum to avoid import-order snapshots.
   * @return {Record<string, string>} Enum values consumed by the table template.
   */
  protected get ListComponentsTypes(): typeof ListComponentsTypes {
    return ListComponentsTypes;
  }

  /**
   * @description Row-level CRUD operations actually exposed by the table.
   * @summary Mirrors upstream `getOperations`: empty when `allowOperations` is disabled,
   * otherwise the declared `operations` narrowed by {@link DcfRepositoryDirective.isAllowed}.
   * Templates bind this signal instead of the raw `operations` input.
   * @type {WritableSignal<CrudOperations[]>}
   */
  protected readonly rowOperations = signal<CrudOperations[]>([]);
  /** @description Resolved table header labels derived from the current column list. */
  readonly headers = computed(() => this.cols());

  /** @description Model instance available when the model input is not a name string. */
  protected readonly resolvedModel = computed(() => {
    const source = this.model();
    return typeof source === 'string' ? undefined : source;
  });
  /** @description Reference to the table host element. */
  readonly tableRef = viewChild<ElementRef<HTMLElement>>('component');
  /**
   * @description Template class slots of the table component.
   * @summary Carries the theme map consumed by the template (searchbar actions row, filter
   * container and select, table container, table element, actions column, empty-state host and
   * pagination wrapper).
   *
   * @type {ITableTheme}
   * @memberOf DcfTableComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ITableTheme>>}
   */
  // DECISION FLAGGED FOR REVIEW: InputSignal is invariant in its write type; a subclass whose
  // theme interface differs from the parent component's cannot narrow the inherited input.
  // The runtime input accepts the component's own partial theme; the static type matches the parent.
  override readonly theme = input<Partial<ITableTheme>>() as unknown as InputSignal<Partial<IListTheme> | undefined>;

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ITableTheme>}
   */
  protected override readonly resolvedTheme = computed<ITableTheme & IListTheme>(() =>
    mergeTheme<ITableTheme & IListTheme>({ ...listTheme, ...tableTheme } as ITableTheme & IListTheme, this.theme() as Partial<ITableTheme & IListTheme>)
  );

  /**
   * @description Dynamic child component definitions rendered inside the table.
   * @summary Supplies the rendering engine with additional components that belong to the table
   * content but are not represented by the built-in column definitions. Each definition is passed
   * through without being mutated, so the child component tag and its input values remain under
   * the caller's control. Use an empty array when the table has no dynamic children.
   *
   * A child definition can contain a `tag` selector or component constructor, a `props` object
   * with the child's input values, and nested `children` definitions. The table forwards these
   * definitions to the renderer together with the table's rendering context, allowing dynamic
   * children to participate in the same form and event flow as the rest of the table.
   *
   * @type {InputSignal<KeyValue[]>}
   * @default []
   * @memberOf DcfTableComponent
   */
  readonly children = input<KeyValue[]>([]);

  /**
   * @description Angular lifecycle hook that initializes the table and loads its first page.
   * @summary Derives the column mapper from the bound model's `@uitablecol` decorations when no
   * mapper was provided, resolves the column list from the mapper, narrows the row operations
   * through `resolveOperations`, restores a `filter`/`value` query-parameter search into
   * `searchValue`, resolves function-based filter options and finally triggers the initial
   * refresh.
   * @return {Promise<void>} Resolves once the first page of data has been fetched.
   * @memberOf DcfTableComponent
   */
  override async ngOnInit(): Promise<void> {
    await this.initialize();
    this.deriveColumnsFromModel();
    this.cols.set(this.resolveColumns());
    this.resolveOperations();
    const filter = this.routerService.getQueryParamValue('filter');
    if (typeof filter === 'string' && filter) {
      this.searchValue = {
        query: [{ index: filter, condition: 'Contains', value: this.routerService.getQueryParamValue('value') }],
        sort: { value: filter, direction: OrderDirection.ASC },
      } as IFilterQuery;
      this.searching.set(true);
    }
    const source = this.filterModel();
    if (typeof source === 'function') {
      this.filterOptions.set(await source());
    }
    await this.refresh();
  }

  /**
   * @description Maps fetched records into the cell-structured rows the table template renders.
   * @summary Object mappers produce one `{ prop, value, index }` entry per sequenced column,
   * running each column's `valueParserFn` and then its child events through `applyChildEvents`.
   * The raw record is preserved as `_data` and the primary key as `uid`. Function mappers and
   * absent mappers return the records untouched, matching the base list behaviour.
   * @param {KeyValue[]} data - Raw records returned by the data source.
   * @return {Promise<KeyValue[]>} The structured rows, or the input untouched when no object mapper is set.
   * @memberOf DcfTableComponent
   */
  protected override async mapResults(data: KeyValue[]): Promise<KeyValue[]> {
    const mapper = this.mapper();
    if (!mapper || typeof mapper === 'function') {
      return data;
    }
    return Promise.all(
      data.map(async (record) => {
        const row: KeyValue = { _data: record };
        for (const [index, column] of this.cols()
          .filter((key) => key !== 'actions')
          .entries()) {
          const properties = mapper[column] as KeyValue | undefined;
          const raw = record[column];
          const value = properties?.['valueParserFn']
            ? await (properties['valueParserFn'] as UIFunctionLike)(this, column, raw, record)
            : raw;
          row[`${index}`] = { prop: column, value, index };
          await this.applyChildEvents(row, index, column, value, record);
        }
        row['uid'] = { prop: this.pk(), value: record[this.pk()] };
        return row;
      })
    );
  }

  /**
   * @description Applies or clears the table filter for the given value.
   * @summary A defined value runs a `Contains` search on `filterBy`. An `undefined` value is the
   * "All" reset entry: it mirrors upstream `handleFilterSelectClear` by dropping `filterValue`
   * and calling `clearSearch`, so the previously applied query is not left active behind a
   * hidden clear button.
   * @param {string | undefined} value - The selected filter value, or `undefined` to reset.
   * @return {Promise<void>} Resolves once the search has been applied or cleared.
   * @memberOf DcfTableComponent
   */
  async handleFilterSelection(value: string | undefined): Promise<void> {
    const previous = this.filterValue();
    this.filterValue.set(value);
    if (value === undefined) {
      if (previous !== undefined) {
        await this.clearSearch();
      }
      return;
    }
    await this.handleSearch({
      query: [{ index: this.filterBy(), value, condition: 'Contains' }],
    } as IFilterQuery);
  }

  /**
   * @description Options list backing the filter select.
   * @summary Prepends the "All" reset option (`value: ''`) to the resolved filter options so the
   * select owns the full choice set, replacing the former click-through to
   * `getNgxSelectOptionsModal`. The reset entry carries the raw translation key and the select is
   * rendered with `translatable`, so the label is resolved by the `translate` pipe and stays
   * reactive to a catalog that loads after the first render.
   *
   * @return {SelectOption[]} Filter options including the reset entry.
   * @memberOf DcfTableComponent
   */
  protected readonly filterSelectOptions = computed<SelectOption[]>(() => [
    { value: '', text: `${this.locale()}.table.filter.all` },
    ...this.filterOptions(),
  ]);

  /**
   * @description Handles a selection made on the filter select.
   * @summary Maps the select's empty-string reset value back to `undefined` (no filter) and
   * delegates to `handleFilterSelection`, consuming the standard `changeEvent` detail
   * (filter.component MIGRATION NOTES 12 pattern).
   *
   * @param {InputChangeEventDetail} event - The select change event detail.
   * @returns {Promise<void>}
   * @memberOf DcfTableComponent
   */
  protected async handleFilterSelectChange(
    event: InputChangeEventDetail | { value: (string | number)[] }
  ): Promise<void> {
    const value = event.value as string;
    await this.handleFilterSelection(value === '' ? undefined : value);
  }

  /**
   * @description Clears the active filter and resets the table to an unfiltered state.
   * @summary Mirrors upstream `handleFilterSelectClear`: suppresses the originating event and,
   * only when a filter is actually applied, drops `filterValue` and reloads the full data set
   * through `clearSearch`.
   * @param {Event} event - The click event emitted by the clear control.
   * @return {Promise<void>} Resolves once the unfiltered data set has been reloaded.
   * @memberOf DcfTableComponent
   */
  async clearFilter(event: Event): Promise<void> {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (this.filterValue() !== undefined) {
      this.filterValue.set(undefined);
      await this.clearSearch();
    }
  }

  /**
   * @description Handles a click on a data cell.
   * @summary When the cell carries a child handler, it is invoked with the upstream argument
   * list `(component, event, colName, uid, model)`, where `model` is the raw record preserved as
   * `_data` during mapping rather than the mapped row wrapper; a handler returning a function has
   * that function invoked, as upstream does. Without a handler the click falls back to the READ
   * redirect, unless the user is selecting text.
   * @param {Event} event - The originating click or keyboard event.
   * @param {UIFunctionLike | undefined} handler - Optional cell handler resolved from child events.
   * @param {KeyValue} row - The mapped row the cell belongs to.
   * @param {string} prop - Name of the column the cell renders.
   * @return {Promise<void>} Resolves once the handler or the redirect has completed.
   * @memberOf DcfTableComponent
   */
  /**
   * @description Builds the accessible name for an interactive table cell.
   * @summary Interactive cells activate a row action (A12); the cell's display markup carries
   * no name, so the stripped text content becomes the button label.
   * @param {KeyValue} cell - The rendered cell carrying its display value.
   * @return {string} The markup-free cell text.
   */
  cellAriaLabel(cell: KeyValue | undefined): string {
    const text = `${cell?.['value'] ?? ''}`
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return text || `${cell?.['prop'] ?? 'Table data cell'}`;
  }

  /** Activates a handler cell from its own Enter/Space keypress, ignoring child controls. */
  handleCellKeydown(event: Event, handler: UIFunctionLike | undefined, row: KeyValue, prop: string): void {
    if (event.target !== event.currentTarget) return;
    const keyEvent = event as KeyboardEvent;
    if (keyEvent.key === ' ') keyEvent.preventDefault();
    void this.handleCellAction(keyEvent, handler, row, prop);
  }

  async handleCellAction(
    event: Event,
    handler: UIFunctionLike | undefined,
    row: KeyValue,
    prop: string
  ): Promise<void> {
    const record = row['_data'] as KeyValue | undefined;
    const uid = `${row['uid']?.['value'] ?? record?.[this.pk()] ?? ''}`;
    if (handler) {
      const result = await handler(this, event, prop, uid, record ?? this.resolvedModel());
      if (typeof result === 'function') {
        (result as UIFunctionLike)();
      }
      return;
    }
    if (!getWindow()?.getSelection()?.toString()) {
      await this.handleRowAction(event, uid, OperationKeys.READ);
    }
  }

  /**
   * @description Loads the next page when the infinite scroll threshold is reached.
   * @summary Refreshes in append mode while more data is available and no search is active, then
   * always completes the infinite-scroll element so the spinner is dismissed.
   * @param {InfiniteScrollCustomEvent} event - The Ionic infinite-scroll event.
   * @return {Promise<void>} Resolves once the next page has been fetched and the event completed.
   * @memberOf DcfTableComponent
   */
  override async handleInfinite(event: InfiniteScrollCustomEvent): Promise<void> {
    if (this.loadMoreData() && !this.searching()) {
      await this.refresh(true);
    }
    (event.target as HTMLIonInfiniteScrollElement).complete();
  }

  /**
   * @description Refreshes the table after a record was updated.
   * @summary Mirrors upstream, which re-runs the full refresh instead of patching the mapped row
   * in place, so a `valueParserFn` or a child render handler cannot leave a stale cell behind.
   * @param {M} _model - The updated model instance; unused, the whole page is re-fetched.
   * @param {string | number} _uid - Identifier of the updated record; unused for the same reason.
   * @return {Promise<void>} Resolves once the table has been refreshed.
   * @memberOf DcfTableComponent
   */
  override async handleUpdate(_model: M, _uid: string | number): Promise<void> {
    await this.refresh(true);
  }

  /** @description Resolves ordered table columns from mapper sequence metadata.
   * @return {string[]} Column property names whose mapper entries declare sequence values.
   */
  protected resolveColumns(): string[] {
    const mapper = this.mapper();
    if (!mapper || typeof mapper === 'function') {
      return [];
    }
    return Object.entries(mapper)
      .filter(([, value]) => typeof value === 'object' && value !== null && 'sequence' in value)
      .sort(([, left], [, right]) => this.sequenceOrder(left as KeyValue) - this.sequenceOrder(right as KeyValue))
      .map(([key]) => key);
  }

  /**
   * @description Derives the column mapper from the bound model's `@uitablecol` decorations.
   * @summary Runs only when no usable mapper was provided: reads each decorated property's
   * `UILISTPROP` decoration through the engine readers and writes one
   * `{ sequence, valueParserFn }` entry per column — exactly the shape `resolveColumns` and
   * `mapResults` consume — so decorated models render all columns without a consumer-provided
   * mapper (TICKET-05-10-2026-02).
   * @return {void}
   * @memberOf DcfTableComponent
   */
  protected deriveColumnsFromModel(): void {
    const existing = this.mapper();
    if (existing && typeof existing === 'object' && Object.keys(existing).length) {
      return;
    }
    const clazz = this.resolveModelClass();
    if (!clazz) {
      return;
    }
    const mapper = NgxRenderingEngine.toItemDefinition(clazz as Constructor<Model>)?.mapper;
    if (!mapper || typeof mapper === 'function') return;
    const derived: Record<string, Record<string, unknown>> = {};
    for (const [key, entry] of Object.entries(mapper)) {
      if (typeof entry !== 'object' || entry === null || entry.sequence === undefined) {
        continue;
      }
      derived[key] = {
        sequence: entry.sequence,
        ...(entry.valueParserFn ? { valueParserFn: entry.valueParserFn } : {}),
      };
    }
    if (Object.keys(derived).length) {
      this.mapper.set(derived as MapperLike);
    }
  }

  /**
   * @description Resolves the decorated model class backing the table.
   * @summary Prefers the live `model` input's constructor (both instances and constructors are
   * accepted), falling back to the class registered under `modelName` — the same resolution
   * order `NgxTransactionHandler.getTransactionContext` uses for dynamically rendered hosts.
   * @return {Constructor<unknown> | undefined} The model class, or `undefined` when neither
   * input resolves to a registered model.
   */
  private resolveModelClass(): Constructor<unknown> | undefined {
    const source = this.model();
    if (source && typeof source !== 'string') {
      return (typeof source === 'function' ? source : source.constructor) as Constructor<unknown>;
    }
    const name = this.modelName();
    return name ? (Model.get(name) as Constructor<unknown> | undefined) : undefined;
  }

  /**
   * @description Narrows the row-level operations and appends the actions column.
   * @summary Reproduces upstream `getOperations`: when `allowOperations` is disabled the row
   * operations are emptied, otherwise the declared operations are kept only if
   * {@link DcfRepositoryDirective.isAllowed} grants at least one of READ, UPDATE or DELETE — the table's
   * inheritance chain starts at `DcfRepositoryDirective`, so the rule is reused as a free
   * function rather than inherited from `DcfBaseDirective`. The
   * `actions` column is appended only when operations survive that check, so the header can never
   * declare a column the body does not render.
   * @return {void}
   * @memberOf DcfTableComponent
   */
  protected resolveOperations(): void {
    const allowed =
      this.allowOperations() &&
      [OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE].some((operation) => this.isAllowed(operation));
    this.rowOperations.set(allowed ? this.operations() : []);
    if (this.rowOperations().length) {
      this.cols.update((columns) => (columns.includes('actions') ? columns : [...columns, 'actions']));
    }
  }

  /** @description Converts a column's sequence metadata into a sortable number.
   * @param {KeyValue} properties - Mapper properties associated with the column.
   * @return {number} Sort key honoring the first and last sequence sentinels.
   */
  private sequenceOrder(properties: KeyValue): number {
    const sequence = properties['sequence'];
    if (sequence === UIKeys.FIRST) return Number.MIN_SAFE_INTEGER;
    if (sequence === UIKeys.LAST) return Number.MAX_SAFE_INTEGER;
    return typeof sequence === 'number' ? sequence : 0;
  }

  /** @description Resolves and applies configured child event handlers to one table cell.
   * @summary Render handlers may replace the mapped cell value; click and action handlers are
   * attached to the cell for the table template to invoke.
   * @param {KeyValue} row - Row currently being assembled.
   * @param {number} index - Zero-based cell position in the row.
   * @param {string} column - Column property represented by the cell.
   * @param {unknown} value - Parsed value initially assigned to the cell.
   * @param {KeyValue} record - Original model record for the row.
   * @return {Promise<void>} Resolves after configured event handlers complete.
   */
  private async applyChildEvents(
    row: KeyValue,
    index: number,
    column: string,
    value: unknown,
    record: KeyValue
  ): Promise<void> {
    const child = this.children().find((entry) => entry['props']?.['name'] === column);
    const ownProps = typeof this.props === 'function' ? this.props() : (this.props as unknown as KeyValue | undefined);
    const includeHidden = typeof this.includeHidden === 'function' ? this.includeHidden() : false;
    const operation = typeof this.operation === 'function' ? this.operation() : undefined;
    const visibility = resolveDefinitionVisibility(child, {
      inheritedHidden:
        (typeof this.visibility === 'function' ? this.visibility()?.hidden === true : false) ||
        isDefinitionVisibilityHidden(ownProps),
      inheritedIncludeHidden: includeHidden || ownProps?.['includeHidden'] === true,
    });
    if (visibility.shouldSkip) return;
    const events = child?.['props']?.['events'];
    if (!events || typeof events !== 'object') return;
    const eventsToResolve = visibility.shouldRenderHidden
      ? Object.fromEntries(
          // skipped on purpose for hidden fields; to let `includeHidden` fields run the hook, remove this condition; pending discussion with Tiago (upstream runs it).
          Object.entries(events as Record<string, UIFunctionLike>).filter(([key]) => key !== ComponentEventNames.Render)
        )
      : (events as Record<string, UIFunctionLike>);
    let resolved: Record<string, UIFunctionLike>;
    try {
      resolved = resolveEventHandlers(eventsToResolve);
    } catch (error) {
      this.log
        .for(this.mapResults)
        .error(`Error resolving child events for column "${column}". ${(error as Error)?.message || error}`);
      return;
    }
    for (const [name, handler] of Object.entries(resolved)) {
      try {
        if (name === ComponentEventNames.Render) {
          row[`${index}`]['value'] = await handler.call(this, this, column, value, name, record);
        }
        if (name === 'handleClick' || name === 'handleAction') {
          row[`${index}`]['handler'] = handler;
        }
      } catch (error) {
        this.log
          .for(this.mapResults)
          .error(`Error mapping child events for column "${column}". ${(error as Error)?.message || error}`);
        row[`${index}`]['value'] = value;
      }
    }
  }

  /**
   * @description Enriches a row action event before dispatching it to the click handler.
   * @param {Event} event - The originating click or keyboard event.
   * @param {string} uid - Primary key value of the target row.
   * @param {CrudOperations} action - The CRUD operation to dispatch.
   * @return {Promise<void>} Resolves once the click handler has settled.
   * @memberOf DcfTableComponent
   */
  protected async handleRowAction(event: Event, uid: string, action: CrudOperations): Promise<void> {
    event.preventDefault();
    event.stopImmediatePropagation();
    Object.assign(event, { uid, action });
    await this.handleClick(event);
  }

  /**
   * @description Handles a row operation for the given record.
   * @summary Navigates to `/{route}/{action}/{uid}` when a route is configured and the event
   * action is allowed.
   * @param {Event} event - The originating click or keyboard event.
   * @return {Promise<void>} Resolves once navigation has settled.
   * @memberOf DcfTableComponent
   */
  override async handleClick(event: unknown, ..._args: unknown[]): Promise<void> {
    if (typeof event !== 'object' || event === null) return;
    const rowEvent = event as Event & { uid?: unknown; action?: unknown };
    const uid = rowEvent.uid == null ? '' : String(rowEvent.uid);
    const action = rowEvent.action as CrudOperations | undefined;
    const route = this.route();
    if (route && uid && action && this.rowOperations().includes(action)) {
      await this.router.navigate([`/${route}/${action}/${uid}`]);
    }
  }
}
