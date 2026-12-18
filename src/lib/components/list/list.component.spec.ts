import { describe, expect, it, beforeAll, beforeEach, vi } from 'vitest';
import { provideRouter, Router } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { index, pk, Repository } from '@decaf-ts/core';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { TranslateModule, TranslateService, TranslateParser } from '@ngx-translate/core';
import { DcfListComponent } from './list.component';
import { ListComponentClass } from './theme';
import { DcfListItemComponent } from './list-item/list-item.component';
import { ListComponentsTypes } from '../../shared/constants';
import type { KeyValue } from '../../shared/types';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import libEn from '../../i18n/data/en.json';
import { I18nParser } from '../../i18n/Loader';

/**
 * @description Minimal model used to exercise the list component against a real repository.
 * @summary Fifteen records are seeded once per file (the RAM window is the test process).
 * @class ListComponentFixtureModel
 */
@model()
@uimodel('ngx-decaf-crud-form')
class ListComponentFixtureModel extends Model {
  /**
   * @description Numeric primary key.
   */
  @pk({ type: Number })
  id!: number;

  /**
   * @description Required display name; searchable field.
   */
  @index()
  @required()
  name!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/** @description List-only model used to prove effective operations are read-only. */
@model()
@uilistmodel('ngx-decaf-list-item')
class ListOnlyFixtureModel extends Model {
  @pk({ type: Number })
  id!: number;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Decorated model exercising metadata-driven list derivation.
 * @summary Carries the `@uilistmodel`/`@uilistprop` decorations `resolveListMetadata` reads; kept
 * separate from {@link ListComponentFixtureModel} so the paginator mocks' raw `{ uid }` records are
 * never remapped by a derived mapper.
 * @class DecoratedListFixtureModel
 */
@uilistmodel('ngx-decaf-list-item')
@model()
class DecoratedListFixtureModel extends Model {
  /**
   * @description Numeric primary key; list uid.
   */
  @pk({ type: Number })
  @uilistprop('uid')
  id!: number;

  /**
   * @description Required display name; list title.
   */
  @required()
  @uilistprop('title')
  name!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Mock of an offset/record-total paginator with true random page access.
 * @summary `total` follows the local `IPageResult` contract: a RECORD total, from which page
 * counts derive. `page(n)` records every request so skipped pages prove random access.
 * @class MockNormalPaginator
 */
class MockNormalPaginator {
  /**
   * @description The total number of records behind the paginator.
   */
  readonly total: number;

  /**
   * @description The page numbers requested so far, in order.
   */
  calls: number[] = [];

  /**
   * @description Creates the paginator over per-page record arrays.
   * @param {KeyValue[][]} data - The records of each page (1-indexed by position + 1).
   * @param {number} total - The record total.
   */
  constructor(
    private data: KeyValue[][],
    total: number
  ) {
    this.total = total;
  }

  /**
   * @description Reads one page.
   * @param {number} n - The 1-based page number.
   * @return {Promise<KeyValue[]>} The records of the page, or an empty array beyond the end.
   */
  async page(n: number): Promise<KeyValue[]> {
    this.calls.push(n);
    return this.data[n - 1] || [];
  }
}

/**
 * @description Mock of a cursor/bookmark paginator without a resolvable record total.
 * @summary Mirrors CouchDB-style pagination: `total` stays `undefined` and the presence of a
 * bookmark after each page decides whether a next page exists.
 * @class MockBookmarkPaginator
 */
class MockBookmarkPaginator {
  /**
   * @description Always `undefined`: cursor paginators expose no record total.
   */
  readonly total: undefined = undefined;

  /**
   * @description The live bookmark cursor after the most recent page read.
   */
  _bookmark: string | undefined;

  /**
   * @description The page numbers requested so far, in order.
   */
  calls: number[] = [];

  /**
   * @description Creates the paginator over per-page record arrays and bookmark markers.
   * @param {KeyValue[][]} data - The records of each page.
   * @param {Array<string | undefined>} bookmarksAfterPage - The bookmark following each page.
   */
  constructor(
    private data: KeyValue[][],
    private bookmarksAfterPage: (string | undefined)[]
  ) {}

  /**
   * @description Reads one page and latches its bookmark.
   * @param {number} n - The 1-based page number.
   * @return {Promise<KeyValue[]>} The records of the page.
   */
  async page(n: number): Promise<KeyValue[]> {
    this.calls.push(n);
    this._bookmark = this.bookmarksAfterPage[n - 1];
    return this.data[n - 1] || [];
  }
}

/**
 * @description Repository-backed model with no seeded records.
 * @summary Drives the plain empty state (`list-empty`) without search tricks.
 * @class EmptyListFixtureModel
 */
@model()
class EmptyListFixtureModel extends Model {
  /**
   * @description Numeric primary key.
   */
  @pk({ type: Number })
  id!: number;

  /**
   * @description Required display name.
   */
  @required()
  name!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

const PAGE_COUNT = 10;
const RECORDS_PER_PAGE = 2;

/**
 * @description Builds a ten-page normal paginator over deterministic `{ uid }` records.
 * @return {MockNormalPaginator} The paginator with a record total of PAGE_COUNT * 2.
 */
function buildNormalPaginator(): MockNormalPaginator {
  const data = Array.from({ length: PAGE_COUNT }, (_, i) => [{ uid: `${i + 1}-a` }, { uid: `${i + 1}-b` }]);
  return new MockNormalPaginator(data, PAGE_COUNT * RECORDS_PER_PAGE);
}

/**
 * @description Builds a ten-page bookmark paginator where every page but the last has a cursor.
 * @return {MockBookmarkPaginator} The paginator.
 */
function buildBookmarkPaginator(): MockBookmarkPaginator {
  const data = Array.from({ length: PAGE_COUNT }, (_, i) => [{ uid: `${i + 1}-a` }, { uid: `${i + 1}-b` }]);
  const bookmarks = Array.from({ length: PAGE_COUNT }, (_, i) =>
    i < PAGE_COUNT - 1 ? `bookmark-${i + 2}` : undefined
  );
  return new MockBookmarkPaginator(data, bookmarks);
}

describe('DcfListComponent', () => {
  let fixture: ComponentFixture<DcfListComponent<ListComponentFixtureModel>>;
  let component: DcfListComponent<ListComponentFixtureModel>;

  /**
   * @description Creates the list fixture bound to a fixture model repository.
   * @summary Inputs are applied before the first change detection so `ngOnInit` fetches with the
   * final configuration; the returned promise settles once the first page rendered.
   * @param {KeyValue} [inputs] - Inputs applied through `setInput` before the first CD.
   * @param {new (args?: Record<string, unknown>) => Model} [modelClass] - Fixture model backing
   * the list; defaults to the undecorated fixture.
   * @return {Promise<void>} Resolves when the first page of items rendered.
   */
  async function createList(
    inputs: KeyValue = {},
    modelClass: new (args?: Record<string, unknown>) => Model = ListComponentFixtureModel
  ): Promise<void> {
    fixture = TestBed.createComponent(DcfListComponent<ListComponentFixtureModel>);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('model', new modelClass({ name: 'context' }));
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    await vi.waitFor(() => expect(component.items().length).toBeGreaterThan(0));
    fixture.detectChanges();
  }

  /**
   * @description Queries a pager boundary control of the rendered `ngx-decaf-pagination`.
   * @summary The pagination renders chevron entries with the aria-label on their root element.
   * @param {string} label - `previous` or `next`.
   * @return {HTMLElement | null} The nav entry element, when rendered.
   */
  function control(label: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(`.dcf-list-pager .dcf-pagination [aria-label="${label}"]`);
  }

  /**
   * @description Reads the disabled state of a pagination nav entry.
   * @param {HTMLElement | null} host - The nav entry element.
   * @return {boolean} Whether the entry carries the `dcf-disabled` class.
   */
  function isDisabled(host: HTMLElement | null): boolean {
    return !!host?.classList.contains('dcf-disabled');
  }

  /**
   * @description Clicks a rendered numbered page entry of the pagination.
   * @param {number} page - The page number to click.
   * @return {Promise<void>} Resolves after the triggered refetch settled.
   */
  async function clickPage(page: number): Promise<void> {
    const entries = Array.from(
      fixture.nativeElement.querySelectorAll('.dcf-list-pager .dcf-pagination > *')
    ) as HTMLElement[];
    // the pagination zero-pads its page labels (01..09)
    const target = entries.find((el) => Number(el.textContent?.trim()) === page);
    if (!target) {
      throw new Error(
        `page button ${page} is not rendered; rendered: ${entries.map((el) => el.textContent?.trim()).join('|')}`
      );
    }
    target.click();
    await settle(page);
  }

  /**
   * @description Waits until the list finished any in-flight refresh on the expected page.
   * @summary The page cursor advances synchronously while the fetch is async, so both the cursor
   * and the refreshing flag must settle before assertions on rendered state.
   * @param {number} [page] - The page number the list must rest on.
   * @return {Promise<void>} Resolves when the fetch settled.
   */
  async function settle(page?: number): Promise<void> {
    await vi.waitFor(() => {
      expect(component.refreshing()).toBe(false);
      if (page !== undefined) {
        expect(component.currentPage()).toBe(page);
      }
    });
    fixture.detectChanges();
  }

  beforeAll(async () => {
    TestBed.configureTestingModule({
      imports: [DcfListComponent, DcfListItemComponent, TranslateModule.forRoot()],
      providers: [
        ...provideTestEngine({ withDbAdapter: true }),
        provideRouter([]),
        { provide: TranslateParser, useClass: I18nParser },
      ],
    });
    const repo = Repository.forModel(ListComponentFixtureModel);
    for (let i = 1; i <= 15; i++) {
      await repo.create(new ListComponentFixtureModel({ id: i, name: `item-${i}` }));
    }
    const decoratedRepo = Repository.forModel(DecoratedListFixtureModel);
    for (let i = 1; i <= 15; i++) {
      await decoratedRepo.create(new DecoratedListFixtureModel({ id: i, name: `item-${i}` }));
    }
    // The empty-state fixture needs its own repository association like every other fixture:
    // without it the list never resolves a repository and the refresh pipeline never settles.
    Repository.forModel(EmptyListFixtureModel);
  });

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [DcfListComponent, DcfListItemComponent, TranslateModule.forRoot()],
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

  it('registers under the ngx-decaf-list selector in the rendering engine', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-list');
    expect(entry).toBeDefined();
    expect(entry.constructor).toBe(DcfListComponent);
  });

  it('fetches the first page on init and renders the pager', async () => {
    await createList();
    expect(component.items().length).toBe(10);
    expect(component.pages()).toBe(2);
    expect(fixture.nativeElement.querySelector('ion-list')).toBeTruthy();
    expect(control('previous')).toBeTruthy();
    expect(control('next')).toBeTruthy();
    expect(isDisabled(control('previous'))).toBe(true);
    expect(isDisabled(control('next'))).toBe(false);
  });

  it('keeps the uid on the host only and renders unique ids with no dangling reference', async () => {
    await createList();
    const host = fixture.nativeElement as HTMLElement;

    // The host binding owns the uid: no inner element (the ion-list included) may repeat it.
    expect(host.id).toBe(component.uid());
    expect(host.querySelectorAll(`[id="${host.id}"]`)).toHaveLength(0);
    expect(host.querySelector('ion-list')?.id).toBe('');

    const seen = new Set<string>();
    const duplicates: string[] = [];
    for (const element of host.querySelectorAll('[id]')) {
      if (seen.has(element.id) && !duplicates.includes(element.id)) duplicates.push(element.id);
      seen.add(element.id);
    }
    const dangling: string[] = [];
    for (const attribute of ['for', 'aria-describedby', 'aria-labelledby', 'aria-controls']) {
      for (const element of host.querySelectorAll(`[${attribute}]`)) {
        for (const id of (element.getAttribute(attribute) ?? '').split(/\s+/).filter(Boolean)) {
          if (!seen.has(id)) dangling.push(`${attribute}="${id}"`);
        }
      }
    }
    expect(seen.size).toBeGreaterThan(1);
    expect(duplicates).toEqual([]);
    expect(dangling).toEqual([]);
  });

  it('renders skeleton rows while the first fetch is in flight', async () => {
    fixture = TestBed.createComponent(DcfListComponent<ListComponentFixtureModel>);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('model', new ListComponentFixtureModel({ name: 'context' }));
    fixture.detectChanges();
    // Drive the refreshing flag directly: the async ngOnInit fetch has not started yet at the
    // first change detection, and the flag itself is covered by the directive spec.
    component.refreshing.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('ion-skeleton-text').length).toBeGreaterThan(0);
    component.refreshing.set(false);
    fixture.detectChanges();
    await vi.waitFor(() => expect(component.items().length).toBe(10));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('ion-skeleton-text').length).toBe(0);
  });

  it('navigates forward through the pager and keeps the back control reachable on the last page', async () => {
    await createList();

    (control('next') as HTMLElement).click();
    // The cursor advances synchronously; wait for the fetch it triggers instead.
    await vi.waitFor(() => expect(component.items().length).toBe(5));
    fixture.detectChanges();

    expect(component.currentPage()).toBe(2);
    expect(component.loadMoreData()).toBe(false);
    // The pager stays mounted with `next` disabled so the user can still navigate back.
    expect(control('next')).toBeTruthy();
    expect(isDisabled(control('next'))).toBe(true);
    expect(isDisabled(control('previous'))).toBe(false);
  });

  it('accumulates pages in INFINITE mode and removes the scroll control at the end', async () => {
    await createList({ type: ListComponentsTypes.INFINITE });
    expect(component.items().length).toBe(10);
    expect(component.currentPage()).toBe(2);

    await component.handleInfinite({ target: { complete: vi.fn() } } as never);
    fixture.detectChanges();

    expect(component.items().length).toBe(15);
    expect(component.loadMoreData()).toBe(false);
    expect(fixture.nativeElement.querySelector('ion-infinite-scroll')).toBeNull();
  });

  it('resets the accumulation when the refresher pulls', async () => {
    await createList({ type: ListComponentsTypes.INFINITE });
    await component.handleInfinite({ target: { complete: vi.fn() } } as never);
    expect(component.items().length).toBe(15);

    const complete = vi.fn();
    await component.handleRefresh({ target: { complete } } as never);
    fixture.detectChanges();

    // The pull restarts from page 1; the directive then advances the cursor again so the next
    // infinite load reads page 2 — the accumulation itself is what got reset.
    expect(component.items().length).toBe(10);
    expect(component.currentPage()).toBe(2);
    expect(component.loadMoreData()).toBe(true);
    await vi.waitFor(() => expect(complete).toHaveBeenCalled());
  });

  it('renders the search bar and filters through the inherited search pipeline', async () => {
    await createList();
    // The list composes the ported DcfSearchbarComponent, not the stock ion-searchbar.
    const searchbar = fixture.debugElement.query(By.css('ngx-decaf-searchbar.dcf-list-search'));
    expect(searchbar).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ion-searchbar')).toBeNull();

    // The searchbar binding forwards the raw ionInput CustomEvent into handleSearch; drive the
    // pipeline through the same entry point with a real CustomEvent payload.
    await component.handleSearch(new CustomEvent('ionInput', { detail: { value: 'item-1' } }));
    await vi.waitFor(() => expect(component.items().length).toBe(7));
    fixture.detectChanges();
    expect(component.searching()).toBe(true);

    await component.clearSearch();
    await vi.waitFor(() => expect(component.items().length).toBe(10));
    expect(component.searching()).toBe(false);
  });

  it('renders the search empty state with the parsed term when nothing matches', async () => {
    await createList();
    await component.handleSearch('no-such-term');
    fixture.detectChanges();

    const empty = fixture.nativeElement.querySelector('[data-testid="list-search-empty"]');
    expect(empty).toBeTruthy();
    expect(empty.textContent).toContain('no-such-term');
  });

  it('renders hostile search text without creating markup', async () => {
    await createList();
    const term = '<img src=x onerror=alert(1)>';
    await component.handleSearch(term);
    fixture.detectChanges();
    const empty = fixture.nativeElement.querySelector('[data-testid="list-search-empty"]');
    expect(empty.textContent).toContain(term);
    expect(empty.querySelector('img')).toBeNull();
  });

  it('renders the empty state for a repository without records', async () => {
    fixture = TestBed.createComponent(DcfListComponent<ListComponentFixtureModel>);
    component = fixture.componentInstance;
    // A model instance whose repository has no matching records: filter on a missing pk value.
    fixture.componentRef.setInput('model', new ListComponentFixtureModel({ name: 'context' }));
    fixture.detectChanges();
    await vi.waitFor(() => expect(component.items().length).toBe(10));
    await component.handleSearch('zzz-none');
    await component.handleSearch(undefined);
    // Delete every rendered record to drive the list empty through the in-memory handler.
    [...component.items()].forEach((item) => component.handleDelete(item['id'] as number));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="list-empty"]')).toBeTruthy();
  });

  it('omits create when the model has no @uimodel, even if callers request CREATE', async () => {
    fixture = TestBed.createComponent(DcfListComponent<ListComponentFixtureModel>);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('model', new EmptyListFixtureModel({ name: 'context' }));
    fixture.componentRef.setInput('operations', ['read', 'create']);
    fixture.componentRef.setInput('route', '/items');
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(component.effectiveOperations()).toEqual(['read']);
      expect(fixture.nativeElement.querySelector('[data-testid="list-empty"] ngx-decaf-button')).toBeNull();
    });
  });

  it('omits the empty-state create action without the CREATE operation', async () => {
    fixture = TestBed.createComponent(DcfListComponent<ListComponentFixtureModel>);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('model', new EmptyListFixtureModel({ name: 'context' }));
    fixture.componentRef.setInput('operations', ['read']);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(
        fixture.nativeElement.querySelector('[data-testid="list-empty"]:not(:has(ngx-decaf-button))')
      ).toBeTruthy();
    });
  });

  it('derives omitted item and mapper inputs from decorated model metadata', async () => {
    await createList({}, DecoratedListFixtureModel);

    // Derived metadata lands on `item()` (propsFor reads the mapper from there), not on the
    // `mapper()` input.
    expect(component.item()['tag']).toBe('ngx-decaf-list-item');
    expect(component.item()['mapper']).toEqual({ uid: 'id', title: 'name' });
    const rendered = fixture.nativeElement.querySelectorAll('ngx-decaf-list-item');
    expect(rendered.length).toBe(10);
    expect((rendered[0] as HTMLElement).textContent).toContain('item-15');
  });

  it('keeps an explicit item tag over the tag decorated on the model', async () => {
    await createList({ item: { tag: 'custom-item-tag' } }, DecoratedListFixtureModel);

    expect(component.item()['tag']).toBe('custom-item-tag');
    expect(component.item()['mapper']).toEqual({ uid: 'id', title: 'name' });
  });

  it('preserves explicit item and mapper inputs over decorated model metadata', async () => {
    const item = { tag: 'ngx-decaf-list-item', icon: 'ti-folder' };
    const mapper = { uid: 'id', description: 'name' };
    await createList({ item, mapper });

    expect(component.mapper()).toEqual(mapper);
    // The explicit mapper is merged into `item()` so propsFor delivers it to the rendered items.
    expect(component.item()).toEqual({ ...item, mapper });
  });

  it('preserves an explicit functional mapper over decorated model metadata', async () => {
    const mapper = (record: KeyValue): KeyValue => ({ title: `mapped-${record['name']}` });
    await createList({ mapper });

    expect(component.mapper()).toBe(mapper);
  });

  it('renders items through the registered list-item renderer when the item metadata carries a tag', async () => {
    await createList({ item: { tag: 'ngx-decaf-list-item' }, mapper: { uid: 'id', title: 'name' } });
    const rendered = fixture.nativeElement.querySelectorAll('ngx-decaf-list-item');
    expect(rendered.length).toBe(10);
    const first = rendered[0] as HTMLElement;
    expect(first.textContent).toContain('item-15');
  });

  it('removes and prepends rows in the DOM through repository observation reactions', async () => {
    await createList({ item: { tag: 'ngx-decaf-list-item' }, mapper: { uid: 'id', title: 'name' } });
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-list-item').length).toBe(10);

    await component.handleDelete(15);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-list-item').length).toBe(9);

    await component.handleCreate(new ListComponentFixtureModel({ id: 99, name: 'item-99' }), 99);
    fixture.detectChanges();
    const rendered = fixture.nativeElement.querySelectorAll('ngx-decaf-list-item');
    expect(rendered.length).toBe(10);
    expect((rendered[0] as HTMLElement).textContent).toContain('item-99');
  });

  it('renders the create button only with the CREATE operation and navigates to the create route', async () => {
    await createList({ createButton: true, operations: ['read', 'create'] });
    const button = fixture.nativeElement.querySelector('ngx-decaf-button.dcf-list-create') as HTMLElement;
    expect(button).toBeTruthy();

    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    (button.querySelector('button') as HTMLButtonElement).click();
    expect(navigate).toHaveBeenCalledWith('/create/');
  });

  it('hides the create button without the CREATE operation', async () => {
    await createList({ createButton: true, operations: ['read'] });
    expect(fixture.nativeElement.querySelector('ngx-decaf-button.dcf-list-create')).toBeNull();
  });

  it('hides the create button when page globals block CREATE', async () => {
    await createList({ createButton: true, operations: ['read', 'update', 'delete'] });
    expect(component.effectiveOperations()).toEqual(['read', 'update', 'delete']);
    expect(fixture.nativeElement.querySelector('ngx-decaf-button.dcf-list-create')).toBeNull();
  });

  it('limits a list-only model to READ and hides its create button', async () => {
    await createList(
      {
        createButton: true,
        operations: ['read', 'create', 'update', 'delete'],
        customSource: true,
        data: [{ title: 'row' }],
      },
      ListOnlyFixtureModel
    );
    expect(component.effectiveOperations()).toEqual(['read']);
    expect(fixture.nativeElement.querySelector('ngx-decaf-button.dcf-list-create')).toBeNull();
  });

  it('keeps all caller operations for a model with @uimodel', async () => {
    const operations = ['read', 'create', 'update', 'delete'];
    await createList({ createButton: true, operations });
    expect(component.effectiveOperations()).toEqual(operations);
    expect(fixture.nativeElement.querySelector('ngx-decaf-button.dcf-list-create')).toBeTruthy();
  });

  it('search term renders as text, never as markup, in the search empty state (C10)', async () => {
    await createList({ createButton: true, operations: ['read'] });
    await component.handleSearch('<img src=x onerror=alert(1)>');
    await vi.waitFor(() =>
      expect(fixture.nativeElement.querySelector('[data-testid="list-search-empty"]')).toBeTruthy()
    );
    fixture.detectChanges();

    const subtitle = fixture.nativeElement.querySelector('.dcf-list-empty-subtitle') as HTMLElement;
    expect(subtitle.querySelector('img')).toBeNull();
    expect(subtitle.querySelector('[onerror]')).toBeNull();
    expect(subtitle.textContent).toContain('<img src=x onerror=alert(1)>');
  });

  describe('with a normal offset paginator', () => {
    let paginator: MockNormalPaginator;

    beforeEach(async () => {
      await createList();
      paginator = buildNormalPaginator();
      vi.spyOn(component as unknown as { paginate: () => Promise<unknown> }, 'paginate').mockResolvedValue(paginator);
      // Changing the limit invalidates the repository directive's cached paginator, so the next
      // fetch rebuilds it through the spied `paginate` and reads the mock instead.
      fixture.componentRef.setInput('limit', RECORDS_PER_PAGE);
      await component.refresh(true);
      fixture.detectChanges();
    });

    it('renders a truncated numbered window around the current page', () => {
      expect(component.pages()).toBe(PAGE_COUNT);
      const entries = Array.from(
        (fixture.nativeElement.querySelector('.dcf-list-pager .dcf-pagination') as HTMLElement).children
      ).map((el) => el.textContent?.trim());
      // first child is the previous nav entry (icon only), then the numbered window
      // (the pagination zero-pads its page labels)
      expect(Number(entries[1])).toBe(1);
      expect(entries).toContain('...');
      expect(entries.some((entry) => Number(entry) === PAGE_COUNT)).toBe(true);
    });

    it('jumps between non-adjacent pages, fetching only the pages actually requested', async () => {
      paginator.calls = [];
      // From page 1 the truncated window renders [1, 2, …, 10]; page 9 only becomes a rendered
      // button after landing on page 10. The skipped pages 2..8 are never fetched.
      await clickPage(PAGE_COUNT);
      expect(component.items().map((item) => item['uid'])).toEqual([`${PAGE_COUNT}-a`, `${PAGE_COUNT}-b`]);

      await clickPage(9);
      expect(component.items().map((item) => item['uid'])).toEqual(['9-a', '9-b']);

      await clickPage(1);
      expect(component.items().map((item) => item['uid'])).toEqual(['1-a', '1-b']);

      expect(paginator.calls).toEqual([PAGE_COUNT, 9, 1]);
    });

    it('does not refetch when navigating out of bounds', async () => {
      await clickPage(PAGE_COUNT);
      paginator.calls = [];

      (control('next') as HTMLElement).click();
      await settle(PAGE_COUNT);
      expect(paginator.calls).toEqual([]);

      await clickPage(1);
      paginator.calls = [];
      (control('previous') as HTMLElement).click();
      await settle(1);
      expect(paginator.calls).toEqual([]);
    });
  });

  describe('with a bookmark/cursor paginator', () => {
    let paginator: MockBookmarkPaginator;

    beforeEach(async () => {
      await createList();
      paginator = buildBookmarkPaginator();
      vi.spyOn(component as unknown as { paginate: () => Promise<unknown> }, 'paginate').mockResolvedValue(paginator);
      // Same cache-invalidation trick as the normal paginator describe: the limit change forces
      // the next fetch to rebuild the paginator through the spied `paginate`.
      fixture.componentRef.setInput('limit', RECORDS_PER_PAGE);
      await component.refresh(true);
      fixture.detectChanges();
    });

    it('latches cursor mode: no numbered buttons, only the forward control', () => {
      expect(component['bookMarkPagination']()).toBe(true);
      expect(fixture.nativeElement.querySelectorAll('.dcf-list-pager-page').length).toBe(0);
      expect(control('next')).toBeTruthy();
      expect(isDisabled(control('next'))).toBe(false);
    });

    it('walks forward page by page and disables the control on the last page', async () => {
      for (let page = 2; page <= PAGE_COUNT; page++) {
        (control('next') as HTMLElement).click();
        await settle(page);
        expect(component.items().map((item) => item['uid'])).toEqual([`${page}-a`, `${page}-b`]);
      }
      expect(isDisabled(control('next'))).toBe(true);
      // Cursor mode never supports going backwards: with an exhausted bookmark the previous
      // entry renders hidden (the extended pagination contract covers both '' and 'nil').
      expect(control('previous')?.classList.contains('dcf-hidden')).toBe(true);
    });

    it('never refetches past the last page', async () => {
      for (let page = 2; page <= PAGE_COUNT; page++) {
        (control('next') as HTMLElement).click();
        await settle(page);
      }
      paginator.calls = [];

      (control('next') as HTMLElement).click();
      await settle(PAGE_COUNT);
      expect(paginator.calls).toEqual([]);
    });
  });

  describe('theme contract', () => {
    /**
     * @description Queries the always-rendered list root element.
     * @summary Fails when the root is missing (it renders in every state) or when more than one
     * element carries the slot class.
     * @return {HTMLElement} The single `.dcf-list-component` element.
     */
    function rootEl(): HTMLElement {
      const roots = fixture.nativeElement.querySelectorAll('.dcf-list-component');
      expect(roots.length, 'expected exactly one .dcf-list-component element (the always-rendered root)').toBe(1);
      return roots[0] as HTMLElement;
    }

    /**
     * @description Asserts the exact rendered class list of the list root.
     * @param {string[]} expected - The class tokens the root must carry.
     */
    function expectRootClasses(expected: string[]): void {
      expect(Array.from(rootEl().classList).sort()).toEqual([...expected].sort());
    }

    /**
     * @description Mounts the list over the empty fixture and waits for the empty block.
     * @param {string} [className] - Optional caller classes applied through `setInput`.
     * @return {Promise<void>} Resolves when `[data-testid="list-empty"]` rendered.
     */
    async function createEmptyList(className?: string): Promise<void> {
      fixture = TestBed.createComponent(DcfListComponent<ListComponentFixtureModel>);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('model', new EmptyListFixtureModel({ name: 'context' }));
      if (className) {
        fixture.componentRef.setInput('className', className);
      }
      fixture.detectChanges();
      await vi.waitFor(() => expect(fixture.nativeElement.querySelector('[data-testid="list-empty"]')).toBeTruthy());
    }

    /** @description Flags the empty list into the skeleton state after its fetch settled. */
    function showSkeleton(): void {
      fixture.componentRef.setInput('refreshing', true);
      fixture.detectChanges();
      expect(rootEl().querySelector('ion-item ion-skeleton-text')).toBeTruthy();
    }

    it('publishes the root slot', () => {
      expect(ListComponentClass).toBe('dcf-list-component');
    });

    it('applies the root class in the rows state and keeps the rows wrapper hook', async () => {
      await createList({ className: 'custom-list' });
      // Angular's string `[class]` binding applies the tokens right to left, so the DOM order is
      // reversed; the contract is the resolved class string plus exactly these rendered classes.
      expect(component.elementClass).toBe(`${ListComponentClass} custom-list`);
      expectRootClasses([ListComponentClass, 'custom-list']);
      expect(rootEl().querySelector('ion-list')).toBeTruthy();
      const rowsWrapper = fixture.nativeElement.querySelector('.dcf-list-rows') as HTMLElement;
      expect(rowsWrapper).toBeTruthy();
      expect(rowsWrapper.classList.contains(ListComponentClass)).toBe(false);

      await createList();
      expectRootClasses([ListComponentClass]);
    });

    it('keeps the root class while the list is empty', async () => {
      await createEmptyList();
      expect(rootEl().contains(fixture.nativeElement.querySelector('[data-testid="list-empty"]'))).toBe(true);
      expectRootClasses([ListComponentClass]);

      await createEmptyList('custom-list');
      expectRootClasses([ListComponentClass, 'custom-list']);
    });

    it('keeps the root class while loading the skeleton', async () => {
      await createEmptyList();
      showSkeleton();
      expectRootClasses([ListComponentClass]);

      await createEmptyList('custom-list');
      showSkeleton();
      expectRootClasses([ListComponentClass, 'custom-list']);
    });

    it('renders the refresher inside the root', async () => {
      await createList();
      expect(component.showRefresher()).toBe(true);
      expect(rootEl().querySelector('ion-refresher')).toBeTruthy();
    });
  });

  it('DcfListComponent theme input overrides every theme slot one level deep', () => {
    const read = (): Record<string, unknown> =>
      (component as unknown as { resolvedTheme: () => Record<string, unknown> }).resolvedTheme();
    expect(typeof (component as unknown as { theme: unknown }).theme).toBe('function');
    const defaults = read();
    const leaves: string[][] = [];
    const walk = (value: unknown, path: string[]): void => {
      if (typeof value === 'string') {
        leaves.push(path);
        return;
      }
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [key, child] of Object.entries(value)) walk(child, [...path, key]);
      }
    };
    walk(defaults, []);
    expect(leaves.length).toBeGreaterThan(0);
    const valueAt = (source: unknown, path: string[]): unknown =>
      path.reduce<unknown>((acc, key) => (acc as Record<string, unknown>)[key], source);
    for (const path of leaves) {
      const override: Record<string, unknown> = {};
      let cursor = override;
      path.forEach((key, index) => {
        if (index === path.length - 1) {
          cursor[key] = 'theme-probe-slot';
        } else {
          cursor[key] = {};
          cursor = cursor[key] as Record<string, unknown>;
        }
      });
      fixture.componentRef.setInput('theme', override);
      fixture.detectChanges();
      expect(valueAt(read(), path), path.join('.')).toBe('theme-probe-slot');
      for (const other of leaves.filter((p) => p.join('.') !== path.join('.') && !(path.length > 2 && p.slice(0, 2).join('.') === path.slice(0, 2).join('.')))) {
        expect(valueAt(read(), other), `sibling ${other.join('.')}`).toBe(valueAt(defaults, other));
      }
    }
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(read()).toEqual(defaults);
  });
})
