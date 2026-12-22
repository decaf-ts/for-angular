/**
 * @module lib/components/editable-table/editable-table.component
 * @description Inline-editable table component extending {@link DcfTableComponent}.
 * @summary Renders sequenced or explicitly declared columns as editable {@link DcfInputFieldComponent}
 * cells with row addition, row removal, numeric coercion, writable `rows` model state for
 * handler-driven model routes, and the inherited table/list pipeline.
 */
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  input,
  model,
  output,
  untracked,
} from '@angular/core';
import { Model } from '@decaf-ts/decorator-validation';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { InputInputEventDetail } from '../../directives/form-field/form-field.directive';
import { IonInfiniteScroll, IonInfiniteScrollContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { Dynamic } from '../../engine/decorators';
import type { KeyValue } from '../../shared/types';
import { DcfButtonComponent } from '../button/button.component';
import { DcfEmptyStateComponent } from '../empty-state/empty-state.component';
import { DcfInputFieldComponent } from '../form-elements/input-field/input-field.component';
import { DcfSelectComponent } from '../form-elements/select/select.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfPaginationComponent } from '../pagination/pagination.component';
import { DcfSearchbarComponent } from '../searchbar/searchbar.component';
import { DcfTableComponent } from '../table/table.component';
import type {
  IEditableTableCellEditEvent,
  IEditableTableColumn,
  IEditableTableRowEvent,
  IEditableTableTheme,
} from './theme';
import { editableTableTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';
import type { InputSignal } from '@angular/core';
import { listTheme } from '../list/theme';
import type { IListTheme } from '../list/theme';
import { tableTheme } from '../table/theme';
import type { ITableTheme } from '../table/theme';

/**
 * @description Inline-editable data table component.
 * @summary Extends {@link DcfTableComponent} to render each cell as an editable
 * {@link DcfInputFieldComponent}, paired with per-row removal and an add-row action below the table.
 * Supports both declarative `[columns]` + writable `[(rows)]` state (compatible with
 * handler-driven model routes via `@uionrender`) and inherited mapper / `@uitablecol` column
 * derivation.
 * @template M - Model type represented by each table row.
 * @class DcfEditableTableComponent
 * @extends DcfTableComponent
 * @implements OnInit
 * @example
 * ```html
 * <ngx-decaf-editable-table
 *   [columns]="columns"
 *   [(rows)]="rows"
 *   [newRowFactory]="createRow"
 *   (cellEditEvent)="onCellEdit($event)"
 *   (rowAddedEvent)="onRowAdded($event)"
 *   (rowRemovedEvent)="onRowRemoved($event)"
 * />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-editable-table',
  standalone: true,
  templateUrl: './editable-table.component.html',
  styleUrl: './editable-table.component.scss',
  imports: [
    TranslatePipe,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    DcfSelectComponent,
    DcfSearchbarComponent,
    DcfEmptyStateComponent,
    DcfPaginationComponent,
    DcfIconComponent,
    DcfInputFieldComponent,
    DcfButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfEditableTableComponent<M extends Model = Model> extends DcfTableComponent<M> implements OnInit {
  /**
   * @description Writable array of row records displayed and mutated by the editable table.
   * @summary Exposed as a `model()` signal so template two-way bindings and engine `@uionrender`
   * handlers can read and replace rows directly.
   * @type {ModelSignal<Array<Record<string, unknown>>>}
   * @default []
   */
  readonly rows = model<Record<string, unknown>[]>([]);

  /**
   * @description Explicit editable column definitions (`key`, `labelKey`, `type`, and input options).
   * @summary When non-empty, takes precedence over `mapper`-derived columns. When omitted, columns
   * are resolved from the inherited `mapper` / `@uitablecol` pipeline as `'text'` cells.
   * @type {InputSignal<IEditableTableColumn[]>}
   * @default []
   */
  readonly columns = input<IEditableTableColumn[]>([]);

  /**
   * @description Optional factory creating the row appended by {@link handleAddRow}.
   * @summary Receives the current rows and resolved columns; defaults to an object with `0` for
   * `'number'` columns and `''` for all other column types.
   */
  readonly newRowFactory = input<
    ((rows: Record<string, unknown>[], columns: IEditableTableColumn[]) => Record<string, unknown>) | undefined
  >(undefined);

  /**
   * @description Translation key (or text) for the add-row button label.
   * @default 'component.editable_table.add_row'
   */
  readonly addRowLabel = input<string>('component.editable_table.add_row');

  /**
   * @description Translation key (or text) for each row remove button's `aria-label`.
   * @summary Supports the `{index}` (1-based row number) interpolation parameter.
   * @default 'component.editable_table.remove_row'
   */
  readonly removeRowLabel = input<string>('component.editable_table.remove_row');

  /**
   * @description Translation key (or text) for the visually hidden remove-column header.
   * @default 'component.editable_table.remove_column'
   */
  readonly removeColumnLabel = input<string>('component.editable_table.remove_column');

  /**
   * @description Translation key (or text) for the visually hidden `<caption>` element.
   * @default 'component.editable_table.title'
   */
  readonly tableCaption = input<string>('component.editable_table.title');

  /**
   * @description Whether the add-row button is rendered below the table.
   * @default true
   */
  readonly allowAdd = model<boolean>(true);

  /**
   * @description Whether the trailing remove-row column is rendered.
   * @default true
   */
  readonly allowRemove = model<boolean>(true);

  /**
   * @description Whether the editable table renders in read-only mode.
   * @summary When `true`, cell inputs switch to read-only presentation and add/remove controls are hidden.
   * @default false
   */
  override readonly = model<boolean>(false);

  /**
   * @description Whether cell inputs and row mutation actions are disabled.
   * @default false
   */
  readonly disabled = model<boolean>(false);

  /**
   * @description Default `required` flag forwarded to cell `ngx-decaf-input` instances.
   * @summary Defaults to `true` so compact date and time cells suppress the inline clear button unless overridden per column; all other typed cells never render it.
   * @default true
   */
  readonly required = input<boolean>(true);

  /**
   * @description Controls visibility of the inherited searchbar; disabled by default for inline tables.
   * @default false
   */
  override readonly showSearchbar = input<boolean>(false);

  /**
   * @description Controls inherited row-level CRUD navigation actions; disabled by default for inline tables.
   * @default false
   */
  override readonly allowOperations = input<boolean>(false);

  /** @description Emits whenever a cell input updates a row value. */
  readonly cellEditEvent = output<IEditableTableCellEditEvent>();

  /** @description Emits after a new row is appended to `rows`. */
  readonly rowAddedEvent = output<IEditableTableRowEvent>();

  /** @description Emits after a row is removed from `rows`. */
  readonly rowRemovedEvent = output<IEditableTableRowEvent>();

  /** @description Tracks whether `rows` has been mutated or supplied inline so empty-after-delete stays inline. */
  private inlineRowsActive = false;

  /** @description Prevents the `rows` effect from treating model-fetched hydration as an inline-mode switch. */
  private hydratingFromModel = false;

  /**
   * @description Resolved column definitions in display order.
   * @summary Returns explicit `columns()` when provided, otherwise synthesizes text column entries
   * from the inherited `cols()` pipeline (excluding `'actions'`).
   */
  protected readonly resolvedColumns = computed<IEditableTableColumn[]>(() => {
    const configured = this.columns();
    if (configured.length) {
      return configured;
    }
    return this.cols()
      .filter((key) => key !== 'actions')
      .map((key) => ({
        key,
        labelKey: `${this.locale()}.${key}.label`,
        type: 'text' as const,
      }));
  });

  /** @description Whether the add-row footer action should be rendered. */
  protected readonly showAddRow = computed<boolean>(() => this.allowAdd() && !this.readonly());

  /** @description Whether the remove-row column should be rendered. */
  protected readonly showRemoveColumn = computed<boolean>(() => this.allowRemove() && !this.readonly());

  /**
   * @description Template class slots of the editable table component.
   * @return {IEditableTableTheme} Theme map consumed by the editable table template.
   * @memberOf DcfEditableTableComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IEditableTableTheme>>}
   */
  override readonly theme = input<Partial<IEditableTableTheme>>() as unknown as InputSignal<Partial<IListTheme> | undefined>;

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IEditableTableTheme>}
   */
  protected override readonly resolvedTheme = computed<IEditableTableTheme & ITableTheme & IListTheme>(() =>
    mergeTheme<IEditableTableTheme & ITableTheme & IListTheme>({ ...listTheme, ...tableTheme, ...editableTableTheme } as IEditableTableTheme & ITableTheme & IListTheme, this.theme() as Partial<IEditableTableTheme & ITableTheme & IListTheme>)
  );

  constructor() {
    super();
    effect(() => {
      const columns = this.columns();
      const rows = this.rows();
      untracked(() => {
        if (this.hydratingFromModel) {
          return;
        }
        if (rows.length > 0) {
          this.inlineRowsActive = true;
        }
        if (columns.length) {
          this.cols.set(this.resolveColumns());
          this.resolveOperations();
        } else if (!this.cols().length && rows.length) {
          this.cols.set(Object.keys(rows[0]));
        }
        if (this.isInlineMode()) {
          this.data.set([...rows]);
          if (this.searching()) {
            void this.refresh(true);
          } else {
            this.syncRowsToItems(rows);
          }
        }
      });
    });
  }

  /**
   * @description Initializes columns, operations, and either inline rows or model-backed records.
   * @return {Promise<void>} Resolves once initial data and columns are ready.
   * @memberOf DcfEditableTableComponent
   */
  override async ngOnInit(): Promise<void> {
    if (this.isInlineMode()) {
      await this.initialize();
      this.deriveColumnsFromModel();
      this.cols.set(this.resolveColumns());
      this.resolveOperations();
      const source = this.filterModel();
      if (typeof source === 'function') {
        this.filterOptions.set(await source());
      }
      if (this.searching()) {
        await this.refresh(true);
      } else {
        this.syncRowsToItems(this.rows());
      }
      return;
    }
    await super.ngOnInit();
  }

  /**
   * @description Builds the unique DOM id linking each cell `<label>` and `<ngx-decaf-input>`.
   * @param {IEditableTableColumn} column - Target column definition.
   * @param {number} rowIndex - Zero-based row index.
   * @return {string} Per-instance unique cell element id.
   */
  cellId(column: IEditableTableColumn, rowIndex: number): string {
    return `${this.uid()}-${column.key}-${rowIndex}`;
  }

  /**
   * @description Resolves the translation key for a column header and cell accessible label.
   * @param {IEditableTableColumn} column - Column definition.
   * @return {string} Translation key or label string.
   */
  columnLabel(column: IEditableTableColumn): string {
    return column.labelKey || `${this.locale()}.${column.key}.label`;
  }

  /**
   * @description Computes the header `<th>` class list combining the theme slot and column hook.
   * @param {string} key - Column key.
   * @return {string} Combined class string.
   */
  headerCellClass(key: string): string {
    return `${this.resolvedTheme().headerCell} dcf-th-${key}`.trim();
  }

  /**
   * @description Computes the host class list for a cell's `<ngx-decaf-input>`.
   * @param {IEditableTableColumn} column - Column definition.
   * @return {string} Combined class string.
   */
  cellInputClass(column: IEditableTableColumn): string {
    return column.className ? `${this.resolvedTheme().cellInput} ${column.className}`.trim() : this.resolvedTheme().cellInput;
  }

  /**
   * @description Applies a cell input change to `rows`, syncs `items`, and emits `cellEditEvent`.
   * @summary Numeric columns coerce non-finite inputs (empty or invalid strings) to `0`.
   * @param {number} rowIndex - Zero-based index of the edited row.
   * @param {IEditableTableColumn} column - Column definition of the edited cell.
   * @param {InputInputEventDetail} event - Input event detail emitted by `ngx-decaf-input`.
   * @return {void}
   */
  handleCellInput(rowIndex: number, column: IEditableTableColumn, event: InputInputEventDetail): void {
    if (this.readonly() || this.disabled() || column.readonly || column.disabled) {
      return;
    }
    const currentRows = this.rows();
    if (rowIndex < 0 || rowIndex >= currentRows.length) {
      return;
    }
    const rawValue = event?.value ?? '';
    const coerced = (column.type ?? 'text') === 'number' ? this.numberOf(rawValue) : rawValue;
    const updatedRow: Record<string, unknown> = { ...currentRows[rowIndex], [column.key]: coerced };
    const nextRows = currentRows.map((row, current) => (current === rowIndex ? updatedRow : row));
    this.inlineRowsActive = true;
    this.rows.set(nextRows);
    this.data.set([...nextRows]);
    this.syncRowsToItems(nextRows);
    this.cellEditEvent.emit({
      rowIndex,
      column,
      rawValue,
      value: coerced,
      row: updatedRow,
    });
  }

  /**
   * @description Appends a new row built by `newRowFactory` (or empty column defaults) and emits `rowAddedEvent`.
   * @return {void}
   */
  handleAddRow(): void {
    if (!this.showAddRow() || this.disabled()) {
      return;
    }
    const currentRows = this.rows();
    const columns = this.resolvedColumns();
    const factory = this.newRowFactory();
    const newRow = factory ? { ...factory(currentRows, columns) } : this.createEmptyRow(columns);
    const nextRows = [...currentRows, newRow];
    this.inlineRowsActive = true;
    if (!this.cols().length && Object.keys(newRow).length) {
      this.cols.set(Object.keys(newRow));
    }
    this.rows.set(nextRows);
    this.data.set([...nextRows]);
    this.syncRowsToItems(nextRows);
    this.rowAddedEvent.emit({
      rowIndex: nextRows.length - 1,
      row: newRow,
      rows: nextRows,
    });
  }

  /**
   * @description Removes the row at `rowIndex` from `rows`, syncs `items`, and emits `rowRemovedEvent`.
   * @param {number} rowIndex - Zero-based index of the row to remove.
   * @return {void}
   */
  handleRemoveRow(rowIndex: number): void {
    if (!this.showRemoveColumn() || this.disabled()) {
      return;
    }
    const currentRows = this.rows();
    if (rowIndex < 0 || rowIndex >= currentRows.length) {
      return;
    }
    const removed = currentRows[rowIndex];
    const nextRows = currentRows.filter((_, index) => index !== rowIndex);
    this.inlineRowsActive = true;
    this.rows.set(nextRows);
    this.data.set([...nextRows]);
    this.syncRowsToItems(nextRows);
    this.rowRemovedEvent.emit({
      rowIndex,
      row: removed,
      rows: nextRows,
    });
  }

  /**
   * @description Resolves ordered column keys, preferring explicit `columns()` over `mapper()`.
   * @return {string[]} Ordered column keys.
   * @memberOf DcfEditableTableComponent
   */
  protected override resolveColumns(): string[] {
    const configured = this.columns();
    if (configured.length) {
      return configured.map((column) => column.key);
    }
    const mapperCols = super.resolveColumns();
    if (mapperCols.length) {
      return mapperCols;
    }
    const firstRow = this.rows()[0];
    return firstRow ? Object.keys(firstRow) : [];
  }

  /**
   * @description Skips model column derivation when explicit `columns()` are configured.
   * @return {void}
   * @memberOf DcfEditableTableComponent
   */
  protected override deriveColumnsFromModel(): void {
    if (this.columns().length) {
      return;
    }
    super.deriveColumnsFromModel();
  }

  /**
   * @description Routes data fetching to preloaded `rows`/`data` in inline mode or repository otherwise.
   * @param {boolean} [force=false] - Forces a refetch.
   * @return {Promise<KeyValue[]>} Mapped cell rows.
   * @memberOf DcfEditableTableComponent
   */
  protected override async getFromModel(force: boolean = false): Promise<KeyValue[]> {
    if (this.isInlineMode()) {
      return this.getFromRequest(force);
    }
    const result = await super.getFromModel(force);
    this.hydratingFromModel = true;
    try {
      this.rows.set(result.map((entry) => (entry['_data'] as Record<string, unknown> | undefined) ?? entry));
    } finally {
      this.hydratingFromModel = false;
    }
    return result;
  }

  /**
   * @description Maps raw records into `DcfTableComponent` cell-structured rows using `mapper()` or `resolvedColumns()`.
   * @param {KeyValue[]} data - Raw records to map.
   * @return {Promise<KeyValue[]>} Cell-structured rows.
   * @memberOf DcfEditableTableComponent
   */
  protected override async mapResults(data: KeyValue[]): Promise<KeyValue[]> {
    const mapper = this.mapper();
    if (mapper && (typeof mapper === 'function' || Object.keys(mapper).length > 0)) {
      return super.mapResults(data);
    }
    return data.map((record) => this.buildEditableRow(record));
  }

  /**
   * @description Parses a numeric cell string, coercing non-finite values to zero.
   * @param {string} value - Raw string value from the input element.
   * @return {number} Finite number or `0`.
   */
  protected numberOf(value: string): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  /** @description Whether the table is currently driven by inline `rows`/`columns` rather than a repository fetch. */
  private isInlineMode(): boolean {
    return this.columns().length > 0 || this.inlineRowsActive || (!this.model() && !this.modelName() && !this.source());
  }

  /** @description Builds default empty values for each column when no custom `newRowFactory` is supplied. */
  private createEmptyRow(columns: IEditableTableColumn[]): Record<string, unknown> {
    const row: Record<string, unknown> = {};
    for (const column of columns) {
      row[column.key] = (column.type ?? 'text') === 'number' ? 0 : '';
    }
    return row;
  }

  /** @description Converts one raw row record into the cell-structured row consumed by the template. */
  private buildEditableRow(record: Record<string, unknown>): KeyValue {
    const row: KeyValue = { _data: record };
    const columns = this.cols().filter((key) => key !== 'actions');
    for (const [index, column] of columns.entries()) {
      row[`${index}`] = { prop: column, value: record[column], index };
    }
    row['uid'] = { prop: this.pk(), value: record[this.pk()] };
    return row;
  }

  /** @description Synchronously updates `items()` from `rows` while skipping async mappers unless configured. */
  private syncRowsToItems(rows: Record<string, unknown>[]): void {
    const mapper = this.mapper();
    if (mapper && (typeof mapper === 'function' || Object.keys(mapper).length > 0)) {
      void this.mapResults(rows).then((mapped) => {
        if (!this.isDestroyed) {
          this.items.set(mapped);
          this.changeDetectorRef.markForCheck();
        }
      });
      return;
    }
    this.items.set(rows.map((row) => this.buildEditableRow(row)));
  }
}
