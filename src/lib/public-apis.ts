/**
 * @module module:lib/public-apis
 * @description Public exports for the for-angular package.
 * @summary Re-exports the public API surface for the Decaf for-Angular integration. Consumers
 * should import from this barrel to access components, engine utilities, directives, helpers,
 * and i18n loaders provided by the library. The `primitives` and `slots` surfaces are
 * standalone secondary entry points (`@decaf-ts/for-angular/primitives` and
 * `@decaf-ts/for-angular/slots`) and are intentionally not re-exported here.
 *
 * @link {@link ForAngularCommonModule}
 */

import '@decaf-ts/ui-decorators';

export * from './components';
export * from './directives';
export * from './engine';
export * from './for-angular-common.module';
export * from './i18n/Loader';
export * from './pipes';
export * from './services';
export * from './utils';
/**
 * @description Angular integration for the Decaf framework
 * @summary This module provides Angular components and services for integrating with the Decaf framework.
 * It includes components for rendering models, CRUD operations, and form handling, as well as
 * rendering engines and utility functions to facilitate Angular application development with Decaf.
 * @module for-angular
 */
