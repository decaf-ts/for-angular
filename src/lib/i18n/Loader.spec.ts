import { HttpClient, HttpEvent, HttpHandler, HttpRequest, HttpResponse } from '@angular/common/http';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';
import type { I18nResourceConfig } from '../shared/interfaces';
import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateLoader, TranslateService } from '@ngx-translate/core';
import { DCF_LANG_STORAGE_KEY } from '../shared/constants';
import { NgxStorage } from '../storage/NgxStorage';
import { I18nLoader, provideDecafI18nConfig } from './Loader';
import enCatalog from './data/en.json';
import ptCatalog from './data/pt.json';

class FakeHttpHandler implements HttpHandler {
  readonly paths: string[] = [];

  handle(request: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    this.paths.push(request.url);
    const translations: Record<string, Record<string, unknown>> = {
      './app/assets/i18n/pt.json': { app: { title: 'Application' } },
      './lib/assets/i18n/pt.custom.json': { lib: { title: 'Library' } },
      './app/assets/i18n/en.json': { menu: { custom: 'Application menu' } },
      './deep/app/en.json': {
        errors: {
          minlength: 'Custom minimum length',
          brand: { color: 'purple' },
        },
      },
      './first/app/en.json': { errors: { minlength: 'From first' } },
      './second/app/en.json': { errors: { maxlength: 'From second' } },
      './scalar/app/en.json': { errors: 'No errors' },
      './falsy/app/en.json': { custom: { empty: '', zero: 0, list: ['a', 'b'] } },
      './leak/app/en.json': { menu: { extra: 'Leaked key' } },
    };
    return of(new HttpResponse({ body: translations[request.url] ?? {} }));
  }
}

describe('library i18n catalogs', () => {
  it('define errors.type in en and pt with matching error key sets', () => {
    expect(Object.keys(enCatalog.errors).sort()).toEqual(Object.keys(ptCatalog.errors).sort());
    expect(enCatalog.errors['type']).toBe('This value has an invalid type.');
    expect(ptCatalog.errors['type']).toBe('Este valor tem um tipo inválido.');
  });
});

describe('I18nLoader', () => {
  beforeEach(() => {
    I18nLoader.cache = {};
    I18nLoader.enabled = true;
  });

  afterEach(() => vi.useRealTimers());

  it('resolves every configured translation path before merging results', async () => {
    const handler = new FakeHttpHandler();
    const resources: I18nResourceConfig[] = [
      { prefix: './app/assets/i18n/', suffix: '.json' },
      { prefix: './lib/assets/i18n/', suffix: '.custom.json' },
    ];
    const loader = new I18nLoader(new HttpClient(handler), resources);

    const translations = await firstValueFrom(loader.getTranslation('pt'));

    expect(handler.paths).toEqual(['./app/assets/i18n/pt.json', './lib/assets/i18n/pt.custom.json']);
    expect(translations).toMatchObject({ app: { title: 'Application' }, lib: { title: 'Library' } });
  });

  it('stores each merged language result in static cache and resets cache between tests', async () => {
    const handler = new FakeHttpHandler();
    const loader = new I18nLoader(new HttpClient(handler), [{ prefix: './app/assets/i18n/', suffix: '.json' }]);

    const translations = await firstValueFrom(loader.getTranslation('pt'));

    expect(I18nLoader.cache).toEqual({ pt: translations });
  });

  it('excludes library translations when the loader is disabled', async () => {
    I18nLoader.enabled = false;
    const handler = new FakeHttpHandler();
    const loader = new I18nLoader(new HttpClient(handler), [{ prefix: './app/assets/i18n/', suffix: '.json' }]);

    const translations = await firstValueFrom(loader.getTranslation('pt'));

    expect(translations).toEqual({ app: { title: 'Application' } });
    expect(I18nLoader.cache).toEqual({ pt: translations });
  });

  it('appends a date version to configured resource suffixes', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 8, 18));
    const handler = new FakeHttpHandler();
    const loader = new I18nLoader(new HttpClient(handler), [{ prefix: './app/assets/i18n/', suffix: '.json' }], true);

    await firstValueFrom(loader.getTranslation('pt'));

    expect(handler.paths).toEqual(['./app/assets/i18n/pt.json?version=202685']);
  });

  it('deep-merges a resource key that overlaps library translations', async () => {
    const handler = new FakeHttpHandler();
    const loader = new I18nLoader(new HttpClient(handler), [{ prefix: './app/assets/i18n/', suffix: '.json' }]);

    const translations = await firstValueFrom(loader.getTranslation('en'));

    expect(translations).toMatchObject({ menu: { collapse: 'Collapse sidebar', custom: 'Application menu' } });
  });

  it('deep-merges app overrides into library defaults at any depth', async () => {
    const handler = new FakeHttpHandler();
    const loader = new I18nLoader(new HttpClient(handler), [{ prefix: './deep/app/', suffix: '.json' }]);

    const translations = await firstValueFrom(loader.getTranslation('en'));

    expect(translations).toMatchObject({
      errors: {
        required: 'This field is required.',
        minlength: 'Custom minimum length',
        brand: { color: 'purple' },
      },
      menu: { collapse: 'Collapse sidebar' },
    });
  });

  it('deep-merges multiple app resources into each other instead of clobbering top-level keys', async () => {
    const handler = new FakeHttpHandler();
    const loader = new I18nLoader(new HttpClient(handler), [
      { prefix: './first/app/', suffix: '.json' },
      { prefix: './second/app/', suffix: '.json' },
    ]);

    const translations = await firstValueFrom(loader.getTranslation('en'));

    expect(translations).toMatchObject({
      errors: {
        required: 'This field is required.',
        minlength: 'From first',
        maxlength: 'From second',
      },
    });
  });

  it('replaces a library section wholesale when the app value is not a plain object', async () => {
    const handler = new FakeHttpHandler();
    const loader = new I18nLoader(new HttpClient(handler), [{ prefix: './scalar/app/', suffix: '.json' }]);

    const translations = (await firstValueFrom(loader.getTranslation('en'))) as Record<string, unknown>;

    expect(translations['errors']).toBe('No errors');
    expect(translations).toMatchObject({ menu: { collapse: 'Collapse sidebar' } });
  });

  it('keeps falsy and array app values instead of coercing them to objects', async () => {
    const handler = new FakeHttpHandler();
    const loader = new I18nLoader(new HttpClient(handler), [{ prefix: './falsy/app/', suffix: '.json' }]);

    const translations = (await firstValueFrom(loader.getTranslation('en'))) as Record<string, never>;

    expect(translations['custom']).toEqual({ empty: '', zero: 0, list: ['a', 'b'] });
  });

  it('does not leak app overrides into the shared library catalog across loads', async () => {
    const handler = new FakeHttpHandler();
    const first = new I18nLoader(new HttpClient(handler), [{ prefix: './leak/app/', suffix: '.json' }]);
    const firstTranslations = await firstValueFrom(first.getTranslation('en'));
    expect(firstTranslations).toMatchObject({ menu: { collapse: 'Collapse sidebar', extra: 'Leaked key' } });

    const second = new I18nLoader(new HttpClient(handler), [{ prefix: './missing/app/', suffix: '.json' }]);
    const secondTranslations = (await firstValueFrom(second.getTranslation('en'))) as Record<string, unknown>;

    expect(secondTranslations).toMatchObject({ menu: { collapse: 'Collapse sidebar' } });
    expect(secondTranslations['menu']).not.toHaveProperty('extra');
  });

  it('ignores a failing translation resource without failing the rest of the catalog', async () => {
    const failingHandler: HttpHandler = {
      handle: (request: HttpRequest<unknown>): Observable<HttpEvent<unknown>> => {
        if (request.url.includes('missing')) {
          return throwError(() => new Error('404 Not Found'));
        }
        return new FakeHttpHandler().handle(request);
      },
    };
    const loader = new I18nLoader(new HttpClient(failingHandler), [
      { prefix: './missing/', suffix: '.json' },
      { prefix: './app/assets/i18n/', suffix: '.json' },
    ]);

    const translations = await firstValueFrom(loader.getTranslation('en'));

    expect(translations).toMatchObject({ menu: { collapse: 'Collapse sidebar', custom: 'Application menu' } });
  });
});

describe('provideDecafI18nConfig storage hydration', () => {
  let entries: Map<string, string>;

  beforeEach(async () => {
    entries = new Map();
    await NgxStorage.initialize({
      driver: {
        get: async (key) => entries.get(key),
        set: async (key, value) => entries.set(key, value),
        remove: async (key) => entries.delete(key),
        clear: async () => entries.clear(),
      },
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('waits for the stored language before bootstrap completes without selecting the default first', async () => {
    entries.set(DCF_LANG_STORAGE_KEY, 'pt');
    const loaded: string[] = [];
    TestBed.configureTestingModule({
      providers: [
        ...provideDecafI18nConfig({ lang: 'en' }),
        {
          provide: TranslateLoader,
          useValue: {
            getTranslation: (lang: string) => {
              loaded.push(lang);
              return of({ greeting: lang === 'pt' ? 'Olá' : 'Hello' });
            },
          },
        },
      ],
    });

    await TestBed.inject(ApplicationInitStatus).donePromise;

    const translate = TestBed.inject(TranslateService);
    expect(translate.getCurrentLang()).toBe('pt');
    expect(translate.instant('greeting')).toBe('Olá');
    expect(loaded).toEqual(['pt']);
  });

  it('keeps bootstrap available and the stored language selected when its catalog fails', async () => {
    entries.set(DCF_LANG_STORAGE_KEY, 'pt');
    TestBed.configureTestingModule({
      providers: [
        ...provideDecafI18nConfig({ lang: 'en' }),
        {
          provide: TranslateLoader,
          useValue: { getTranslation: () => throwError(() => new Error('Catalog unavailable')) },
        },
      ],
    });

    await expect(TestBed.inject(ApplicationInitStatus).donePromise).resolves.toBeUndefined();

    expect(TestBed.inject(TranslateService).getCurrentLang()).toBe('pt');
  });

  it.each(['missing', 'unavailable'])('uses the configured language when storage is %s', async (condition) => {
    if (condition === 'unavailable') {
      vi.spyOn(NgxStorage, 'get').mockResolvedValue(null);
    }
    TestBed.configureTestingModule({
      providers: [
        ...provideDecafI18nConfig({ lang: 'en' }),
        { provide: TranslateLoader, useValue: { getTranslation: () => of({ greeting: 'Hello' }) } },
      ],
    });

    await TestBed.inject(ApplicationInitStatus).donePromise;

    expect(TestBed.inject(TranslateService).getCurrentLang()).toBe('en');
  });
});
