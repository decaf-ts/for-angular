/**
 * @module lib/engine/uidecorators/readers
 * @description Typed readers for route and model UI decoration.
 * @summary Single reading layer for the class/property decoration the engine consumes. Route
 * metadata is read through the `@decaf-ts/ui-decorators` readers; the guard slot readers narrow
 * their wide result to the Angular callback and `DcfGuard` class types. Model metadata delegates
 * to the package's `Model.uiModelOf`, `Model.uiListModelOf`, `Model.uiPropertiesOf` and
 * `Model.uiDecorationOf` statics, which stay the single readers for `@uimodel`/`@uilistmodel`.
 */
import { Constructor } from '@decaf-ts/decoration';
import { Model } from '@decaf-ts/decorator-validation';
import {
  uiCanActivateChildOf as packageCanActivateChildOf,
  uiCanActivateOf as packageCanActivateOf,
  uiCanDeactivateOf as packageCanDeactivateOf,
  uiCanMatchOf as packageCanMatchOf,
  type UIListModelMetadata,
  type UIModelMetadata,
} from '@decaf-ts/ui-decorators';
import type { Type } from '@angular/core';
import type { CanDeactivateFn } from '@angular/router';
import type { DcfGuard } from '../../guards/DcfGuard';
import type { IUiGuardSlots } from './interfaces';

export {
  uiGuardOf,
  uiPageOf,
  uiPagesOf,
  uiRouteDecorationOf,
  uiRoutePropertiesOf,
  uiRoutesOf,
} from '@decaf-ts/ui-decorators';

/**
 * @description Reads the `@uimodel` metadata of a model class.
 * @summary Delegates to the `Model.uiModelOf` static attached by `@decaf-ts/ui-decorators`.
 * @param {Constructor<unknown>} cls - Decorated model class.
 * @return {UIModelMetadata | undefined} The recorded metadata, or `undefined` when undecorated.
 * @function uiModelOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiModelOf(cls: Constructor<unknown>): UIModelMetadata | undefined {
  return Model.uiModelOf(cls as Constructor<Model>);
}

/**
 * @description Reads the `@uilistmodel` metadata of a model class.
 * @summary Delegates to the `Model.uiListModelOf` static attached by `@decaf-ts/ui-decorators`.
 * @param {Constructor<unknown>} cls - Decorated model class.
 * @return {UIListModelMetadata | undefined} The recorded metadata, or `undefined` when undecorated.
 * @function uiListModelOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiListModelOf(cls: Constructor<unknown>): UIListModelMetadata | undefined {
  return Model.uiListModelOf(cls as Constructor<Model>);
}

/**
 * @description Lists the property names carrying ui decorations on a model class.
 * @summary Delegates to the `Model.uiPropertiesOf` static attached by `@decaf-ts/ui-decorators`.
 * @param {Constructor<unknown>} cls - Decorated model class.
 * @return {string[]} Decorated property names, in decoration order.
 * @function uiPropertiesOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiPropertiesOf(cls: Constructor<unknown>): string[] {
  return Model.uiPropertiesOf(cls as Constructor<Model>) ?? [];
}

/**
 * @description Reads every decoration recorded on one model property.
 * @summary Delegates to the `Model.uiDecorationOf` static attached by `@decaf-ts/ui-decorators`.
 * @param {Constructor<unknown>} cls - Decorated model class.
 * @param {string} prop - Decorated property name.
 * @return {Record<string, unknown>} The decoration map keyed by decoration key, or `{}`.
 * @function uiDecorationOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiDecorationOf(cls: Constructor<unknown>, prop: string): Record<string, unknown> {
  return (Model.uiDecorationOf(cls as Constructor<Model>, prop as keyof Model) as Record<string, unknown>) ?? {};
}

/**
 * @description Reads the callback or guard class selected for Angular's `canActivate` slot.
 * @summary Looks up the callback through the `@decaf-ts/ui-decorators` reader and narrows the
 * wide handler to the Angular `canActivate` callback or a `DcfGuard` class.
 * @param {Constructor<unknown>} cls - Class carrying route property metadata.
 * @param {string} prop - Decorated property name.
 * @return {IUiGuardSlots['canActivate']} The callback or guard class, when recorded.
 * @function uiCanActivateOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiCanActivateOf(cls: Constructor<unknown>, prop: string): IUiGuardSlots['canActivate'] {
  return packageCanActivateOf(cls, prop) as IUiGuardSlots['canActivate'];
}

/**
 * @description Reads the callback or guard class selected for Angular's `canActivateChild` slot.
 * @summary Looks up the callback through the `@decaf-ts/ui-decorators` reader and narrows the
 * wide handler to the Angular `canActivateChild` callback or a `DcfGuard` class.
 * @param {Constructor<unknown>} cls - Class carrying route property metadata.
 * @param {string} prop - Decorated property name.
 * @return {IUiGuardSlots['canActivateChild']} The callback or guard class, when recorded.
 * @function uiCanActivateChildOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiCanActivateChildOf(cls: Constructor<unknown>, prop: string): IUiGuardSlots['canActivateChild'] {
  return packageCanActivateChildOf(cls, prop) as IUiGuardSlots['canActivateChild'];
}

/**
 * @description Reads the callback or guard class selected for Angular's `canMatch` slot.
 * @summary Looks up the callback through the `@decaf-ts/ui-decorators` reader and narrows the
 * wide handler to the Angular `canMatch` callback or a `DcfGuard` class.
 * @param {Constructor<unknown>} cls - Class carrying route property metadata.
 * @param {string} prop - Decorated property name.
 * @return {IUiGuardSlots['canMatch']} The callback or guard class, when recorded.
 * @function uiCanMatchOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiCanMatchOf(cls: Constructor<unknown>, prop: string): IUiGuardSlots['canMatch'] {
  return packageCanMatchOf(cls, prop) as IUiGuardSlots['canMatch'];
}

/**
 * @description Reads the callback or guard class selected for Angular's `canDeactivate` slot.
 * @summary Looks up the callback through the `@decaf-ts/ui-decorators` reader and narrows the
 * wide handler to the Angular `canDeactivate` callback or a `DcfGuard` class.
 * @template T - Component type accepted by the callback.
 * @param {Constructor<unknown>} cls - Class carrying route property metadata.
 * @param {string} prop - Decorated property name.
 * @return {CanDeactivateFn<T> | Type<Pick<DcfGuard, 'canDeactivate'>> | undefined} The callback or guard class, when recorded.
 * @function uiCanDeactivateOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiCanDeactivateOf<T = unknown>(
  cls: Constructor<unknown>,
  prop: string
): CanDeactivateFn<T> | Type<Pick<DcfGuard, 'canDeactivate'>> | undefined {
  return packageCanDeactivateOf(cls, prop) as unknown as
    | CanDeactivateFn<T>
    | Type<Pick<DcfGuard, 'canDeactivate'>>
    | undefined;
}
