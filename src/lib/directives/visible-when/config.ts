/**
 * @module lib/directives/visible-when/config
 * @description Types and dependency injection tokens used by the visibleWhen directive.
 * @summary Exposes the rule context, rule map, shared access token and default rule name.
 */
import { InjectionToken } from '@angular/core';
import type { ActivatedRouteSnapshot } from '@angular/router';
import type { Observable } from 'rxjs';

/** Context handed to each named access rule. */
export interface IAccessContext<R = unknown> {
  requires: R | undefined;
  operation?: string;
  route: ActivatedRouteSnapshot;
  data?: unknown;
}

/** A synchronous or asynchronous rule that decides whether an element is visible. */
export type AccessRule = (ctx: IAccessContext) => boolean | Promise<boolean> | Observable<boolean>;

/** Named access rules available to the visibleWhen directive. */
export type AccessRules = Record<string, AccessRule>;

/** Token for access rules merged through the injector hierarchy. */
export const ACCESS_RULES = new InjectionToken<AccessRules>('ACCESS_RULES');

/** Default rule key used when visibleWhenRule is omitted. */
export const DEFAULT_ACCESS_RULE = 'default';
