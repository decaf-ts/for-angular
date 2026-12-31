/**
 * @module lib/engine/uidecorators/decorators
 * @description Decorators that record route declarations and guard callbacks.
 * @summary Exposes `@uiroutes`, `@uipage`, and `@uiguard`, plus slot-specific guard decorators.
 * `@uiguard(config?, inheritKeys?, handler?)` accepts a bare handler function or guard class as
 * `canActivate` or an `IUiGuardSlots` object; each slot decorator delegates to `@uiguard` with its
 * selected slot.
 */
import type { Type } from '@angular/core';
import type { CanActivateChildFn, CanActivateFn, CanDeactivateFn, CanMatchFn } from '@angular/router';
import { Decoration, Metadata, metadata, propMetadata } from '@decaf-ts/decoration';
import { getUIAttributeKey, UIFunctionLike } from '@decaf-ts/ui-decorators';
import type { DcfGuard } from '../../guards/DcfGuard';
import { RouteActivationHandlerKeys, RouteKeys } from './constants';
import type { IUiGuardSlots, IUiPageConfig, IUiRoutesMetadata } from './interfaces';
import type { UiGuardInheritance } from './types';

function uiroutesBase(props?: Record<string, unknown>) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (original: any) => {
    const meta: IUiRoutesMetadata = { name: original.name, props };
    return metadata(Metadata.key(RouteKeys.REFLECT, RouteKeys.ROUTES), meta)(original);
  };
}

/**
 * @description Marks a class as a route table.
 * @summary Records the class name and optional properties for `toAngularRoutes` to recognize as
 * a source of `@uipage` declarations.
 * @param {Record<string, unknown>} [props] - Optional metadata associated with the route table.
 * @return {ClassDecorator} A class decorator that records route collection metadata.
 * @function uiroutes
 * @category Class Decorators
 */
export function uiroutes(props?: Record<string, unknown>) {
  return Decoration.for(RouteKeys.ROUTES).define({ decorator: uiroutesBase, args: [props] }).apply();
}

function uipageBase<P = Record<string, unknown>>(config: IUiPageConfig<P>) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (original: any, propertyKey?: any) =>
    propMetadata(getUIAttributeKey(propertyKey, RouteKeys.PAGE), config)(original, propertyKey);
}

/**
 * @description Declares a routed page on a class field.
 * @summary Records the route configuration; the field's reflected type can select its page
 * component during route transformation.
 * @template P - Page component shape used to type page inputs.
 * @param {IUiPageConfig<P>} config - Route and page configuration to record.
 * @return {PropertyDecorator} A property decorator that records the route configuration.
 * @function uipage
 * @category Property Decorators
 */
export function uipage<P = Record<string, unknown>>(config: IUiPageConfig<P>) {
  return Decoration.for(RouteKeys.PAGE).define({ decorator: uipageBase, args: [config] }).apply();
}

function uiguardBase<G extends object = Record<string, unknown>>(
  config: G | undefined,
  inheritKeys: UiGuardInheritance,
  slots: IUiGuardSlots
) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (original: any, propertyKey?: any) => {
    if (config)
      propMetadata(getUIAttributeKey(propertyKey, RouteKeys.GUARD), { props: config, inheritKeys })(
        original,
        propertyKey
      );
    for (const slot of Object.keys(slots) as (keyof IUiGuardSlots)[])
      propMetadata(getUIAttributeKey(propertyKey, RouteActivationHandlerKeys[slot]), slots[slot])(
        original,
        propertyKey
      );
  };
}

/**
 * @description Records route access keys, inheritance policy, and optional Angular guard callbacks.
 * @summary The third argument accepts a bare function or guard class for `canActivate` or an
 * `IUiGuardSlots` object selecting one or more slots. Slot decorators delegate to this decorator.
 * When `config` is omitted, callback metadata is recorded without guard configuration, allowing
 * the slot decorators to stack with `@uiguard(config)` on the same field.
 * @template G - Shape of the application-specific access keys.
 * @param {G} [config] - Application access keys recorded on the route.
 * @param {UiGuardInheritance} [inheritKeys=true] - Inheritance mode for this route and descendants.
 * @param {UIFunctionLike | Type<Pick<DcfGuard, 'canActivate'>> | IUiGuardSlots} [handler={}] - Callback or guard class for `canActivate`, or callbacks keyed by Angular guard slot.
 * @return {PropertyDecorator} A property decorator that records guard settings and callbacks.
 * @function uiguard
 * @category Property Decorators
 */
export function uiguard<G extends object = Record<string, unknown>>(
  config?: G,
  inheritKeys: UiGuardInheritance = true,
  handler: UIFunctionLike | Type<Pick<DcfGuard, 'canActivate'>> | IUiGuardSlots = {}
) {
  // A bare function fills `canActivate`; the object form selects other slots.
  const handlerFn: IUiGuardSlots = typeof handler === 'function' ? { canActivate: handler } : handler;
  return Decoration.for(RouteKeys.GUARD)
    .define({ decorator: uiguardBase, args: [config, inheritKeys, handlerFn] })
    .apply();
}

/**
 * @description Selects the Angular `canActivate` slot for a route.
 * @summary Delegates to `uiguard` with the callback assigned to the `canActivate` slot.
 * @param {CanActivateFn | Type<Pick<DcfGuard, 'canActivate'>>} fn - Callback or guard class recorded for the route's activation check.
 * @return {PropertyDecorator} A property decorator that records the callback.
 * @function uicanactivate
 * @category Property Decorators
 */
export function uicanactivate(fn: CanActivateFn | Type<Pick<DcfGuard, 'canActivate'>>) {
  return uiguard(undefined, true, { canActivate: fn });
}

/**
 * @description Selects the Angular `canActivateChild` slot for a route.
 * @summary Delegates to `uiguard` with the callback assigned to the `canActivateChild` slot.
 * @param {CanActivateChildFn | Type<Pick<DcfGuard, 'canActivateChild'>>} fn - Callback or guard class recorded for child activation checks.
 * @return {PropertyDecorator} A property decorator that records the callback.
 * @function uicanactivatechild
 * @category Property Decorators
 */
export function uicanactivatechild(fn: CanActivateChildFn | Type<Pick<DcfGuard, 'canActivateChild'>>) {
  return uiguard(undefined, true, { canActivateChild: fn });
}

/**
 * @description Selects the Angular `canMatch` slot for a route.
 * @summary Delegates to `uiguard` with the callback assigned to the `canMatch` slot.
 * @param {CanMatchFn | Type<Pick<DcfGuard, 'canMatch'>>} fn - Callback or guard class recorded for route matching.
 * @return {PropertyDecorator} A property decorator that records the callback.
 * @function uicanmatch
 * @category Property Decorators
 */
export function uicanmatch(fn: CanMatchFn | Type<Pick<DcfGuard, 'canMatch'>>) {
  return uiguard(undefined, true, { canMatch: fn });
}

/**
 * @description Selects the Angular `canDeactivate` slot for a route component.
 * @summary Delegates to `uiguard` with the callback assigned to the `canDeactivate` slot.
 * @template T - Component type passed to the deactivation callback.
 * @param {CanDeactivateFn<T> | Type<Pick<DcfGuard, 'canDeactivate'>>} fn - Callback or guard class recorded for component deactivation.
 * @return {PropertyDecorator} A property decorator that records the callback.
 * @function uicandeactivate
 * @category Property Decorators
 */
export function uicandeactivate<T>(fn: CanDeactivateFn<T> | Type<Pick<DcfGuard, 'canDeactivate'>>) {
  return uiguard(undefined, true, { canDeactivate: fn as CanDeactivateFn<unknown> | Type<Pick<DcfGuard, 'canDeactivate'>> });
}
