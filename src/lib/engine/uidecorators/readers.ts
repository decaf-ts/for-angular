/**
 * @module lib/engine/uidecorators/readers
 * @description Readers mirroring `uiModelOf` / `uiPropertiesOf` / `uiDecorationOf`.
 * @summary Single reading layer for the class/property decoration the engine consumes: the
 * route decorators (`@uiroutes`/`@uipage`/`@uiguard`) and the ui-decorators model metadata
 * (`@uimodel`/`@uilistmodel` and the per-property decorations). Model statics like
 * `Model.uiModelOf` are runtime-attached by ui-decorators without type declarations, so every
 * consumer goes through these typed wrappers.
 */
import { Constructor, DecorationKeys, Metadata } from '@decaf-ts/decoration';
import { UIKeys, type UIListModelMetadata, type UIModelMetadata } from '@decaf-ts/ui-decorators';
import type { Type } from '@angular/core';
import type { CanActivateChildFn, CanActivateFn, CanDeactivateFn, CanMatchFn } from '@angular/router';
import type { DcfGuard } from '../../guards/DcfGuard';
import { RouteActivationHandlerKeys, RouteKeys } from './constants';
import type { IUiPageConfig, IUiPageEntry, IUiGuardSlots, IUiRoutesMetadata } from './interfaces';
import type { UiGuardMetadata } from './types';

/**
 * @description Reads the `@uimodel` metadata of a model class.
 * @summary Mirrors the runtime `Model.uiModelOf` attachment through a typed wrapper.
 * @param {Constructor<unknown>} cls - Decorated model class.
 * @return {UIModelMetadata | undefined} The recorded metadata, or `undefined` when undecorated.
 * @function uiModelOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiModelOf(cls: Constructor<unknown>): UIModelMetadata | undefined {
  return Metadata.get(cls, Metadata.key(UIKeys.REFLECT, UIKeys.UIMODEL));
}

/**
 * @description Reads the `@uilistmodel` metadata of a model class.
 * @summary Mirrors the runtime `Model.uiListModelOf` attachment through a typed wrapper.
 * @param {Constructor<unknown>} cls - Decorated model class.
 * @return {UIListModelMetadata | undefined} The recorded metadata, or `undefined` when undecorated.
 * @function uiListModelOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiListModelOf(cls: Constructor<unknown>): UIListModelMetadata | undefined {
  return Metadata.get(cls, Metadata.key(UIKeys.REFLECT, UIKeys.UILISTMODEL));
}

/**
 * @description Lists the property names carrying ui decorations on a model class.
 * @summary Mirrors the runtime `Model.uiPropertiesOf` attachment through a typed wrapper.
 * @param {Constructor<unknown>} cls - Decorated model class.
 * @return {string[]} Decorated property names, in decoration order.
 * @function uiPropertiesOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiPropertiesOf(cls: Constructor<unknown>): string[] {
  const meta = Metadata.get(cls, Metadata.key(UIKeys.REFLECT, DecorationKeys.PROPERTIES));
  return meta ? Object.keys(meta) : [];
}

/**
 * @description Reads every decoration recorded on one model property.
 * @summary Mirrors the runtime `Model.uiDecorationOf` attachment (no `key` argument: the whole
 * decoration map, keyed by `UIKeys` values).
 * @param {Constructor<unknown>} cls - Decorated model class.
 * @param {string} prop - Decorated property name.
 * @return {Record<string, unknown>} The decoration map keyed by decoration key, or `{}`.
 * @function uiDecorationOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiDecorationOf(cls: Constructor<unknown>, prop: string): Record<string, unknown> {
  const meta = Metadata.get(cls, Metadata.key(UIKeys.REFLECT, DecorationKeys.PROPERTIES, prop));
  return meta ?? {};
}

/**
 * @description Reads route collection metadata recorded by `@uiroutes()`.
 * @summary Returns the route table name and optional class properties from its class metadata.
 * @param {Constructor<unknown>} cls - Class carrying route decorator metadata.
 * @return {IUiRoutesMetadata | undefined} Route collection metadata when present.
 * @function uiRoutesOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiRoutesOf(cls: Constructor<unknown>): IUiRoutesMetadata | undefined {
  return Metadata.get(cls, Metadata.key(RouteKeys.REFLECT, RouteKeys.ROUTES));
}

/**
 * @description Lists decorated route property names in metadata order.
 * @summary Reads the property metadata map created by route property decorators.
 * @param {Constructor<unknown>} cls - Class carrying route property metadata.
 * @return {string[]} Route property names, or an empty array when none are decorated.
 * @function uiRoutePropertiesOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiRoutePropertiesOf(cls: Constructor<unknown>): string[] {
  const meta = Metadata.get(cls, Metadata.key(RouteKeys.REFLECT, DecorationKeys.PROPERTIES));
  return meta ? Object.keys(meta) : [];
}

/**
 * @description Reads route decoration metadata for one decorated property.
 * @summary Returns either the full metadata map or the value under the requested metadata key.
 * @param {Constructor<unknown>} cls - Class carrying route property metadata.
 * @param {string} prop - Decorated property name.
 * @param {string} [key] - Optional decoration key whose value should be returned.
 * @return {IUiPageConfig} Selected decoration value or full property metadata; undefined when absent.
 * @function uiRouteDecorationOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiRouteDecorationOf(cls: Constructor<unknown>, prop: string, key?: string): IUiPageConfig {
  const meta = Metadata.get(cls, Metadata.key(RouteKeys.REFLECT, DecorationKeys.PROPERTIES, prop));
  return meta && key ? meta[key] : meta;
}

/**
 * @description Reads the `@uipage` configuration stored on one class property.
 * @summary Selects the page configuration from the property's route metadata.
 * @param {Constructor<unknown>} cls - Class carrying route property metadata.
 * @param {string} prop - Decorated property name.
 * @return {IUiPageConfig | undefined} Page configuration when the property has `@uipage` metadata.
 * @function uiPageOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiPageOf(cls: Constructor<unknown>, prop: string): IUiPageConfig | undefined {
  return uiRouteDecorationOf(cls, prop, RouteKeys.PAGE);
}

/**
 * @description Lists every decorated page field in declaration order.
 * @summary Combines each `@uipage` configuration with its reflected field type.
 * @param {Constructor<unknown>} cls - Class carrying route property metadata.
 * @return {IUiPageEntry[]} Page entries in declaration order.
 * @function uiPagesOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiPagesOf(cls: Constructor<unknown>): IUiPageEntry[] {
  return uiRoutePropertiesOf(cls)
    .map((prop) => ({ prop, config: uiPageOf(cls, prop) as IUiPageConfig, type: Metadata.type(cls, prop) }))
    .filter((entry) => entry.config !== undefined);
}

/**
 * @description Reads the `@uiguard` configuration recorded on a field.
 * @summary Returns the application keys and inheritance setting unchanged, or `undefined` when absent.
 * @param {Constructor<unknown>} cls - Class carrying route property metadata.
 * @param {string} prop - Decorated property name.
 * @return {UiGuardMetadata | undefined} Guard configuration when present.
 * @function uiGuardOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiGuardOf(cls: Constructor<unknown>, prop: string): UiGuardMetadata | undefined {
  return uiRouteDecorationOf(cls, prop, RouteKeys.GUARD) as unknown as UiGuardMetadata | undefined;
}

/**
 * @description Reads the callback or guard class selected for Angular's `canActivate` slot.
 * @summary Looks up the callback using `RouteActivationHandlerKeys.canActivate`.
 * @param {Constructor<unknown>} cls - Class carrying route property metadata.
 * @param {string} prop - Decorated property name.
 * @return {IUiGuardSlots['canActivate']} The callback or guard class, when recorded.
 * @function uiCanActivateOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiCanActivateOf(cls: Constructor<unknown>, prop: string): IUiGuardSlots['canActivate'] {
  return uiRouteDecorationOf(cls, prop, RouteActivationHandlerKeys.canActivate) as unknown as
    IUiGuardSlots['canActivate'];
}

/**
 * @description Reads the callback or guard class selected for Angular's `canActivateChild` slot.
 * @summary Looks up the callback using `RouteActivationHandlerKeys.canActivateChild`.
 * @param {Constructor<unknown>} cls - Class carrying route property metadata.
 * @param {string} prop - Decorated property name.
 * @return {IUiGuardSlots['canActivateChild']} The callback or guard class, when recorded.
 * @function uiCanActivateChildOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiCanActivateChildOf(cls: Constructor<unknown>, prop: string): IUiGuardSlots['canActivateChild'] {
  return uiRouteDecorationOf(cls, prop, RouteActivationHandlerKeys.canActivateChild) as unknown as
    IUiGuardSlots['canActivateChild'];
}

/**
 * @description Reads the callback or guard class selected for Angular's `canMatch` slot.
 * @summary Looks up the callback using `RouteActivationHandlerKeys.canMatch`.
 * @param {Constructor<unknown>} cls - Class carrying route property metadata.
 * @param {string} prop - Decorated property name.
 * @return {IUiGuardSlots['canMatch']} The callback or guard class, when recorded.
 * @function uiCanMatchOf
 * @memberOf module:lib/engine/uidecorators/readers
 */
export function uiCanMatchOf(cls: Constructor<unknown>, prop: string): IUiGuardSlots['canMatch'] {
  return uiRouteDecorationOf(cls, prop, RouteActivationHandlerKeys.canMatch) as unknown as IUiGuardSlots['canMatch'];
}

/**
 * @description Reads the callback or guard class selected for Angular's `canDeactivate` slot.
 * @summary Looks up the callback using `RouteActivationHandlerKeys.canDeactivate`.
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
  return uiRouteDecorationOf(cls, prop, RouteActivationHandlerKeys.canDeactivate) as unknown as
    | CanDeactivateFn<T>
    | Type<Pick<DcfGuard, 'canDeactivate'>>
    | undefined;
}
