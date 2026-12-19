/**
 * @module lib/guards/DcfGuard
 * @description Optional base class exposing Angular's four guard method signatures for consumer guards.
 * @summary Consumers may extend this class and override any method, write their own guard class,
 * or keep passing plain guard functions. The library never uses or requires this class and owns
 * no access policy (no roles, authentication, toasts or redirects).
 */
import { Injectable } from '@angular/core';
import type {
  ActivatedRouteSnapshot,
  GuardResult,
  MaybeAsync,
  Route,
  RouterStateSnapshot,
  UrlSegment,
} from '@angular/router';

/**
 * @description Optional base class with the four Angular guard signatures.
 * @summary Subclass it and override only the slots you need; every default method allows the
 * navigation. The class carries no instance state and is provided in root so it is resolvable by
 * Angular's `inject()` when passed by class to a guard slot decorator.
 * @example
 * ```ts
 * @Injectable({ providedIn: 'root' })
 * class AppGuard extends DcfGuard {
 *   override canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
 *     return hasAccess(route) ? true : inject(Router).parseUrl('/forbidden');
 *   }
 * }
 *
 * @uiroutes()
 * class AppRoutes {
 *   @uipage({ path: 'reports', model: 'ReportModel' })
 *   @uicanactivate(AppGuard)
 *   reports!: DcfPageComponent;
 * }
 * ```
 * @class DcfGuard
 * @memberOf module:lib/guards/DcfGuard
 */
@Injectable({ providedIn: 'root' })
export class DcfGuard {
  /**
   * @description Allows or blocks activation of the target route.
   * @summary Default implementation allows navigation.
   * @param {ActivatedRouteSnapshot} _route - Target route snapshot.
   * @param {RouterStateSnapshot} _state - Router state at activation time.
   * @return {MaybeAsync<GuardResult>} `true` by default.
   * @method canActivate
   * @memberOf module:lib/guards/DcfGuard
   */
  canActivate(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): MaybeAsync<GuardResult> {
    return true;
  }

  /**
   * @description Allows or blocks activation of the target route's children.
   * @summary Default implementation allows navigation.
   * @param {ActivatedRouteSnapshot} _childRoute - Target child route snapshot.
   * @param {RouterStateSnapshot} _state - Router state at activation time.
   * @return {MaybeAsync<GuardResult>} `true` by default.
   * @method canActivateChild
   * @memberOf module:lib/guards/DcfGuard
   */
  canActivateChild(_childRoute: ActivatedRouteSnapshot, _state: RouterStateSnapshot): MaybeAsync<GuardResult> {
    return true;
  }

  /**
   * @description Allows or blocks matching the target route against a URL.
   * @summary Default implementation allows matching.
   * @param {Route} _route - Target route configuration.
   * @param {UrlSegment[]} _segments - URL segments for the route.
   * @return {MaybeAsync<GuardResult>} `true` by default.
   * @method canMatch
   * @memberOf module:lib/guards/DcfGuard
   */
  canMatch(_route: Route, _segments: UrlSegment[]): MaybeAsync<GuardResult> {
    return true;
  }

  /**
   * @description Allows or blocks leaving the current route component.
   * @summary Default implementation allows navigation.
   * @param {unknown} _component - Component being deactivated.
   * @param {ActivatedRouteSnapshot} _currentRoute - Current route snapshot.
   * @param {RouterStateSnapshot} _currentState - Current router state.
   * @param {RouterStateSnapshot} [_nextState] - Next router state, when available.
   * @return {MaybeAsync<GuardResult>} `true` by default.
   * @method canDeactivate
   * @memberOf module:lib/guards/DcfGuard
   */
  canDeactivate(
    _component: unknown,
    _currentRoute: ActivatedRouteSnapshot,
    _currentState: RouterStateSnapshot,
    _nextState?: RouterStateSnapshot
  ): MaybeAsync<GuardResult> {
    return true;
  }
}
