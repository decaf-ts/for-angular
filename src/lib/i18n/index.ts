/**
 * @module lib/i18n
 * @description Translation loaders for the library.
 * @summary Exposes the ngx-translate loaders used by the library: {@link I18nFakeLoader} for tests
 * and Storybook, the HTTP-backed loader for applications, and the
 * {@link AgentTranslateFallbackPipe} translation fallback pipe.
 * @link {@link I18nLoader}
 */
export * from './agent-translate-fallback.pipe';
export * from './FakeLoader';
export * from './Loader';
