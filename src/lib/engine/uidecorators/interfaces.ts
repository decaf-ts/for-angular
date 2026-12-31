/**
 * @module lib/engine/uidecorators/interfaces
 * @description Angular-narrowed interfaces for route decorator metadata.
 * @summary Narrows the wide `@decaf-ts/ui-decorators` route interfaces to the Angular router
 * callbacks and `DcfGuard` slots this library accepts. `IUiRoutesMetadata` and `IUiPageEntry`
 * are re-exported unchanged from the package.
 */
import type { Type } from '@angular/core';
import type { CanActivateChildFn, CanActivateFn, CanDeactivateFn, CanMatchFn } from '@angular/router';
import type { Constructor } from '@decaf-ts/decoration';
import type { IUiPageConfig as PackageIUiPageConfig } from '@decaf-ts/ui-decorators';
import type { DcfGuard } from '../../guards/DcfGuard';
import type { IDcfUiRouteView } from '../interfaces';
import type { UiPageProps } from './types';

export type { IUiPageEntry, IUiRoutesMetadata } from '@decaf-ts/ui-decorators';

/**
 * @description Configuration accepted by the `@uipage` decorator.
 * @summary Narrows the package `IUiPageConfig` with this library's Angular `IDcfUiRouteView` and
 * the component-typed `UiPageProps`. The angular `Route` keys and the access keys are copied to
 * the route; any other unknown key is accepted by the type but dropped.
 * @template P - Page component shape used to type the page input map.
 * @typeDef IUiPageConfig
 * @memberOf module:lib/engine/uidecorators/interfaces
 */
export type IUiPageConfig<P = Record<string, unknown>> = Omit<
  PackageIUiPageConfig<P>,
  'page' | 'views' | 'list' | 'crud'
> & {
  /** @description Optional page component inputs and model configuration. */
  page?: UiPageProps<P>;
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
};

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
