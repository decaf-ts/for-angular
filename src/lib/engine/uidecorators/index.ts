/**
 * @module lib/engine/uidecorators
 * @description Public barrel for the Angular-typed route decorator surface.
 * @summary Re-exports the framework-neutral route constants, callback helpers, `DecafComponent`
 * and input parser from `@decaf-ts/ui-decorators`, plus the Angular-narrowed decorators, types
 * and readers that live in this folder.
 */
export {
  ActionRoles,
  DEFAULT_INHERIT_KEYS,
  DecafComponent,
  parseValueByType,
  resolveEvent,
  resolveHandler,
  RouteActivationHandlerKeys,
  RouteKeys,
  runRenderHooks,
  writeRegistry,
  type CallbackRegistry,
  type CallbackRegistrySource,
} from '@decaf-ts/ui-decorators';
export * from './decorators';
export * from './interfaces';
export * from './readers';
export * from './types';
