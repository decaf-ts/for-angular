/**
 * @module lib/components/table/table.component.spec
 * @description Proof-backed unit tests for DcfTableComponent (checks C2-C8 of the table spec).
 * @summary Covers the sequenced-column resolution with permission-gated actions (C2), the
 * cell-row mapping with raw-record preservation, `valueParserFn` application and child render /
 * click events (C3), the `filter`/`value` query-param prefill and function-backed filter options
 * (C4), the filter select search/clear contract (C5), the stable class contracts and pagination
 * bookmark binding (C6), the `parseEvents` registry resolution (C7) and the registration, barrel
 * and mount/unmount smoke for the validation slice (C8 — the type-check, lint and Storybook parts
 * of C8 are executed and recorded per command in the builder's report). Check C1 is covered by
 * the empty-state spec. Every test title carries its check id from
 * `workdocs/ai/specs/features/table/checks.md`.
 */
import { describe, expect, it, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { index, pk, Repository } from '@decaf-ts/core';
import { OrderDirection } from '@decaf-ts/core';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { UIKeys, uitablecol, uilistmodel } from '@decaf-ts/ui-decorators';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { TranslateModule, TranslateService, TranslateParser } from '@ngx-translate/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { DcfTableComponent } from './table.component';
import libPt from '../../i18n/data/pt.json';
import { tableTheme } from './theme';
import { DcfPaginationComponent } from '../pagination/pagination.component';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { resolveEventHandlers } from '../../directives/base/helpers';
import { resolveEvent } from '../../engine/uidecorators/DecafComponent';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRouterService } from '../../services';
import libEn from '../../i18n/data/en.json';
import { I18nParser } from '../../i18n/Loader';
import * as api from '../../public-apis';
import type { IFilterQuery } from '../../shared/interfaces';
import type { KeyValue, SelectOption } from '../../shared/types';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

/**
 * @description Minimal model used to exercise the table against a real repository.
 * @summary Fifteen records are seeded once per file (the RAM window is the test process).
 * @class TableFixtureModel
 */
@model()
class TableFixtureModel extends Model {
  /**
   * @description Numeric primary key.
   */
  @pk({ type: Number })
  id!: number;

  /**
   * @description Required display name; searchable and filterable field.
   */
  @index()
  @required()
  name!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Model whose repository stays empty, driving the no-records empty state.
 * @class TableEmptyModel
 */
@model()
class TableEmptyModel extends Model {
  /**
   * @description Numeric primary key.
   */
  @pk({ type: Number })
  id!: number;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

@uilistmodel('ngx-decaf-list-item')
@model()
class ListRowMapperTableFixture extends Model {
  @uitablecol(UIKeys.LAST)
  last!: string;

  @uitablecol(2, (_component: unknown, _property: string, value: unknown): string => `middle:${value}`)
  middle!: string;

  @uitablecol(UIKeys.FIRST, (_component: unknown, _property: string, value: unknown): string => `first:${value}`)
  first!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Mapper mixing `FIRST`, numeric, `LAST` and unsequenced entries, per check C2.
 * @summary `name` carries a `valueParserFn` used by the C3 mapping assertions; `zeta` has no
 * backing record property on purpose, proving columns resolve from the mapper alone.
 * @type {KeyValue}
 */
const SEQUENCED_MAPPER: KeyValue = {
  last: { sequence: UIKeys.LAST },
  zeta: { sequence: 2 },
  unsequenced: 'plain-value',
  name: {
    sequence: UIKeys.FIRST,
    valueParserFn: (): string => 'parsed-name',
  },
  id: { sequence: 1 },
};

describe('DcfTableComponent (table checks)', () => {
  let fixture: ComponentFixture<DcfTableComponent<TableFixtureModel>>;
  let component: DcfTableComponent<TableFixtureModel>;

  afterEach(() => vi.restoreAllMocks());

  it('has English and Portuguese labels for the table demo columns', () => {
    const labels = ['id', 'name', 'description', 'createdAt', 'actions'];
    const enTable = (libEn['component'] as KeyValue)['table'] as KeyValue;
    const ptTable = (libPt['component'] as KeyValue)['table'] as KeyValue;
    for (const key of labels) {
      expect((enTable[key] as KeyValue)['label']).toBeTypeOf('string');
      expect((ptTable[key] as KeyValue)['label']).toBeTypeOf('string');
    }
  });

  /**
   * @description Creates the table fixture bound to the fixture model repository.
   * @summary Inputs are applied before the first change detection so `ngOnInit` resolves columns,
   * operations, query-param prefill and filter options with the final configuration. Permission
   * gating is driven through a spy on the directive's `isAllowed`, so the tests exercise the
   * contract without wiring a real logged user. The returned promise settles once the first
   * fetch rendered.
   * @param {KeyValue} [inputs] - Inputs applied through `setInput` before the first CD.
   * @param {object} [options] - Behaviour switches: `allowed` lists the operations `isAllowed`
   * grants (defaults to granting everything), `queryParams` stubs the router service's query
   * params before the first fetch, `wait` chooses the settle condition (`items`, the default,
   * waits for the first page to render; `search` waits for the search flag).
   * @return {Promise<void>} Resolves when the first page rendered.
   */
  async function createTable(
    inputs: KeyValue = {},
    options: {
      allowed?: string[] | boolean;
      queryParams?: Record<string, string>;
      wait?: 'items' | 'search';
    } = {}
  ): Promise<void> {
    const { allowed = true, queryParams } = options;
    const routerService = TestBed.inject(NgxRouterService);
    if (queryParams) {
      vi.spyOn(routerService, 'getQueryParamValue').mockImplementation((name: string) => queryParams[name] as string);
    }
    fixture = TestBed.createComponent(DcfTableComponent<TableFixtureModel>);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('model', new TableFixtureModel({ name: 'context' }));
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    vi.spyOn(component as unknown as { isAllowed: (operation: string) => boolean }, 'isAllowed').mockImplementation(
      (operation: string) => (allowed === true ? true : allowed === false ? false : allowed.includes(operation))
    );
    fixture.detectChanges();
    if (options.wait === 'search') {
      await vi.waitFor(() => expect(component.searching()).toBe(true));
    } else {
      await vi.waitFor(() => expect(component.items().length).toBeGreaterThan(0));
    }
    fixture.detectChanges();
  }

  /**
   * @description Reads the rendered header cells in DOM order.
   * @return {HTMLElement[]} The `<th>` elements of the table head.
   */
  function headers(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('thead th')) as HTMLElement[];
  }

  /**
   * @description Reads the rendered body rows.
   * @return {HTMLElement[]} The `<tr>` elements of the table body.
   */
  function rows(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('tbody tr')) as HTMLElement[];
  }

  beforeAll(async () => {
    TestBed.configureTestingModule({
      imports: [DcfTableComponent, TranslateModule.forRoot()],
      providers: [
        ...provideTestEngine({ withDbAdapter: true }),
        provideRouter([]),
        { provide: TranslateParser, useClass: I18nParser },
      ],
    });
    const repo = Repository.forModel(TableFixtureModel);
    for (let i = 1; i <= 15; i++) {
      await repo.create(new TableFixtureModel({ id: i, name: `item-${i}` }));
    }
  });

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfTableComponent, TranslateModule.forRoot()],
      providers: [
        ...provideTestEngine({ withDbAdapter: true }),
        provideRouter([]),
        { provide: TranslateParser, useClass: I18nParser },
      ],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', libEn, true);
    translate.use('en');
  });

  it('renders hostile search text without creating markup', async () => {
    await createTable({ mapper: SEQUENCED_MAPPER, locale: 'component' });
    const term = '<img src=x onerror=alert(1)>';
    await component.handleSearch(term);
    fixture.detectChanges();
    const empty = fixture.nativeElement.querySelector('ngx-decaf-empty-state');
    expect(empty.textContent).toContain(term);
    expect(empty.querySelector('img')).toBeNull();
  });

  it('C2: resolves sequenced columns in FIRST, numeric, LAST order excluding unsequenced keys, and appends actions only when operations are allowed', async () => {
    await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read', 'update', 'delete'] });
    expect(component.cols()).toEqual(['name', 'id', 'zeta', 'last', 'actions']);
    expect(headers().map((header) => header.className)).toEqual([
      'dcf-th-name',
      'dcf-th-id',
      'dcf-th-zeta',
      'dcf-th-last',
      'dcf-th-actions',
    ]);

    // Denied user: no CRUD operation granted, so no actions column anywhere.
    await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read', 'update', 'delete'] }, { allowed: false });
    expect(component.cols()).toEqual(['name', 'id', 'zeta', 'last']);
    expect(fixture.nativeElement.querySelector('.dcf-th-actions')).toBeNull();

    // Operations disabled at the component level wins over a granted user.
    await createTable(
      { mapper: SEQUENCED_MAPPER, operations: ['read', 'update', 'delete'], allowOperations: false },
      { allowed: true }
    );
    expect(component.cols()).toEqual(['name', 'id', 'zeta', 'last']);
    expect(fixture.nativeElement.querySelector('.dcf-col-actions')).toBeNull();
  });

  it('C3: rows preserve the raw record, map cells through valueParserFn and child render, and attach click handlers that navigate nowhere', async () => {
    const clickCalls: unknown[][] = [];
    const clickHandler = (...args: unknown[]): void => {
      clickCalls.push(args);
    };
    await createTable({
      mapper: SEQUENCED_MAPPER,
      operations: ['read'],
      children: [
        {
          props: {
            name: 'name',
            events: {
              // Event factories: each returns the actual handler, per the UIFunctionLike contract.
              render: (): UIFunctionLike => (): string => 'rendered-name',
              handleClick: (): UIFunctionLike => clickHandler,
            },
          },
        },
      ],
    });

    const [firstRow] = rows();
    expect(firstRow).toBeTruthy();
    const cells = Array.from(firstRow.querySelectorAll('td')) as HTMLElement[];
    // Columns: name (0), id (1), zeta (2), last (3), actions (4).
    expect(cells.length).toBe(5);
    expect(cells[1].textContent).toContain('15');
    expect(cells[0].textContent).toContain('rendered-name');
    expect(cells[0].getAttribute('tabindex')).toBe('0');

    // Clicking the handled cell invokes the handler with the upstream argument list and never
    // reaches the router.
    const navigate = vi.spyOn(component['router'], 'navigate').mockResolvedValue(true);
    cells[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await vi.waitFor(() => expect(clickCalls.length).toBe(1));
    const args = clickCalls[0];
    expect(args[2]).toBe('name');
    expect(args[3]).toBe('15');
    expect((args[4] as KeyValue)['name']).toBe('item-15');
    expect(navigate).not.toHaveBeenCalled();

    // The mapped row shape keeps the raw record and the primary key.
    const mapped = await (component as unknown as { mapResults: (data: KeyValue[]) => Promise<KeyValue[]> }).mapResults(
      [{ id: 7, name: 'item-7', zeta: 'z', last: 'l' }]
    );
    const row = mapped[0];
    expect(row['_data']).toEqual({ id: 7, name: 'item-7', zeta: 'z', last: 'l' });
    expect(row['0']).toEqual({ prop: 'name', value: 'rendered-name', index: 0, handler: expect.any(Function) });
    expect(row['uid']).toEqual({ prop: 'id', value: 7 });

    // Without child events, the valueParserFn result is what the cell carries.
    await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read'] });
    const plain = await (component as unknown as { mapResults: (data: KeyValue[]) => Promise<KeyValue[]> }).mapResults([
      { id: 8, name: 'item-8', zeta: 'z', last: 'l' },
    ]);
    expect(plain[0]['0']).toEqual({ prop: 'name', value: 'parsed-name', index: 0 });
  });

  it('navigates to the configured route for an allowed row operation', async () => {
    await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read'], route: 'records' });
    const navigate = vi.spyOn(component['router'], 'navigate').mockResolvedValue(true);

    await component.handleClick(Object.assign(new Event('click'), { uid: '15', action: 'read' }));

    expect(navigate).toHaveBeenCalledWith(['/records/read/15']);
  });

  it('LRM-C16: derives table columns through the engine mapper', () => {
    fixture = TestBed.createComponent(DcfTableComponent<TableFixtureModel>);
    component = fixture.componentInstance;
    component.model.set(new ListRowMapperTableFixture() as unknown as TableFixtureModel);
    const definition = vi.spyOn(NgxRenderingEngine, 'toItemDefinition');

    (component as unknown as { deriveColumnsFromModel: () => void }).deriveColumnsFromModel();

    expect(definition).toHaveBeenCalledTimes(1);
    expect((definition.mock.calls[0][0] as { name: string }).name).toBe(ListRowMapperTableFixture.name);
    expect(component.mapper()).toEqual({
      last: { sequence: UIKeys.LAST },
      middle: { sequence: 2, valueParserFn: expect.any(Function) },
      first: { sequence: UIKeys.FIRST, valueParserFn: expect.any(Function) },
    });
  });

  it('LRM-C17: preserves derived column order and parsed cell values from the HEAD behavior', async () => {
    fixture = TestBed.createComponent(DcfTableComponent<TableFixtureModel>);
    component = fixture.componentInstance;
    component.model.set(new ListRowMapperTableFixture() as unknown as TableFixtureModel);
    (component as unknown as { deriveColumnsFromModel: () => void }).deriveColumnsFromModel();
    component.cols.set((component as unknown as { resolveColumns: () => string[] }).resolveColumns());

    const [row] = await (component as unknown as { mapResults: (data: KeyValue[]) => Promise<KeyValue[]> }).mapResults([
      { first: 'A', middle: 'B', last: 'C', id: 9 },
    ]);

    expect(component.cols()).toEqual(['first', 'middle', 'last']);
    expect(row).toEqual({
      _data: { first: 'A', middle: 'B', last: 'C', id: 9 },
      '0': { prop: 'first', value: 'first:A', index: 0 },
      '1': { prop: 'middle', value: 'middle:B', index: 1 },
      '2': { prop: 'last', value: 'C', index: 2 },
      uid: { prop: '', value: undefined },
    });
  });

  it('LRM-C18: keeps an explicit mapper and skips engine derivation', () => {
    fixture = TestBed.createComponent(DcfTableComponent<TableFixtureModel>);
    component = fixture.componentInstance;
    component.model.set(new ListRowMapperTableFixture() as unknown as TableFixtureModel);
    component.mapper.set(SEQUENCED_MAPPER);
    const definition = vi.spyOn(NgxRenderingEngine, 'toItemDefinition');

    (component as unknown as { deriveColumnsFromModel: () => void }).deriveColumnsFromModel();

    expect(component.mapper()).toBe(SEQUENCED_MAPPER);
    expect(definition).not.toHaveBeenCalled();
  });

  it('C4: a filter/value query pair initializes the ascending structured search before the first fetch, and a function filterModel resolves options during initialization', async () => {
    await createTable(
      { mapper: SEQUENCED_MAPPER, filterBy: 'name' },
      { queryParams: { filter: 'name', value: 'item-1' } }
    );
    expect(component.searching()).toBe(true);
    const searchValue = (component as unknown as { searchValue: IFilterQuery }).searchValue;
    expect(searchValue).toEqual({
      query: [{ index: 'name', condition: 'Equal', value: 'item-1' }],
      sort: { value: 'name', direction: OrderDirection.ASC },
    });

    const options: SelectOption[] = [
      { value: 'admin', text: 'Admin' },
      { value: 'user', text: 'User' },
    ];
    const source = vi.fn().mockResolvedValue(options);
    await createTable({ mapper: SEQUENCED_MAPPER, filterModel: source });
    expect(source).toHaveBeenCalledTimes(1);
    expect(component.filterOptions()).toEqual(options);
  });

  it('C5: a filter selection searches by filterBy with Equal, while clearing resets the selection and calls clearSearch only when a filter is active', async () => {
    await createTable({ mapper: SEQUENCED_MAPPER, filterBy: 'name', operations: ['read'] });
    const handleSearch = vi.spyOn(component, 'handleSearch').mockResolvedValue(undefined as never);
    const clearSearch = vi.spyOn(component, 'clearSearch').mockResolvedValue(undefined as never);

    // Select confirmation: searches by the configured filterBy index.
    await component.handleFilterSelection('item-1');
    expect(component.filterValue()).toBe('item-1');
    expect(handleSearch).toHaveBeenCalledTimes(1);
    expect(handleSearch.mock.calls[0][0]).toEqual({
      query: [{ index: 'name', value: 'item-1', condition: 'Equal' }],
    });

    // Clear button: resets the selection and reloads through clearSearch.
    await component.clearFilter(new Event('click'));
    expect(component.filterValue()).toBeUndefined();
    expect(clearSearch).toHaveBeenCalledTimes(1);

    // Idempotency: clearing without an active filter does nothing.
    await component.clearFilter(new Event('click'));
    expect(clearSearch).toHaveBeenCalledTimes(1);
    expect(handleSearch).toHaveBeenCalledTimes(1);
  });

  it('C6: renders the table, empty-state, filter, pagination and infinite-scroll class contracts, and the pager receives the current cursor bookmark', async () => {
    // Data state: stable table contract plus the pagination container.
    await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read'], limit: 2 });
    expect(fixture.nativeElement.querySelector('.dcf-table-container')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('table.dcf-table')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.dcf-table-pagination ngx-decaf-pagination')).toBeTruthy();

    // Filter contract: with a filterModel and the searchbar, the filter container renders.
    await createTable({
      mapper: SEQUENCED_MAPPER,
      showSearchbar: true,
      filterModel: (): Promise<SelectOption[]> => Promise.resolve([{ value: 'a', text: 'A' }]),
    });
    expect(fixture.nativeElement.querySelector('.dcf-grid-actions ngx-decaf-searchbar')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.dcf-select-filter-container ngx-decaf-select')).toBeTruthy();

    // Empty state (search variant): no table, the empty-state component instead.
    await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read'] });
    await component.handleSearch('zzz-none');
    await vi.waitFor(() => expect(component.searching()).toBe(true));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('table.dcf-table')).toBeNull();
    expect(fixture.nativeElement.querySelector('.dcf-table-container ngx-decaf-empty-state')).toBeTruthy();

    // Infinite scroll contract: rendered while more data is available and no search is active.
    await createTable({ mapper: SEQUENCED_MAPPER, type: 'infinite', limit: 2 });
    expect(fixture.nativeElement.querySelector('ion-infinite-scroll')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-pagination')).toBeNull();

    // Cursor bookmark: the pager receives the bookmark reported by the last fetch. A fresh
    // table with the default limit first, then a limit change invalidates the repository
    // directive's cached paginator so the next fetch rebuilds it through the spied `paginate`.
    await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read'] });
    const bookmarkPaginator = {
      total: undefined,
      calls: [] as number[],
      _bookmark: 'cursor-token' as string | undefined,
      async page(n: number): Promise<KeyValue[]> {
        this.calls.push(n);
        this._bookmark = n < 8 ? 'cursor-token' : undefined;
        return [
          { id: n * 2 - 1, name: `page-${n}-a` },
          { id: n * 2, name: `page-${n}-b` },
        ];
      },
    };
    vi.spyOn(component as unknown as { paginate: () => Promise<unknown> }, 'paginate').mockResolvedValue(
      bookmarkPaginator
    );
    fixture.componentRef.setInput('type', 'paginated');
    fixture.componentRef.setInput('limit', 2);
    await component.refresh(true);
    fixture.detectChanges();
    expect(component.nextBookmark()).toBe('cursor-token');
    const pager = fixture.debugElement.query(By.directive(DcfPaginationComponent));
    expect((pager.componentInstance as DcfPaginationComponent).nextBookmark()).toBe('cursor-token');
  });

  it('C7: the table event resolver registers class-backed members and plain callbacks', async () => {
    class Handler {
      /**
       * @description Member the registry must pick up for the class-backed case.
       * @return {string} A marker value.
       */
      onRender(): string {
        return 'member-result';
      }
    }

    // Class-backed handler: fn() returns a constructor, the instance's own member is registered.
    const resolved = resolveEventHandlers({ onRender: (): typeof Handler => Handler } as unknown as Record<
      string,
      UIFunctionLike
    >);
    const registered = resolved['onRender'] as () => string;
    expect(typeof registered).toBe('function');
    expect(registered()).toBe('member-result');

    // Class-backed handler the instance does not define: the key is skipped.
    class EmptyHandler {}
    const resolvedMissing = resolveEventHandlers({
      onMissing: (): typeof EmptyHandler => EmptyHandler,
    } as unknown as Record<string, UIFunctionLike>);
    expect(resolvedMissing['onMissing']).toBeUndefined();

    // Plain callback: fn() does not return a constructor, fn itself is registered.
    const callback = (): string => 'callback-result';
    const resolvedPlain = resolveEventHandlers({ onClick: (): typeof callback => callback });
    expect(resolvedPlain['onClick']).toBe(callback);
  });

  it('C7: keeps table mapping behavior when a factory returns an event callback', async () => {
    const callback = (): string => 'callback-result';
    const factory = (): typeof callback => callback;
    const table = {
      children: () => [{ props: { name: 'name', events: { handleClick: factory } } }],
    };
    const row: KeyValue = { '0': { prop: 'name', value: 'cell-value' } };

    const mapChildEvents = (
      DcfTableComponent.prototype as unknown as {
        applyChildEvents: (
          this: unknown,
          row: KeyValue,
          index: number,
          column: string,
          value: unknown,
          record: KeyValue
        ) => Promise<void>;
      }
    ).applyChildEvents;
    await mapChildEvents.call(table, row, 0, 'name', 'cell-value', { id: 7, name: 'item-7' });

    expect((row['0'] as KeyValue)['handler']).toBe(callback);
    expect(resolveEvent('handleClick', factory)).toBe(factory);
  });

  it('C8: the validation smoke - the engine registry and the public barrel expose the table, and it mounts and unmounts without errors', async () => {
    expect(NgxRenderingEngine.components('ngx-decaf-table').constructor).toBe(DcfTableComponent);
    expect(api.DcfTableComponent).toBe(DcfTableComponent);

    await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read'] });
    expect(component.cols()).toContain('actions');
    expect(rows().length).toBeGreaterThan(0);
    expect(() => fixture.destroy()).not.toThrow();
  });

  describe('tableTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the current table fixture subtree for an element whose class list contains
     * all tokens of the given class string, proving the slot renders token-complete through the
     * DOM.
     * @param {string} classes - The theme slot class string.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ');
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
      return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
    }

    /**
     * @description Asserts a theme slot renders token-complete on a single element.
     * @param {string} classes - The theme slot class string.
     * @return {void} Throws when no element carries every token.
     */
    function expectSlotRendered(classes: string): void {
      const el = elementWithClasses(classes);
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
      for (const token of classes.split(' ')) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders the data-state slots: table container, table element and pagination wrapper', async () => {
      await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read'] });
      expectSlotRendered(tableTheme.tableContainer);
      expectSlotRendered(tableTheme.table);
      expectSlotRendered(tableTheme.pagination);
    });

    it('renders the actions column slot when row operations are allowed', async () => {
      await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read'] });
      expectSlotRendered(tableTheme.colActions);
    });

    it('renders the searchbar actions row, filter container and filter select slots', async () => {
      await createTable({
        mapper: SEQUENCED_MAPPER,
        showSearchbar: true,
        filterModel: (): Promise<SelectOption[]> => Promise.resolve([{ value: 'a', text: 'A' }]),
      });
      expectSlotRendered(tableTheme.gridActions);
      expectSlotRendered(tableTheme.filterContainer);
      // Targeted on the select host: the slot is authored on the child component's host element.
      const selectHost = fixture.nativeElement.querySelector('ngx-decaf-select') as HTMLElement;
      expect(selectHost, `slot not rendered: "${tableTheme.filterSelect}"`).toBeTruthy();
      for (const token of tableTheme.filterSelect.split(' ')) {
        expect(selectHost.classList.contains(token)).toBe(true);
      }
    });

    it('renders the empty-state slot on the search empty branch', async () => {
      await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read'] });
      await component.handleSearch('zzz-none');
      await vi.waitFor(() => expect(component.searching()).toBe(true));
      fixture.detectChanges();
      // Targeted on the empty-state host: the container div also carries the token through its
      // own [class.dcf-empty] state binding, so the slot is asserted on the component host.
      const emptyHost = fixture.nativeElement.querySelector('ngx-decaf-empty-state') as HTMLElement;
      expect(emptyHost, `slot not rendered: "${tableTheme.emptyState}"`).toBeTruthy();
      for (const token of tableTheme.emptyState.split(' ')) {
        expect(emptyHost.classList.contains(token)).toBe(true);
      }
    });
  });

  it('cell semantics: interactive cells expose button role and an accessible name (C29)', async () => {
    await createTable({
      mapper: SEQUENCED_MAPPER,
      operations: ['read'],
      children: [
        {
          props: {
            name: 'name',
            events: {
              handleClick: (): UIFunctionLike => (): string => 'noop',
            },
          },
        },
      ],
    });

    const cells = Array.from(fixture.nativeElement.querySelectorAll('td[role="button"]')) as HTMLElement[];
    expect(cells.length).toBeGreaterThanOrEqual(1);
    for (const cell of cells) {
      expect((cell.getAttribute('aria-label') ?? '').length).toBeGreaterThan(0);
      expect(cell.getAttribute('aria-label')).not.toContain('<');
    }
    const dataCells = Array.from(fixture.nativeElement.querySelectorAll('tbody td') as NodeListOf<HTMLElement>).filter(
      (cell) => !cell.classList.contains('dcf-col-actions')
    );
    expect(dataCells.length).toBeGreaterThanOrEqual(1);
    expect(dataCells.some((cell) => cell.getAttribute('role') === null)).toBe(true);
    expect(dataCells.filter((cell) => cell.getAttribute('role') === 'button').length).toBe(cells.length);
  });

  it('C29b: truncated cells stay cells, action cells keep their role and name, short texts write nothing', async () => {
    await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read'], maxContentLength: 3 });
    const dataCells = Array.from(
      fixture.nativeElement.querySelectorAll('tbody td:not(.dcf-col-actions)')
    ) as HTMLElement[];

    const shortCell = dataCells.find((cell) => !cell.classList.contains('dcf-tooltip-parent')) as HTMLElement;
    expect(shortCell, `cells: ${JSON.stringify(dataCells.map((cell) => cell.textContent))}`).toBeTruthy();
    expect(shortCell.getAttribute('role')).toBeNull();
    expect(shortCell.getAttribute('aria-label')).toBeNull();
    expect(shortCell.getAttribute('aria-describedby')).toBeNull();
    expect(shortCell.querySelector('.dcf-tooltip')).toBeNull();

    const longCell = dataCells.find((cell) => cell.classList.contains('dcf-tooltip-parent')) as HTMLElement;
    expect(longCell).toBeTruthy();
    expect(longCell.querySelector('.dcf-tooltip')).toBeNull();
    expect(longCell.getAttribute('role')).toBeNull();
    expect(longCell.getAttribute('aria-label')).toBeNull();
    expect(longCell.getAttribute('aria-describedby')).toBeNull();
    longCell.dispatchEvent(new MouseEvent('mouseenter'));
    expect(longCell.querySelector('.dcf-tooltip')?.getAttribute('aria-hidden')).toBe('true');
    expect(longCell.querySelector('.dcf-tooltip')?.textContent).toContain('parsed-name');
    expect(longCell.getAttribute('aria-describedby')).toBeNull();
    longCell.dispatchEvent(new MouseEvent('mouseleave'));
    expect(longCell.querySelector('.dcf-tooltip')).toBeNull();

    await createTable({
      mapper: SEQUENCED_MAPPER,
      operations: ['read'],
      maxContentLength: 3,
      children: [{ props: { name: 'name', events: { handleClick: (): UIFunctionLike => (): string => 'noop' } } }],
    });
    const actionCell = fixture.nativeElement.querySelector('td[role="button"]') as HTMLElement;
    expect(actionCell).toBeTruthy();
    expect(actionCell.getAttribute('aria-label')).toBeTruthy();
    actionCell.dispatchEvent(new MouseEvent('mouseenter'));
    expect(actionCell.querySelector('.dcf-tooltip')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('C30: plain cells stay cells and a nested link activates the READ fallback once by keyboard', async () => {
    await createTable({ mapper: SEQUENCED_MAPPER, operations: ['read'] });
    const cell = fixture.nativeElement.querySelector('tbody td:not(.dcf-col-actions)') as HTMLElement;
    expect(cell.getAttribute('role')).toBeNull();
    expect(cell.getAttribute('tabindex')).toBeNull();
    expect(cell.tabIndex).toBe(-1);

    cell.innerHTML = '<a href="#">open record</a>';
    const link = cell.querySelector('a') as HTMLAnchorElement;
    link.addEventListener('click', (event) => event.preventDefault());
    const action = vi
      .spyOn(component as unknown as { handleRowAction: (...args: unknown[]) => Promise<void> }, 'handleRowAction')
      .mockResolvedValue(undefined);
    link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(action).not.toHaveBeenCalled();
    // Browsers synthesize this click for Enter on a focused anchor.
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    expect(action.mock.calls[0][2]).toBe(OperationKeys.READ);
  });

  it('skips render hooks on hidden: true columns (with or without includeHidden) while preserving handleClick for includeHidden', async () => {
    const renderSpy = vi.fn((..._args: unknown[]) => 'should-not-replace');
    const clickSpy = vi.fn((..._args: unknown[]) => undefined);

    await createTable({
      mapper: SEQUENCED_MAPPER,
      operations: ['read'],
      children: [
        {
          props: {
            name: 'name',
            visibility: { hidden: true },
            events: {
              render:
                (): UIFunctionLike =>
                (...args: unknown[]) =>
                  renderSpy(...args),
              handleClick:
                (): UIFunctionLike =>
                (...args: unknown[]) =>
                  clickSpy(...args),
            },
          },
        },
      ],
    });
    expect(renderSpy).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('td[role="button"]')).toBeNull();

    await createTable({
      mapper: SEQUENCED_MAPPER,
      operations: ['read'],
      children: [
        {
          props: {
            name: 'name',
            visibility: { hidden: true },
            includeHidden: true,
            events: {
              render:
                (): UIFunctionLike =>
                (...args: unknown[]) =>
                  renderSpy(...args),
              handleClick:
                (): UIFunctionLike =>
                (...args: unknown[]) =>
                  clickSpy(...args),
            },
          },
        },
      ],
    });
    expect(renderSpy).not.toHaveBeenCalled();
    const cell = fixture.nativeElement.querySelector('td[role="button"]') as HTMLElement;
    expect(cell).toBeTruthy();
    cell.click();
    await vi.waitFor(() => expect(clickSpy).toHaveBeenCalledTimes(1));
  });

  it('DcfTableComponent theme input overrides every theme slot', async () => {
    await createTable();
    expectThemeOverrideRendered(fixture);
  });
});
