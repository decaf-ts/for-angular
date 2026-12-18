import { Component, computed, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { pk, Repository } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { provideTestEngine } from '../../../tests/TestEngine';
import { ListComponentsTypes } from '../../shared/constants';
import type { IFilterQuery } from '../../shared/interfaces';
import type { KeyValue } from '../../shared/types';
import { DcfListDirective } from './list.directive';

/**
 * @description Minimal model used to exercise the list directive against a real repository.
 * @summary Fifteen records are seeded once per file (the RAM window is the test process), giving
 * two pages at the default limit of 10.
 * @class ListDirectiveFixtureModel
 */
@model()
class ListDirectiveFixtureModel extends Model {
  /**
   * @description Numeric primary key.
   */
  @pk({ type: Number })
  id!: number;

  /**
   * @description Required display name; searchable field.
   */
  @required()
  name!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

@uilistmodel('test-list-item')
@uimodel('ngx-decaf-crud-form')
@model()
class DecoratedListDirectiveFixture extends Model {
  @uilistprop('title')
  title!: string;

  @uilistprop('description')
  description!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

const derivedParser = vi.fn((_component: unknown, _property: string, value: unknown): string => `derived:${value}`);

@uilistmodel('test-list-item')
@uimodel('ngx-decaf-crud-form')
@model()
class ParserDecoratedListDirectiveFixture extends Model {
  @uilistprop('title', { valueParserFn: derivedParser })
  title!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

const firstFetchParser = vi.fn(
  (_component: unknown, _property: string, value: unknown): string => `formatted:${value}`
);

@uilistmodel('test-list-item')
@model()
class FirstFetchListDirectiveFixture extends Model {
  @pk({ type: Number })
  id!: number;

  @uilistprop('info', { valueParserFn: firstFetchParser })
  createdAt!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Concrete component exposing the abstract list directive to TestBed.
 * @summary Rendering the directive as a root component satisfies its constructor `inject()` calls
 * (change detector, optional DB adapter) without any template.
 * @class TestListComponent
 * @extends {DcfListDirective<ListDirectiveFixtureModel>}
 */
@Component({
  template: `@for (item of items(); track item['id']) {
    <span class="row">{{ item['name'] }}</span>
  }`,
  standalone: true,
})
class TestListComponent extends DcfListDirective<ListDirectiveFixtureModel> {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});
}

describe('DcfListDirective', () => {
  let fixture: ComponentFixture<TestListComponent>;
  let component: TestListComponent;

  afterEach(() => {
    vi.restoreAllMocks();
  });

  beforeAll(async () => {
    TestBed.configureTestingModule({
      imports: [TestListComponent],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    });
    const repo = Repository.forModel(ListDirectiveFixtureModel);
    for (let i = 1; i <= 15; i++) {
      await repo.create(new ListDirectiveFixtureModel({ id: i, name: `item-${i}` }));
    }
  });

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TestListComponent],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
    fixture = TestBed.createComponent(TestListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('starts with default list state', () => {
    expect(component.currentPage()).toBe(1);
    expect(component.pages()).toBe(0);
    expect(component.items()).toEqual([]);
    expect(component.loadMoreData()).toBe(true);
    expect(component.refreshing()).toBe(false);
    expect(component.searching()).toBe(false);
    expect(component.hasSearch).toBe(false);
  });

  it('derives list item metadata from decorations', () => {
    fixture.componentRef.setInput('modelName', DecoratedListDirectiveFixture.name);
    fixture.detectChanges();

    expect(component.item()['tag']).toBe('test-list-item');
    expect(component.item()['mapper']).toEqual({ title: 'title', description: 'description' });
  });

  it('LRM-C10: awaits a parser with the directive, property, raw value and record', async () => {
    const record = { createdAt: '2026-10-14', id: 1 };
    const valueParserFn = vi.fn(async (...args: unknown[]) => `day:${args[2]}`);
    component.mapper.set({ info: { property: 'createdAt', valueParserFn } });

    const [mapped] = await component['mapResults']([record]);

    expect(mapped['info']).toBe('day:2026-10-14');
    expect(valueParserFn).toHaveBeenCalledExactlyOnceWith(component, 'createdAt', record.createdAt, record);
  });

  it('LRM-C11: falls back to raw parser values and warns once for throws and rejections', async () => {
    const warn = vi.fn();
    const logger = (component as unknown as KeyValue)['log'] as KeyValue;
    vi.spyOn(logger, 'for').mockReturnValue({ warn });
    const throwRecord = { createdAt: 'throw-date', name: 'Throw name', id: 2 };
    const rejectRecord = { createdAt: 'reject-date', name: 'Reject name', id: 3 };
    const valueParserFn = vi.fn((_component: unknown, _property: string, value: unknown): unknown => {
      if (value === 'throw-date') throw new Error('parser throw');
      return Promise.reject(new Error('parser reject'));
    });
    component.mapper.set({ info: { property: 'createdAt', valueParserFn }, title: 'name' } as never);

    const mapped = await component['mapResults']([throwRecord, rejectRecord]);

    expect(mapped.map((entry) => entry['info'])).toEqual(['throw-date', 'reject-date']);
    expect(mapped.map((entry) => entry['title'])).toEqual(['Throw name', 'Reject name']);
    expect(valueParserFn).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('LRM-C12: keeps raw decoration-only records and the existing explicit mapper shape', async () => {
    fixture.componentRef.setInput('modelName', DecoratedListDirectiveFixture.name);
    fixture.detectChanges();
    await fixture.whenStable();
    const record = { title: 'A title', description: 'A description', id: 4 };
    expect(await component['mapResults']([record])).toEqual([record]);

    component.mapper.set({ title: 'title', description: 'description' });
    const [mapped] = await component['mapResults']([record]);
    expect(mapped).toEqual({
      operations: ['create', 'read', 'update', 'delete'],
      tag: 'test-list-item',
      mapper: { title: 'title', description: 'description' },
      title: 'A title',
      description: 'A description',
      pk: '',
      model: record,
      isModalChild: false,
    });
  });

  it('LRM-C13: prefers explicit parser over engine-derived parser for the same slot', async () => {
    const explicitParser = vi.fn(
      (_component: unknown, _property: string, value: unknown): string => `explicit:${value}`
    );
    derivedParser.mockClear();
    component.mapper.set({ title: { property: 'title', valueParserFn: explicitParser } });
    fixture.componentRef.setInput('modelName', ParserDecoratedListDirectiveFixture.name);
    fixture.detectChanges();
    await fixture.whenStable();

    const record = { title: 'same-slot' };
    const [mapped] = await component['mapResults']([record]);

    expect(mapped['title']).toBe('explicit:same-slot');
    expect(explicitParser).toHaveBeenCalledExactlyOnceWith(component, 'title', record.title, record);
    expect(derivedParser).not.toHaveBeenCalled();
  });

  it('LRM-C14: runs each parser once per record and slot without rerunning on change detection', async () => {
    const firstParser = vi.fn(async (...args: unknown[]) => `a:${args[2]}`);
    const secondParser = vi.fn(async (...args: unknown[]) => `b:${args[2]}`);
    component.mapper.set({
      first: { property: 'a', valueParserFn: firstParser },
      second: { property: 'b', valueParserFn: secondParser },
    });
    const records = [
      { a: 1, b: 2 },
      { a: 3, b: 4 },
      { a: 5, b: 6 },
    ];

    await component['mapResults'](records);
    fixture.detectChanges();

    expect(firstParser).toHaveBeenCalledTimes(3);
    expect(secondParser).toHaveBeenCalledTimes(3);
  });

  it('LRM-C22: parses decoration-only rows on the first refresh fetch', async () => {
    firstFetchParser.mockClear();
    fixture.componentRef.setInput('modelName', FirstFetchListDirectiveFixture.name);
    const record = { id: 44, createdAt: 'raw-first-fetch' };
    vi.spyOn(component, 'page').mockResolvedValue({ records: [record], total: 1 } as never);

    await component.refresh(true);

    expect(component.items().map((item) => item['info'])).toEqual(['formatted:raw-first-fetch']);
    expect(firstFetchParser).toHaveBeenCalledExactlyOnceWith(component, 'createdAt', record.createdAt, record);
  });

  it('keeps explicit mapper and item authoritative', () => {
    const explicitMapper = { title: 'explicit' };
    fixture.componentRef.setInput('mapper', explicitMapper);
    fixture.componentRef.setInput('modelName', DecoratedListDirectiveFixture.name);
    fixture.detectChanges();

    expect(component.item()['mapper']).toBe(explicitMapper);

    const itemMapper = { description: 'item' };
    component.item.set({ tag: 'preset-tag', mapper: itemMapper });
    component.model.set(new DecoratedListDirectiveFixture());
    fixture.detectChanges();

    expect(component.item()).toEqual({ tag: 'preset-tag', mapper: itemMapper });
  });

  it('ignores unregistered models without throwing', () => {
    fixture.componentRef.setInput('modelName', 'UnregisteredListDirectiveFixture');
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(component.item()).toEqual({ tag: '' });
  });

  it('fetches the first repository page and computes pagination', async () => {
    component.model.set(new ListDirectiveFixtureModel({ name: 'context' }));
    await component.refresh(true);

    expect(component.items().length).toBe(10);
    // page() normalizes the RAM paginator's _recordCount into a total, so page counts resolve
    // even for cursor-flavoured adapters.
    expect(component.pages()).toBe(2);
    expect(component.loadMoreData()).toBe(true);
    expect(component.refreshing()).toBe(false);
    expect(component.pk()).toBe('id');
  });

  it('loads the requested page through handlePaginate', async () => {
    component.model.set(new ListDirectiveFixtureModel({ name: 'context' }));
    await component.refresh(true);

    await component.handlePaginate(2);

    expect(component.currentPage()).toBe(2);
    expect(component.items().length).toBe(5);
    expect(component.loadMoreData()).toBe(false);
  });

  it('accumulates pages in INFINITE mode and stops at the last one', async () => {
    fixture.componentRef.setInput('type', ListComponentsTypes.INFINITE);
    component.model.set(new ListDirectiveFixtureModel({ name: 'context' }));

    await component.refresh(true);
    expect(component.items().length).toBe(10);
    expect(component.currentPage()).toBe(2);
    expect(component.loadMoreData()).toBe(true);

    await component.refresh(true);
    expect(component.items().length).toBe(15);
    expect(component.loadMoreData()).toBe(false);
  });

  it('filters through structured filter queries and restores the page on clear', async () => {
    component.model.set(new ListDirectiveFixtureModel({ name: 'context' }));
    await component.refresh(true);
    await component.handlePaginate(2);

    const filter: IFilterQuery = {
      query: [{ index: 'name', condition: 'Equal', value: 'item-3' }],
      sort: { value: 'name', direction: 'asc' as never },
    };
    await component.handleFilter(filter);
    expect(component.searching()).toBe(true);
    expect(component.currentPage()).toBe(1);
    expect(component.items().length).toBe(1);

    await component.clearSearch();
    expect(component.searching()).toBe(false);
    expect(component.currentPage()).toBe(2);
    expect(component.items().length).toBe(5);
  });

  it('parses a raw term into an or-chain condition across pk and indexes', () => {
    component.model.set(new ListDirectiveFixtureModel({ name: 'context' }));
    component.pk.set('id');
    component.pkType.set('Number');
    const condition = component.parseConditions('item-3');
    expect(condition).toBeDefined();
  });

  it('paginates and searches preloaded data without a repository', async () => {
    const source: KeyValue[] = Array.from({ length: 15 }, (_, i) => ({ id: i + 1, name: `item-${i + 1}` }));
    fixture.componentRef.setInput('customSource', true);
    component.data.set(source);

    await component.refresh(true);
    expect(component.items().length).toBe(10);
    expect(component.pages()).toBe(2);

    component.searchValue = 'item-1';
    await component.refresh(true);
    expect(component.items().length).toBe(7);
  });

  it('uses the live source over custom data, refreshes rendered rows, and unsubscribes on destroy', async () => {
    let records: KeyValue[] = [{ id: 1, name: 'seeded' }];
    let notify = (): void => {};
    const unsubscribe = vi.fn();
    const source = {
      data: (): KeyValue[] => records,
      refresh: vi.fn((listener: () => void): (() => void) => {
        notify = listener;
        return unsubscribe;
      }),
    };
    fixture.componentRef.setInput('customSource', true);
    component.data.set([{ id: 99, name: 'custom' }]);
    fixture.componentRef.setInput('source', source);
    fixture.detectChanges();
    await component.refresh(true);
    fixture.detectChanges();

    const renderedRows = (): string[] =>
      Array.from(fixture.nativeElement.querySelectorAll('.row') as NodeListOf<HTMLElement>).map(
        (row) => row.textContent!
      );
    expect(source.refresh).toHaveBeenCalledTimes(1);
    expect(renderedRows()).toEqual(['seeded']);

    records = [{ id: 2, name: 'updated' }];
    notify();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(renderedRows()).toEqual(['updated']);
    });

    fixture.destroy();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('narrows preloaded rows through a structured filter query', async () => {
    const source: KeyValue[] = Array.from({ length: 15 }, (_, i) => ({ id: i + 1, name: `item-${i + 1}` }));
    fixture.componentRef.setInput('customSource', true);
    component.data.set(source);
    await component.refresh(true);
    expect(component.items().length).toBe(10);

    const filter: IFilterQuery = {
      query: [{ index: 'name', condition: 'Contains', value: 'item-1' }],
      sort: { value: 'name', direction: 'asc' as never },
    };
    await component.handleFilter(filter);
    expect(component.searching()).toBe(true);
    // Only item-1 and item-10..15 carry the term — the full set must not stay visible.
    expect(component.items().length).toBe(7);
    expect(component.items().every((item) => `${item['name']}`.includes('item-1'))).toBe(true);

    await component.clearSearch();
    expect(component.items().length).toBe(10);
    expect(component.currentPage()).toBe(1);
  });

  it('matches structured filters on preloaded rows tolerating type and case differences', async () => {
    const source: KeyValue[] = [
      { id: 1, name: 'Alice', age: 30, active: true },
      { id: 2, name: 'alice', age: 18, active: false },
      { id: 3, name: 'Bob', age: 45, active: true },
    ];
    fixture.componentRef.setInput('customSource', true);
    component.data.set(source);
    await component.refresh(true);

    // Equal coerces: the UI sends "30" as a string while the field is a number.
    await component.handleFilter({ query: [{ index: 'age', condition: 'Equal', value: '30' }] });
    expect(component.items().map((item) => item['id'])).toEqual([1]);

    await component.handleFilter({ query: [{ index: 'age', condition: 'Not Equal', value: '30' }] });
    expect(component.items().map((item) => item['id'])).toEqual([2, 3]);

    await component.handleFilter({ query: [{ index: 'name', condition: 'Contains', value: 'ALI' }] });
    expect(component.items().map((item) => item['id'])).toEqual([1, 2]);

    await component.handleFilter({ query: [{ index: 'name', condition: 'Not Contains', value: 'ALI' }] });
    expect(component.items().map((item) => item['id'])).toEqual([3]);

    await component.handleFilter({ query: [{ index: 'age', condition: 'Greater Than', value: '25' }] });
    expect(component.items().map((item) => item['id'])).toEqual([1, 3]);

    await component.handleFilter({ query: [{ index: 'age', condition: 'Less Than', value: '44' }] });
    expect(component.items().map((item) => item['id'])).toEqual([1, 2]);
  });

  it('slices preloaded search results to the current page window', async () => {
    const source: KeyValue[] = Array.from({ length: 15 }, (_, i) => ({ id: i + 1, name: `item-${i + 1}` }));
    fixture.componentRef.setInput('customSource', true);
    component.data.set(source);

    const filter: IFilterQuery = {
      query: [{ index: 'name', condition: 'Contains', value: 'item-' }],
      sort: { value: 'name', direction: 'asc' as never },
    };
    await component.handleFilter(filter);
    // 15 matches exceed the limit of 10: the window is sliced like the repository path does,
    // while the page count still reflects the full pre-sliced match count.
    expect(component.items().length).toBe(10);
    expect(component.pages()).toBe(2);
    // The conclusion comes from the pre-sliced match total (15 > 10), never from the sliced
    // window length (always <= limit) — the old list-length guard disabled loading here.
    expect(component.loadMoreData()).toBe(true);

    await component.handlePaginate(2);
    expect(component.items().length).toBe(5);
    expect(component.loadMoreData()).toBe(false);
  });

  it('keeps INFINITE loading enabled while a filtered search still has pages left', async () => {
    const source: KeyValue[] = Array.from({ length: 15 }, (_, i) => ({ id: i + 1, name: `item-${i + 1}` }));
    fixture.componentRef.setInput('type', ListComponentsTypes.INFINITE);
    fixture.componentRef.setInput('customSource', true);
    component.data.set(source);

    const filter: IFilterQuery = {
      query: [{ index: 'name', condition: 'Contains', value: 'item-' }],
      sort: { value: 'name', direction: 'asc' as never },
    };
    await component.handleFilter(filter);
    // Page 1 of the filtered set: 15 matches over a limit of 10 leaves a second page, so the
    // scroll control must stay enabled even though the rendered window is exactly `limit` sized.
    expect(component.items().length).toBe(10);
    expect(component.loadMoreData()).toBe(true);

    await component.handlePaginate(2);
    // Under an active search the page replaces the rendered rows instead of accumulating, even
    // in INFINITE mode (upstream behavior — see getFromRequest JSDoc).
    expect(component.items().length).toBe(5);
    expect(component.items().map((item) => item['id'])).toEqual([11, 12, 13, 14, 15]);
    expect(component.loadMoreData()).toBe(false);
  });

  it('pages preloaded data by limit in INFINITE mode without overlapping windows', async () => {
    const source: KeyValue[] = Array.from({ length: 15 }, (_, i) => ({ id: i + 1, name: `item-${i + 1}` }));
    fixture.componentRef.setInput('type', ListComponentsTypes.INFINITE);
    fixture.componentRef.setInput('customSource', true);
    component.data.set(source);

    // First load takes one limit-sized window, never the whole source.
    await component.refresh(true);
    expect(component.items().length).toBe(10);
    expect(component.loadMoreData()).toBe(true);

    // The next scroll load appends the remaining records without re-slicing rendered rows.
    await component.refresh(true);
    expect(component.items().length).toBe(15);
    const ids = component.items().map((item) => item['id']);
    expect(new Set(ids).size).toBe(15);
    expect(component.loadMoreData()).toBe(false);
  });

  it('latches bookmark pagination and follows the live cursor afterwards', () => {
    const getMoreData = (total?: number, bookmark?: string): void =>
      (component as unknown as { getMoreData(total?: number, bookmark?: string): void }).getMoreData(total, bookmark);

    // First sight of a cursor without a resolvable total latches the page math.
    getMoreData(undefined, 'cursor-1');
    expect(component.loadMoreData()).toBe(true);

    // Latched: the live cursor decides on every call.
    getMoreData(999, 'cursor-2');
    expect(component.loadMoreData()).toBe(true);

    getMoreData(999, '');
    expect(component.loadMoreData()).toBe(false);
  });

  it('prepends created records to the rendered items', async () => {
    component.model.set(new ListDirectiveFixtureModel({ name: 'context' }));
    await component.refresh(true);

    await component.handleCreate(new ListDirectiveFixtureModel({ id: 99, name: 'item-99' }), 99);

    expect(component.items()[0]).toEqual(expect.objectContaining({ id: 99, name: 'item-99' }));
  });

  it('patches updated records in place', async () => {
    component.model.set(new ListDirectiveFixtureModel({ name: 'context' }));
    await component.refresh(true);

    await component.handleUpdate(new ListDirectiveFixtureModel({ id: 15, name: 'item-15-updated' }), 15);

    const updated = component.items().find((item) => item['id'] === 15);
    expect(updated?.['name']).toBe('item-15-updated');
    expect(component.items().length).toBe(10);
  });

  it('removes deleted records and resets the search when the list empties', async () => {
    component.model.set(new ListDirectiveFixtureModel({ name: 'context' }));
    await component.refresh(true);

    component.handleDelete(15);
    expect(component.items().some((item) => item['id'] === 15)).toBe(false);
    expect(component.items().length).toBe(9);

    [...component.items()].forEach((item) => component.handleDelete(item['id'] as number));
    expect(component.items()).toEqual([]);
    expect(component.searchValue).toBeUndefined();
    expect(component.currentPage()).toBe(1);
    expect(component.searching()).toBe(false);
  });

  it('routes repository observation events to the in-memory handlers', async () => {
    const createSpy = vi.spyOn(component, 'handleCreate').mockResolvedValue(undefined);
    const updateSpy = vi.spyOn(component, 'handleUpdate').mockResolvedValue(undefined);
    const deleteSpy = vi.spyOn(component, 'handleDelete').mockReturnValue(undefined);

    await component.handleObserveEvent({}, undefined, OperationKeys.CREATE, 1);
    await component.handleObserveEvent({}, undefined, OperationKeys.UPDATE, 1);
    await component.handleObserveEvent({}, undefined, OperationKeys.DELETE, 1);

    expect(createSpy).toHaveBeenCalled();
    expect(updateSpy).toHaveBeenCalled();
    expect(deleteSpy).toHaveBeenCalled();
  });

  it('registers its observer after the first fetch and routes observer payloads', async () => {
    component.model.set(new ListDirectiveFixtureModel({ name: 'context' }));
    await component.refresh(true);

    // The observer exists only once the repository context resolved (after the first fetch).
    const observer = (
      component as unknown as { repositoryObserver?: { refresh: (...args: unknown[]) => Promise<void> } }
    ).repositoryObserver;
    if (!observer) {
      throw new Error('repository observer was not registered after refresh');
    }

    // Driven through the observer payload contract directly: decaf's repository-level dispatch
    // does not deliver adapter events under the vitest RAM setup, so the transport is out of
    // scope here — this asserts the routing our observer installs on top of it.
    const created = new ListDirectiveFixtureModel({ id: 77, name: 'item-77' });
    await observer.refresh(created, OperationKeys.CREATE, 77, created);
    expect(component.items()[0]).toEqual(expect.objectContaining({ id: 77, name: 'item-77' }));

    await observer.refresh(created, OperationKeys.DELETE, 77, undefined);
    expect(component.items().some((item) => item['id'] === 77)).toBe(false);
  });

  it('emits debounced item clicks', () => {
    const emitted: unknown[] = [];
    component.clickEvent.subscribe((event) => emitted.push(event));

    vi.useFakeTimers();
    try {
      component.handleClick({ action: 'select' });
      component.handleClick({ action: 'select' });
      expect(emitted.length).toBe(0);
      vi.advanceTimersByTime(100);
      expect(emitted.length).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('emits refresh events with the rendered items', async () => {
    const emitted: unknown[] = [];
    component.refreshEvent.subscribe((event) => emitted.push(event));
    component.model.set(new ListDirectiveFixtureModel({ name: 'context' }));

    await component.refresh(true);

    expect(emitted.length).toBe(1);
    expect(emitted[0]).toEqual(
      expect.objectContaining({
        name: ComponentEventNames.Refresh,
        data: component.items(),
      })
    );
  });

  it('suppresses refresh events for modal children', async () => {
    const emitted: unknown[] = [];
    component.refreshEvent.subscribe((event) => emitted.push(event));
    fixture.componentRef.setInput('isModalChild', true);
    component.model.set(new ListDirectiveFixtureModel({ name: 'context' }));

    await component.refresh(true);

    expect(emitted.length).toBe(0);
  });

  it('tracks items by uid or primary key', () => {
    expect(component.trackItemFn(0, 'primitive')).toBe('primitive-0');
    expect(component.trackItemFn(2, { uid: 7 })).toBe('7-2');
    component.pk.set('id');
    expect(component.trackItemFn(1, { id: 42 })).toBe('42-1');
  });

  it('renders structured search values for display', () => {
    component.searchValue = 'term';
    expect(component.parseSearchValue()).toBe('term');

    component.searchValue = {
      query: [{ index: 'name', condition: 'Equal', value: 'item-3' }],
      sort: { value: 'name', direction: 'asc' as never },
    };
    expect(component.parseSearchValue()).toBe('name Equal item-3');
  });

  it('resets list state on destruction', async () => {
    component.model.set(new ListDirectiveFixtureModel({ name: 'context' }));
    await component.refresh(true);

    await component.ngOnDestroy();

    expect(component.items()).toEqual([]);
    expect(component.pages()).toBe(0);
    expect(component.currentPage()).toBe(1);
    expect(component.hasSearch).toBe(false);
  });
});
