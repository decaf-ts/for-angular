/**
 * @module module:lib/i18n/Loader
 * @description Internationalization loader and helpers for the for-angular package.
 * @summary Provides an implementation of TranslateLoader (I18nLoader) and helper factories
 * to load translation resources. Also exposes locale utilities used by components to resolve
 * localized keys.
 *
 * @link {@link I18nLoader}
 */
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { inject, provideAppInitializer } from '@angular/core';
import { Primitives } from '@decaf-ts/decorator-validation';
import { sf } from '@decaf-ts/logging';
import { UIFunctionLike } from '@decaf-ts/ui-decorators';
import {
  provideTranslateParser,
  provideTranslateService,
  RootTranslateServiceConfig,
  TranslateLoader,
  TranslateParser,
  TranslateService,
  TranslationObject,
} from '@ngx-translate/core';
import { firstValueFrom, forkJoin, Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { DCF_LANG_STORAGE_KEY, I18N_CONFIG_TOKEN } from '../shared/constants';
import { cleanSpaces, getLocaleFromClassName } from '../shared/helpers';
import { I18nResourceConfig } from '../shared/interfaces';
import { AngularProvider, I18nResourceConfigType, KeyValue } from '../shared/types';
import { NgxStorage } from '../storage/NgxStorage';
import en from './data/en.json';
import pt from './data/pt.json';

const libLanguage: Record<string, TranslationObject> = { en, pt };

/**
 * @description Retrieves the locale context for a given class, object, or string.
 * @summary Resolves the locale context by extracting the class name or using the provided suffix.
 *
 * @param {FunctionLike | object | string} clazz - The class, object, or string to derive the locale context from.
 * @param {string} [suffix] - An optional suffix to append to the locale context.
 * @return {string} The resolved locale context string.
 * @function getLocaleContext
 * @memberOf module:lib/i18n/Loader
 */
export function getLocaleContext(clazz: UIFunctionLike | object | string, suffix?: string): string {
  return getLocaleFromClassName(clazz, suffix);
}

/**
 * @description Generates a localized string by combining locale and phrase
 * @summary This utility function creates a properly formatted locale string by combining
 * a locale identifier with a phrase. It handles edge cases such as empty phrases,
 * missing locales, and phrases that already include the locale prefix. This function
 * is useful for ensuring consistent formatting of localized strings throughout the application.
 *
 * @param {string} locale - The locale identifier (e.g., 'en', 'fr').
 * @param {string | undefined} phrase - The phrase to localize.
 * @return {string} The locale-prefixed phrase, or the original locale when no phrase is supplied.
 * @function getLocaleContextByKey
 * @memberOf module:lib/i18n/Loader
 */
export function getLocaleContextByKey(locale: string, phrase: string | undefined): string {
  if (!phrase) return locale;
  if (!locale || phrase.includes(`${locale}.`)) return phrase;
  const parts = phrase.split(' ');
  return `${locale}.${cleanSpaces(parts.join('.'), true)}`;
}

/**
 * @description Factory function for creating an instance of I18nLoader.
 * @summary Configures and returns an I18nLoader instance with the specified HTTP client and translation resources.
 *
 * @param {HttpClient} http - The HTTP client used to fetch translation resources.
 * @return {TranslateLoader} An instance of I18nLoader configured with the provided HTTP client and resources.
 * @function I18nLoaderFactory
 * @memberOf module:lib/i18n/Loader
 */
export function I18nLoaderFactory(http: HttpClient): TranslateLoader {
  const { resources, versionedSuffix } =
    inject(I18N_CONFIG_TOKEN, { optional: true }) ?? provideDecafI18nLoader().useValue;
  return new I18nLoader(
    http,
    resources?.length ? resources : [{ prefix: './app/assets/i18n/', suffix: '.json' }],
    versionedSuffix
  );
}

/**
 * @description Provides the I18nLoader configuration.
 * @summary Configures the translation resources and versioned suffix for the I18nLoader.
 *
 * @param {I18nResourceConfigType} [resources=[]] - The translation resources to be used by the loader.
 * @param {boolean} [versionedSuffix=false] - Whether to append a versioned suffix to resource URLs.
 * @return {object} The configuration object for the I18nLoader.
 * @function provideDecafI18nLoader
 * @memberOf module:lib/i18n/Loader
 */
export function provideDecafI18nLoader(
  resources: I18nResourceConfigType = [],
  versionedSuffix: boolean = false
): {
  provide: typeof I18N_CONFIG_TOKEN;
  useValue: { resources: I18nResourceConfig[]; versionedSuffix: boolean };
} {
  if (!Array.isArray(resources)) {
    resources = [resources];
  }
  return {
    provide: I18N_CONFIG_TOKEN,
    useValue: { resources: [...resources], versionedSuffix },
  };
}

/**
 * @description Custom implementation of TranslateLoader for loading translations.
 * @summary Fetches and merges translation resources, supporting versioned suffixes and recursive merging.
 * @class I18nLoader
 * @param {HttpClient} http - HTTP client used to fetch resources.
 * @param {I18nResourceConfig[]} [resources=[]] - Resource path configurations.
 * @param {boolean} [versionedSuffix=false] - Whether resource URLs receive a version suffix.
 * @example
 * ```typescript
 * const loader = new I18nLoader(http, [{ prefix: './assets/i18n/', suffix: '.json' }]);
 * ```
 */
export class I18nLoader implements TranslateLoader {
  static enabled: boolean = true;

  static cache: Record<string, TranslationObject> = {};

  /**
   * @param {HttpClient} http - The HTTP client used to fetch translation resources.
   * @param {I18nResourceConfig[]} [resources=[]] - The translation resources to be loaded.
   * @param {boolean} [versionedSuffix=false] - Whether to append a versioned suffix to resource URLs.
   */
  constructor(
    private http: HttpClient,
    private resources: I18nResourceConfig[] = [],
    private versionedSuffix: boolean = false
  ) {}

  /**
   * @description Appends a versioned suffix to the resource URL if enabled.
   * @summary Generates a versioned suffix based on the current date.
   *
   * @param {string} suffix - The original suffix of the resource URL.
   * @return {string} - The modified suffix with a version string appended.
   */
  private getSuffix(suffix: string): string {
    if (!this.versionedSuffix) {
      return suffix;
    }
    const today = new Date();
    return `${suffix}?version=${today.getFullYear()}${today.getMonth()}${today.getDay()}`;
  }

  /**
   * @description Fetches and merges translations for the specified language.
   * @summary Loads translation resources, deep-merges every app resource on top of the
   * library defaults (later resources win), and caches the merged catalog.
   *
   * @param {string} lang - The language code for the translations to load.
   * @return {Observable<TranslationObject>} - An observable that emits the merged translation object.
   */
  getTranslation(lang: string): Observable<TranslationObject> {
    const libKeys: KeyValue = !I18nLoader.enabled ? {} : libLanguage[lang] || libLanguage['en'] || {};
    const httpRequests$ = forkJoin(
      this.resources.map((config) =>
        this.http
          .get<TranslationObject>(`${config.prefix}${lang}${this.getSuffix(config.suffix || '.json')}`)
          // A resource that does not exist for this language contributes
          // nothing instead of failing every other resource with it.
          .pipe(catchError(() => of({} as TranslationObject)))
      )
    );

    return httpRequests$.pipe(
      map((results) => {
        // The lib catalog is deep-copied first so app resources never mutate the
        // module-level defaults; each resource then merges recursively at any depth.
        const merged = (results as KeyValue[]).reduce(
          (acc, resource) => recursiveMerge(acc, resource),
          recursiveMerge({}, libKeys)
        );
        I18nLoader.cache[lang] = merged;
        return merged as TranslationObject;
      })
    );
  }
}

/**
 * @description Recursively merges the source object into the target object.
 * @summary Plain objects are merged key by key at every depth; any other value type
 * (string, number, boolean, null, array) replaces the target value wholesale, so a
 * scalar from the app can override an entire library section. Values already inside
 * `target` are reused — pass a fresh target (e.g. `{}`) when the inputs must not be
 * mutated.
 *
 * @param {KeyValue} target - The object to merge into.
 * @param {KeyValue} source - The object to merge from.
 * @return {KeyValue} The `target` reference with `source` merged in.
 * @function recursiveMerge
 * @memberOf module:lib/i18n/Loader
 */
export function recursiveMerge(target: KeyValue, source: KeyValue): KeyValue {
  for (const key of Object.keys(source)) {
    const sourceValue: unknown = source[key];
    const sourceIsPlainObject = sourceValue !== null && typeof sourceValue === 'object' && !Array.isArray(sourceValue);
    if (!sourceIsPlainObject) {
      target[key] = sourceValue;
      continue;
    }
    const targetValue: unknown = target[key];
    const targetIsPlainObject = targetValue !== null && typeof targetValue === 'object' && !Array.isArray(targetValue);
    target[key] = recursiveMerge(targetIsPlainObject ? (targetValue as KeyValue) : {}, sourceValue as KeyValue);
  }
  return target;
}

/**
 * @description Custom implementation of TranslateParser for interpolation.
 * @summary Extends TranslateParser to support string formatting with parameters.
 */
export class I18nParser extends TranslateParser {
  /**
   * @description Interpolates a translation string with parameters.
   * @summary Replaces placeholders in the translation string with parameter values.
   *
   * @param {string} value - The translation string to interpolate.
   * @param {object | string} [params={}] - The parameters to replace placeholders with.
   * @return {string} - The interpolated translation string.
   */
  interpolate(value: string, params: object | string = {}): string {
    return sf(value, params === Primitives.STRING ? { '0': params } : params).replace(/undefined/g, '');
  }
}

/**
 * @description Provides the internationalization (i18n) configuration for the application.
 * @summary Configures the translation service with a fallback language, default language, custom parser, and loader.
 *
 * @param {RootTranslateServiceConfig} [config={fallbackLang: 'en', lang: 'en'}] - The configuration for the translation service, including fallback and default languages.
 * @param {I18nResourceConfigType} [resources=[]] - The translation resources to be used by the loader.
 * @param {boolean} [versionedSuffix=false] - Whether to append a versioned suffix to resource URLs.
 * @param {boolean} [enabled=true] - Whether bundled library translations are enabled.
 * @return {AngularProvider[]} - An array of providers for the translation service and loader.
 */
export function provideDecafI18nConfig(
  config: RootTranslateServiceConfig = { fallbackLang: 'en', lang: 'en' },
  resources: I18nResourceConfigType = [],
  versionedSuffix: boolean = false,
  enabled: boolean = true
): AngularProvider[] {
  I18nLoader.enabled = enabled;
  return [
    provideHttpClient(),
    provideTranslateService({
      fallbackLang: config.fallbackLang,
      // Select the stored language in the awaited initializer before rendering.
      parser: provideTranslateParser(I18nParser),
      loader: {
        provide: TranslateLoader,
        useFactory: I18nLoaderFactory,
        deps: [HttpClient],
      },
    }),
    provideDecafI18nLoader(resources, versionedSuffix),
    provideAppInitializer(() => {
      const translate = inject(TranslateService);
      return (async () => {
        const lang = (await NgxStorage.get(DCF_LANG_STORAGE_KEY)) || config.lang;
        if (lang) {
          try {
            await firstValueFrom(translate.use(lang));
          } catch {
            // Catalog failures previously did not block bootstrap; retain the selected language.
          }
        }
      })();
    }),
  ];
}
