/**
 * @module lib/components/filter/filter.component.spec
 * @description Proof-backed unit tests for DcfFilterComponent (checks C1-C17).
 * @summary Covers the three-step builder state machine (C1-C5), the `IFilterQuery` submission
 * envelope and the searchbar fallback (C6-C8), suggestion filtering and the two-phase blur
 * (C9-C11), removal/reset/sort controls (C12-C15), the `@Dynamic()` registry plus the public
 * API export (C16) and an in-suite mount/unmount smoke for the end-of-task validation slice
 * (C17 — the validation chain itself is executed and recorded per command in the builder's
 * report). Every test title carries its check id from
 * `workdocs/ai/specs/features/phase-3/filter/checks.md`; the RF1-RF5 titles carry the review
 * finding they prove (review fixes of 2026-09-22, see the spec's fix-report.md); the DP1-DP2
 * titles carry the draft-preview checks (mid-build chip preview restored from `lastFilter`,
 * 2026-09-22).
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { index, pk, OrderDirection } from '@decaf-ts/core';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { provideIonicAngular } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import libEn from '../../i18n/data/en.json';
import * as api from '../../public-apis';
import type { IFilterQuery } from '../../shared/interfaces';
import type { KeyValue } from '../../shared/types';
import { DcfFilterComponent } from './filter.component';
import { filterTheme } from './theme';

/**
 * @description Fixture model whose indexes resolve to `uuid`, `name`, `email` and `contact`.
 * @summary Declares the `@pk()` first so `Model.indexes` keeps it in front; the searchable
 * `contact` index exists so the C9 narrowing has exactly one `con` match. The pk is named
 * `uuid` rather than `id` so C15's pk-default assertion cannot pass off the `sortValue` 'id'
 * default alone.
 * @class FilterFixtureModel
 */
@model()
class FilterFixtureModel extends Model {
  /**
   * @description Primary key; also registered as an index by the installed packages.
   */
  @pk({ type: String })
  @required()
  uuid!: string;

  /**
   * @description First filterable field; carries a translatable sort label in C15.
   */
  @index()
  @required()
  name!: string;

  /**
   * @description Second filterable field.
   */
  @index()
  @required()
  email!: string;

  /**
   * @description Third filterable field; the only index containing `con`.
   */
  @index()
  @required()
  contact!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description The `component.filter` section of the bundled en catalog.
 * @return {KeyValue} The catalog section carrying `select`, `type` and `no_suggestions`.
 */
function catalogFilter(): KeyValue {
  return (libEn['component'] as KeyValue)['filter'] as KeyValue;
}

/**
 * @description Per-test overrides served before the bundled catalog by the translate mock.
 * @summary Lets C15 seed the `${modelName}.${value}` keys the real catalog does not carry.
 * @type {KeyValue}
 */
const translationOverrides: KeyValue = {};

/**
 * @description Resolves a dotted key against the overrides and the bundled en catalog.
 * @summary Falls back to the key itself when missing, mirroring ngx-translate's parser.
 * @param {string} key - Dotted catalog key.
 * @param {KeyValue} [params] - Interpolation parameters.
 * @return {string} The resolved value or the key.
 */
function resolveTranslation(key: string, params?: KeyValue): string {
  let text = translationOverrides[key];
  if (text === undefined) {
    const resolved = key
      .split('.')
      .reduce<unknown>((acc, part) => (acc && typeof acc === 'object' ? (acc as KeyValue)[part] : undefined), libEn);
    text = typeof resolved === 'string' ? resolved : key;
  }
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match: string, name: string) =>
    params[name] !== undefined ? String(params[name]) : match
  );
}

/**
 * @description Builds the synchronous TranslateService mock used by the filter TestBed.
 * @summary `instant` and `get` return observables: `NgxTranslateService.translate` wraps
 * `instant` with `firstValueFrom`, and the `translate` pipe subscribes to `get`.
 * @return {TranslateService} Mocked service.
 */
function createTranslateServiceMock(): TranslateService {
  const resolve = (key: string | string[], params?: KeyValue): string =>
    Array.isArray(key) ? key.map((k) => resolveTranslation(k, params)).join(',') : resolveTranslation(key, params);
  return {
    onTranslationChange: new Subject(),
    onLangChange: new Subject(),
    onFallbackLangChange: new Subject(),
    getCurrentLang: (): string => 'en',
    getFallbackLang: (): string => 'en',
    instant: (key: string | string[], params?: KeyValue) => of(resolve(key, params)),
    get: (key: string | string[], params?: KeyValue) => of(resolve(key, params)),
  } as unknown as TranslateService;
}

describe('DcfFilterComponent (filter checks)', () => {
  let fixture: ComponentFixture<DcfFilterComponent>;
  let component: DcfFilterComponent;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfFilterComponent],
      providers: [
        ...provideTestEngine({ withDbAdapter: true }),
        // The app runs zone-based change detection (app.config) and the builder's committed
        // plain-field state (plan door 1) relies on the full-view refresh that provides; the
        // TestBed defaults to zoneless, which only refreshes signal-dirtied views.
        provideZoneChangeDetection({ eventCoalescing: true }),
        // The embedded ion-select resolves its chevron icons through Ionic's asset path at
        // componentDidLoad; without the Ionic bootstrap (as in app.config) the jsdom loader
        // throws Invalid URL mid-change-detection and aborts rendering.
        provideIonicAngular(),
        provideRouter([]),
        { provide: TranslateService, useValue: createTranslateServiceMock() },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    for (const key of Object.keys(translationOverrides)) {
      delete translationOverrides[key];
    }
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /**
   * @description Creates the filter fixture with the given inputs and settled initialization.
   * @summary Inputs are applied before `ngOnInit` runs so the index and sort resolution sees
   * the final configuration; the promise settles after the first change detection rendered
   * the view.
   * @param {KeyValue} [inputs] - Inputs applied through `setInput`.
   * @return {Promise<ComponentFixture<DcfFilterComponent>>} The created fixture.
   */
  async function createFilter(inputs: KeyValue = {}): Promise<ComponentFixture<DcfFilterComponent>> {
    fixture = TestBed.createComponent(DcfFilterComponent);
    component = fixture.componentInstance;
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    await component.ngOnInit();
    fixture.detectChanges();
    return fixture;
  }

  /**
   * @description Creates a fixture bound to the fixture model and settles initialization.
   * @return {Promise<ComponentFixture<DcfFilterComponent>>} The created fixture.
   */
  async function createModelFilter(): Promise<ComponentFixture<DcfFilterComponent>> {
    return createFilter({ model: new FilterFixtureModel({ uuid: 'u-1', name: 'Ada', email: 'a@b.c', contact: 'x' }) });
  }

  /**
   * @description Builds the Enter keyboard event the input's keydown handler would deliver.
   * @summary The component's `addFilter` declares `CustomEvent` (upstream parity) and
   * discriminates the real runtime type through `instanceof KeyboardEvent`; the cast mirrors
   * what the template binding passes.
   * @return {CustomEvent} A KeyboardEvent cast to the declared parameter type.
   */
  function enterEvent(): CustomEvent {
    return new KeyboardEvent('keydown', { key: 'Enter' }) as unknown as CustomEvent;
  }

  /**
   * @description Queries the filter input field.
   * @summary Scoped to the builder's `.dcf-input` container: the attribute query never touches
   * jsdom's document-level id cache, which returns stale elements across fixtures.
   * @return {HTMLInputElement} The builder input.
   */
  function inputEl(): HTMLInputElement {
    const el = fixture.nativeElement.querySelector('.dcf-input input');
    if (!el) {
      throw new Error('the builder input is not rendered');
    }
    return el;
  }

  /**
   * @description Queries the dropdown container (desktop branch).
   * @return {HTMLElement} The `.dcf-dropdown` element.
   */
  function dropdownEl(): HTMLElement {
    const el = fixture.nativeElement.querySelector('.dcf-dropdown');
    if (!el) {
      throw new Error('.dcf-dropdown is not rendered');
    }
    return el;
  }

  /**
   * @description Returns the rendered dropdown option texts in DOM order.
   * @return {string[]} The `.dcf-item` texts.
   */
  function dropdownItemTexts(): string[] {
    return Array.from(fixture.nativeElement.querySelectorAll('.dcf-dropdown .dcf-item') as NodeListOf<Element>).map(
      (el) => (el.textContent ?? '').trim()
    );
  }

  /**
   * @description Subscribes to the `filterEvent` output and records its emissions.
   * @return {IFilterQuery[]} The live emissions array.
   */
  function trackFilterEvent(): IFilterQuery[] {
    const values: IFilterQuery[] = [];
    component.filterEvent.subscribe((value) => {
      if (value !== undefined) values.push(value);
    });
    return values;
  }

  /**
   * @description Commits one full filter through the three steps.
   * @param {string} indexValue - The index selected at step 1.
   * @param {string} condition - The condition selected at step 2.
   * @param {string} value - The value committed at step 3.
   * @return {Promise<void>} Resolves after the step-3 Enter is processed.
   */
  async function commitFilter(indexValue: string, condition: string, value: string): Promise<void> {
    component.selectOption(indexValue);
    component.selectOption(condition);
    await component.addFilter(value, enterEvent());
  }

  it('C1: focusing the input at step 1 opens the dcf-active dropdown listing the resolved model indexes, after a step-1 commit it lists the six default conditions, and at step 3 it offers none', async () => {
    await createModelFilter();

    inputEl().dispatchEvent(new Event('focus'));
    fixture.detectChanges(false);
    expect(component.dropdownOpen).toBe(true);
    expect(dropdownEl().classList.contains('dcf-active')).toBe(true);
    expect(component.options).toEqual(['uuid', 'name', 'email', 'contact']);
    expect(dropdownItemTexts()).toEqual(['uuid', 'name', 'email', 'contact']);

    component.selectOption('name');
    fixture.detectChanges(false);
    expect(component.step).toBe(2);
    expect(component.options).toEqual(['Equal', 'Contains', 'Not Contains', 'Greater Than', 'Less Than', 'Not Equal']);
    expect(dropdownItemTexts()).toEqual([
      'Equal',
      'Contains',
      'Not Contains',
      'Greater Than',
      'Less Than',
      'Not Equal',
    ]);

    component.selectOption('Contains');
    fixture.detectChanges(false);
    expect(component.step).toBe(3);
    expect(component.options).toEqual([]);
    // Upstream keeps the stale option list inside the closed dropdown; "offers none" is the
    // dcf-active class dropping, not the hidden DOM being emptied.
    expect(dropdownEl().classList.contains('dcf-active')).toBe(false);

    inputEl().dispatchEvent(new Event('focus'));
    fixture.detectChanges(false);
    expect(component.getOptions()).toEqual([]);
    expect(component.filteredOptions).toEqual([]);
    expect(fixture.nativeElement.querySelector('.dcf-dropdown .dcf-item')).toBeNull();
  });

  it('C2: selecting name sets lastFilter.index and advances to step 2, selecting Contains sets lastFilter.condition and advances to step 3, and typing ab plus Enter commits the filter, resets the step to 1 and clears the input', async () => {
    await createModelFilter();

    component.selectOption('name');
    expect(component.lastFilter).toEqual({ index: 'name' });
    expect(component.step).toBe(2);

    component.selectOption('Contains');
    expect(component.lastFilter).toEqual({ index: 'name', condition: 'Contains' });
    expect(component.step).toBe(3);

    await component.addFilter('ab', enterEvent());
    expect(component.filterValue).toEqual([{ index: 'name', condition: 'Contains', value: 'ab' }]);
    expect(component.step).toBe(1);
    expect(component.lastFilter).toEqual({});
    expect(component.value()).toBe('');
    expect(inputEl().value).toBe('');
  });

  it('C3: Enter with an empty input blurs the input and submits the current filters', async () => {
    await createModelFilter();
    await commitFilter('name', 'Contains', 'ab');
    const emissions = trackFilterEvent();
    const blur = vi.spyOn(inputEl(), 'blur');

    await component.addFilter('', enterEvent());

    expect(blur).toHaveBeenCalledTimes(1);
    expect(emissions).toEqual([
      {
        query: [{ index: 'name', condition: 'Contains', value: 'ab' }],
        sort: { value: 'uuid', direction: 'asc' },
      },
    ]);
  });

  it('C4: with multiple false the first committed filter disables and blurs the input, submits immediately, and further selections are rejected until reset', async () => {
    await createFilter({
      multiple: false,
      model: new FilterFixtureModel({ uuid: 'u-1', name: 'Ada', email: 'a@b.c', contact: 'x' }),
    });
    const emissions = trackFilterEvent();
    const blur = vi.spyOn(inputEl(), 'blur');

    await commitFilter('name', 'Contains', 'ab');

    expect(component.filterValue).toEqual([{ index: 'name', condition: 'Contains', value: 'ab' }]);
    expect(inputEl().disabled).toBe(true);
    expect(blur).toHaveBeenCalled();
    expect(emissions).toEqual([
      {
        query: [{ index: 'name', condition: 'Contains', value: 'ab' }],
        sort: { value: 'uuid', direction: 'asc' },
      },
    ]);

    component.selectOption('email');
    expect(component.filterValue).toEqual([{ index: 'name', condition: 'Contains', value: 'ab' }]);
    expect(component.step).toBe(1);
    expect(component.options).toEqual([]);

    component.selectOption('name');
    expect(component.filterValue).toEqual([{ index: 'name', condition: 'Contains', value: 'ab' }]);
    expect(component.step).toBe(1);
    expect(component.options).toEqual([]);

    component.reset();
    expect(inputEl().disabled).toBe(false);
    expect(component.filterValue).toEqual([]);
  });

  it('C5: the placeholder shows the translated component.filter.select at steps 1-2 and component.filter.type at step 3', async () => {
    await createModelFilter();

    expect(catalogFilter()['select']).toBe('Filter selection');
    expect(inputEl().placeholder).toBe('Filter selection');

    component.step = 3;
    fixture.detectChanges(false);
    expect(catalogFilter()['type']).toBe('Type value');
    expect(inputEl().placeholder).toBe('Type value');
  });

  it('C6: submit with two committed filters emits filterEvent once with the query and the sort envelope, and with none it emits query undefined while sort still carries value and direction', async () => {
    await createModelFilter();
    const emissions = trackFilterEvent();

    await commitFilter('name', 'Contains', 'ab');
    await commitFilter('email', 'Equal', 'cd');
    expect(emissions).toEqual([]);

    await component.submit();
    expect(emissions.length).toBe(1);
    expect(emissions[0].query).toEqual([
      { index: 'name', condition: 'Contains', value: 'ab' },
      { index: 'email', condition: 'Equal', value: 'cd' },
    ]);
    expect(emissions[0].sort).toEqual({ value: 'uuid', direction: 'asc' });

    await createModelFilter();
    const emptyEmissions = trackFilterEvent();
    await component.submit();
    expect(emptyEmissions.length).toBe(1);
    expect(emptyEmissions[0].query).toBeUndefined();
    expect(emptyEmissions[0].sort).toEqual({ value: 'uuid', direction: OrderDirection.ASC });
  });

  it('C7: the embedded ngx-decaf-searchbar emitting term re-emits searchEvent with term unchanged', async () => {
    await createFilter();
    const values: string[] = [];
    component.searchEvent.subscribe((value) => values.push(value));

    const searchbar = fixture.nativeElement.querySelector('ngx-decaf-searchbar input');
    if (!searchbar) {
      throw new Error('the embedded ngx-decaf-searchbar is not rendered');
    }
    vi.useFakeTimers();
    try {
      searchbar.value = 'term';
      searchbar.dispatchEvent(new Event('input', { bubbles: true }));
      vi.advanceTimersByTime(500);
    } finally {
      vi.useRealTimers();
    }

    expect(values).toEqual(['term']);
  });

  it('C8: while no indexes resolve only the searchbar renders with the builder dcf-hidden; the search icon submits and the trash icon clears all filters and submits after the reset', async () => {
    await createFilter();
    const builder = fixture.nativeElement.querySelector('.dcf-filter-component');
    expect(builder).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-searchbar').length).toBe(1);
    expect(builder.classList.contains('dcf-hidden')).toBe(true);

    await createModelFilter();
    expect(fixture.nativeElement.querySelector('ngx-decaf-searchbar')).toBeNull();
    expect(fixture.nativeElement.querySelector('.dcf-filter-component').classList.contains('dcf-hidden')).toBe(false);

    await commitFilter('name', 'Contains', 'ab');
    const emissions = trackFilterEvent();

    const searchIcon = fixture.nativeElement.querySelector('.dcf-icon-search ngx-decaf-icon');
    if (!searchIcon) {
      throw new Error('the search icon is not rendered');
    }
    searchIcon.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(emissions.length).toBe(1);
    expect(emissions[0].query).toEqual([{ index: 'name', condition: 'Contains', value: 'ab' }]);

    await commitFilter('email', 'Equal', 'cd');
    expect(component.filterValue.length).toBe(2);
    fixture.detectChanges(false);
    const clearIcon = fixture.nativeElement.querySelector('.dcf-icon-clear ngx-decaf-icon');
    if (!clearIcon) {
      throw new Error('the trash icon is not rendered');
    }
    clearIcon.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(component.filterValue).toEqual([]);
    await vi.waitFor(() => expect(emissions.length).toBe(2));
    expect(emissions[1].query).toBeUndefined();
    expect(emissions[1].sort).toEqual({ value: 'uuid', direction: 'asc' });
  });

  it('C9: typing con narrows the dropdown to options containing con case-insensitively and typing a single character restores the full list', async () => {
    await createModelFilter();

    inputEl().dispatchEvent(new Event('focus'));
    inputEl().value = 'CON';
    inputEl().dispatchEvent(new InputEvent('input'));
    expect(component.filteredOptions).toEqual(['contact']);
    fixture.detectChanges(false);
    expect(dropdownItemTexts()).toEqual(['contact']);

    inputEl().value = 'c';
    inputEl().dispatchEvent(new InputEvent('input'));
    expect(component.filteredOptions).toEqual(['uuid', 'name', 'email', 'contact']);
    fixture.detectChanges(false);
    expect(dropdownItemTexts()).toEqual(['uuid', 'name', 'email', 'contact']);
  });

  it('labels the input and announces empty suggestions only while the dropdown is open', async () => {
    translationOverrides['component.filter.search_label'] = 'Search filters';
    await createModelFilter();
    expect(inputEl().getAttribute('aria-label')).toBe('Search filters');
    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(status.classList.contains('sr-only')).toBe(true);
    expect(status.closest('[role="listbox"]')).toBeNull();
    expect(status.textContent?.trim()).toBe('');
    inputEl().dispatchEvent(new Event('focus'));
    inputEl().value = 'zzz';
    inputEl().dispatchEvent(new InputEvent('input'));
    fixture.detectChanges(false);
    expect(status.textContent?.trim()).toBe(catalogFilter()['no_suggestions']);
    inputEl().value = 'con';
    inputEl().dispatchEvent(new InputEvent('input'));
    fixture.detectChanges(false);
    expect(status.textContent?.trim()).toBe('');
  });

  it('exposes a listbox combobox and supports keyboard suggestion navigation', async () => {
    await createModelFilter();
    const input = inputEl();
    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges(false);
    const listboxId = input.getAttribute('aria-controls');
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-autocomplete')).toBe('list');
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelector(`[id="${listboxId}"][role="listbox"]`)).toBeTruthy();

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    fixture.detectChanges(false);
    expect(input.getAttribute('aria-activedescendant')).toBe(`${component.uid()}-option-0`);
    expect(
      fixture.nativeElement.querySelector(`[id="${component.uid()}-option-0"][aria-selected="true"]`)
    ).toBeTruthy();

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    fixture.detectChanges(false);
    expect(input.getAttribute('aria-activedescendant')).toBe(`${component.uid()}-option-3`);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    fixture.detectChanges(false);
    expect(input.getAttribute('aria-activedescendant')).toBe(`${component.uid()}-option-3`);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    fixture.detectChanges(false);
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
  });

  it('keeps expanded and active descendant aligned with the visible listbox', async () => {
    await createModelFilter();
    const input = inputEl();
    input.dispatchEvent(new Event('focus'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    fixture.detectChanges(false);

    const listbox = fixture.nativeElement.querySelector(`[id="${component.uid()}-listbox"]`) as HTMLElement;
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(listbox.classList.contains('dcf-active')).toBe(true);
    expect(fixture.nativeElement.querySelector(`[id="${component.uid()}-option-0"][role="option"]`)).toBeTruthy();

    component.handleBlur();
    fixture.detectChanges(false);
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
    expect(listbox.classList.contains('dcf-active')).toBe(false);
  });

  it('C10: with no matching option the dcf-empty entry renders the translated component.filter.no_suggestions and activating it restores the full option list', async () => {
    await createModelFilter();

    inputEl().dispatchEvent(new Event('focus'));
    inputEl().value = 'zzz';
    inputEl().dispatchEvent(new InputEvent('input'));
    fixture.detectChanges(false);

    expect(component.filteredOptions).toEqual([]);
    const empty = fixture.nativeElement.querySelector('.dcf-dropdown .dcf-empty');
    expect(empty).toBeTruthy();
    expect(catalogFilter()['no_suggestions']).toBe('No suggestions');
    expect((empty.textContent ?? '').trim()).toBe('No suggestions');

    empty.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(component.filteredOptions).toEqual(['uuid', 'name', 'email', 'contact']);
    expect(component.value()).toBe('');
    fixture.detectChanges(false);
    expect(dropdownItemTexts()).toEqual(['uuid', 'name', 'email', 'contact']);
  });

  it('C11: blurring the input closes the dropdown in two phases - the first phase closes it, the second clears the options - and an option click inside the window still commits', async () => {
    await createModelFilter();
    inputEl().dispatchEvent(new Event('focus'));
    expect(component.dropdownOpen).toBe(true);
    expect(component.options.length).toBe(4);

    vi.useFakeTimers();
    try {
      component.handleBlur();
      expect(component.dropdownOpen).toBe(false);
      expect(component.options.length).toBe(4);

      vi.advanceTimersByTime(100);
      expect(component.options.length).toBe(4);
      vi.advanceTimersByTime(50);
      expect(component.options).toEqual([]);
      expect(component.dropdownOpen).toBe(false);

      inputEl().dispatchEvent(new Event('focus'));
      component.handleBlur();
      component.selectOption('name');
      expect(component.lastFilter).toEqual({ index: 'name' });
      expect(component.step).toBe(2);
      expect(component.dropdownOpen).toBe(true);
      expect(component.options).toEqual([
        'Equal',
        'Contains',
        'Not Contains',
        'Greater Than',
        'Less Than',
        'Not Equal',
      ]);

      vi.advanceTimersByTime(150);
      expect(component.options).toEqual([
        'Equal',
        'Contains',
        'Not Contains',
        'Greater Than',
        'Less Than',
        'Not Equal',
      ]);
      expect(component.dropdownOpen).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it('C12: removing the first chip drops only that filter, re-enables the input and refocuses on indexes, and removing the last remaining filter resets the step to 1', async () => {
    await createModelFilter();
    await commitFilter('name', 'Contains', 'João');
    await commitFilter('email', 'Equal', 'x');
    fixture.detectChanges(false);
    expect(component.filterValue.length).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('.dcf-filter-value').length).toBe(2);

    component.removeFilter(0);
    fixture.detectChanges(false);
    expect(component.filterValue).toEqual([{ index: 'email', condition: 'Equal', value: 'x' }]);
    expect(fixture.nativeElement.querySelectorAll('.dcf-filter-value').length).toBe(1);
    expect(inputEl().disabled).toBe(false);
    expect(component.options).toEqual(['uuid', 'name', 'email', 'contact']);
    fixture.detectChanges(false);

    const chip = fixture.nativeElement.querySelector('.dcf-filter-value');
    expect(chip.textContent ?? '').toContain('x');
    const removeIcon = chip.querySelector('ngx-decaf-icon');
    if (!removeIcon) {
      throw new Error('the chip remove icon is not rendered');
    }
    removeIcon.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(component.filterValue).toEqual([]);
    expect(component.step).toBe(1);
    expect(component.lastFilter).toEqual({});
  });

  it('C13: reset clears filterValue, options and input, restores step 1, emits once after the 100 ms timer, and reset false emits nothing', async () => {
    await createModelFilter();
    await commitFilter('name', 'Contains', 'ab');
    const emissions = trackFilterEvent();

    vi.useFakeTimers();
    try {
      component.reset();
      expect(component.filterValue).toEqual([]);
      expect(component.options).toEqual([]);
      expect(component.filteredOptions).toEqual([]);
      expect(component.step).toBe(1);
      expect(component.value()).toBe('');
      expect(emissions.length).toBe(0);

      vi.advanceTimersByTime(100);
      expect(emissions.length).toBe(1);
      expect(emissions[0].query).toBeUndefined();

      component.reset(false);
      vi.advanceTimersByTime(500);
      expect(emissions.length).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('C14: changing the sort select to a different value updates sortValue and emits, and the direction toggle flips sortDirection between ASC and DSC and emits per flip', async () => {
    await createModelFilter();
    const emissions = trackFilterEvent();

    const trigger = fixture.nativeElement.querySelector('.dcf-sort-select [role="combobox"]') as HTMLElement | null;
    if (!trigger) {
      throw new Error('the sort select is not rendered');
    }
    trigger.click();
    fixture.detectChanges();
    const emailRow = Array.from(
      fixture.nativeElement.querySelectorAll('.dcf-sort-select [role="option"]') as NodeListOf<HTMLElement>
    ).find((row) => (row.textContent ?? '').trim() === 'email');
    emailRow?.click();

    expect(component.sortValue).toBe('email');
    expect(emissions.length).toBe(1);
    expect(emissions[0].sort).toEqual({ value: 'email', direction: 'asc' });

    component.handleSortDirectionChange();
    expect(component.sortDirection()).toBe(OrderDirection.DSC);
    expect(emissions.length).toBe(2);
    expect(emissions[1].sort).toEqual({ value: 'email', direction: 'desc' });

    component.handleSortDirectionChange();
    expect(component.sortDirection()).toBe(OrderDirection.ASC);
    expect(emissions.length).toBe(3);
    expect(emissions[2].sort).toEqual({ value: 'email', direction: 'asc' });
  });

  it('C15: with disableSort false the sort select merges caller sortOptions with the translated model indexes, sortValue defaults to the model pk and the direction icon follows the direction; with disableSort true no sort block renders', async () => {
    translationOverrides['FilterFixtureModel.createdAt'] = 'Created at';
    translationOverrides['FilterFixtureModel.name'] = 'Full name';
    await createFilter({
      model: new FilterFixtureModel({ uuid: 'u-1', name: 'Ada', email: 'a@b.c', contact: 'x' }),
      sortOptions: [{ label: 'ignored', value: 'createdAt' }],
    });

    expect(component.sortValue).toBe('uuid');
    expect(component.mergedSortOptions).toEqual([
      { label: 'Created at', value: 'createdAt' },
      { label: 'uuid', value: 'uuid' },
      { label: 'Full name', value: 'name' },
      { label: 'email', value: 'email' },
      { label: 'contact', value: 'contact' },
    ]);

    (fixture.nativeElement.querySelector('.dcf-sort-select [role="combobox"]') as HTMLElement).click();
    fixture.detectChanges();
    const optionTexts = Array.from(
      fixture.nativeElement.querySelectorAll('.dcf-sort-select [role="option"]') as NodeListOf<Element>
    ).map((el) => (el.textContent ?? '').trim());
    expect(optionTexts).toEqual(['Created at', 'uuid', 'Full name', 'email', 'contact']);

    expect(fixture.nativeElement.querySelector('.dcf-sort-container svg.tabler-icon-arrow-up')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.dcf-sort-container svg.tabler-icon-arrow-down')).toBeNull();

    component.sortDirection.set(OrderDirection.DSC);
    fixture.detectChanges(false);
    expect(fixture.nativeElement.querySelector('.dcf-sort-container svg.tabler-icon-arrow-down')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.dcf-sort-container svg.tabler-icon-arrow-up')).toBeNull();

    await createFilter({
      model: new FilterFixtureModel({ uuid: 'u-1', name: 'Ada', email: 'a@b.c', contact: 'x' }),
      disableSort: true,
    });
    expect(component.mergedSortOptions).toEqual([]);
    expect(fixture.nativeElement.querySelector('.dcf-sort-container')).toBeNull();
  });

  it('C16: NgxRenderingEngine.components resolves ngx-decaf-filter through the @Dynamic registry and the public-apis barrel exposes DcfFilterComponent', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-filter');
    expect(entry.constructor).toBe(DcfFilterComponent);
    expect(api.DcfFilterComponent).toBe(DcfFilterComponent);
  });

  it('C17: the validation-chain smoke - the component mounts with defaults and with a model, renders the builder states, and unmounts without errors', async () => {
    await createFilter();
    expect(fixture.nativeElement.querySelector('ngx-decaf-searchbar')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.dcf-filter-component').classList.contains('dcf-hidden')).toBe(true);
    expect(() => fixture.destroy()).not.toThrow();

    await createModelFilter();
    expect(fixture.nativeElement.querySelector('.dcf-filter-component').classList.contains('dcf-hidden')).toBe(false);
    expect(inputEl()).toBeTruthy();
    expect(() => fixture.destroy()).not.toThrow();
  });

  it('RF1: Backspace with text in the input leaves the committed filters untouched without emitting, and Backspace on the empty input resets the filters and submits after the reset', async () => {
    await createModelFilter();
    await commitFilter('name', 'Contains', 'ab');
    const emissions = trackFilterEvent();

    inputEl().value = 'te';
    inputEl().dispatchEvent(new InputEvent('input'));
    inputEl().dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    expect(component.filterValue.length).toBe(1);
    expect(emissions.length).toBe(0);

    vi.useFakeTimers();
    try {
      inputEl().value = '';
      inputEl().dispatchEvent(new InputEvent('input'));
      inputEl().dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
      expect(component.filterValue).toEqual([]);
      expect(emissions.length).toBe(0);

      vi.advanceTimersByTime(150);
      expect(emissions.length).toBe(1);
      expect(emissions[0].query).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it('RF2: removing a committed chip while a second filter is mid-build restarts the build, and finishing a new filter keeps the surviving committed filter intact', async () => {
    await createModelFilter();
    await commitFilter('name', 'Contains', 'João');
    await commitFilter('email', 'Equal', 'x');

    component.selectOption('name');
    expect(component.step).toBe(2);
    component.removeFilter(0);
    expect(component.filterValue).toEqual([{ index: 'email', condition: 'Equal', value: 'x' }]);
    expect(component.step).toBe(1);
    expect(component.lastFilter).toEqual({});

    await commitFilter('contact', 'Contains', 'v');
    expect(component.filterValue).toEqual([
      { index: 'email', condition: 'Equal', value: 'x' },
      { index: 'contact', condition: 'Contains', value: 'v' },
    ]);
  });

  it('RF3: submitting while a filter is mid-build emits only the committed filters', async () => {
    await createModelFilter();
    await commitFilter('name', 'Contains', 'ab');
    component.selectOption('email');
    const emissions = trackFilterEvent();

    await component.submit();

    expect(component.filterValue).toEqual([{ index: 'name', condition: 'Contains', value: 'ab' }]);
    expect(emissions[0].query).toEqual([{ index: 'name', condition: 'Contains', value: 'ab' }]);
    expect(emissions[0].query?.length).toBe(1);
  });

  it('RF4: the emitted query is a copy of the live filter state - mutating the emitted payload does not reach filterValue', async () => {
    await createModelFilter();
    await commitFilter('name', 'Contains', 'ab');
    const emissions = trackFilterEvent();
    await component.submit();

    emissions[0].query?.push({ index: 'email', condition: 'Equal', value: 'cd' });
    expect(component.filterValue.length).toBe(1);
    expect(component.filterValue).toEqual([{ index: 'name', condition: 'Contains', value: 'ab' }]);
  });

  it('RF5: two chips carrying the same value - removing one drops only that chip', async () => {
    await createModelFilter();
    await commitFilter('name', 'Contains', 'x');
    await commitFilter('email', 'Equal', 'x');
    fixture.detectChanges(false);
    expect(fixture.nativeElement.querySelectorAll('.dcf-filter-value').length).toBe(2);

    const chip = fixture.nativeElement.querySelectorAll('.dcf-filter-value')[0];
    const removeIcon = chip.querySelector('ngx-decaf-icon');
    if (!removeIcon) {
      throw new Error('the chip remove icon is not rendered');
    }
    removeIcon.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges(false);

    expect(fixture.nativeElement.querySelectorAll('.dcf-filter-value').length).toBe(1);
    expect(component.filterValue).toEqual([{ index: 'email', condition: 'Equal', value: 'x' }]);
  });

  it('DP1: the draft index chip renders at step 2 and the draft condition chip joins it at step 3, while filterValue keeps only committed filters', async () => {
    await createModelFilter();
    await commitFilter('name', 'Contains', 'ab');
    fixture.detectChanges(false);
    expect(fixture.nativeElement.querySelectorAll('.dcf-filter-draft').length).toBe(0);

    component.selectOption('email');
    fixture.detectChanges(false);
    expect(component.step).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('.dcf-filter-draft').length).toBe(1);
    const indexDraft = fixture.nativeElement.querySelector('.dcf-filter-draft');
    expect((indexDraft?.textContent ?? '').trim()).toContain('email');

    component.selectOption('Contains');
    fixture.detectChanges(false);
    expect(component.step).toBe(3);
    const drafts = fixture.nativeElement.querySelectorAll('.dcf-filter-draft');
    expect(drafts.length).toBe(2);
    expect((drafts[0].textContent ?? '').trim()).toContain('email');
    expect((drafts[1].textContent ?? '').trim()).toContain('Contains');
    expect(component.filterValue).toEqual([{ index: 'name', condition: 'Contains', value: 'ab' }]);
  });

  it('DP2: draft chips are not removable, and Backspace on the empty input while building cancels the draft without touching committed filters or emitting', async () => {
    await createModelFilter();
    await commitFilter('name', 'Contains', 'ab');
    const emissions = trackFilterEvent();

    component.selectOption('email');
    component.selectOption('Contains');
    fixture.detectChanges(false);
    expect(fixture.nativeElement.querySelectorAll('.dcf-filter-draft').length).toBe(2);
    expect(fixture.nativeElement.querySelector('.dcf-filter-draft ngx-decaf-icon')).toBeNull();

    component.cancelDraft();
    fixture.detectChanges(false);
    expect(fixture.nativeElement.querySelectorAll('.dcf-filter-draft').length).toBe(0);

    component.selectOption('contact');
    expect(component.step).toBe(2);
    inputEl().dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    expect(component.step).toBe(1);
    expect(component.lastFilter).toEqual({});
    expect(component.filterValue).toEqual([{ index: 'name', condition: 'Contains', value: 'ab' }]);
    expect(emissions.length).toBe(0);
  });

  describe('filterTheme contract', () => {
    /**
     * @description Asserts a theme slot renders token-complete on a single element.
     * @param {string} classes - The theme slot class string.
     * @return {void} Throws when no element carries every token.
     */
    function expectSlotRendered(classes: string): void {
      const tokens = classes.split(' ');
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
      const el = all.find((candidate) => tokens.every((token) => candidate.classList.contains(token)));
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
    }

    it('renders the structural slots: wrapper, columns, box, input row, toggle and sort area', async () => {
      await createModelFilter();
      expectSlotRendered(filterTheme.componentWrap);
      expectSlotRendered(filterTheme.expandColumn);
      expectSlotRendered(filterTheme.filterBox);
      expectSlotRendered(filterTheme.inputRow);
      expectSlotRendered(filterTheme.inputWrap);
      expectSlotRendered(filterTheme.toggle);
      expectSlotRendered(filterTheme.dropdown);
      expectSlotRendered(filterTheme.sortContainer);
      expectSlotRendered(filterTheme.sortGrid);
      expectSlotRendered(filterTheme.sortSelect);
      expectSlotRendered(filterTheme.searchIcon);
    });

    it('keeps the grid wrapper present with the dcf-hidden class from the theme-adjacent binding', async () => {
      await createModelFilter();
      const wrap = fixture.nativeElement.querySelector('.dcf-filter-component');
      expect(wrap).toBeTruthy();
      expectSlotRendered(filterTheme.componentWrap);
    });
  });

  it('option space activation: Space selects the focused option like Enter (C18)', async () => {
    await createModelFilter();
    inputEl().dispatchEvent(new Event('focus'));
    inputEl().value = 'CON';
    inputEl().dispatchEvent(new InputEvent('input'));
    fixture.detectChanges(false);
    expect(dropdownItemTexts()).toEqual(['contact']);

    const option = fixture.nativeElement.querySelector('.dcf-dropdown .dcf-item') as HTMLElement;
    option.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges(false);
    // Selecting an index option advances the filter flow exactly like a click does (step 1 -> 2,
    // the dropdown now offers the condition options).
    expect(component.step).toBe(2);
  });

  it('DcfFilterComponent theme input overrides every theme slot one level deep', () => {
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
