/**
 * @module lib/components/menu/menu.builder
 * @description Route table transformation logic for navigation menus.
 * @summary Converts Angular {@link IDcfRouteOptions} tables into nested {@link IDcfMenuItem} trees,
 * omitting routes that cannot produce menu items, generating absolute URLs,
 * and eliminating duplicate route destinations.
 */

import { CrudOperationRoles } from '../../shared/constants';
import type { IDcfMenuItem, IDcfRouteOptions } from '../../shared/interfaces';
import type { MenuFilterHandler } from '../../shared/types';

/**
 * @description Filters routes recursively without mutating the router configuration.
 * @summary A denied route and its whole subtree are removed. Allowed routes are shallow copies
 * with filtered children when children were present. The default filter returns the original array.
 * @param {IDcfRouteOptions[]} routes - Routes to filter.
 * @param {MenuFilterHandler} filter - Predicate evaluated for each route.
 * @return {Promise<IDcfRouteOptions[]>} Filtered routes.
 */
export async function filterRoutes(
  routes: IDcfRouteOptions[],
  filter: MenuFilterHandler
): Promise<IDcfRouteOptions[]> {

  const filtered: IDcfRouteOptions[] = [];
  for (const route of routes) {
    if (!(await filter(route))) {
      continue;
    }
    const copy: IDcfRouteOptions = { ...route };
    if (route.children) {
      copy.children = await filterRoutes(route.children, filter);
    }
    filtered.push(copy);
  }
  return filtered;
}

/**
 * @description Checks if a route should be excluded based on path patterns.
 * @summary Excludes wildcard routes (`**`), redirect routes (`redirectTo`), and any route whose
 * path segments start with `:` (route parameters) or match a standard CRUD operation key.
 * @param {IDcfRouteOptions} route - The route to evaluate.
 * @return {boolean} `true` if the route must be omitted from navigation, `false` otherwise.
 */
function isRouteExcluded(route: IDcfRouteOptions): boolean {
  if (route.path === '**' || route.redirectTo !== undefined) {
    return true;
  }
  if (!route.path) {
    return false;
  }
  const segments = route.path.split('/').filter(Boolean);
  return segments.some(
    (segment) => segment.startsWith(':') || (CrudOperationRoles as readonly string[]).includes(segment)
  );
}

/**
 * @description Builds a nested menu item tree from an Angular route configuration.
 * @summary Recursively walks a pre-filtered {@link IDcfRouteOptions} array, omitting routes that cannot produce menu items,
 * resolving absolute URL paths, handling transparent routing parents, and producing a hierarchical
 * {@link IDcfMenuItem} array ready for rendering.
 * @param {IDcfRouteOptions[]} routes - Array of route configurations to transform.
 * @return {Promise<IDcfMenuItem[]>} Promise resolving to the hierarchical array of menu items.
 * @example
 * ```typescript
 * const routes = await filterRoutes(router.config as IDcfRouteOptions[], route => route.path !== 'admin');
 * const items = await builMenu(routes);
 * ```
 */
export async function builMenu(routes: IDcfRouteOptions[]): Promise<IDcfMenuItem[]> {
  const seenUrls = new Set<string>();

  async function processRoutes(routeList: IDcfRouteOptions[], ancestorSegments: string[]): Promise<IDcfMenuItem[]> {
    const items: IDcfMenuItem[] = [];

    for (const route of routeList) {
      if (isRouteExcluded(route)) {
        continue;
      }

      const currentSegments = route.path ? route.path.split('/').filter(Boolean) : [];
      const allSegments = [...ancestorSegments, ...currentSegments];

      if (route.menu) {
        const label = route.menu.label ?? route.path ?? '';

        let children: IDcfMenuItem[] | undefined;
        if (route.children && route.children.length > 0) {
          const processedChildren = await processRoutes(route.children, allSegments);
          if (processedChildren.length > 0) {
            children = processedChildren;
          }
        }

        const isSeparator = route.menu.separator ?? Boolean(children?.length);

        const isLeaf = !isSeparator && (!children || children.length === 0);
        let url: string | undefined;

        if (isLeaf) {
          url = allSegments.length > 0 ? '/' + allSegments.join('/') : '/';
          if (seenUrls.has(url)) {
            continue;
          }
          seenUrls.add(url);
        }

        const item: IDcfMenuItem = {
          label,
        };

        if (url !== undefined) {
          item.url = url;
        }
        if (isSeparator) {
          item.separator = true;
        }
        if (children) {
          item.children = children;
        }
        if (route.menu.icon !== undefined) {
          item.icon = route.menu.icon;
        }
        if (route.menu.color !== undefined) {
          item.color = route.menu.color;
        }
        if (route.menu.activeWhen !== undefined) {
          item.activeWhen = route.menu.activeWhen;
        }
        if (route.menu.footer !== undefined) {
          item.footer = route.menu.footer;
        }

        items.push(item);
      } else {
        if (route.children && route.children.length > 0) {
          const children = await processRoutes(route.children, allSegments);
          items.push(...children);
        }
      }
    }

    return items;
  }

  return processRoutes(routes, []);
}
