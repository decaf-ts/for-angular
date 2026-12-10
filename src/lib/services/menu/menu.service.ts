/**
 * @module lib/services/menu.service
 * @description Registry service for library menus, mirroring Ionic's `MenuController`.
 * @summary Menus register themselves by id on init and unregister on destroy; external callers
 * such as {@link DcfHeaderComponent} resolve and toggle a menu by id, defaulting to the sole
 * registered menu when the id is omitted and exactly one menu is registered.
 */

import { Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router, type ActivatedRouteSnapshot } from '@angular/router';
import { BrowserEnvKey } from '@decaf-ts/logging';
import { filter } from 'rxjs';
import { getWindow } from '../../shared/helpers';

/**
 * @description Surface a registered menu exposes to the service.
 * @summary The only verb external callers need; {@link DcfMenuComponent} delegates it to its
 * existing `toggleCollapse()`.
 */
export interface DecafMenuApi {
  /**
   * @description Toggles the menu's collapsed/fixed rail state.
   */
  toggle: () => void;
}

/**
 * @description Central registry of toggleable menus keyed by id.
 * @summary Mirrors Ionic's `MenuController` registration contract without Ionic's DOM assumptions:
 * `DcfMenuComponent` registers under its `instanceId()`, and `toggle(id)` resolves the menu by id,
 * falling back to the sole registered menu when the id is omitted. Toggling an unregistered id is
 * a no-op, never a throw.
 *
 * Also owns the shared sidebar presentation state (`collapsed`/`fixed`): the shell and any other
 * interested consumer read and write it here instead of keeping private copies that drift out of
 * sync (the duplicated-state defect observed in upstream applications).
 * @class NgxMenuService
 * @example
 * ```typescript
 * constructor(private readonly menus: NgxMenuService) {}
 * openSidebar(): void {
 *   this.menus.toggle();
 * }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class NgxMenuService {
  private readonly menus = new Map<string, DecafMenuApi>();

  /** @description Whether the sidebar is in collapsed icon-rail mode (shared shell state). */
  readonly collapsed = signal(false);

  /** @description Whether the sidebar is pinned open at wide viewports (shared shell state). */
  readonly fixed = signal(false);

  /**
   * @description Router of the hosting application, when one is provided.
   * @summary Optional on purpose: the service is `providedIn: 'root'` and must instantiate
   * even in injectors without a router (L-069 companion — the router snapshot is read
   * directly, never `ActivatedRoute`).
   * @type {Router | null}
   */
  private readonly router: Router | null = inject(Router, { optional: true });

  /** @description Browser title service written by {@link NgxMenuService.setPageTitle}. */
  private readonly titleService: Title = inject(Title);

  /**
   * @description Sets the browser tab title as `App name - Page`.
   * @summary The app name comes from the application environment published under `window.ENV`
   * by `provideDecafEnvironment` (its `app` key). Without an app name the page title is used alone,
   * and an empty page title falls back to the app name.
   * @param {string} page - Resolved (translated) page title.
   * @return {void}
   */
  setPageTitle(page: string): void {
    const app = String(getWindow()?.[BrowserEnvKey]?.['app'] ?? '').trim();
    const title = page?.trim() ?? '';
    this.titleService.setTitle(app && title ? `${app} - ${title}` : title || app);
  }

  /**
   * @description Whether the lateral menu renders for the active route.
   * @summary Independent of header visibility; resolved from the deepest defined `data.showMenu` of the active route
   * (walking `router.routerState.snapshot` from the root), defaulting to `true` when no
   * route data defines it — and whenever no router is available. Recomputed at construction
   * and on every `NavigationEnd`.
   * @type {Signal<boolean>}
   */
  readonly visible = signal<boolean>(this.resolveVisible());

  /**
   * @description Whether the shell header renders for the active route.
   * @summary Independent of menu visibility; resolved from the deepest defined `data.showHeader` of the active route,
   * defaulting to `true` when no route data defines it — and whenever no router is available.
   * Recomputed at construction and on every `NavigationEnd`.
   * @type {Signal<boolean>}
   */
  readonly headerVisible = signal<boolean>(this.resolveRouteFlag('showHeader'));

  constructor() {
    if (!this.router) {
      return;
    }
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.visible.set(this.resolveVisible());
        this.headerVisible.set(this.resolveRouteFlag('showHeader'));
      });
  }

  /**
   * @description Resolves menu visibility from the active route snapshot.
   * @summary Resolves `data.showMenu` from the router state snapshot, defaulting to `true` when
   * no active route defines it.
   * @return {boolean} Whether the lateral menu should render.
   */
  private resolveVisible(): boolean {
    return this.resolveRouteFlag('showMenu');
  }

  /**
   * @description Resolves a boolean visibility flag from the active route snapshot.
   * @summary Walks the active branch from root to leaf and uses its deepest defined value.
   * @param {'showMenu' | 'showHeader'} key - Route data flag to resolve.
   * @return {boolean} The deepest defined value, or `true` when none is defined.
   */
  private resolveRouteFlag(key: 'showMenu' | 'showHeader'): boolean {
    if (!this.router) return true;
    let defined: boolean | undefined = undefined;
    const walk = (route: ActivatedRouteSnapshot): void => {
      const value = (route.data as Record<string, unknown> | undefined)?.[key];
      if (typeof value === 'boolean') {
        defined = value;
      }
      for (const child of route.children) {
        walk(child);
      }
    };
    walk(this.router.routerState.snapshot.root);
    return defined ?? true;
  }

  /**
   * @description Registers a menu under the given id, replacing any previous registration.
   * @param {string} id - Registration key, typically the menu component's `instanceId()`.
   * @param {DecafMenuApi} api - Surface exposed to external callers.
   * @return {void}
   */
  register(id: string, api: DecafMenuApi): void {
    this.menus.set(id, api);
  }

  /**
   * @description Removes the menu registered under the given id.
   * @param {string} id - Registration key of the menu to remove.
   * @return {void}
   */
  unregister(id: string): void {
    this.menus.delete(id);
  }

  /**
   * @description Toggles the menu registered under the given id, or the sole registered menu.
   * @summary When `id` is omitted and exactly one menu is registered, that menu is toggled; with
   * zero or multiple registrations and no id, nothing happens. An unregistered id is a no-op.
   * @param {string} [id] - Registration key of the menu to toggle.
   * @return {void}
   */
  toggle(id?: string): void {
    if (id !== undefined) {
      this.menus.get(id)?.toggle();
      return;
    }
    if (this.menus.size === 1) {
      this.menus.values().next().value?.toggle();
    }
  }
}
