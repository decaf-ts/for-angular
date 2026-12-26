/**
 * @module lib/engine/routes
 * @description Route transformation helpers for the rendering engine.
 * @summary Converts decorated or plain Decaf route declarations into Angular routes, merging
 * list/CRUD view shorthands and forwarding route handlers to the default page.
 */

import { inject, reflectComponentType, type Type } from '@angular/core';
import type { Data, GuardResult, MaybeAsync, ResolveFn } from '@angular/router';
import { isOperationBlocked } from '@decaf-ts/core';
import { InternalError } from '@decaf-ts/db-decorators';
import { Constructor } from '@decaf-ts/decoration';
import { Model } from '@decaf-ts/decorator-validation';
import type { DcfGuard } from '../guards/DcfGuard';
import { CrudOperationRoles } from '../shared/constants';
import { getLogger } from '../shared/helpers';
import type { IDcfRouteOptions } from '../shared/interfaces';
import type { KeyValue } from '../shared/types';
import { NgxRenderingEngine } from './NgxRenderingEngine';
import { isModelLoader } from './decorators';
import type { IDcfRoutesOptions, IDcfUiRouteConfig, IDcfUiRouteView } from './interfaces';
import type { ResolvedUiRouteConfig, UiRouteSource } from './types';
import {
  DEFAULT_INHERIT_KEYS,
  uiCanActivateChildOf,
  uiCanActivateOf,
  uiCanDeactivateOf,
  uiCanMatchOf,
  uiGuardOf,
  uiPagesOf,
  uiRoutesOf,
} from './uidecorators';
import type { IUiGuardSlots } from './uidecorators/interfaces';
import type { ModelLoader } from './uidecorators/types';

/**
 * @description Angular route fields that are never copied from a parent by `inheritKeys: true`.
 * @summary These keys describe route structure, route-local data or route behavior and must stay
 * attached to the route where they were declared.
 * @memberOf module:lib/engine/routes
 */
const NEVER_INHERIT_KEYS = new Set([
  'path',
  'children',
  'loadComponent',
  'component',
  'loadChildren',
  'outlet',
  'resolve',
  'menu',
  'data',
  'redirectTo',
  'pathMatch',
  'providers',
  'canActivate',
  'canActivateChild',
  'canMatch',
  'canDeactivate',
  'canLoad',
  'matcher',
]);
/**
 * @description Guard prop names reserved for route guards and inheritance configuration.
 * @summary A guard cannot assign these through `props`; guards come from slot decorators and
 * inheritance is selected through the second `@uiguard` argument; callbacks may be supplied as
 * the third argument, either as a bare `canActivate` function or guard class (a bare guard class
 * selects `canActivate`) or an object of guard slots.
 * @memberOf module:lib/engine/routes
 */
const RESERVED_GUARD_PROPS = ['canActivate', 'canActivateChild', 'canMatch', 'canDeactivate', 'inheritKeys'] as const;

/** @description Effective route-key inheritance policy after applying the current guard setting. */
// eslint-disable-next-line @typescript-eslint/array-type -- catharsis (npm run docs) cannot parse `readonly string[]` type expressions
type InheritPolicy = ReadonlyArray<string> | true;

/**
 * @description Library access keys a route may declare in `@uipage`.
 * @summary Declared without `@uiguard`, they also join the inheritance policy of the route, so the
 * children receive them.
 * @memberOf module:lib/engine/routes
 */
const ACCESS_KEYS = ['blockOperations', 'requires', 'roles', 'namespaces'] as const;

/**
 * @description Route keys forwarded verbatim by the transformation.
 * @summary Angular `Route` fields plus the library access keys (`blockOperations`, `requires`,
 * `roles`, `namespaces`) are copied from the declaration onto the output route when defined; the
 * `@uiguard` props are applied afterwards and win. Any other unconsumed key is dropped.
 * @memberOf module:lib/engine/routes
 */
const RouteReservedKeys = [
  'redirectTo',
  'pathMatch',
  'outlet',
  'canActivate',
  'canActivateChild',
  'canDeactivate',
  'canMatch',
  'canLoad',
  'matcher',
  'resolve',
  'providers',
  'runGuardsAndResolvers',
  'title',
  'loadComponent',
  'component',
  'loadChildren',
  ...ACCESS_KEYS,
] as const;

/**
 * @description Builds the Angular route `data` consumed by the default page.
 * @summary Starts with caller-provided `data`, normalizes `views` and list/CRUD shorthands,
 * copies Decaf page inputs, and adds model and operation metadata. Page inputs are added only
 * when this route uses the default page; caller page props override the generated `route` value.
 * @param {ResolvedUiRouteConfig} config - Resolved route declaration.
 * @param {string | Constructor.<Model> | ModelLoader} model - Model declared on the route or its page config.
 * @param {string} fullPath - Full path used as the default page `route` input.
 * @param {string} [decoratedOperation] - Operation supplied by the model's UI decoration.
 * @return {Data} Route data for Angular and the page component.
 * @function toPageProps
 * @memberOf module:lib/engine/routes
 */
function toPageProps(
  config: ResolvedUiRouteConfig,
  model: IDcfUiRouteConfig['model'],
  fullPath: string,
  decoratedOperation?: string
): Data {
  const data: Data = { ...(config.data ?? {}) };
  const list = config.list ? mergeRouteView(config.views?.list, config.list) : config.views?.list;
  const crud = config.crud ? mergeRouteView(config.views?.crud, config.crud) : config.views?.crud;
  const views = config.views !== undefined || list !== undefined || crud !== undefined ? { list, crud } : undefined;
  if (views !== undefined) data['views'] = views;
  // Removed generated renderer/component/props keys: the page selects the active `views` entry
  // and forwards its model, tag and props to the standalone renderer.
  if (config.handlers) {
    data['handlers'] = config.handlers;
  }
  if (config.showMenu !== undefined) {
    data['showMenu'] = config.showMenu;
  }
  if (config.showHeader !== undefined) {
    data['showHeader'] = config.showHeader;
  }
  if (config.title !== undefined) {
    data['title'] = config.title;
  }
  const fixedOperation = config.operation ?? decoratedOperation;
  if (fixedOperation) {
    data['operation'] = fixedOperation;
  }
  if (config.modelId !== undefined) {
    data['modelId'] = config.modelId;
  }
  if (model) {
    if (!isModelLoader(model)) {
      const modelName = NgxRenderingEngine.modelNameOf(model as Constructor<Model> | Model | string);
      if (modelName !== undefined) data['modelName'] = modelName;
    }
  }
  // Routes rendered by the default DcfPageComponent get the page inputs as same-named data keys
  // (withComponentInputBinding binds them; CRUD children inherit them from the component-less parent).
  const usesDefaultPage =
    config.loadComponent === undefined &&
    config.component === undefined &&
    config.loadChildren === undefined &&
    config.redirectTo === undefined;
  if (usesDefaultPage) {
    // `page` props (title, size, fullscreen, route...) become same-named page inputs; the
    // declared path is the default `route` and `page.route` may override it.
    // `page.model` already became `modelName`; the `model` input holds the loaded record.
    const { model: _pageModel, ...pageInputs } = config.page ?? {};
    Object.assign(data, { route: absolutePath(fullPath) }, pageInputs);
  }
  return data;
}

/**
 * @description Transforms `@uiroutes`/`@uipage`/`@uiguard` metadata (or a plain route array) into Angular routes.
 * @summary Applies the full transformation contract: plain routes are kept with the Decaf extra
 * keys moved into `data`; decorated `@uipage` fields without a `path` use their property name,
 * unless they declare a `matcher`, while an explicit empty path remains empty; lazy route model
 * loaders resolve `modelName` with an Angular route resolver,
 * while merged raw `views` pass through as `data.views` for the page to select the active view;
 * CRUD routes expand into a component-less parent plus `''`,
 * `:operation` and `:operation/:modelId` children; fixed-operation model routes stay single;
 * `views` and top-level `list`/`crud` shorthands become one merged `views` data key; routes without
 * a component get the default page loader (except redirects and group parents); `@uiguard` props
 * are spread on the declaring route, its second argument selects child inheritance, and its third
 * argument or a slot decorator supplies Angular guard callbacks. Child
 * routes copy parent values allowed by `DEFAULT_INHERIT_KEYS` and the effective `inheritKeys` mode.
 * @param {UiRouteSource} source - Class decorated with `@uiroutes()` and `@uipage` fields, or a plain route array.
 * @param {IDcfRoutesOptions} [options] - Options; `pageComponent` supplies the default page loader.
 * @return {IDcfRouteOptions[]} Expanded Angular routes.
 * @throws {InternalError} When a `'**'` wildcard is not last at its level, a non-empty `path`
 * is duplicated at the same level, `model` is given as an instance, guard-only keys appear in `@uiguard` props,
 * or a routable route needs the default page
 * while `options.pageComponent` is not configured.
 * @function toAngularRoutes
 * @memberOf module:lib/engine/routes
 */
export function toAngularRoutes(source: UiRouteSource, options: IDcfRoutesOptions = {}): IDcfRouteOptions[] {
  const configs = Array.isArray(source) ? source : uiPageConfigs(source);
  return expandLevel(configs, '', options, DEFAULT_INHERIT_KEYS);
}

/**
 * @description Copies each listed key from `from` onto `route` when `route` has no own value.
 * @summary Values are copied by reference (no clone, no array merge); `undefined` counts as no value,
 * so a child's own declaration (including `[]`) always wins.
 * @param {IDcfRouteOptions} route - Route receiving inherited keys.
 * @param {IDcfRouteOptions | undefined} from - Parent route object (already final).
 * @param {ReadonlyArray.<string> | true} keys - Effective inheritance policy.
 * @function inheritRouteKeys
 * @memberOf module:lib/engine/routes
 */
function inheritRouteKeys(route: IDcfRouteOptions, from: IDcfRouteOptions | undefined, keys: InheritPolicy): void {
  if (!from) return;
  const entries = keys === true ? Object.keys(from).filter((key) => !NEVER_INHERIT_KEYS.has(key)) : keys;
  for (const key of entries) {
    const value = (from as KeyValue)[key];
    if (value !== undefined && (route as KeyValue)[key] === undefined) (route as KeyValue)[key] = value;
  }
}

/** @description Functional form of one Angular guard slot (a class token is excluded). */
type GuardSlotFn<K extends keyof IUiGuardSlots> = Extract<NonNullable<IUiGuardSlots[K]>, (...args: never[]) => unknown>;

/**
 * @description Converts a guard class into a functional guard, leaving plain functions unchanged.
 * @summary A guard class is detected by a slot-named method on its prototype
 * (`typeof guard.prototype[slot] === 'function'`, true for classes and false for arrow functions,
 * async arrows and function declarations). The returned function resolves the class through
 * Angular's `inject()` and calls its slot method. Plain guard functions pass through unchanged
 * (same reference).
 * @template K - Angular guard slot name.
 * @param {K} slot - Guard slot to read from a guard class.
 * @param {NonNullable<IUiGuardSlots[K]>} guard - Guard class or functional guard.
 * @return {GuardSlotFn<K>} A functional guard ready for the Angular route slot.
 * @function toGuardFn
 * @memberOf module:lib/engine/routes
 */
function toGuardFn<K extends keyof IUiGuardSlots>(slot: K, guard: NonNullable<IUiGuardSlots[K]>): GuardSlotFn<K> {
  if (
    typeof guard === 'function' &&
    typeof (guard as unknown as { prototype?: Record<string, unknown> }).prototype?.[slot] === 'function'
  ) {
    const ctor = guard as unknown as Type<Pick<DcfGuard, K>>;
    return ((...args: unknown[]) => {
      const instance = inject(ctor);
      return (instance[slot] as (...params: unknown[]) => MaybeAsync<GuardResult>)(...args);
    }) as GuardSlotFn<K>;
  }
  return guard as GuardSlotFn<K>;
}

/**
 * @description Reads the `@uipage` (and `@uiguard`) fields of a `@uiroutes()` class as route configs.
 * @summary Uses the `uidecorators` readers (decoration metadata, declaration order). A field
 * whose `design:type` is an Angular component becomes the route's page; `Object` (type-only
 * import) or no type falls back to `loadComponent` or the default lazy page. Guard callbacks
 * recorded as classes are converted to functional guards through {@link toGuardFn}.
 * @param {Constructor<unknown>} source - Class decorated with `@uiroutes()`.
 * @return {ResolvedUiRouteConfig[]} One config per decorated field.
 * @throws {InternalError} When the class is not decorated with `@uiroutes()`.
 * @function uiPageConfigs
 * @memberOf module:lib/engine/routes
 */
function uiPageConfigs(source: Constructor<unknown>): ResolvedUiRouteConfig[] {
  if (!uiRoutesOf(source)) {
    throw new InternalError(`Invalid route source: ${source?.name} is not decorated with @uiroutes().`);
  }
  return uiPagesOf(source).map(({ prop, config, type }) => {
    const resolved = { ...config } as ResolvedUiRouteConfig;
    // Angular rejects `path` together with `matcher`, so a matcher route gets no default path.
    if (resolved.path === undefined && resolved.matcher === undefined) resolved.path = prop;
    const guard = uiGuardOf(source, prop);
    if (guard) resolved.guard = guard;
    const activate = uiCanActivateOf(source, prop);
    const activateChild = uiCanActivateChildOf(source, prop);
    const match = uiCanMatchOf(source, prop);
    const deactivate = uiCanDeactivateOf(source, prop);
    if (activate) resolved.canActivate = [toGuardFn('canActivate', activate)];
    if (activateChild) resolved.canActivateChild = [toGuardFn('canActivateChild', activateChild)];
    if (match) resolved.canMatch = [toGuardFn('canMatch', match)];
    if (deactivate) resolved.canDeactivate = [toGuardFn('canDeactivate', deactivate)];
    if (isComponentType(type) && resolved.loadComponent === undefined && resolved.component === undefined) {
      resolved.pageType = type;
    }
    return resolved;
  });
}

/**
 * @description Tells whether a field `design:type` is an Angular component class.
 * @param {unknown} type - The recorded `design:type`.
 * @return {boolean} `true` for a component class, `false` for `Object`, primitives or undefined.
 * @function isComponentType
 * @memberOf module:lib/engine/routes
 */
function isComponentType(type: unknown): type is Type<unknown> {
  if (typeof type !== 'function' || type === Object) return false;
  try {
    return !!reflectComponentType(type as Type<unknown>);
  } catch {
    return false;
  }
}

/**
 * @description Expands and validates one level of route configs.
 * @summary Validates wildcard position and model shapes, and rejects duplicate non-empty paths
 * at the same level; multiple empty paths are allowed. Then transforms each config.
 * @param {UiRouteConfig[]} configs - Route configs at this level.
 * @param {string} parentPath - Full path of the parent route (empty at the root).
 * @param {IDcfRouteOptions} options - Transformation options.
 * @param {ReadonlyArray.<string> | true} inheritKeys - Effective inheritance policy of this level.
 * @param {IDcfRouteOptions} [parent] - Parent route object (final), source of inherited keys.
 * @return {IDcfRouteOptions[]} Transformed routes of this level.
 * @function expandLevel
 * @memberOf module:lib/engine/routes
 */
function expandLevel(
  configs: IDcfUiRouteConfig[],
  parentPath: string,
  options: IDcfRoutesOptions,
  inheritKeys: InheritPolicy,
  parent?: IDcfRouteOptions
): IDcfRouteOptions[] {
  validateLevel(configs);
  return configs.map((config) => transformRoute(config, parentPath, options, inheritKeys, parent));
}

/**
 * @description Validates one level of route configs.
 * @summary Throws an `InternalError` when a `'**'` wildcard is not the last route at its level,
 * when a non-empty `path` repeats at the same level (empty paths may repeat), or when `model` is
 * given as an instance
 * instead of a registered name or constructor.
 * @param {IDcfUiRouteConfig[]} configs - Route configs at this level.
 * @function validateLevel
 * @memberOf module:lib/engine/routes
 */
function validateLevel(configs: IDcfUiRouteConfig[]): void {
  const seen = new Set<string>();
  configs.forEach((config, index) => {
    const path = config.path ?? '';
    if (path === '**' && index !== configs.length - 1) {
      throw new InternalError(
        `Invalid route configuration: the wildcard route '**' must be the last route at its level (found at index ${index}).`
      );
    }
    if (path !== '' && seen.has(path)) {
      throw new InternalError(`Invalid route configuration: duplicate path '${path}' at the same route level.`);
    }
    if (path !== '') seen.add(path);
    assertValidModel(config.model);
  });
}

/**
 * @description Asserts the `model` value is a registered name, constructor or lazy loader, never an instance.
 * @summary A model instance on a route config cannot be resolved later (routes need a name to
 * look the model up), so giving one is a configuration error, not a runtime surprise.
 * @param {string | Constructor<Model> | ModelLoader} model - The `model` value of a route config.
 * @throws {InternalError} When `model` is neither a string nor a function.
 * @function assertValidModel
 * @memberOf module:lib/engine/routes
 */
function assertValidModel(model: IDcfUiRouteConfig['model']): void {
  if (model !== undefined && typeof model !== 'string' && typeof model !== 'function') {
    throw new InternalError(
      `Invalid route configuration: 'model' must be a registered model name (string) or a model constructor, not an instance.`
    );
  }
}

/**
 * @description Transforms a single route config into an output route.
 * @summary Generates the `data` keys from the Decaf extras, forwards the standard `Route`
 * fields, expands CRUD children and hand-declared children recursively, and applies the default
 * page loader to routable leaves without a component. The `@uiguard` keys are spread at the top
 * level of this route, after passthrough keys, so they win over the same `@uipage` key. Reserved
 * guard keys are rejected. A `matcher` is kept only on a route without a declared `path`.
 * `blockOperations` resolves as: own declaration (even `[]`) -> the model's `@BlockOperations` CRUD
 * operations (only when at least one is blocked) -> inherited from `parent` -> no key. Then every
 * key allowed by the effective inheritance mode that is still `undefined` on the route is copied
 * from `parent`; the final route is the parent of its children, with the same mode passed on. A
 * route without `@uiguard` adds the access keys it declares to that list.
 * @param {UiRouteConfig} config - The route config to transform.
 * @param {string} parentPath - Full path of the parent route.
 * @param {IDcfRouteOptions} options - Transformation options.
 * @param {ReadonlyArray.<string> | true} inheritKeys - Effective inheritance policy of this level.
 * @param {IDcfRouteOptions} [parent] - Parent route object (final), source of inherited keys.
 * @return {IDcfRouteOptions} The transformed route.
 * @function transformRoute
 * @memberOf module:lib/engine/routes
 */
function transformRoute(
  config: ResolvedUiRouteConfig,
  parentPath: string,
  options: IDcfRoutesOptions,
  inheritKeys: InheritPolicy,
  parent?: IDcfRouteOptions
): IDcfRouteOptions {
  const fullPath = joinPath(parentPath, config.path ?? '');
  // The model may be declared by name or constructor at the root or inside `page`; both drive
  // CRUD expansion and `modelName`. Decoration reading is engine-owned: the route only asks.
  const model = (config.model ?? config.page?.['model']) as IDcfUiRouteConfig['model'];
  const modelSupport = NgxRenderingEngine.modelSupport(model as Constructor<Model>);
  // A model whose @uimodel decorator declares an operation is a fixed-operation page model: the
  // decorator owns the operation, so the route does not expand CRUD children. A constructor model
  // with @uimodel but no @uilistmodel is form-only: it has no list mode and no CRUD children.
  const decoratedOperation = NgxRenderingEngine.getDecoratedOperation(model as Constructor<Model>);
  // A lazy loader defers the module to route resolution time; decoration is unreadable at build
  // time, so conservative CRUD child expansion still applies.
  const modelIsLoader = isModelLoader(model as KeyValue);
  const modelNameResolver: ResolveFn<string> | undefined = modelIsLoader
    ? () => (model as ModelLoader)().then((constructor) => constructor.name)
    : undefined;
  // Explicit `isCrud` wins outright: `true` expands the CRUD children, `false` suppresses them.
  // A route without a model that forces `isCrud: true` still gets the children — resolving the
  // model (or operating without one) is the page's concern, not the route's. Without the key the
  // decision stays decoration-driven: a model with a fixed operation never expands.
  const isCrud =
    config.isCrud ??
    (!!model &&
      !config.operation &&
      !decoratedOperation &&
      (modelSupport === undefined || !modelSupport.form || modelSupport.list));

  const data: Data = toPageProps(config, model, fullPath, decoratedOperation);

  const route: IDcfRouteOptions = { path: config.path };
  for (const key of RouteReservedKeys) {
    const value = (config as KeyValue)[key];
    if (value !== undefined) (route as KeyValue)[key] = value;
  }
  // A declared path keeps deciding the match: Angular throws on `path` plus `matcher`.
  if (route.path !== undefined) delete route.matcher;
  if (modelNameResolver) route.resolve = { ...route.resolve, modelName: modelNameResolver };
  if (config.menu) {
    route.menu = config.menu;
  }
  const guardProps = config.guard?.props ?? {};
  for (const key of RESERVED_GUARD_PROPS) {
    if (Object.prototype.hasOwnProperty.call(guardProps, key)) {
      throw new InternalError(
        `Invalid @uiguard props: '${key}' is reserved; use a slot decorator or the second inheritKeys argument.`
      );
    }
  }
  // `@uiguard` wins over `@uipage`, `[]` included; an `undefined` prop declares nothing.
  for (const [key, value] of Object.entries(guardProps)) {
    if (value !== undefined) (route as KeyValue)[key] = value;
  }
  // §6.1.6: own `blockOperations` (even `[]`) -> model `@BlockOperations` -> parent -> no key.
  if (model && (route as KeyValue)['blockOperations'] === undefined) {
    const blocked = modelBlockedOperations(model);
    if (blocked.length) (route as KeyValue)['blockOperations'] = blocked;
  }
  // Without `@uiguard` there is no inheritance mode: the declared access keys are added to the list.
  const guardInheritKeys = config.guard
    ? config.guard.inheritKeys
    : ACCESS_KEYS.filter((key) => (config as KeyValue)[key] !== undefined);
  const effectiveInheritKeys: InheritPolicy =
    guardInheritKeys === false
      ? []
      : guardInheritKeys === true
        ? true
        : Array.isArray(guardInheritKeys)
          ? inheritKeys === true
            ? true
            : [...new Set([...inheritKeys, ...guardInheritKeys])]
          : inheritKeys;
  inheritRouteKeys(route, parent, effectiveInheritKeys);
  const blockOperations = (route as KeyValue)['blockOperations'];
  if (blockOperations !== undefined) data['blockOperations'] = blockOperations;
  if (Object.keys(data).length) {
    route.data = data;
  }

  const children: IDcfRouteOptions[] = [];
  if (isCrud) {
    children.push(...crudChildRoutes(config, fullPath, options, route, effectiveInheritKeys));
  }
  if (config.children !== undefined) {
    const childConfigs = Array.isArray(config.children) ? config.children : uiPageConfigs(config.children);
    children.push(...expandLevel(childConfigs, fullPath, options, effectiveInheritKeys, route));
  }
  if (children.length) {
    route.children = children;
    // CRUD expansion must not leave the parent carrying its own page loader: a parent with BOTH a
    // component and component children in the same outlet makes Angular activate the bare parent
    // (empty params — the `:operation` child never matches, so the operation input never binds).
    // The `''` child already carries the config's own loader (see `crudChildRoutes`), so the
    // parent degrades to a group parent. Model-driven routes already end up component-less here;
    // this only covers the `isCrud: true` route that declared its own `loadComponent`.
    if (isCrud) delete (route as KeyValue)['loadComponent'];
  }

  const hasOwnComponent =
    route.loadComponent !== undefined || route.component !== undefined || route.loadChildren !== undefined;
  const isRedirect = route.redirectTo !== undefined;
  // A parent that only groups children must not wrap them in a page with no outlet; a redirect
  // must not carry a component at all (Angular rejects the combination).
  const isGroupParent = route.children !== undefined && !hasOwnComponent;
  if (!hasOwnComponent && !isRedirect && !isGroupParent) {
    route.loadComponent = pageLoader(config, fullPath, options);
  }
  return route;
}

/**
 * @description Merges one shorthand view over its matching `views` entry.
 * @summary Shorthand fields override matching base fields; when either view has `props`, their
 * properties are shallow-merged with shorthand props taking precedence.
 * @param {IDcfUiRouteView | undefined} base - View declared under `views`.
 * @param {IDcfUiRouteView} shorthand - Top-level list or CRUD shorthand.
 * @return {IDcfUiRouteView} The merged view configuration.
 * @function mergeRouteView
 * @memberOf module:lib/engine/routes
 */
function mergeRouteView(base: IDcfUiRouteView | undefined, shorthand: IDcfUiRouteView): IDcfUiRouteView {
  return {
    ...base,
    ...shorthand,
    ...(base?.props || shorthand.props ? { props: { ...base?.props, ...shorthand.props } } : {}),
  };
}

/**
 * @description Builds the three CRUD children of a model-driven route.
 * @summary `''` (list), `:operation` (create) and `:operation/:modelId` (read/update/delete),
 * each carrying `path`, the route's `loadComponent` (or the default page loader) and the CRUD
 * parent's values allowed by the effective inheritance policy. Other `@uiguard` keys stay on the CRUD
 * parent only.
 * @param {UiRouteConfig} config - The CRUD route config.
 * @param {string} fullPath - Full path of the CRUD route, used in the loader error message.
 * @param {IDcfRouteOptions} options - Transformation options.
 * @param {IDcfRouteOptions} parent - The CRUD parent route object (final).
 * @param {ReadonlyArray.<string> | true} inheritKeys - Effective inheritance policy.
 * @return {IDcfRouteOptions[]} The three child routes.
 * @function crudChildRoutes
 * @memberOf module:lib/engine/routes
 */
function crudChildRoutes(
  config: ResolvedUiRouteConfig,
  fullPath: string,
  options: IDcfRoutesOptions,
  parent: IDcfRouteOptions,
  inheritKeys: InheritPolicy
): IDcfRouteOptions[] {
  const loadComponent = config.loadComponent ?? pageLoader(config, fullPath, options);
  return ['', ':operation', ':operation/:modelId'].map((path) => {
    const child: IDcfRouteOptions = { path, loadComponent };
    inheritRouteKeys(child, parent, inheritKeys);
    return child;
  });
}

/**
 * @description Lists the CRUD operations a model blocks through `@BlockOperations`.
 * @summary Resolves a registered model name (or takes the constructor as is) and keeps every CRUD
 * operation for which `isOperationBlocked` is true. An unresolvable model never throws: it logs a
 * warning and yields no blocked operation.
 * @param {string | Constructor<Model>} model - Registered model name or constructor.
 * @return {string[]} Blocked CRUD operations, in create/read/update/delete order.
 * @function modelBlockedOperations
 * @memberOf module:lib/engine/routes
 */
function modelBlockedOperations(model: NonNullable<IDcfUiRouteConfig['model']>): string[] {
  const ctor = (typeof model === 'string' ? Model.get(model) : model) as Constructor | undefined;
  if (!ctor) {
    getLogger(modelBlockedOperations).warn(
      `Route model '${String(model)}' is not registered; its @BlockOperations were not applied to the route.`
    );
    return [];
  }
  return CrudOperationRoles.filter((operation) => isOperationBlocked(ctor as Constructor<Model>, operation));
}

/**
 * @description Lazy loader of the library's agnostic {@link DcfPageComponent}.
 * @summary Dynamic `import()` keeps the page out of the main bundle and out of the engine's
 * static import graph (no module-evaluation cycle, L-058).
 * @memberOf module:lib/engine/routes
 */
const DEFAULT_PAGE_LOADER = () => import('../components/page/page.component').then((m) => m.DcfPageComponent);

/**
 * @description Resolves the default page loader for a routable route without a component.
 * @summary `options.pageComponent` overrides the library's agnostic page; otherwise the lazy
 * {@link DcfPageComponent} loader is used.
 * @param {string} _fullPath - Full path of the route needing the default page (unused).
 * @param {IDcfRouteOptions} options - Transformation options.
 * @return {Function} The configured or library default page loader.
 * @function defaultPageLoader
 * @memberOf module:lib/engine/routes
 */
function defaultPageLoader(
  _fullPath: string,
  options: IDcfRoutesOptions
): NonNullable<IDcfUiRouteConfig['loadComponent']> {
  return (options.pageComponent ?? DEFAULT_PAGE_LOADER) as NonNullable<IDcfUiRouteConfig['loadComponent']>;
}

/**
 * @description Resolves the page loader of a routable route without an explicit component.
 * @summary The page typed on the decorated field wins; otherwise the default page loader.
 * @param {ResolvedUiRouteConfig} config - The route config.
 * @param {string} fullPath - Full path of the route.
 * @param {IDcfRouteOptions} options - Transformation options.
 * @return {Function} A loader resolving to the decorated page or default page.
 * @function pageLoader
 * @memberOf module:lib/engine/routes
 */
function pageLoader(
  config: ResolvedUiRouteConfig,
  fullPath: string,
  options: IDcfRoutesOptions
): NonNullable<IDcfUiRouteConfig['loadComponent']> {
  const pageType = config.pageType;
  return pageType ? () => Promise.resolve(pageType) : defaultPageLoader(fullPath, options);
}

/**
 * @description Joins a parent path segment with a child path segment.
 * @summary Empty segments are skipped so root routes and nested children both resolve correctly.
 * @param {string} parent - Parent path.
 * @param {string} child - Child path segment.
 * @return {string} The joined path.
 * @function joinPath
 * @memberOf module:lib/engine/routes
 */
function joinPath(parent: string, child: string): string {
  if (!child) return parent;
  if (!parent) return child;
  return `${parent}/${child}`;
}

/**
 * @description Renders a full route path as an absolute path.
 * @summary Prefixes a leading slash, normalizing away any existing one.
 * @param {string} fullPath - Full route path (no leading slash required).
 * @return {string} The absolute path (`/Categories`).
 * @function absolutePath
 * @memberOf module:lib/engine/routes
 */
export function absolutePath(fullPath: string): string {
  return `/${fullPath.replace(/^\/+/, '')}`;
}
