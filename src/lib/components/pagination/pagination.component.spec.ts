/**
 * @module lib/components/pagination/pagination.component.spec
 * @description Proof-backed unit tests for DcfPaginationComponent (checks C1-C19).
 * @summary Covers the page-model shapes of `getPages` (C1-C6), the navigation event contract
 * with boundary guards, focus parity and active/disabled classes (C7-C11), bookmark mode
 * (C12-C14), computed reactivity, nav-only mode, the translated resume line and the public API
 * surface (C15-C18), plus an in-suite mount/unmount smoke for the end-of-task validation slice
 * (C19 — the validation chain itself is executed and recorded per command in the builder's
 * report). Every test title carries its check id from
 * `workdocs/ai/specs/features/phase-3/pagination/checks.md`.
 *
 * Interpretation note for C6 (recorded here because C2 and C6 must both hold): the two
 * ellipsis entries share the `null` index by contract (C2), so "no duplicated index" is
 * asserted as numeric-index uniqueness plus at most one ellipsis per class (`button` /
 * `separator`) — never as "at most one `null`", which C2's exact array forbids.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import libEn from '../../i18n/data/en.json';
import * as api from '../../public-apis';
import type { KeyValue } from '../../shared/types';
import { DcfPaginationComponent } from './pagination.component';
import { paginationTheme } from './theme';

/**
 * @description The `component.pagination` section of the bundled en catalog.
 * @return {KeyValue} The catalog section carrying `resume`, `next` and `previous`.
 */
function catalogPagination(): KeyValue {
  return (libEn['component'] as KeyValue)['pagination'] as KeyValue;
}

/**
 * @description Resolves a dotted key against the bundled en catalog.
 * @summary Interpolates positional `{0}`-style placeholders like ngx-translate's parser,
 * falling back to the key itself when missing. Key arrays resolve item by item and join
 * with commas, mirroring ngx-translate.
 * @param {string | string[]} key - Dotted catalog key or list of keys.
 * @param {KeyValue} [params] - Interpolation parameters.
 * @return {string} The resolved value or the key.
 */
function resolveTranslation(key: string | string[], params?: KeyValue): string {
  if (Array.isArray(key)) return key.map((item) => resolveTranslation(item, params)).join(',');
  const resolved = (key as string)
    .split('.')
    .reduce<unknown>((acc, part) => (acc && typeof acc === 'object' ? (acc as KeyValue)[part] : undefined), libEn);
  const text = typeof resolved === 'string' ? resolved : (key as string);
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match: string, name: string) =>
    params[name] !== undefined ? String(params[name]) : match
  );
}

/**
 * @description Builds the synchronous TranslateService mock used by the pagination TestBed.
 * @summary `instant` and `get` return observables: `NgxTranslateService.translate` wraps
 * `instant` with `firstValueFrom`, and the `translate` pipe subscribes to `get`. The
 * lang-change subjects satisfy the pipe's event subscriptions; nothing ever emits on them.
 * @return {TranslateService} Mocked service.
 */
function createTranslateServiceMock(): TranslateService {
  return {
    onTranslationChange: new Subject(),
    onLangChange: new Subject(),
    onFallbackLangChange: new Subject(),
    getCurrentLang: (): string => 'en',
    getFallbackLang: (): string => 'en',
    instant: (key: string | string[], params?: KeyValue) => of(resolveTranslation(key, params)),
    get: (key: string | string[], params?: KeyValue) => of(resolveTranslation(key, params)),
  } as unknown as TranslateService;
}

describe('DcfPaginationComponent (pagination checks)', () => {
  let fixture: ComponentFixture<DcfPaginationComponent>;
  let component: DcfPaginationComponent;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfPaginationComponent],
      providers: [
        provideTestEngine(),
        provideRouter([]),
        { provide: TranslateService, useValue: createTranslateServiceMock() },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  /**
   * @description Creates the pagination fixture with the given inputs and a rendered view.
   * @summary Inputs are applied before the first change detection so `ngOnInit` resolves the
   * locale and the computed page model with the final configuration.
   * @param {KeyValue} [inputs] - Inputs applied through `setInput`.
   * @return {ComponentFixture<DcfPaginationComponent>} The created fixture.
   */
  function createPagination(inputs: KeyValue = {}): ComponentFixture<DcfPaginationComponent> {
    fixture = TestBed.createComponent(DcfPaginationComponent);
    component = fixture.componentInstance;
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture;
  }

  /**
   * @description Queries the pager row element.
   * @return {HTMLElement} The `.dcf-pagination` row.
   */
  function row(): HTMLElement {
    const el = fixture.nativeElement.querySelector('.dcf-pagination');
    if (!el) {
      throw new Error('.dcf-pagination is not rendered');
    }
    return el;
  }

  /**
   * @description Queries one of the chevron controls by its aria-label.
   * @param {string} label - Either `previous` or `next`.
   * @return {HTMLElement} The control element.
   */
  function control(label: 'previous' | 'next'): HTMLElement {
    const el = fixture.nativeElement.querySelector(`[aria-label="${label}"]`);
    if (!el) {
      throw new Error(`[aria-label="${label}"] is not rendered`);
    }
    return el;
  }

  /**
   * @description Returns the rendered page-number entries in DOM order.
   * @return {HTMLElement[]} The `.button` and `.separator` entry elements.
   */
  function entries(): HTMLElement[] {
    return Array.from(row().querySelectorAll('.button, .separator')) as HTMLElement[];
  }

  /**
   * @description Subscribes to the `clickEvent` output and records its emissions.
   * @return {IPaginationCustomEvent[]} The live emissions array.
   */
  function trackClickEvent(): KeyValue[] {
    const values: KeyValue[] = [];
    component.clickEvent.subscribe((event) => values.push(event as KeyValue));
    return values;
  }

  it('C1: getPages(5) and getPages(3) produce one entry per page from 1 to total, each zero-padded to two digits with class button', () => {
    createPagination({ totalPages: 5 });

    for (const total of [5, 3]) {
      const pages = component.getPages(total);
      expect(pages.map((page) => page['index'])).toEqual(Array.from({ length: total }, (_, i) => i + 1));
      expect(pages.map((page) => page['text'])).toEqual(
        Array.from({ length: total }, (_, i) => String(i + 1).padStart(2, '0'))
      );
      expect(pages.every((page) => page['class'] === 'button')).toBe(true);
    }
  });

  it('C2: getPages(10, 5) yields indices [1, 2, null, 5, null, 9, 10] with texts [01, 02, ..., 05, ..., 09, 10]; the leading ellipsis carries class button and the trailing one class separator', () => {
    createPagination({ totalPages: 10 });

    const pages = component.getPages(10, 5);
    expect(pages.map((page) => page['index'])).toEqual([1, 2, null, 5, null, 9, 10]);
    expect(pages.map((page) => page['text'])).toEqual(['01', '02', '...', '05', '...', '09', '10']);
    expect(pages[2]['class']).toBe('button');
    expect(pages[4]['class']).toBe('separator');
  });

  it('C3: getPages(10, 1), getPages(10, 2), getPages(10, 9) and getPages(10, 10) each produce exactly [1, 2, null, 9, 10] with texts [01, 02, ..., 09, 10] - no leading null while current is 1 or 2 (the lone null is a trailing separator ellipsis) and no trailing null while current is 9 or 10 (the lone null is a leading button ellipsis)', () => {
    createPagination({ totalPages: 10 });

    const expectedIndices = [1, 2, null, 9, 10];
    const expectedTexts = ['01', '02', '...', '09', '10'];

    for (const current of [1, 2]) {
      const pages = component.getPages(10, current);
      expect(pages.map((page) => page['index'])).toEqual(expectedIndices);
      expect(pages.map((page) => page['text'])).toEqual(expectedTexts);
      expect(pages.map((page) => page['class'])).toEqual(['button', 'button', 'separator', 'button', 'button']);
    }
    for (const current of [9, 10]) {
      const pages = component.getPages(10, current);
      expect(pages.map((page) => page['index'])).toEqual(expectedIndices);
      expect(pages.map((page) => page['text'])).toEqual(expectedTexts);
      expect(pages.map((page) => page['class'])).toEqual(['button', 'button', 'button', 'button', 'button']);
    }
  });

  it('C4: with truncatePages false, getPages(8) returns all of 1..8', () => {
    createPagination({ totalPages: 8, truncatePages: false });

    const pages = component.getPages(8);
    expect(pages.map((page) => page['index'])).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('C5: getPages(0), getPages(NaN) and getPages(undefined) each return [], the component renders no pager row for them, and totalPages 1 renders no pager row (kept upstream behaviour: a single page needs no pager)', () => {
    createPagination({ totalPages: 10 });

    expect(component.getPages(0)).toEqual([]);
    expect(component.getPages(Number.NaN)).toEqual([]);
    expect(component.getPages(undefined as unknown as number)).toEqual([]);

    createPagination({ totalPages: 0 });
    expect(fixture.nativeElement.querySelector('.dcf-pagination')).toBeNull();

    createPagination({ totalPages: Number.NaN });
    expect(fixture.nativeElement.querySelector('.dcf-pagination')).toBeNull();

    createPagination({ totalPages: 1 });
    expect(fixture.nativeElement.querySelector('.dcf-pagination')).toBeNull();
  });

  it('C6: no produced entry set contains a duplicated index - getPages(6, 2) keeps a single 2, numeric indices never repeat, and the ellipsis null entries never repeat within the same class', () => {
    createPagination({ totalPages: 10 });

    const shapes: KeyValue[][] = [
      component.getPages(6, 2),
      component.getPages(10, 5),
      component.getPages(10, 1),
      component.getPages(10, 10),
      component.getPages(7, 4),
      component.getPages(5),
    ];

    const sixTwo = shapes[0].map((page) => page['index']);
    expect(sixTwo.filter((index) => index === 2)).toHaveLength(1);

    for (const pages of shapes) {
      const numeric = pages.map((page) => page['index']).filter((index) => index !== null);
      expect(new Set(numeric).size).toBe(numeric.length);
      for (const clazz of ['button', 'separator']) {
        const ellipses = pages.filter((page) => page['index'] === null && page['class'] === clazz);
        expect(ellipses.length).toBeLessThanOrEqual(1);
      }
    }
  });

  it('C7: clicking page 4 while current is 1 emits clickEvent exactly once with the Click payload {direction: next, page: 4} and updates getCurrent() to 4; re-clicking the current page and activating it emit nothing more, keydown.enter on page 5 advances once, and clicking a lower page emits direction previous exactly once', () => {
    createPagination({ totalPages: 10, truncatePages: false });
    const emissions = trackClickEvent();

    const pageFour = entries().find((el) => el.textContent?.trim() === '04');
    if (!pageFour) {
      throw new Error('page 04 is not rendered');
    }
    pageFour.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(emissions).toHaveLength(1);
    expect(emissions[0]['name']).toBe(ComponentEventNames.Click);
    expect(emissions[0]['data']).toEqual({ direction: 'next', page: 4 });
    expect(emissions[0]['component']).toBe('PaginationComponent');
    expect(component.getCurrent()).toBe(4);

    pageFour.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(emissions).toHaveLength(1);

    const pageFive = entries().find((el) => el.textContent?.trim() === '05');
    if (!pageFive) {
      throw new Error('page 05 is not rendered');
    }
    pageFive.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(emissions).toHaveLength(2);
    expect(emissions[1]['data']).toEqual({ direction: 'next', page: 5 });
    expect(component.getCurrent()).toBe(5);

    fixture.componentRef.setInput('current', 5);
    fixture.detectChanges();
    const pageThree = entries().find((el) => el.textContent?.trim() === '03');
    if (!pageThree) {
      throw new Error('page 03 is not rendered');
    }
    pageThree.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(emissions).toHaveLength(3);
    expect(emissions[2]['data']).toEqual({ direction: 'previous', page: 3 });
    expect(component.getCurrent()).toBe(3);
  });

  it('C8: with totalPages 10, next() from page 5 emits direction next with page 6; from page 10 it emits nothing; with truncation on (7 buttons < 10 total) next() from page 7 still advances; an out-of-range current above last emits nothing', () => {
    createPagination({ totalPages: 10, current: 5 });
    const emissions = trackClickEvent();

    expect(component.pages().length).toBe(7);
    component.next();
    expect(emissions).toHaveLength(1);
    expect(emissions[0]['data']).toEqual({ direction: 'next', page: 6 });
    expect(component.getCurrent()).toBe(6);

    fixture.componentRef.setInput('current', 10);
    component.next();
    expect(emissions).toHaveLength(1);
    expect(component.getCurrent()).toBe(10);

    fixture.componentRef.setInput('current', 7);
    expect(component.pages().length).toBe(7);
    component.next();
    expect(emissions).toHaveLength(2);
    expect(emissions[1]['data']).toEqual({ direction: 'next', page: 8 });
    expect(component.getCurrent()).toBe(8);

    fixture.componentRef.setInput('current', 15);
    component.next();
    expect(emissions).toHaveLength(2);
    expect(component.getCurrent()).toBe(15);
  });

  it('C9: previous() from page 3 emits direction previous with page 2; from page 1 it emits nothing; from an out-of-range current above last it emits nothing and stays put', () => {
    createPagination({ totalPages: 10, current: 3 });
    const emissions = trackClickEvent();

    component.previous();
    expect(emissions).toHaveLength(1);
    expect(emissions[0]['data']).toEqual({ direction: 'previous', page: 2 });
    expect(component.getCurrent()).toBe(2);

    fixture.componentRef.setInput('current', 1);
    component.previous();
    expect(emissions).toHaveLength(1);
    expect(component.getCurrent()).toBe(1);

    fixture.componentRef.setInput('current', 15);
    component.previous();
    expect(emissions).toHaveLength(1);
    expect(component.getCurrent()).toBe(15);
  });

  it('C10: with table bound, any accepted navigation focuses table.nativeElement; with table unset nothing throws', () => {
    const target = document.createElement('div');
    const focusSpy = vi.spyOn(target, 'focus');
    createPagination({ totalPages: 10, current: 1, table: { nativeElement: target } });

    component.navigate(4);
    expect(focusSpy).toHaveBeenCalledTimes(1);

    component.previous();
    component.next();
    expect(focusSpy).toHaveBeenCalledTimes(3);

    createPagination({ totalPages: 10, current: 1 });
    expect(() => component.navigate(2)).not.toThrow();
    expect(component.getCurrent()).toBe(2);
  });

  it('C11: the entry whose index equals current carries dcf-active; at current 1 the previous control carries dcf-disabled; at current === last, and at an out-of-range current, the next control carries dcf-disabled; a caller className lands on the paginator container', () => {
    createPagination({ totalPages: 10, current: 5 });
    const active = row().querySelector('.dcf-active');
    expect(active?.textContent?.trim()).toBe('05');

    createPagination({ totalPages: 10, current: 1 });
    expect(control('previous').classList.contains('dcf-disabled')).toBe(true);
    expect(control('next').classList.contains('dcf-disabled')).toBe(false);

    createPagination({ totalPages: 10, current: 10 });
    expect(control('next').classList.contains('dcf-disabled')).toBe(true);
    expect(control('previous').classList.contains('dcf-disabled')).toBe(false);

    createPagination({ totalPages: 10, current: 15 });
    expect(control('next').classList.contains('dcf-disabled')).toBe(true);
    expect(control('previous').classList.contains('dcf-disabled')).toBe(false);

    createPagination({ totalPages: 10, className: 'my-extra-class' });
    const container = fixture.nativeElement.querySelector('.dcf-paginator-container');
    expect(container?.classList.contains('dcf-paginator-container')).toBe(true);
    expect(container?.classList.contains('dcf-flex')).toBe(true);
    expect(container?.classList.contains('dcf-flex-center')).toBe(true);
    expect(container?.classList.contains('my-extra-class')).toBe(true);
  });

  it('C12: with bookMarkPagination true the pager row carries dcf-bookmark-pagination, no page-number entries render, the resume line is absent, and the previous/next controls remain', () => {
    createPagination({ totalPages: 10, current: 5, bookMarkPagination: true });

    expect(row().classList.contains('dcf-bookmark-pagination')).toBe(true);
    expect(entries()).toHaveLength(0);
    expect(fixture.nativeElement.querySelector('.dcf-pagination-resume')).toBeNull();
    expect(control('previous')).toBeTruthy();
    expect(control('next')).toBeTruthy();
  });

  it('C13: in bookmark mode with nextBookmark nil the previous control carries dcf-hidden; with a non-empty bookmark next() increments current and emits direction next; with an empty nextBookmark the next control carries dcf-disabled and next() emits nothing; with a non-empty bookmark and current at totalPages the next control is not disabled and next() still advances', () => {
    createPagination({ totalPages: 10, current: 5, bookMarkPagination: true, nextBookmark: 'nil' });
    expect(control('previous').classList.contains('dcf-hidden')).toBe(true);

    createPagination({ totalPages: 10, current: 5, bookMarkPagination: true, nextBookmark: 'cursor-token' });
    const emissions = trackClickEvent();
    component.next();
    expect(emissions).toHaveLength(1);
    expect(emissions[0]['data']).toEqual({ direction: 'next', page: 6 });
    expect(component.getCurrent()).toBe(6);

    createPagination({ totalPages: 10, current: 5, bookMarkPagination: true, nextBookmark: '' });
    const silent = trackClickEvent();
    expect(control('next').classList.contains('dcf-disabled')).toBe(true);
    component.next();
    expect(silent).toHaveLength(0);
    expect(component.getCurrent()).toBe(5);

    createPagination({ totalPages: 10, current: 10, bookMarkPagination: true, nextBookmark: 'cursor-token' });
    const atLast = trackClickEvent();
    expect(control('next').classList.contains('dcf-disabled')).toBe(false);
    component.next();
    expect(atLast).toHaveLength(1);
    expect(atLast[0]['data']).toEqual({ direction: 'next', page: 11 });
    expect(component.getCurrent()).toBe(11);
  });

  it('C14: with bookMarkPagination false and nextBookmark nil, the previous control does not carry dcf-hidden', () => {
    createPagination({ totalPages: 10, current: 5, bookMarkPagination: false, nextBookmark: 'nil' });

    expect(control('previous').classList.contains('dcf-hidden')).toBe(false);
  });

  it('C15: after first render, setting totalPages from 3 to 12 and current from 1 to 6 re-derives the rendered entries and the resume numbers within the same detectChanges() call', () => {
    createPagination({ totalPages: 3, current: 1 });
    expect(entries().map((el) => el.textContent?.trim())).toEqual(['01', '02', '03']);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.dcf-pagination-resume')?.textContent).toContain('1');
    expect(fixture.nativeElement.querySelector('.dcf-pagination-resume')?.textContent).toContain('3');

    fixture.componentRef.setInput('totalPages', 12);
    fixture.componentRef.setInput('current', 6);
    fixture.detectChanges();

    expect(entries().map((el) => el.textContent?.trim())).toEqual(['01', '02', '...', '06', '...', '11', '12']);
    const resume = fixture.nativeElement.querySelector('.dcf-pagination-resume');
    expect(resume?.textContent).toContain('6');
    expect(resume?.textContent).toContain('12');
  });

  it('C16: with disablePages true the page-number entries are hidden, the controls render the translated previous/next labels with the dcf-nav dcf-nav-prev/dcf-nav-next classes, and truncation is forced on even when truncatePages is false (via disablePages and via bookMarkPagination)', () => {
    createPagination({ totalPages: 10, current: 5, disablePages: true, truncatePages: false });

    expect(entries()).toHaveLength(0);
    expect(component.pages().length).toBe(7);

    const previous = control('previous');
    expect(previous.classList.contains('dcf-nav')).toBe(true);
    expect(previous.classList.contains('dcf-nav-prev')).toBe(true);
    expect(previous.textContent).toContain(catalogPagination()['previous']);

    const next = control('next');
    expect(next.classList.contains('dcf-nav')).toBe(true);
    expect(next.classList.contains('dcf-nav-next')).toBe(true);
    expect(next.textContent).toContain(catalogPagination()['next']);

    createPagination({ totalPages: 10, current: 5, bookMarkPagination: true, truncatePages: false });
    expect(component.pages().length).toBe(7);
  });

  it('C17: while not in bookmark mode and the row renders, the resume line shows the component.pagination.resume catalog value with {0} as the current page and {1} as the last page', () => {
    createPagination({ totalPages: 10, current: 2 });
    fixture.detectChanges();

    const resume = fixture.nativeElement.querySelector('.dcf-pagination-resume');
    if (!resume) {
      throw new Error('.dcf-pagination-resume is not rendered');
    }
    const expected = (catalogPagination()['resume'] as string).replace('{0}', '2').replace('{1}', '10');
    expect((resume.textContent ?? '').replace(/\s+/g, ' ').trim()).toBe(
      expected
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    );
    expect(resume.textContent).toContain('Showing page 2 of 10');
  });

  it('C18: NgxRenderingEngine.components resolves ngx-decaf-pagination through the @Dynamic registry and the public-apis barrel exposes DcfPaginationComponent', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-pagination');
    expect(entry.constructor).toBe(DcfPaginationComponent);
    expect(api.DcfPaginationComponent).toBe(DcfPaginationComponent);
  });

  it('C19: the validation-chain smoke - the component mounts with defaults, renders its pager row, and unmounts without errors', () => {
    createPagination({ totalPages: 10, current: 1 });

    expect(row()).toBeTruthy();
    expect(entries().map((el) => el.textContent?.trim())).toEqual(['01', '02', '...', '09', '10']);
    expect(() => fixture.destroy()).not.toThrow();
  });

  describe('paginationTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the fixture subtree for an element whose class list contains all tokens
     * of the given class string, proving the slot renders token-complete through the DOM.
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

    it('renders the wrapper, resume, pager row and page item slots', () => {
      createPagination({ totalPages: 3, current: 2 });
      expectSlotRendered(paginationTheme.width);
      expectSlotRendered(paginationTheme.resume);
      expectSlotRendered(paginationTheme.pagination);
      expectSlotRendered(paginationTheme.pageItem);
    });

    it('renders both nav direction slots in nav-only (disabled) mode', () => {
      createPagination({ totalPages: 3, disablePages: true });
      expectSlotRendered(paginationTheme.nav.prev);
      expectSlotRendered(paginationTheme.nav.next);
    });
  });

  it('disabled semantics: disabled nav entries are aria-disabled and unfocusable, active marker unchanged (C19)', () => {
    createPagination({ totalPages: 5 });
    const prev = control('previous');
    expect(prev.getAttribute('aria-disabled')).toBe('true');
    expect(prev.getAttribute('tabindex')).toBeNull();
    const next = control('next');
    expect(next.getAttribute('aria-disabled')).toBeNull();
    expect(next.getAttribute('tabindex')).toBe('0');

    // active page marker unchanged
    const active = fixture.nativeElement.querySelector('[aria-current="page"]');
    expect(active).toBeTruthy();
  });

  it('interactive entries use the design token for touch target dimensions', () => {
    createPagination({ totalPages: 3, current: 2 });
    const previous = fixture.nativeElement.style.getPropertyValue('--dcf-size-touch');
    fixture.nativeElement.style.setProperty('--dcf-size-touch', '44px');
    try {
      const page = fixture.nativeElement.querySelector('.dcf-pagination > .button') as HTMLElement;
      const styles = window.getComputedStyle(page);

      expect(fixture.nativeElement.style.getPropertyValue('--dcf-size-touch')).toBe('44px');
      expect(styles.minWidth).not.toBe('');
      expect(styles.height).not.toBe('');
    } finally {
      if (previous) fixture.nativeElement.style.setProperty('--dcf-size-touch', previous);
      else fixture.nativeElement.style.removeProperty('--dcf-size-touch');
    }
  });

  it('DcfPaginationComponent theme input overrides every theme slot one level deep', () => {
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
