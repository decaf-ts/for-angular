/**
 * @module lib/engine/uidecorators/constants
 * @description Metadata keys used by the route decorators.
 * @summary Defines the metadata namespaces used by the route decorators. Route configuration keys
 * live under `RouteKeys`; Angular activation callbacks use `RouteActivationHandlerKeys` so their
 * metadata remains distinct while sharing the same property decoration map.
 */
import { ActionRoles, UIKeys } from '@decaf-ts/ui-decorators';

export { ActionRoles };

/**
 * @description Metadata keys for route tables and page configuration.
 * @summary Names class-level route metadata and property-level `@uipage` and `@uiguard` metadata.
 * @const RouteKeys
 * @memberOf module:lib/engine/uidecorators/constants
 */
export const RouteKeys = {
  /** Base reflection key, shared with ui-decorators. */
  REFLECT: UIKeys.REFLECT,
  /** Class key written by `@uiroutes()`. */
  ROUTES: 'uiroutes',
  /** Property key written by `@uipage(config)`. */
  PAGE: 'uipage',
  /** Property key written by `@uiguard(config)`. */
  GUARD: 'uiguard',
} as const;

/**
 * @description Metadata keys for Angular route activation callbacks.
 * @summary Maps Angular guard slots to their stable ui-decorators property keys. These keys are
 * separate from `RouteKeys` because each callback is stored independently from guard config.
 * @const RouteActivationHandlerKeys
 * @memberOf module:lib/engine/uidecorators/constants
 */
export const RouteActivationHandlerKeys = {
  /** Property key written by `@uicanactivate(fn)`. */
  canActivate: 'uicanactivate',
  /** Property key written by `@uicanactivatechild(fn)`. */
  canActivateChild: 'uicanactivatechild',
  /** Property key written by `@uicanmatch(fn)`. */
  canMatch: 'uicanmatch',
  /** Property key written by `@uicandeactivate(fn)`. */
  canDeactivate: 'uicandeactivate',
} as const;

/**
 * @description Default route keys inherited by child routes.
 * @summary Lists plain-string route keys that a child route (generated CRUD child or declared child,
 * any depth) copies from its parent route object when it declares no own value.
 * - `blockOperations`: library key; operation blocking must reach the CRUD children.
 * - `canActivate`: a component-less parent's guard does not re-run when switching children.
 * - `canDeactivate`: only useful on the leaf that holds the component.
 * - `runGuardsAndResolvers`: follows `canActivate`.
 * - `requires`: library key; `*visibleWhen` reads it from the active route config.
 * Not listed because Angular already makes them effective for children: `canMatch`,
 * `canActivateChild`, `resolve`, `providers`, `title`, `data`.
 * This is the initial build-time inheritance policy for generated CRUD children, declared children,
 * and plain route arrays. The `@uiguard(config, inheritKeys, handler)` decorator selects inheritance
 * for a route and its children; omitted `inheritKeys` means `true`. It can extend, replace, or reset
 * this policy. The mode is never written onto the route object.
 * @const DEFAULT_INHERIT_KEYS
 * @memberOf module:lib/engine/uidecorators/constants
 */
export const DEFAULT_INHERIT_KEYS = [
  'blockOperations',
  'canActivate',
  'canDeactivate',
  'runGuardsAndResolvers',
  'requires',
] as const;
