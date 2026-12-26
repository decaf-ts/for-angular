/**
 * @module lib/engine/uidecorators/interfaces
 * @description Framework-agnostic interfaces for route decorator metadata.
 * @summary Defines page configuration, route collection metadata, guard callback slots, and the
 * resolved page entry shape consumed by the route readers. These interfaces are separate from the
 * aliases in `types.ts`.
 */
import type { Type } from '@angular/core';
import type { CanActivateChildFn, CanActivateFn, CanDeactivateFn, CanMatchFn } from '@angular/router';
import type { Constructor } from '@decaf-ts/decoration';
import type { DcfGuard } from '../../guards/DcfGuard';
import type { IDcfUiRouteView } from '../interfaces';
import type { ModelLoader, UiPageProps } from './types';

/**
 * @description Configuration accepted by the `@uipage` decorator.
 * @summary Describes route metadata consumed by the library. The Angular `Route` keys and the
 * access keys are copied to the route; any other unknown key is accepted by the type but dropped.
 * @template P - Page component shape used to type the page input map.
 * @interface IUiPageConfig
 * @memberOf module:lib/engine/uidecorators/interfaces
 */
export interface IUiPageConfig<P = Record<string, unknown>> {
  /** @description Route path associated with the decorated page. */
  path?: string;
  /** @description Model constructor, registered model name, or lazy model loader for CRUD. */
  model?: string | Constructor<unknown> | ModelLoader;
  /** @description Optional page component inputs and model configuration. */
  page?: UiPageProps<P>;
  /** @description CRUD operation selected for the page route. */
  operation?: string;
  /** @description Model identifier read from the route when resolving the record. */
  modelId?: string;
  /** @description Event handlers keyed by the event names consumed by the page. */
  handlers?: Record<string, unknown>;
  /** @description Whether the generated route displays the shell menu; deepest defined route value wins. */
  showMenu?: boolean;
  /** @description Whether the generated route displays the shell header, independent of `showMenu`; defaults to true and deepest defined route value wins. */
  showHeader?: boolean;
  /** @description Menu metadata passed through to the generated route. */
  menu?: Record<string, unknown>;
  /**
   * @description List and CRUD renderer configurations for the model route.
   * @summary Either `views.list`/`views.crud` or top-level `list`/`crud` shorthands may be used.
   * When both forms configure one view, shorthand fields override matching nested fields and
   * nested props merge key by key.
   */
  views?: IDcfUiRouteView;
  /** @description List view shorthand merged over `views.list` when both are declared. */
  list?: IDcfUiRouteView;
  /** @description CRUD view shorthand merged over `views.crud` when both are declared. */
  crud?: IDcfUiRouteView;
  /** @description Child route configurations or a child route component constructor. */
  children?: IUiPageConfig[] | Constructor<unknown>;
  /** @description Optional lazy component loader forwarded to the host router. */
  loadComponent?: () => unknown;
  /**
   * @description CRUD operations the route blocks.
   * @summary Tolerated here; `@uiguard` is the recommended place for access rules and wins over
   * this value.
   */
  blockOperations?: unknown;
  /** @description Access requirement read by the app guard; prefer `@uiguard`, which wins. */
  requires?: unknown;
  /** @description Roles read by the app guard; prefer `@uiguard`, which wins. */
  roles?: unknown;
  /** @description Namespaces read by the app guard; prefer `@uiguard`, which wins. */
  namespaces?: unknown;
  /** @description Additional keys; only the Angular `Route` ones are copied to the route. */
  [key: string]: unknown;
}

/**
 * @description Metadata recorded by the `@uiroutes()` decorator.
 * @summary Identifies the decorated route collection and optional properties used to configure it.
 * @interface IUiRoutesMetadata
 * @memberOf module:lib/engine/uidecorators/interfaces
 */
export interface IUiRoutesMetadata {
  /** @description Name identifying the route collection. */
  name: string;
  /** @description Optional properties associated with the route collection. */
  props?: Record<string, unknown>;
}

/**
 * @description Angular guard callbacks accepted by the third `@uiguard` argument.
 * @summary Each optional property selects the matching router slot; a bare function or guard class
 * passed to `@uiguard` is shorthand for `canActivate`. A guard class needs only the matching slot
 * method with a compatible signature.
 * @interface IUiGuardSlots
 * @memberOf module:lib/engine/uidecorators/interfaces
 */
export interface IUiGuardSlots {
  /** @description Callback or guard class recorded for Angular's `canActivate` slot. */
  canActivate?: CanActivateFn | Type<Pick<DcfGuard, 'canActivate'>>;
  /** @description Callback or guard class recorded for Angular's `canActivateChild` slot. */
  canActivateChild?: CanActivateChildFn | Type<Pick<DcfGuard, 'canActivateChild'>>;
  /** @description Callback or guard class recorded for Angular's `canMatch` slot. */
  canMatch?: CanMatchFn | Type<Pick<DcfGuard, 'canMatch'>>;
  /** @description Callback or guard class recorded for Angular's `canDeactivate` slot. */
  canDeactivate?: CanDeactivateFn<unknown> | Type<Pick<DcfGuard, 'canDeactivate'>>;
}

/**
 * @description Resolved metadata for one decorated page field.
 * @summary Preserves the declaration-order field name, decorator configuration and reflected
 * design type so the route reader can build page definitions.
 * @interface IUiPageEntry
 * @memberOf module:lib/engine/uidecorators/interfaces
 */
export interface IUiPageEntry {
  /** @description Decorated field name on the owning class. */
  prop: string;
  /** @description Configuration captured from the field's page decorator. */
  config: IUiPageConfig;
  /** @description Field `design:type`: the page class, `Object` for type-only imports, or undefined. */
  type: unknown;
}
