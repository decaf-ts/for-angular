/**
 * @module lib/public-apis
 * @description Public exports for the @decaf-ts/for-angular package.
 * @summary Re-exports the public API surface of the library. Consumers should import from this
 * barrel to access directives, engine utilities, services, i18n loaders and shared types. Each
 * entry is a folder barrel, never an individual file, so the surface stays diffable against the
 * upstream `for-angular` package it is ported from.
 * @link {@link ForAngularCommonModule}
 */

import '@decaf-ts/ui-decorators';

/**
 * @description Current published library version.
 * @summary Identifies the package version exposed by the public API barrel.
 * @const VERSION
 * @memberOf module:lib/public-apis
 */
export const VERSION = '1.6.0';

export * from './components';
export * from './directives';
export * from './engine';
export * from './for-angular-common.module';
export * from './guards';
export * from './handlers';
export * from './i18n';
export * from './link';
export * from './pipes';
export * from './services';
export * from './shared';
export * from './storage';
export * from './text';
export * from './utils';
