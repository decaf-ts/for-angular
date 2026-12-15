/**
 * @module lib/components/modal/testing/modal-testing
 * @description Test instruments for the modal component specs.
 * @summary Deterministic English catalog (verbatim `component.modal` fragment of
 * `src/lib/i18n/data/en.json` plus one test key), a synchronous ngx-translate
 * `TranslateService` mock that serves both the `translate` pipe (through `get`) and
 * `NgxTranslateService.translate` (through `instant`), and the shared TestBed providers used
 * by every modal spec. Test infrastructure only: never exported from any barrel.
 */
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import type { KeyValue } from '../../../shared/types';
import { TestModalCatalog } from './theme';
/**

 * @description Resolves a dotted key against the test catalog.
 * @summary Interpolates positional `{0}`-style placeholders exactly like ngx-translate's parser.
 * @param {string} key - Dotted catalog key.
 * @param {KeyValue} [params] - Positional interpolation parameters.
 * @return {string} The resolved catalog value, or the key itself when missing.
 * @private
 */
function resolveCatalogValue(key: string, params?: KeyValue): string {
  const value = key
    .split('.')
    .reduce<unknown>(
      (acc, part) => (acc && typeof acc === 'object' ? (acc as KeyValue)[part] : undefined),
      TestModalCatalog
    );
  const resolved = typeof value === 'string' ? value : key;
  if (!params) return resolved;
  return resolved.replace(/\{(\d+)\}/g, (match, index: string) =>
    params[index] !== undefined && params[index] !== null ? String(params[index]) : match
  );
}

/**
 * @description Builds the synchronous TranslateService mock used by modal specs.
 * @summary `instant` returns an observable because `NgxTranslateService.translate` wraps it with
 * `firstValueFrom`; `get` returns an observable because the `translate` pipe subscribes to it.
 * @param {KeyValue} [catalog] - Catalog backing the mock; defaults to {@link TestModalCatalog}.
 * @return {TranslateService} Mocked service.
 */
export function createTranslateServiceMock(catalog: KeyValue = TestModalCatalog): TranslateService {
  void catalog;
  const resolve = (key: string | string[], params?: KeyValue): string =>
    Array.isArray(key) ? key.map((k) => resolveCatalogValue(k, params)).join(',') : resolveCatalogValue(key, params);
  return {
    instant: (key: string | string[], params?: KeyValue) => of(resolve(key, params)),
    get: (key: string | string[], params?: KeyValue) => of(resolve(key, params)),
    onTranslationChange: new Subject(),
    onLangChange: new Subject(),
    onFallbackLangChange: new Subject(),
    getDefaultLang: () => 'en',
    getCurrentLang: () => 'en',
    getFallbackLang: () => 'en',
    currentLang: 'en',
  } as unknown as TranslateService;
}
