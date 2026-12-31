/**
 * @module lib/services/menu.service
 * @description Registry service for library menus, mirroring Ionic's `MenuController`.
 * @summary Menus register themselves by id on init and unregister on destroy; external callers
 * such as {@link DcfHeaderComponent} resolve and toggle a menu by id, defaulting to the sole
 * registered menu when the id is omitted and exactly one menu is registered.
 */

import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router, type ActivatedRouteSnapshot } from '@angular/router';
import type { CrudOperations } from '@decaf-ts/db-decorators';
import { BrowserEnvKey } from '@decaf-ts/logging';
import { filter } from 'rxjs';
import { CrudOperationRoles } from '../../shared/constants';
import { getWindow } from '../../shared/helpers';
import { NgxStorage } from '../../storage/NgxStorage';

/**
 * @description Persisted sidebar state shape stored in `NgxStorage`.
 * @summary Both flags are required booleans; a collapsed pinned menu is incoherent and rejected
 * on read and write.
 * @interface IDcfMenuState
 */
export interface IDcfMenuState {
  /** @description Whether the menu is collapsed to the icon rail. */
  collapsed: boolean;
  /** @description Whether the menu is pinned open. */
  fixed: boolean;
}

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
 * sync (the duplicated-state defect observed in upstream applications). The explicit user choice
 * is persisted in `NgxStorage` (`dcf-menu-state`) so it returns after a reload; transient writes
 * (hover, focus, navigation collapse, viewport resets, startup defaults) never persist.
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
  /** @description `NgxStorage` key holding the persisted sidebar state. */
  static readonly STORAGE_MENU_STATE_KEY = 'dcf-menu-state';

  /** @description Desktop media query matching `DcfMenuComponent`'s default breakpoint. */
  private static readonly MENU_BREAKPOINT_QUERY = '(min-width: 1200px)';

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

  private readonly destroyRef = inject(DestroyRef);

  private destroyed = false;

  /** @description Bumped by every explicit user choice; an in-flight storage read loses to it. */
  private menuStateRevision = 0;

  private menuStateHydration?: Promise<IDcfMenuState | null>;

  /** @description Last explicit user choice (restored or clicked); re-applied on menu start-up. */
  private chosenMenuState: IDcfMenuState | null = null;

  /** @description Serializes menu state writes so the latest choice lands last. */
  private menuStateWrite: Promise<void> = Promise.resolve();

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

  /**
   * @description CRUD operation active on the current route, or empty on a page without one.
   * @summary Resolved from the deepest `operation` route param or `data.operation` on the active
   * branch, accepting only CRUD roles. Recomputed at construction and on every `NavigationEnd`.
   * @type {Signal<CrudOperations | ''>}
   */
  readonly operation = signal<CrudOperations | ''>('');

  /**
   * @description Record id exposed by the current route, or empty when the route carries none.
   * @summary Resolved from the deepest `modelId` route param or `data.modelId` on the active
   * branch. Recomputed at construction and on every `NavigationEnd`.
   * @type {Signal<string>}
   */
  readonly modelId = signal<string>('');

  constructor() {
    this.destroyRef.onDestroy(() => (this.destroyed = true));
    const initial = this.resolveOperationState();
    this.operation.set(initial.operation);
    this.modelId.set(initial.modelId);
    if (this.router) {
      this.router.events
        .pipe(
          filter((event) => event instanceof NavigationEnd),
          takeUntilDestroyed()
        )
        .subscribe(() => {
          this.visible.set(this.resolveVisible());
          this.headerVisible.set(this.resolveRouteFlag('showHeader'));
          const state = this.resolveOperationState();
          this.operation.set(state.operation);
          this.modelId.set(state.modelId);
        });
    }
    void this.hydrateMenuState();
  }

  /**
   * @description Restores the persisted sidebar state after construction.
   * @summary A user choice made while the storage read is in flight bumps the revision and wins
   * over the stored value. Missing, invalid or unreadable storage keeps today's defaults.
   * @return {Promise<void>} Resolves after the hydration attempt.
   */
  private async hydrateMenuState(): Promise<void> {
    const revision = this.menuStateRevision;
    const stored = await (this.menuStateHydration ??= this.readStoredMenuState());
    if (this.destroyed || revision !== this.menuStateRevision || !stored) return;
    this.chosenMenuState = stored;
    this.applyChosenMenuState();
  }

  /**
   * @description Reads and validates the persisted sidebar state from `NgxStorage`.
   * @summary Absent or unparsable values, non-boolean fields and the incoherent collapsed+pinned
   * pair resolve to `null`; storage failures resolve to `null` too.
   * @return {Promise<IDcfMenuState | null>} The stored state, or `null` for today's behavior.
   */
  private async readStoredMenuState(): Promise<IDcfMenuState | null> {
    await this.menuStateWrite;
    let raw: string | null = null;
    try {
      raw = await NgxStorage.get(NgxMenuService.STORAGE_MENU_STATE_KEY);
    } catch {
      return null;
    }
    if (!raw) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      const collapsed = (parsed as Record<string, unknown>)['collapsed'];
      const fixed = (parsed as Record<string, unknown>)['fixed'];
      if (typeof collapsed !== 'boolean' || typeof fixed !== 'boolean') return null;
      if (collapsed && fixed) return null;
      return { collapsed, fixed };
    } catch {
      return null;
    }
  }

  /**
   * @description Persists an explicit sidebar choice and remembers it as the chosen state.
   * @summary Called by the user-action handlers only: the pin button cycle and
   * {@link NgxMenuService.toggle}. Storage writes are serialized and failures ignored.
   * @param {boolean} collapsed - Whether the menu is collapsed to the icon rail.
   * @param {boolean} fixed - Whether the menu is pinned open.
   * @return {void}
   */
  persistMenuState(collapsed: boolean, fixed: boolean): void {
    if (collapsed && fixed) return;
    this.menuStateRevision++;
    this.chosenMenuState = { collapsed, fixed };
    const payload: IDcfMenuState = { collapsed, fixed };
    this.menuStateWrite = this.menuStateWrite
      .then(() => NgxStorage.set(NgxMenuService.STORAGE_MENU_STATE_KEY, payload))
      .then(
        () => undefined,
        () => undefined
      );
  }

  /**
   * @description Applies the remembered sidebar choice to the shared signals.
   * @summary Only at/above the menu breakpoint: below it the menu is a drawer and the component
   * resets both flags to false. Skips destroyed services and services without a chosen state.
   * @return {IDcfMenuState | null} The applied choice, or `null` when there is none.
   */
  applyChosenMenuState(): IDcfMenuState | null {
    const state = this.chosenMenuState;
    if (!state || this.destroyed || !this.hasDesktopMenuViewport()) return null;
    this.fixed.set(state.fixed);
    this.collapsed.set(state.collapsed);
    return state;
  }

  /**
   * @description Whether the viewport matches the desktop menu media query.
   * @return {boolean} `true` when `matchMedia` matches the menu breakpoint.
   */
  private hasDesktopMenuViewport(): boolean {
    try {
      const win = getWindow() as Window | undefined;
      if (!win?.matchMedia) return false;
      return win.matchMedia(NgxMenuService.MENU_BREAKPOINT_QUERY).matches;
    } catch {
      return false;
    }
  }

  /**
   * @description Resolves the active CRUD operation and record id from the router snapshot.
   * @summary Walks the active branch root to leaf; a later defined value wins. An unknown
   * operation value clears the operation instead of leaking a foreign value.
   * @return {{ operation: CrudOperations | ''; modelId: string }} The resolved route operation state.
   */
  private resolveOperationState(): { operation: CrudOperations | ''; modelId: string } {
    if (!this.router) return { operation: '', modelId: '' };
    let operation: CrudOperations | '' = '';
    let modelId = '';
    const walk = (route: ActivatedRouteSnapshot): void => {
      const data = route.data as Record<string, unknown> | undefined;
      const params = route.params as Record<string, unknown> | undefined;
      const operationCandidate = params?.['operation'] ?? data?.['operation'];
      if (typeof operationCandidate === 'string') {
        const normalized = operationCandidate.toLowerCase() as CrudOperations;
        operation = CrudOperationRoles.includes(normalized) ? normalized : '';
      }
      const modelIdCandidate = data?.['modelId'] ?? params?.['modelId'];
      if (modelIdCandidate !== undefined && modelIdCandidate !== null && `${modelIdCandidate}`.length) {
        modelId = `${modelIdCandidate}`;
      }
      for (const child of route.children) {
        walk(child);
      }
    };
    walk(this.router.routerState.snapshot.root);
    return { operation, modelId };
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
    if (this.chosenMenuState) {
      // Deferred past the menu's start-up media write, which would otherwise overwrite the choice.
      queueMicrotask(() => this.applyChosenMenuState());
    }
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
    let target: DecafMenuApi | undefined;
    if (id !== undefined) {
      target = this.menus.get(id);
    } else if (this.menus.size === 1) {
      target = this.menus.values().next().value;
    }
    if (!target) return;
    const beforeCollapsed = this.collapsed();
    const beforeFixed = this.fixed();
    target.toggle();
    if (this.collapsed() !== beforeCollapsed || this.fixed() !== beforeFixed) {
      this.persistMenuState(this.collapsed(), this.fixed());
    }
  }
}
