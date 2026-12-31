/**
 * @module lib/engine/uidecorators/decorators
 * @description Angular-typed wrappers over the `@decaf-ts/ui-decorators` route and guard decorators.
 * @summary Exposes `@uiroutes`, `@uipage`, and `@uiguard`, plus slot-specific guard decorators.
 * The decorators are implemented by `@decaf-ts/ui-decorators`; these wrappers only narrow the
 * Angular guard callback and page component types for this library's consumers.
 * `@uiguard(config?, inheritKeys?, handler?)` accepts a bare handler function or guard class as
 * `canActivate` or an `IUiGuardSlots` object; each slot decorator delegates to `@uiguard` with its
 * selected slot.
 */
import type { Type } from '@angular/core';
import type { CanActivateChildFn, CanActivateFn, CanDeactivateFn, CanMatchFn } from '@angular/router';
import {
  uicanactivate as uidecoratorsUicanactivate,
  uicanactivatechild as uidecoratorsUicanactivatechild,
  uicandeactivate as uidecoratorsUicandeactivate,
  uicanmatch as uidecoratorsUicanmatch,
  uiguard as uidecoratorsUiguard,
  uipage as uidecoratorsUipage,
  uiroutes as uidecoratorsUiroutes,
  type UIFunctionLike,
} from '@decaf-ts/ui-decorators';
import type { DcfGuard } from '../../guards/DcfGuard';
import type { IUiGuardSlots, IUiPageConfig } from './interfaces';
import type { UiGuardInheritance } from './types';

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
  return uidecoratorsUiroutes(props);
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
  return uidecoratorsUipage(config);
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
  return uidecoratorsUiguard(config, inheritKeys, handler);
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
  return uidecoratorsUicanactivate(fn);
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
  return uidecoratorsUicanactivatechild(fn);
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
  return uidecoratorsUicanmatch(fn);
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
  return uidecoratorsUicandeactivate(fn);
}
