/**
 * @module lib/engine/types
 * @description Internal and public value types used by the rendering engine.
 * @summary Defines render definitions, node contexts, requests, sessions and dynamic component
 * registry entries.
 */
import type { Injector, TemplateRef, Type, ViewContainerRef } from '@angular/core';
import type { Constructor } from '@decaf-ts/decoration';
import { LoggingConfig, LogLevel } from '@decaf-ts/logging';
import { FieldDefinition } from '@decaf-ts/ui-decorators';
import { ComponentsTagNames } from '../shared/constants';
import type { IDcfRouteOptionsMenu } from '../shared/interfaces';
import type { AngularFieldDefinition } from '../shared/types';
import type { IDcfRenderSession, IDcfUiRouteConfig, IDcfUiRouteView } from './interfaces';
import { uiGuardOf } from './uidecorators/readers';

/** @description Component class registered under a renderer selector. */
export interface DynamicComponentEntry {
  constructor: Type<unknown>;
}

/** @description Field definition augmented with its resolved dynamic component entry. */
export type AngularFieldDef = FieldDefinition<AngularFieldDefinition> & {
  component?: DynamicComponentEntry;
};

/** @description Arguments and per-tree state used while materializing one definition node. */
export interface NodeContext {
  vcr?: ViewContainerRef;
  injector: Injector;
  tpl: TemplateRef<unknown> | Node[];
  session: IDcfRenderSession;
}

/**
 * @description Route config enriched with the page component resolved from the field type.
 * @summary Internal to the transformation: `pageType` is the Angular component the decorated
 * field is typed with (`categories!: DcfPageComponent`), used as the route component when the
 * config declares no `loadComponent`/`component`. `guard` is the field's `@uiguard` metadata,
 * kept apart from page config so props and inheritance choice are applied independently.
 * @memberOf module:lib/engine/routes
 */
/** @description `@uiguard` metadata read by {@link uiGuardOf}. */
export type ResolvedUiGuardMetadata = ReturnType<typeof uiGuardOf>;

/** @description Guard callbacks accepted by one Angular guard slot (`canActivate` and siblings). */
export type UiGuardSlotCallbacks = NonNullable<IDcfUiRouteConfig['canActivate']>;

export type ResolvedUiRouteConfig = IDcfUiRouteConfig & {
  pageType?: Type<unknown>;
  guard?: ResolvedUiGuardMetadata;
  canActivate?: UiGuardSlotCallbacks;
  canActivateChild?: UiGuardSlotCallbacks;
  canMatch?: UiGuardSlotCallbacks;
  canDeactivate?: UiGuardSlotCallbacks;
};

/** @description Request globals allowed to propagate into every descendant definition. */
export const GLOBAL_CONTEXT_KEYS = ['locale', 'colorScheme', 'context'] as const;

/** @description Fixed renderer selector used for list-mode models. */
export const LIST_CONTAINER_TAG = ComponentsTagNames.LIST;

/** @description Fallback form renderer for CRUD operations on list-only models. */
export const FORM_FALLBACK_TAG = 'ngx-decaf-crud-form';

/**
 * @description Public shape of one renderable definition node.
 * @summary A ui-decorators field definition whose component may already be resolved to a
 * registered entry. Materialized through {@link IDcfRenderResult.children} by the same pipeline.
 * @typedef {Object} RenderDefinition
 * @memberOf module:lib/engine/types
 */
export type RenderDefinition = AngularFieldDef;

/**
 * @description Application environment configuration consumed by `provideDecafEnvironment`.
 * @summary Logging fields are partial because `LoggedEnvironment.accumulate` merges them with
 * `@decaf-ts/logging`'s own defaults when the {@link Environment} is built in
 * `src/environments/environment.ts`.
 */
export type DecafEnvConfig = Partial<LoggingConfig> & {
  app: string;
  env: string;
  api?: {
    host: string;
    protocol: string;
  };
  level?: LogLevel;
  /**
   * @description Brand assets used by `ngx-decaf-logo` when a path is not passed to it.
   * @summary `src` is the light-scheme logo, `srcDark` the dark-scheme one (falls back to
   * `src`) and `icon` the square icon of the collapsed rail.
   */
  logo?: {
    src?: string;
    srcDark?: string;
    icon?: string;
  };
};

/**
 * @description Source accepted by {@link provideDecafRoutes}.
 * @summary Either a class decorated with `@uiroutes()` whose fields carry `@uipage` or a plain route array for
 * gradual migration and simple specs.
 * @typedef UiRouteSource
 * @memberOf module:lib/engine/types
 */
export type UiRouteSource = Constructor<unknown> | IDcfUiRouteConfig[];

/**
 * @description Menu metadata carried by a transformed route.
 * @summary Re-exported for convenience so consumers of `@uipage` need a single import point.
 * @typedef UiRouteMenu
 * @memberOf module:lib/engine/types
 */
export type UiRouteMenu = IDcfRouteOptionsMenu;

/** @description Model source configured for one route view. */
export type UiRouteViewModelSource = IDcfUiRouteView['model'];
