/**
 * @module lib/services/translate
 * @description Angular translation service adapter.
 * @summary Exposes the Decaf-compatible {@link NgxTranslateService} backed by optional ngx-translate services.
 */
import { inject, Injectable } from '@angular/core';
import { Primitives } from '@decaf-ts/decorator-validation';
import { DecafTranslateService } from '@decaf-ts/ui-decorators';
import {
  InterpolatableTranslationObject,
  InterpolationParameters,
  Language,
  TranslateService,
  Translation,
} from '@ngx-translate/core';
import { firstValueFrom, Observable, of } from 'rxjs';
import { I18nLoader } from '../../i18n';
import type { KeyValue } from '../../shared/types';

@Injectable({
  providedIn: 'root',
})
/**
 * @description Angular adapter for the Decaf translation service.
 * @summary Delegates to ngx-translate when it is registered and provides safe key-based fallbacks
 * when applications use the library without a translation provider.
 * @class NgxTranslateService
 * @example
 * ```ts
 * const translation = inject(NgxTranslateService);
 * translation.instant('HELLO');
 * ```
 * @mermaid
 * sequenceDiagram
 *   Consumer->>NgxTranslateService: instant(key)
 *   NgxTranslateService->>TranslateService: Resolve when configured
 *   TranslateService-->>NgxTranslateService: Return translation
 *   NgxTranslateService-->>Consumer: Return translation or key fallback
 */
export class NgxTranslateService extends DecafTranslateService implements DecafTranslateService {
  /**
   * @description Optional ngx-translate implementation injected by the host application.
   * @summary Provides the external translation backend when the host configures one.
   */
  private translateService = inject(TranslateService, { optional: true });

  /**
   * @description Resolves a translation synchronously, or returns the key when unavailable.
   * @summary Uses the configured backend for immediate translation and preserves the key as a fallback.
   * @param {string} key - Translation key to resolve.
   * @param {InterpolationParameters} [interpolateParams] - Values used to interpolate the translation.
   * @return {Translation} Resolved translation value or the original key.
   */
  override instant(key: string, interpolateParams?: InterpolationParameters): Translation {
    return this.translateService ? this.translateService.instant(key, interpolateParams) : key;
  }

  /**
   * @description Resolves a translation asynchronously with optional interpolation parameters.
   * @summary Normalizes string parameters and resolves through the configured translation backend.
   * Uses ngx-translate's observable `get()`, which also waits for the language file to load;
   * upstream awaited `instant()`, which returns a plain value and made `firstValueFrom` throw.
   * @param {string} key - Translation key to resolve.
   * @param {InterpolationParameters|string} [params] - Interpolation values or a positional value.
   * @return {Promise<string|KeyValue>} Promise containing the resolved translation.
   */
  override async translate(key: string, params?: InterpolationParameters | string): Promise<string | KeyValue> {
    if (typeof params === Primitives.STRING) {
      params = { '0': params };
    }
    return this.translateService
      ? firstValueFrom(this.translateService.get(key, params as InterpolationParameters))
      : Promise.resolve(key);
  }

  async phrase(key: string, params?: InterpolationParameters | string): Promise<string> {
    if (typeof params === Primitives.STRING) {
      params = { '0': params };
    }
    return this.translateService
      ? firstValueFrom(this.translateService.get(key, params as InterpolationParameters))
      : Promise.resolve(key);
  }

  /**
   * @description Retrieves one or more translations from ngx-translate when available.
   * @summary Returns the requested translation value and falls back to the requested key without a backend.
   * @param {string|string[]} key - Translation key or keys to retrieve.
   * @param {InterpolationParameters|string} [params] - Interpolation values or a positional value.
   * @return {Promise<string|KeyValue>} Promise containing the requested translation value.
   */
  async get(key: string | string[], params?: InterpolationParameters | string): Promise<string | KeyValue> {
    if (key && this.translateService) {
      if (typeof params === Primitives.STRING) {
        params = { '0': params };
      }
      return await firstValueFrom(this.translateService.get(key, (params || {}) as object));
    }
    return key;
  }

  /**
   * @description Selects the active language.
   * @summary Delegates language selection to the configured translation backend when present.
   * @param {string} lang - Language code to activate.
   * @return {void} Does not return a value.
   */
  use(lang: string): void {
    this.translateService?.use(lang);
  }

  /**
   * @description Sets the fallback language, returning an empty result without a provider.
   * @summary Delegates fallback-language selection or emits an empty translation object.
   * @param {string} lang - Language code to use as the fallback.
   * @return {Observable<InterpolatableTranslationObject>} Observable for the fallback-language result.
   */
  setFallbackLang(lang: string): Observable<InterpolatableTranslationObject> {
    return this.translateService
      ? this.translateService.setFallbackLang(lang)
      : of({} as InterpolatableTranslationObject);
  }

  /**
   * @description Returns the active language or English when no provider is configured.
   * @summary Provides a stable language code for consumers with or without ngx-translate.
   * @return {Language} Active language code.
   */
  getCurrentLang(): Language {
    return this.translateService?.getCurrentLang() ?? 'en';
  }

  /**
   * @description Returns cached translations for a language.
   * @summary Reads the shared HTTP loader cache, defaulting to the active language.
   * @param {string} [lang] - Language code whose cached translations should be returned.
   * @return {Translation} Cached translation object, or an empty object when absent.
   */
  getOnCache(lang?: string): Translation {
    if (!lang) {
      lang = this.getCurrentLang();
    }
    return I18nLoader.cache[lang] || {};
  }
}
