/**
 * @module lib/i18n/FakeLoader
 * @description Provides deterministic in-memory translations.
 * @summary Exposes a fixed English translation object and an ngx-translate loader for tests, demos
 * and fallback scenarios that do not use an HTTP-backed resource.
 * @link {@link I18nFakeLoader}
 */
import { TranslateLoader } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import type { KeyValue } from '../shared/types';

/**
 * @typedef MockedEnTranslationsType
 * @description Shape of the deterministic English translation map.
 * @summary Lists the stable translation keys returned by {@link I18nFakeLoader}.
 * @property {string} FIELD_LABEL - Label text used by field examples.
 * @property {string} FIELD_PLACEHOLDER - Placeholder text used by field examples.
 * @property {string} HELLO - Greeting text.
 * @property {string} GOODBYE - Farewell text.
 * @memberOf module:lib/i18n/FakeLoader
 */

/**
 * @description Minimal English translation map used by tests and demos.
 * @summary Supplies stable keys without requiring an HTTP-backed translation resource.
 * @const MockedEnTranslations
 * @type {MockedEnTranslationsType}
 * @memberOf module:lib/i18n/FakeLoader
 */
export const MockedEnTranslations = {
  FIELD_LABEL: 'Translated Label',
  FIELD_PLACEHOLDER: 'Translated Placeholder',
  HELLO: 'Hello',
  GOODBYE: 'Goodbye',
} as const;

/**
 * @description In-memory ngx-translate loader for predictable local translations.
 * @summary Returns {@link MockedEnTranslations} as an observable whenever translations are requested.
 * @class I18nFakeLoader
 * @example
 * ```ts
 * const loader = new I18nFakeLoader();
 * loader.getTranslation().subscribe((translations) => console.log(translations.HELLO));
 * ```
 * @mermaid
 * sequenceDiagram
 *   Consumer->>I18nFakeLoader: getTranslation()
 *   I18nFakeLoader->>MockedEnTranslations: Read fixed map
 *   I18nFakeLoader-->>Consumer: Emit translation object
 */
export class I18nFakeLoader implements TranslateLoader {
  /**
   * @description Returns the built-in English translation map.
   * @summary Supplies translations synchronously through an observable for deterministic consumers.
   * @return {Observable<KeyValue>} Observable containing the translation map.
   */
  getTranslation(): Observable<KeyValue> {
    return of(MockedEnTranslations);
  }
}
