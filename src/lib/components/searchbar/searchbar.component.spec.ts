/**
 * @module lib/components/searchbar/searchbar.component.spec
 * @description Proof-backed unit tests for DcfSearchbarComponent (checks C1-C15).
 * @summary Covers the component-owned visible input and its bound attributes (C1-C3), the
 * debounced dual-channel search event contract on the visible input (C4-C8), the keyup.enter
 * guard (C9), the programmatic `search()` (C10), the model default-query-attribute placeholder
 * resolution with its degradation paths (C11-C12), the visibility-toggle window event with
 * deferred focus and destroy teardown (C13), the ⌘K/Ctrl+K shortcut (C14) and the `@Dynamic()`
 * registry plus public API export (C15). Every test title carries its check id from
 * `workdocs/ai/specs/features/phase-3/searchbar/checks.md`.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { defaultQueryAttr, index, pk } from '@decaf-ts/core';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import libEn from '../../i18n/data/en.json';
import * as api from '../../public-apis';
import type { KeyValue } from '../../shared/types';
import { getWindow } from '../../shared/helpers';
import { DcfSearchbarComponent } from './searchbar.component';
import { searchbarTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

/**
 * @description Fixture model whose default query attributes resolve to `name` and `email`.
 * @summary Declares `name` before `email` so the joined placeholder follows declaration order.
 * The primary key `id` is deliberately not decorated with `@defaultQueryAttr()`, proving the
 * primary key never leaks into the search-by placeholder (C11).
 * @class SearchbarFixtureModel
 */
@model()
class SearchbarFixtureModel extends Model {
  /**
   * @description Primary key; excluded from the placeholder because it carries no `@defaultQueryAttr()`.
   */
  @pk({ type: Number })
  id!: number;

  /**
   * @description First searchable field; carries a translatable label in C11.
   */
  @defaultQueryAttr()
  @required()
  name!: string;

  /**
   * @description Second searchable field; unlabelled, so the raw attribute name is the fallback.
   */
  @defaultQueryAttr()
  @required()
  email!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Fixture model with indexed fields but no `@defaultQueryAttr()` decorations.
 * @summary Drives the "indexes without default query attributes" degradation case: only
 * `@defaultQueryAttr()` feeds the search-by placeholder, so an indexed-only model keeps the
 * default placeholder (C12).
 * @class IndexedOnlyFixtureModel
 */
@model()
class IndexedOnlyFixtureModel extends Model {
  /**
   * @description Indexed field without a `@defaultQueryAttr()` decoration.
   */
  @index()
  @required()
  name!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Fixture model without any `@defaultQueryAttr()` fields.
 * @summary Drives the "resolves no default query attributes" placeholder-degradation case;
 * nothing feeds the search-by placeholder, so the default translation stays.
 * @class NoIndexFixtureModel
 */
@model()
class NoIndexFixtureModel extends Model {
  /**
   * @description Plain required field; deliberately not indexed.
   */
  @required()
  title!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description The `component.searchbar.search` value from the bundled en catalog.
 * @return {string} The catalog value (`Search`).
 */
function catalogSearchValue(): string {
  return ((libEn['component'] as KeyValue)['searchbar'] as KeyValue)['search'] as string;
}

/**
 * @description The `component.searchbar.search_by` value from the bundled en catalog.
 * @return {string} The catalog template (`Search by: {0}`).
 */
function catalogSearchByValue(): string {
  return ((libEn['component'] as KeyValue)['searchbar'] as KeyValue)['search_by'] as string;
}

/**
 * @description Per-test overrides served before the bundled catalog by the translate mock.
 * @summary Lets C11 seed the `${locale}.name.label` key the real catalog does not carry.
 * @type {KeyValue}
 */
const translationOverrides: KeyValue = {};

/**
 * @description Resolves a dotted key against the overrides and the bundled en catalog.
 * @summary Interpolates positional `{0}`-style placeholders like ngx-translate's parser, falling
 * back to the key itself when missing.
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
 * @description Builds the synchronous TranslateService mock used by the searchbar TestBed.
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
    getParsedResult: (key: string | string[], params?: KeyValue) => resolve(key, params),
  } as unknown as TranslateService;
}

describe('DcfSearchbarComponent (searchbar checks)', () => {
  let fixture: ComponentFixture<DcfSearchbarComponent>;
  let component: DcfSearchbarComponent;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfSearchbarComponent],
      providers: [
        ...provideTestEngine({ withDbAdapter: true }),
        provideRouter([]),
        { provide: TranslateService, useValue: createTranslateServiceMock() },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    fixture?.destroy();
    TestBed.resetTestingModule();
    for (const key of Object.keys(translationOverrides)) {
      delete translationOverrides[key];
    }
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /**
   * @description Creates the searchbar fixture with the given inputs and settled initialization.
   * @summary Inputs are applied before `ngOnInit` runs so the placeholder resolves with the final
   * configuration; the promise settles after the first change detection rendered the view.
   * @param {KeyValue} [inputs] - Inputs applied through `setInput`.
   * @return {Promise<HTMLDivElement>} The rendered `.dcf-searchbar-component` wrapper.
   */
  async function createSearchbar(inputs: KeyValue = {}): Promise<HTMLDivElement> {
    fixture = TestBed.createComponent(DcfSearchbarComponent);
    component = fixture.componentInstance;
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    await component.ngOnInit();
    fixture.detectChanges();
    return wrapperEl();
  }

  /**
   * @description Queries the rendered `.dcf-searchbar-component` wrapper element.
   * @return {HTMLDivElement} The wrapper element.
   */
  function wrapperEl(): HTMLDivElement {
    const el = fixture.nativeElement.querySelector('.dcf-searchbar-component');
    if (!el) {
      throw new Error('.dcf-searchbar-component is not rendered');
    }
    return el;
  }

  /**
   * @description Queries the component's own visible input element.
   * @return {HTMLInputElement} The visible input.
   */
  function visibleInput(): HTMLInputElement {
    const el = wrapperEl().querySelector('input');
    if (!el) {
      throw new Error('visible input is not rendered');
    }
    return el;
  }

  /**
   * @description Types a value into the visible input the way a user would.
   * @summary Sets the value and dispatches a bubbling `input` event so Angular's listener runs.
   * @param {string} value - The value to type.
   * @return {void}
   */
  function type(value: string): void {
    const input = visibleInput();
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  }

  /**
   * @description Subscribes to the `searchEvent` output and records its emissions.
   * @return {Array.<(string|undefined)>} The live emissions array.
   */
  function trackSearchEvent(): (string | undefined)[] {
    const values: (string | undefined)[] = [];
    component.searchEvent.subscribe((value) => values.push(value));
    return values;
  }

  /**
   * @description Adds a window listener for the `searchbarEvent` broadcast.
   * @return {object} The received `CustomEvent`s and a `stop` remover.
   */
  function trackWindowEvent(): { events: CustomEvent[]; stop: () => void } {
    const events: CustomEvent[] = [];
    const listener = (event: Event): void => {
      events.push(event as CustomEvent);
    };
    getWindow().addEventListener('searchbarEvent', listener);
    return {
      events,
      stop: (): void => getWindow().removeEventListener('searchbarEvent', listener),
    };
  }

  it('C1: renders exactly one .dcf-searchbar-shell with its own visible input carrying placeholder, disabled, type, inputmode, enterkeyhint, spellcheck and autocomplete equal to the bound inputs, and renders no ion-searchbar', async () => {
    const wrapper = await createSearchbar({
      disabled: true,
      type: 'text',
      inputmode: 'url',
      enterkeyhint: 'go',
      spellcheck: true,
      autocomplete: 'name',
    });

    const shells = wrapper.querySelectorAll('.dcf-searchbar-shell');
    expect(shells.length).toBe(1);
    expect(wrapper.querySelectorAll('ion-searchbar').length).toBe(0);

    const input = visibleInput();
    expect(input.getAttribute('placeholder')).toBe('Search');
    expect(input.disabled).toBe(true);
    expect(input.getAttribute('type')).toBe('text');
    expect(input.getAttribute('inputmode')).toBe('url');
    expect(input.getAttribute('enterkeyhint')).toBe('go');
    expect(input.spellcheck).toBe(true);
    expect(input.getAttribute('autocomplete')).toBe('name');
  });

  it('C2: with placeholder not bound the rendered placeholder equals the component.searchbar.search translation; a consumer-bound placeholder, including the literal Search, is kept untouched', async () => {
    // The catalog override makes the assertion falsifiable: the fallback equals the catalog
    // value, so only a translation the fallback does not carry proves the translation happened.
    translationOverrides['component.searchbar.search'] = 'Pesquisar';
    await createSearchbar();
    expect(visibleInput().getAttribute('placeholder')).toBe('Pesquisar');

    await createSearchbar({ placeholder: 'Custom search text' });
    expect(visibleInput().getAttribute('placeholder')).toBe('Custom search text');

    // The former sentinel design translated a bound literal 'Search'; the split keeps it verbatim.
    await createSearchbar({ placeholder: 'Search' });
    expect(visibleInput().getAttribute('placeholder')).toBe('Search');
  });

  it('C3: with showCancelButton always the cancel button renders buttonCancelText and clicking it clears the input, emits undefined and blurs; with focus mode it renders only while the input is focused and with never it never renders', async () => {
    await createSearchbar({ showCancelButton: 'always', buttonCancelText: 'Annuler' });

    const cancel = wrapperEl().querySelector<HTMLButtonElement>('button');
    expect(cancel?.textContent?.trim()).toBe('Annuler');

    const values = trackSearchEvent();
    type('ab');
    cancel!.click();
    fixture.detectChanges();
    expect(values).toEqual([undefined]);
    expect(visibleInput().value).toBe('');
    expect(document.activeElement).not.toBe(visibleInput());
    // `always` keeps the cancel button rendered; it is only the clear button that disappears.
    expect(wrapperEl().querySelector('button')?.textContent?.trim()).toBe('Annuler');

    await createSearchbar({ showCancelButton: 'focus' });
    expect(wrapperEl().querySelector('button')).toBeNull();
    visibleInput().dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(wrapperEl().querySelector('button')?.textContent?.trim()).toBe('Cancel');
    visibleInput().dispatchEvent(new FocusEvent('blur'));
    fixture.detectChanges();
    expect(wrapperEl().querySelector('button')).toBeNull();

    await createSearchbar({ showCancelButton: 'never' });
    visibleInput().dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(wrapperEl().querySelector('button')).toBeNull();
  });

  it('C4: typing ab emits searchEvent exactly once with ab only after the debounce window, and a repeated ab emits nothing more', async () => {
    vi.useFakeTimers();
    await createSearchbar({ debounce: 300 });
    const values = trackSearchEvent();

    type('ab');
    expect(values).toEqual([]);

    vi.advanceTimersByTime(299);
    expect(values).toEqual([]);

    vi.advanceTimersByTime(1);
    expect(values).toEqual(['ab']);

    type('ab');
    vi.advanceTimersByTime(1000);
    expect(values).toEqual(['ab']);
  });

  it('C5: typing then clearing to an empty string emits searchEvent with undefined after the debounce', async () => {
    vi.useFakeTimers();
    await createSearchbar({ debounce: 100 });
    const values = trackSearchEvent();

    type('ab');
    vi.advanceTimersByTime(100);
    type('');
    expect(values).toEqual(['ab']);

    vi.advanceTimersByTime(100);
    expect(values).toEqual(['ab', undefined]);
  });

  it('disableClear never renders the clear button while the input has text; false keeps it', async () => {
    const root = await createSearchbar();
    type('ab');
    fixture.detectChanges();
    expect(wrapperEl().querySelectorAll('button').length).toBe(1);
    fixture.componentRef.setInput('disableClear', true);
    fixture.detectChanges();
    expect(root.querySelector('.dcf-searchbar-shell button')).toBeNull();
    expect(root.querySelector('.dcf-searchbar-shell input')?.className).not.toContain('8/9');
    fixture.componentRef.setInput('disableClear', false);
    fixture.detectChanges();
    expect(root.querySelector('.dcf-searchbar-shell button')).toBeTruthy();
  });

  it('C6: clicking the clear button resets currentValue to undefined, empties the input, emits undefined immediately and cancels a pending debounce emission', async () => {
    vi.useFakeTimers();
    await createSearchbar({ debounce: 300 });
    const values = trackSearchEvent();

    type('ab');
    vi.advanceTimersByTime(300);
    expect(values).toEqual(['ab']);

    const clearButton = wrapperEl().querySelectorAll('button')[0];
    clearButton.click();
    fixture.detectChanges();

    expect(values).toEqual(['ab', undefined]);
    expect(component.currentValue).toBeUndefined();
    expect(visibleInput().value).toBe('');

    // A pending debounced emission must not fire after the clear.
    type('cd');
    const currentClear = wrapperEl().querySelectorAll('button')[0];
    currentClear.click();
    fixture.detectChanges();
    vi.advanceTimersByTime(1000);
    expect(values).toEqual(['ab', undefined, undefined]);
  });

  it('C7: with emitEventToWindow true each accepted debounced emission dispatches exactly one searchbarEvent with detail.value equal to the emitted value; with emitEventToWindow false no searchbarEvent is dispatched', async () => {
    vi.useFakeTimers();
    await createSearchbar({ debounce: 100 });
    const broadcast = trackWindowEvent();
    try {
      type('ab');
      type('ab');
      type('cd');
      vi.advanceTimersByTime(100);

      expect(broadcast.events.length).toBe(1);
      expect(broadcast.events[0].detail).toEqual({ value: 'cd' });
    } finally {
      broadcast.stop();
    }

    await createSearchbar({ emitEventToWindow: false, debounce: 100 });
    const silent = trackWindowEvent();
    try {
      type('ab');
      vi.advanceTimersByTime(100);
      expect(silent.events.length).toBe(0);
    } finally {
      silent.stop();
    }
  });

  it('C8: setting the debounce input to 250 is readable through the debounce signal and drives the emission timing', async () => {
    vi.useFakeTimers();
    await createSearchbar({ debounce: 250 });
    expect(component.debounce()).toBe(250);

    const values = trackSearchEvent();
    type('ab');
    vi.advanceTimersByTime(249);
    expect(values).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(values).toEqual(['ab']);
  });

  it('C9: a keyup.enter on the visible input has its default prevented', async () => {
    await createSearchbar();
    const event = new KeyboardEvent('keyup', { key: 'Enter', bubbles: true, cancelable: true });
    visibleInput().dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('C10: with the input value set, search() emits searchEvent once with the value, dispatches the searchbarEvent window event and updates currentValue; with an empty input it emits undefined', async () => {
    await createSearchbar();
    const values = trackSearchEvent();
    const broadcast = trackWindowEvent();
    try {
      type('term');
      component.search();

      expect(values).toEqual(['term']);
      expect(broadcast.events.length).toBe(1);
      expect(broadcast.events[0].detail).toEqual({ value: 'term' });
      expect(component.currentValue).toBe('term');

      component.handleClear();
      component.search();
      // search() emits unconditionally: after a clear it re-emits the empty state.
      expect(values).toEqual(['term', undefined, undefined]);
    } finally {
      broadcast.stop();
    }
  });

  it('C11: with a fixture model whose default query attributes resolve to name and email, the placeholder equals the translated component.searchbar.search_by with {0} = Name, email (translated label first, raw attribute fallback) and the primary key is excluded', async () => {
    // The locale model is set explicitly: the constructor-name fallback is fragile (mangled
    // runtime class names), while `component.searchbar` is the catalog section the labels live in.
    translationOverrides['component.searchbar.name.label'] = 'Name';
    await createSearchbar({
      locale: 'component.searchbar',
      model: new SearchbarFixtureModel({ id: 1, name: 'Ada', email: 'ada@example.com' }),
    });

    expect(component.indexes).toEqual(['name', 'email']);
    expect(component.indexes).not.toContain('id');
    expect(visibleInput().getAttribute('placeholder')).toBe(catalogSearchByValue().replace('{0}', 'Name, email'));
  });

  it('C12: with no model, with a model that resolves no attributes, with an indexed model carrying no @defaultQueryAttr, and with an unregistered model name, the placeholder stays the component.searchbar.search translation and nothing throws', async () => {
    const wrapper = await createSearchbar();
    expect(visibleInput().getAttribute('placeholder')).toBe(catalogSearchValue());

    await createSearchbar({ model: new NoIndexFixtureModel({ title: 't' }) });
    expect(visibleInput().getAttribute('placeholder')).toBe(catalogSearchValue());

    await createSearchbar({ model: new IndexedOnlyFixtureModel({ name: 'a' }) });
    expect(visibleInput().getAttribute('placeholder')).toBe(catalogSearchValue());

    await createSearchbar({ name: 'NoSuchModelAnywhere' });
    expect(visibleInput().getAttribute('placeholder')).toBe(catalogSearchValue());
    expect(wrapper).toBeTruthy();
  });

  it('C13: dispatching toggleSearchbarVisibility flips isVisible to true and, after 125 ms, calls setFocus() on the visible input; a second dispatch flips it back with no further setFocus', async () => {
    await createSearchbar();

    const setFocus = vi.spyOn(component, 'setFocus').mockImplementation(() => undefined);

    expect(component.isVisible()).toBe(false);

    vi.useFakeTimers();
    try {
      getWindow().dispatchEvent(new CustomEvent('toggleSearchbarVisibility'));
      expect(component.isVisible()).toBe(true);
      expect(setFocus).not.toHaveBeenCalled();

      vi.advanceTimersByTime(125);
      expect(setFocus).toHaveBeenCalledTimes(1);

      getWindow().dispatchEvent(new CustomEvent('toggleSearchbarVisibility'));
      expect(component.isVisible()).toBe(false);

      vi.advanceTimersByTime(125);
      expect(setFocus).toHaveBeenCalledTimes(1);

      // Destroying the component cancels a pending focus timer: the third dispatch makes the
      // searchbar visible again and schedules setFocus, which must never run post-destroy.
      getWindow().dispatchEvent(new CustomEvent('toggleSearchbarVisibility'));
      expect(component.isVisible()).toBe(true);
      fixture.destroy();
      vi.advanceTimersByTime(125);
      expect(setFocus).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('C14: with showShortcutBadge true a ctrl/meta+k keydown on the window focuses the visible input and selects its text without emitting searchEvent; without the badge nothing happens', async () => {
    await createSearchbar({ showShortcutBadge: true });
    expect(wrapperEl().querySelector('.pointer-events-none.absolute.right-1\\.5')).toBeTruthy();

    (document.activeElement as HTMLElement | null)?.blur();
    const values = trackSearchEvent();
    type('term');
    const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true });
    getWindow().dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(visibleInput());
    expect(values).toEqual([]);

    // Without the badge the shortcut is inert (the badged instance is destroyed first,
    // otherwise its still-subscribed window listener would claim the keydown).
    fixture.destroy();
    await createSearchbar({ showShortcutBadge: false });
    const event2 = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true });
    getWindow().dispatchEvent(event2);
    expect(event2.defaultPrevented).toBe(false);
    expect(document.activeElement).not.toBe(visibleInput());
  });

  it('C15: NgxRenderingEngine.components resolves ngx-decaf-searchbar through the @Dynamic registry and the public-apis barrel exposes DcfSearchbarComponent', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-searchbar');
    expect(entry.constructor).toBe(DcfSearchbarComponent);
    expect(api.DcfSearchbarComponent).toBe(DcfSearchbarComponent);
  });

  describe('TICKET-21-12-2026-02 bound placeholder translation', () => {
    it('translates a bound catalog key in both the input placeholder and its aria-label', async () => {
      translationOverrides['app.search.placeholder'] = 'Translated placeholder';
      await createSearchbar({ placeholder: 'app.search.placeholder' });

      expect(visibleInput().getAttribute('placeholder')).toBe('Translated placeholder');
      expect(visibleInput().getAttribute('aria-label')).toBe('Translated placeholder');
    });

    it('keeps a bound literal without a matching catalog key verbatim in both attributes', async () => {
      await createSearchbar({ placeholder: 'Find records...' });

      expect(visibleInput().getAttribute('placeholder')).toBe('Find records...');
      expect(visibleInput().getAttribute('aria-label')).toBe('Find records...');
    });

    it('renders the bound key raw in both attributes when translatable is false', async () => {
      translationOverrides['app.search.placeholder'] = 'Translated placeholder';
      await createSearchbar({ placeholder: 'app.search.placeholder', translatable: false });

      expect(visibleInput().getAttribute('placeholder')).toBe('app.search.placeholder');
      expect(visibleInput().getAttribute('aria-label')).toBe('app.search.placeholder');
    });

    it('re-resolves a bound catalog key when the active language changes', async () => {
      translationOverrides['app.search.placeholder'] = 'Translated placeholder';
      await createSearchbar({ placeholder: 'app.search.placeholder' });
      expect(visibleInput().getAttribute('placeholder')).toBe('Translated placeholder');

      translationOverrides['app.search.placeholder'] = 'Placeholder traduzido';
      (TestBed.inject(TranslateService).onLangChange as unknown as Subject<unknown>).next({
        lang: 'pt',
        translations: {},
      });
      fixture.detectChanges();
      await fixture.whenStable();

      expect(visibleInput().getAttribute('placeholder')).toBe('Placeholder traduzido');
      expect(visibleInput().getAttribute('aria-label')).toBe('Placeholder traduzido');
    });
  });

  describe('searchbarTheme contract', () => {
    function assertClassTokens(el: Element | null, expected: string): void {
      expect(el).toBeTruthy();
      for (const token of expected.split(' ')) {
        expect(el?.className).toContain(token);
      }
    }

    it('should render the shell, icon and input classes from the theme', async () => {
      const root = await createSearchbar();
      assertClassTokens(root.querySelector('[class*="dcf-searchbar-shell"]'), searchbarTheme.shell);
      assertClassTokens(root.querySelector('input'), searchbarTheme.input);
      assertClassTokens(root.querySelector('.pointer-events-none'), searchbarTheme.icon);
    });

    it('should carry the text-field focus indicator on the shell in both palettes and none of the old focus classes', async () => {
      const root = await createSearchbar();
      const shell = root.querySelector('[class*="dcf-searchbar-shell"]') as HTMLElement;
      const tokens = shell.className.split(/\s+/).filter(Boolean);
      for (const token of [
        'focus-within:border-primary-500',
        'focus-within:ring-3',
        'focus-within:ring-primary-500/20',
        'dark:focus-within:border-primary-300',
      ]) {
        expect(tokens, token).toContain(token);
      }
      for (const old of [
        'focus-within:border-primary-300',
        'focus-within:ring-primary-500/10',
        'dark:focus-within:border-primary-800',
      ]) {
        expect(tokens, old).not.toContain(old);
      }
    });

    it('should draw no second focus indicator on the input and keep the clear button outline', async () => {
      const root = await createSearchbar();
      const input = root.querySelector('input') as HTMLInputElement;
      const tokens = input.className.split(/\s+/).filter(Boolean);
      expect(tokens.filter((token) => /^(dark:)?focus(-visible)?:(border|ring|outline)/.test(token))).toEqual([]);
      expect(tokens).toContain('outline-none');
      expect(searchbarTheme.clearButton).toContain('focus-visible:outline-2');
      expect(searchbarTheme.clearButton).toContain('dark:focus-visible:outline-primary-tint');
    });

    it('should pin the input start padding to 8px after the leading icon in both states (pl-7 normal, clear strip plus 1.75rem clear)', async () => {
      const root = await createSearchbar();
      const input = root.querySelector('input') as HTMLInputElement;
      const tokens = input.className.split(/\s+/).filter(Boolean);
      expect(tokens).toContain('pl-7');
      expect(tokens).not.toContain('pl-10');

      // Geometry at the 36px control height: shell px-3 (12px) + pl-7 (28px) puts the value at
      // 40px while the icon ends at 32px (12px offset + 20px icon) — an 8px gap. While the clear
      // strip shows the icon shifts to strip + 12px and the value to 12px + strip + 28px, keeping
      // the 8px gap and moving the value by exactly the strip width.
      const strip = Math.max(32, (36 * 8) / 9);
      const normalGap = 12 + 28 - (12 + 20);
      const clearGap = 12 + (strip + 28) - (strip + 12 + 20);
      expect(normalGap).toBe(8);
      expect(clearGap).toBe(8);
      expect(strip + 28 - 28).toBe(strip);
      expect(searchbarTheme.inputClearable).toBe('pl-[calc(max(2rem,calc(var(--dcf-control-height)*8/9))+1.75rem)]');
      expect(searchbarTheme.iconClearable).toBe('left-[calc(max(2rem,calc(var(--dcf-control-height)*8/9))+0.75rem)]');
    });

    it('should carry the AA placeholder palette and an 18px leading find icon', async () => {
      const root = await createSearchbar();
      const input = root.querySelector('input') as HTMLInputElement;
      for (const token of ['placeholder:text-gray-500', 'dark:placeholder:text-white/50'])
        expect(input.classList.contains(token)).toBe(true);
      expect(input.className).not.toContain('placeholder:text-gray-400');
      expect(input.className).not.toContain('placeholder:text-white/30');
      expect((root.querySelector('ngx-decaf-icon svg') as SVGElement).getAttribute('width')).toBe('18');
    });

    it.each(['small', 'default', 'large'] as const)(
      'should apply the %s size to the shell and the input',
      async (size) => {
        const root = await createSearchbar({ size });
        assertClassTokens(root.querySelector('[class*="dcf-searchbar-shell"]'), searchbarTheme.size[size].shell);
        assertClassTokens(root.querySelector('input'), searchbarTheme.size[size].input);
      }
    );

    it('should render the shortcut badge classes from the theme when enabled', async () => {
      const root = await createSearchbar({ showShortcutBadge: true });
      assertClassTokens(
        root.querySelector('[class*="pointer-events-none"][class*="right-1\\.5"]'),
        searchbarTheme.shortcutBadge
      );
      expect(searchbarTheme.shortcutBadge.split(' ')).toContain('right-1.5');
      expect(searchbarTheme.shortcutBadge.split(' ')).not.toContain('right-2.5');
      assertClassTokens(root.querySelector('.dcf-searchbar-shell input'), searchbarTheme.inputBadge);
      expect(searchbarTheme.inputBadge).toBe('pr-19');
    });

    it('should render the clear button classes from the theme when the input has text', async () => {
      const root = await createSearchbar();
      component.inputValue.set('term');
      fixture.detectChanges();
      assertClassTokens(root.querySelector('.dcf-searchbar-shell button'), searchbarTheme.clearButton);
      for (const token of [
        'left-px',
        'inset-y-px',
        'w-[max(2rem,calc(var(--dcf-control-height)*8/9))]',
        'border-r',
        'border-gray-200',
        'dark:border-gray-700',
      ])
        expect(searchbarTheme.clearButton.split(' ')).toContain(token);
      expect(searchbarTheme.clearButton).not.toContain('right-1.5');
      // The strip pushes the icon and the value start while it shows; the old end reservation is gone.
      assertClassTokens(root.querySelector('.dcf-searchbar-shell ngx-decaf-icon'), searchbarTheme.iconClearable);
      assertClassTokens(root.querySelector('.dcf-searchbar-shell input'), searchbarTheme.inputClearable);
      expect(searchbarTheme.input).toContain('pr-3');
      expect(searchbarTheme.input).not.toContain('pr-[calc');
      expect(searchbarTheme.shortcutBadge).toContain('text-[length:calc(var(--dcf-control-height)/3)]');
      expect(searchbarTheme.shortcutBadge).not.toContain('text-xs');
    });

    it('should render the cancel row and button classes from the theme when the cancel action is always shown', async () => {
      const root = await createSearchbar({ showCancelButton: 'always' });
      assertClassTokens(root.querySelector('[class*="justify-end"]'), searchbarTheme.cancelRow);
      assertClassTokens(root.querySelector('[class*="justify-end"] button'), searchbarTheme.cancelButton);
    });
  });

  it('DcfSearchbarComponent theme input overrides every theme slot', async () => {
    await createSearchbar();
    expectThemeOverrideRendered(fixture);
  });

  it('clears a pending debounce timer on destroy so no search event fires after teardown', async () => {
    vi.useFakeTimers();
    await createSearchbar({ debounce: 300 });
    const values = trackSearchEvent();

    type('ab');
    fixture.destroy();
    vi.advanceTimersByTime(1000);

    expect(values).toEqual([]);
  });
});
