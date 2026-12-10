/**
 * @module app/shell/access/access
 * @description Demo app access contract: the app guard and the named access rules.
 * @summary The library owns no access logic. `@uiguard` writes keys on the route; this guard
 * reads them from `route.routeConfig` (as ew-frontend does) and these rules back `*visibleWhen`.
 * The demo "session" is a list of granted requirements in localStorage (`demo.roles`), so access
 * can be toggled without creating app data.
 */
import { inject } from '@angular/core';
import { Router, type CanActivateFn, type Route } from '@angular/router';
import type { AccessRules } from '../../../lib/directives/visible-when/visible-when.directive';
import type { MenuFilterHandler } from '../../../lib/shared/types';

/** localStorage key holding the JSON array of granted requirements. */
export const DEMO_ROLES_KEY = 'demo.roles';

/** Route shape the app guard reads (keys written by `@uiguard`). */
export type AppRouteLike = Route & { requires?: string; roles?: string[]; blockOperations?: string[] };

/** Granted requirements of the demo session. */
export function demoGrants(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(DEMO_ROLES_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

/** True when no requirement is set or the demo session grants it. */
export function isGranted(requires: unknown): boolean {
  return requires === undefined || requires === null || demoGrants().includes(String(requires));
}

/**
 * App guard: allows the route when its `requires` key is granted and its `:operation` is not in
 * `blockOperations`; otherwise redirects to the dashboard. Side-effect free (it runs on the CRUD
 * parent and on each CRUD child).
 */
export const appAccessGuard: CanActivateFn = (route) => {
  const config = (route.routeConfig ?? {}) as AppRouteLike;
  const operation = route.paramMap.get('operation');
  const blocked = !!operation && (config.blockOperations ?? []).includes(operation);
  return !blocked && isGranted(config.requires) ? true : inject(Router).parseUrl('/dashboard');
};

/** App-level access rules; `default` checks the requirement against the demo session. */
export const appAccessRules: AccessRules = {
  default: ({ requires }) => isGranted(requires),
};

/**
 * Menu filter: hides a menu item whose route (or inherited) `requires` is not granted by
 * the demo session. The item's metadata drives the menu; the app decides.
 */
export const appMenuFilter: MenuFilterHandler = (route) => {
  const requires = (route as { requires?: string }).requires;
  return requires === undefined || isGranted(requires);
};
