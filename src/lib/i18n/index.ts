/**
 * @module lib/i18n
 * @description Translation loaders for the library.
 * @summary Exposes the ngx-translate loaders used by the library: {@link I18nFakeLoader} for tests
 * and Storybook, and the HTTP-backed loader for applications.
 * @link {@link I18nLoader}
 */
export * from './FakeLoader';
export * from './Loader';
