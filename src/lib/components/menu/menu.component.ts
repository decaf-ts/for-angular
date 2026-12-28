/**
 * @module lib/components/menu/menu.component
 * @description Route-driven, framework-agnostic navigation menu component.
 * @summary Renders hierarchical navigation menus derived from Angular router configurations,
 * supporting collapsible separators, dropdowns, leaf links, active route highlighting,
 * collapsed icon-only rail presentation, content projection slots (`menuHeader`, `menuTop`, `menuMain`, `menuFooter`), and ARIA keyboard navigation.
 */

import type { AfterContentChecked, ElementRef } from '@angular/core';
import {
  afterEveryRender,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  OnInit,
  output,
  signal,
  untracked,
  viewChild,
  type WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { filter } from 'rxjs/operators';
import { Dynamic } from '../../engine/decorators';
import { NgxMenuService } from '../../services/menu/menu.service';
import { getLogger, windowEventEmitter } from '../../shared/helpers';
import type { IDcfMenuItem, IDcfRouteOptions, IDecafComponent } from '../../shared/interfaces';
import type { MenuBuildHandler, MenuFilterHandler, MenuRefreshHandler } from '../../shared/types';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfMenuListComponent } from './menu-list.component';
import { builMenu, filterRoutes } from './menu.builder';
import type { IMenuTheme } from './theme';
import { menuTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Framework-agnostic navigation menu component.
 * @summary Renders navigation trees from route tables with support for leaves, separators,
 * dropdowns, responsive breakpoints, rail collapsing, pinning, and ARIA keyboard disclosure.
 * @class DcfMenuComponent
 * @implements {IDecafComponent}
 * @example
 * ```html
 * <ngx-decaf-menu [breakpoint]="1200" [(collapsed)]="isCollapsed" [(fixed)]="isFixed">
 *   <div menuHeader class="p-4 font-bold">App Brand</div>
 * </ngx-decaf-menu>
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-menu',
  imports: [TranslatePipe, DcfIconComponent, DcfMenuListComponent],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfMenuComponent implements IDecafComponent, OnInit, AfterContentChecked {
  /** @description Additional CSS class names provided by the consumer. */
  readonly className = input<string>('');

  /**
   * @description Template class slots of the menu component.
   * @summary Carries the theme map consumed by the template (panel, header, separators,
   * dropdown buttons, leaf links, child groups and icon/chevron state palettes).
   *
   * @type {IMenuTheme}
   * @memberOf DcfMenuComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IMenuTheme>>}
   */
  readonly theme = input<Partial<IMenuTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IMenuTheme>}
   */
  protected readonly resolvedTheme = computed<IMenuTheme>(() => mergeTheme<IMenuTheme>(menuTheme, this.theme()));

  /**
   * @description Resolves the sidebar panel class set.
   * @summary Joins the theme panel slot with the host-derived caller classes.
   * @return {string} The composed panel class string.
   * @memberOf DcfMenuComponent
   */
  get panelClasses(): string {
    return `${this.resolvedTheme().panel} ${this.elementClass()}`;
  }

  /**
   * @description Reference to this menu instance, consumed by the shared list renderer.
   * @summary Templates cannot pass `this` directly; this getter hands the component to
   * {@link DcfMenuListComponent}, which reads all interaction state through it.
   * @return {DcfMenuComponent} The component instance itself.
   * @memberOf DcfMenuComponent
   */
  get menuRef(): DcfMenuComponent {
    return this;
  }

  /** @description Stable unique identifier for the component instance. */
  readonly uid = input<string>('');

  /** @description Indicates whether menu data is currently refreshing. */
  readonly refreshing = model<boolean>(false);

  /** @description Explicit list of menu items to render, bypassing router inspection. */
  readonly items = input<IDcfMenuItem[] | undefined>(undefined);

  /** @description Optional route filter; no filter means every route is kept. */
  readonly filterHandler = input<MenuFilterHandler | undefined>(undefined);

  /** @description Optional custom menu build handler. */
  readonly buildHandler = input<MenuBuildHandler | undefined>(undefined);

  /** @description Optional custom refresh subscription handler. */
  readonly refreshHandler = input<MenuRefreshHandler | undefined>(undefined);

  /** @description Whether the collapse button control is available on matching viewports. */
  readonly collapsible = input<boolean>(true);

  /** @description Keeps the menu open and pinned on matching viewports and hides the pin button. */
  readonly fixedOnly = input<boolean>(false);

  /** @description Viewport width in pixels at which rail collapse mode becomes available. */
  readonly breakpoint = input<number>(1200);

  /** @description Whether the menu is currently in collapsed icon rail mode. */
  readonly collapsed = model<boolean>(false);

  /** @description Whether the menu panel is pinned open at wide viewports. */
  readonly fixed = model<boolean>(false);

  /** @description Emitted when a leaf navigation item is clicked. */
  readonly navigateEvent = output<IDcfMenuItem>();

  /** @description Reference to the primary navigation DOM element. */
  private readonly navRef = viewChild<ElementRef<HTMLElement>>('navElement');

  /** @description Reference to the menu body wrapping both primary navigation and footer. */
  private readonly menuBodyRef = viewChild<ElementRef<HTMLElement>>('menuBody');

  /** @description Reference to the footer container element. */
  private readonly footerRef = viewChild<ElementRef<HTMLElement>>('footerElement');

  /** @description Tracks whether external content was projected into the `menuFooter` slot. */
  protected readonly hasProjectedFooter = signal<boolean>(false);

  private readonly router = inject(Router, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly menuService = inject(NgxMenuService);

  /** @description Internal reactive signal holding the active menu item tree. */
  readonly menuTree = signal<IDcfMenuItem[]>([]);

  /** @description Splits the single menu tree into main items and extracted footer items, dropping groups left empty. */
  private readonly splitTree = computed<{ main: IDcfMenuItem[]; footer: IDcfMenuItem[] }>(() => {
    const footer: IDcfMenuItem[] = [];
    const extract = (list: IDcfMenuItem[]): IDcfMenuItem[] => {
      const kept: IDcfMenuItem[] = [];
      for (const item of list) {
        if (item.footer) {
          footer.push(item);
          continue;
        }
        if (item.children && item.children.length > 0) {
          const nextChildren = extract(item.children);
          if (nextChildren.length === 0) {
            continue;
          }
          if (
            nextChildren.length === item.children.length &&
            nextChildren.every((child, idx) => child === item.children![idx])
          ) {
            kept.push(item);
          } else {
            kept.push({ ...item, children: nextChildren });
          }
        } else {
          kept.push(item);
        }
      }
      return kept;
    };
    return { main: extract(this.menuTree()), footer };
  });

  /** @description Primary menu items rendered in the scrollable navigation area. */
  readonly mainItems = computed<IDcfMenuItem[]>(() => this.splitTree().main);

  /** @description Menu items marked `footer: true` rendered in the sticky footer area when no custom footer is projected. */
  readonly footerItems = computed<IDcfMenuItem[]>(() => this.splitTree().footer);

  /** @description Whether content was projected into the `menuMain` slot, replacing the primary item list. */
  protected readonly hasProjectedMain = signal<boolean>(false);

  /** @description Whether the footer container renders projected `menuFooter` content or fallback footer items. */
  readonly hasFooterContent = computed<boolean>(() => this.hasProjectedFooter() || this.footerItems().length > 0);

  /** @description Whether the current viewport matches or exceeds the configured breakpoint. */
  readonly isMatchingBreakpoint = signal<boolean>(false);

  /** @description Leaf item currently matching the active route path. */
  readonly activeLeaf = signal<IDcfMenuItem | null>(null);

  /** @description Set of ancestor dropdown items containing the active leaf. */
  readonly ancestorDropdowns = signal<Set<IDcfMenuItem>>(new Set());

  /** @description Set of group element IDs currently expanded. */
  readonly openGroupIds = signal<Set<string>>(new Set());

  private static nextInstanceId = 0;

  private readonly autoInstanceId = ++DcfMenuComponent.nextInstanceId;

  /** @description Stable instance identifier prefix for generated element IDs. */
  readonly instanceId = computed<string>(() => this.uid() || `dcf-menu-${this.autoInstanceId}`);

  private buildSeq = 0;
  private destroyed = false;
  private prevCollapsedState: boolean | undefined = undefined;
  private itemIds = new WeakMap<IDcfMenuItem, string>();
  private itemIdCounter = 0;
  private isInitialized = false;
  private prevBuildHandler?: MenuBuildHandler;
  private prevFilterHandler?: MenuFilterHandler;
  private prevItems?: IDcfMenuItem[];

  /**
   * @description Derived CSS class string for the root menu host.
   * @return {string} Space-delimited CSS class names.
   */
  readonly elementClass = computed<string>(() => {
    return ('ngx-decaf-menu ' + this.className()).trim();
  });

  /**
   * @description Constructs the component and registers reactive signal effects.
   */
  constructor() {
    // Async menu builds must stop writing model signals once the destroy phase starts:
    // a continuation resuming after teardown would emit on destroyed OutputRefs (NG0953).
    this.destroyRef.onDestroy(() => (this.destroyed = true));
    // The content hook runs before the host updates an `@if` around `menuMain`, and not at all when
    // that `@if` changes outside this view (forwarded by the shell): check again after each render.
    afterEveryRender(() => this.syncProjectedMain());
    // Media query handling with onCleanup
    // `fixedOnly`: whatever hover, navigation or a toggle does, the rail never collapses.
    effect(() => {
      if (!this.fixedOnly() || !this.isMatchingBreakpoint() || (this.fixed() && !this.collapsed())) return;
      untracked(() => {
        this.fixed.set(true);
        this.collapsed.set(false);
      });
    });

    effect((onCleanup) => {
      const bp = this.breakpoint();
      if (typeof window === 'undefined' || !window.matchMedia) {
        return;
      }
      const query = `(min-width: ${bp}px)`;
      const mql = window.matchMedia(query);
      const listener = (e: MediaQueryListEvent | MediaQueryList): void => {
        this.handleMediaChange(e.matches);
      };
      if (mql.addEventListener) {
        mql.addEventListener('change', listener);
      } else {
        mql.addListener(listener);
      }
      this.handleMediaChange(mql.matches);

      onCleanup(() => {
        if (mql.removeEventListener) {
          mql.removeEventListener('change', listener);
        } else {
          mql.removeListener(listener);
        }
      });
    });

    // Refresh handler subscription with onCleanup
    effect((onCleanup) => {
      const refreshFn = this.refreshHandler();

      if (refreshFn) {
        const teardown = refreshFn(() => this.refresh());
        onCleanup(() => {
          if (typeof teardown === 'function') {
            try {
              teardown();
            } catch (error) {
              getLogger(this).error(error as Error | string);
            }
          }
        });
      }
    });

    // Items input effect
    effect(() => {
      const explicitItems = this.items();
      if (explicitItems !== undefined) {
        this.prevItems = explicitItems;
        untracked(() => {
          this.menuTree.set(explicitItems);
          this.initializeOpenStates([...this.mainItems(), ...this.footerItems()]);
          this.applyActiveRoute();
          this.cdr.markForCheck();
        });
      } else if (this.isInitialized && this.prevItems !== undefined) {
        this.prevItems = undefined;
        untracked(() => {
          void this.refresh();
        });
      }
    });

    // Handlers change after init effect
    effect(() => {
      const currentBuild = this.buildHandler();
      const currentFilter = this.filterHandler();
      if (this.isInitialized && this.items() === undefined) {
        if (currentBuild !== this.prevBuildHandler || currentFilter !== this.prevFilterHandler) {
          this.prevBuildHandler = currentBuild;
          this.prevFilterHandler = currentFilter;
          untracked(() => {
            void this.refresh();
          });
        }
      }
    });

    // Collapsed state change event effect
    effect(() => {
      const isCollapsed = this.collapsed();
      untracked(() => {
        if (this.prevCollapsedState !== undefined && this.prevCollapsedState !== isCollapsed) {
          windowEventEmitter('SidebarToggle', { collapsed: isCollapsed });
        }
        this.prevCollapsedState = isCollapsed;
      });
    });
  }

  /**
   * @description Angular lifecycle hook executed upon component initialization.
   * @return {void}
   */
  ngOnInit(): void {
    this.isInitialized = true;
    // Registers this menu so external callers (e.g. DcfHeaderComponent's menu toggle) can
    // invoke toggleExpanded() by id through NgxMenuService. The header button only expands
    // and collapses — deciding whether the sidebar is pinned belongs to the sidebar's own
    // pin control.
    this.menuService.register(this.instanceId(), { toggle: () => this.toggleExpanded() });
    this.destroyRef.onDestroy(() => this.menuService.unregister(this.instanceId()));
    this.prevBuildHandler = this.buildHandler();
    this.prevFilterHandler = this.filterHandler();
    this.setupRouterSubscription();

    if (this.items() === undefined) {
      void this.refresh();
    }
  }

  /**
   * @description Synchronizes projected `menuMain` and `menuFooter` detection after Angular evaluates content children.
   * @summary The internal `data-menu-top` wrapper of the `menuTop` slot never counts as projected
   * main content, so the fallback item list stays unless real `menuMain` content is given.
   * @return {void}
   */
  ngAfterContentChecked(): void {
    this.syncProjectedMain();
    this.syncProjected(this.footerRef()?.nativeElement, 'dcf-menu-footer-items', this.hasProjectedFooter);
  }

  /**
   * @description Updates {@link DcfMenuComponent.hasProjectedMain} from the content of the navigation area.
   * @private
   * @return {void}
   */
  private syncProjectedMain(): void {
    this.syncProjected(this.navRef()?.nativeElement, 'dcf-menu-main-items', this.hasProjectedMain);
  }

  /**
   * @description Inspects a slot container for projected nodes outside its fallback item list.
   * @summary Looks at the rendered DOM, so an `@if` that is off and an empty forwarded `ng-content`
   * both count as nothing given, and the fallback list stays.
   * @param {HTMLElement | undefined} container - Element holding the slot and its fallback list.
   * @param {string} fallbackClass - Class of the fallback list wrapper, ignored by the inspection.
   * @param {WritableSignal<boolean>} state - Signal receiving the result.
   * @private
   * @return {void}
   */
  private syncProjected(
    container: HTMLElement | undefined,
    fallbackClass: string,
    state: WritableSignal<boolean>
  ): void {
    if (!container) {
      return;
    }
    const hasProjected = Array.from(container.childNodes).some((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as HTMLElement;
        return !element.classList.contains(fallbackClass) && !element.hasAttribute('data-menu-top');
      }
      return node.nodeType === Node.TEXT_NODE && (node.textContent?.trim().length ?? 0) > 0;
    });
    if (hasProjected !== state()) {
      state.set(hasProjected);
      this.cdr.markForCheck();
    }
  }

  /**
   * @description Updates collapse and pinning states based on viewport width changes.
   * @param {boolean} matches - Whether the current viewport satisfies the media query.
   * @private
   * @return {void}
   */
  private handleMediaChange(matches: boolean): void {
    this.isMatchingBreakpoint.set(matches);
    if (!matches) {
      this.collapsed.set(false);
      this.fixed.set(false);
    } else {
      if (!this.fixed()) {
        this.collapsed.set(true);
      }
    }
    this.cdr.markForCheck();
  }

  /**
   * @description Subscribes to router NavigationEnd events to highlight the active menu route.
   * @private
   * @return {void}
   */
  private setupRouterSubscription(): void {
    if (!this.router) {
      return;
    }

    this.router.events
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter((e): e is NavigationEnd => e instanceof NavigationEnd)
      )
      .subscribe(() => {
        this.applyActiveRoute();
        this.handleNavigationEnd();
        this.cdr.markForCheck();
      });
  }

  /**
   * @description Reacts to a completed navigation, whether in-app or history-driven.
   * @summary Auto-collapses the expanded rail at desktop width, mirroring the ew-frontend
   * reference: the Router emits NavigationEnd for browser back/forward (popstate) too, so this
   * single hook covers both triggers. Skipped when collapsing is disabled, below the
   * breakpoint, pinned, or already collapsed. Subclasses extend the reaction by overriding.
   * @return {void}
   */
  protected handleNavigationEnd(): void {
    if (!this.collapsible() || !this.isMatchingBreakpoint() || this.fixed() || this.collapsed()) {
      return;
    }
    this.collapsed.set(true);
  }

  /**
   * @description Resolves the active route against the current menu tree and expands its ancestors.
   * @return {void}
   */
  applyActiveRoute(): void {
    if (!this.router) {
      return;
    }

    const currentUrl = (this.router.url || '').split(/[?#]/)[0];
    const firstSegment = currentUrl.split('/').filter(Boolean)[0] || '';

    let matchedLeaf: IDcfMenuItem | null = null;
    const ancestors = new Set<IDcfMenuItem>();

    // Pass 1: Exact match on leaf URL
    const findExactMatch = (items: IDcfMenuItem[], parentChain: IDcfMenuItem[]): boolean => {
      for (const item of items) {
        const hasChildren = !!item.children && item.children.length > 0;
        if (!hasChildren) {
          if (item.url === currentUrl) {
            matchedLeaf = item;
            for (const parent of parentChain) {
              ancestors.add(parent);
            }
            return true;
          }
        } else {
          if (findExactMatch(item.children!, [...parentChain, item])) {
            return true;
          }
        }
      }
      return false;
    };

    // Pass 2: activeWhen prefix match on first segment (only when no exact match found)
    const findPrefixMatch = (items: IDcfMenuItem[], parentChain: IDcfMenuItem[]): boolean => {
      for (const item of items) {
        const hasChildren = !!item.children && item.children.length > 0;
        if (!hasChildren) {
          if (item.activeWhen && item.activeWhen.includes(firstSegment)) {
            matchedLeaf = item;
            for (const parent of parentChain) {
              ancestors.add(parent);
            }
            return true;
          }
        } else {
          if (findPrefixMatch(item.children!, [...parentChain, item])) {
            return true;
          }
        }
      }
      return false;
    };

    const tree = [...this.mainItems(), ...this.footerItems()];
    const hasMatch = findExactMatch(tree, []) || findPrefixMatch(tree, []);

    if (hasMatch) {
      this.activeLeaf.set(matchedLeaf);
      this.ancestorDropdowns.set(ancestors);
      this.openGroupIds.update((openSet) => {
        const next = new Set(openSet);
        for (const ancestor of ancestors) {
          next.add(this.getGroupId(ancestor));
        }
        return next;
      });
    } else {
      this.activeLeaf.set(null);
      this.ancestorDropdowns.set(new Set());
    }
  }

  /**
   * @description Initializes default expansion states for separators and dropdowns in an item tree.
   * @param {IDcfMenuItem[]} items - Menu items to configure.
   * @private
   * @return {void}
   */
  private initializeOpenStates(items: IDcfMenuItem[]): void {
    const nextOpen = new Set(this.openGroupIds());
    const scanItems = (list: IDcfMenuItem[]): void => {
      for (const item of list) {
        const id = this.getGroupId(item);
        if (item.expanded !== undefined) {
          if (item.expanded) {
            nextOpen.add(id);
          } else {
            nextOpen.delete(id);
          }
        } else {
          if (item.separator) {
            nextOpen.add(id);
          } else if (item.children && item.children.length > 0) {
            nextOpen.delete(id);
          }
        }
        if (item.children && item.children.length > 0) {
          scanItems(item.children);
        }
      }
    };
    scanItems(items);
    this.openGroupIds.set(nextOpen);
  }

  /**
   * @description Re-executes the resolved menu build and route-filter pipeline and updates rendering.
   * @summary Uses `filterHandler` directly; it defaults to a pass-through filter. The component
   * filters routes before passing them to the build handler; custom build handlers never receive
   * the filter. Optional individual handler inputs select refresh and build behavior.
   * @return {Promise<void>}
   */
  async refresh(): Promise<void> {
    if (this.items() !== undefined) {
      return;
    }

    const buildHandler: MenuBuildHandler = this.buildHandler() ?? builMenu;

    const filterFn: MenuFilterHandler = this.filterHandler() ?? (() => true);

    const routes = (this.router?.config || []) as IDcfRouteOptions[];
    const currentSeq = ++this.buildSeq;

    try {
      this.refreshing.set(true);
      const filtered = await filterRoutes(routes, filterFn);

      if (this.destroyed || currentSeq !== this.buildSeq) {
        return;
      }

      const newItems = await Promise.resolve(buildHandler(filtered));

      if (this.destroyed || currentSeq !== this.buildSeq) {
        return;
      }

      this.menuTree.set(newItems);
      this.initializeOpenStates([...this.mainItems(), ...this.footerItems()]);
      this.applyActiveRoute();
      this.cdr.markForCheck();
    } catch (error) {
      if (!this.destroyed && currentSeq === this.buildSeq) {
        getLogger(this).error(error as Error | string);
      }
    } finally {
      if (!this.destroyed && currentSeq === this.buildSeq) {
        this.refreshing.set(false);
        this.cdr.markForCheck();
      }
    }
  }

  /**
   * @description Toggles the expanded state of a separator or dropdown item.
   * @param {IDcfMenuItem} item - Menu item being toggled.
   * @return {void}
   */
  toggleItem(item: IDcfMenuItem): void {
    const id = this.getGroupId(item);
    this.openGroupIds.update((openSet) => {
      const next = new Set(openSet);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
    this.cdr.markForCheck();
  }

  /**
   * @description Checks if a menu item's child group is currently expanded.
   * @param {IDcfMenuItem} item - Menu item to check.
   * @return {boolean} `true` if expanded, `false` otherwise.
   */
  isItemExpanded(item: IDcfMenuItem): boolean {
    return this.openGroupIds().has(this.getGroupId(item));
  }

  /**
   * @description Expands or collapses the menu on behalf of the shared header toggle.
   * @summary Deliberately never touches the pinned state — deciding whether the sidebar is
   * fixed belongs to the sidebar's own pin control. Collapsing an open menu releases the
   * pin so the rail state stays coherent.
   * @return {void}
   */
  toggleExpanded(): void {
    if (!this.isMatchingBreakpoint()) {
      return;
    }
    if (this.collapsed()) {
      this.collapsed.set(false);
    } else {
      this.fixed.set(false);
      this.collapsed.set(true);
    }
    this.cdr.markForCheck();
  }

  /**
   * @description Runs the 3-state cycle of the pin/collapse control (ew-frontend parity).
   * @summary Collapsed rail expands unpinned, expanded unpinned pins open, pinned collapses
   * back to the rail: expanded-unpinned → pinned → collapsed → expanded-unpinned. The
   * expanded-unpinned state is the one navigation auto-collapse acts on.
   * @return {void}
   */
  toggleCollapse(): void {
    if (this.collapsed()) {
      this.collapsed.set(false);
      this.fixed.set(false);
    } else if (this.fixed()) {
      this.fixed.set(false);
      this.collapsed.set(true);
    } else {
      this.fixed.set(true);
    }
    // Only an explicit click on the pin/collapse control may persist the state; hover, focus,
    // navigation, viewport resets and start-up writes never reach this handler.
    this.menuService.persistMenuState(this.collapsed(), this.fixed());
    this.cdr.markForCheck();
  }

  /**
   * @description Handles click events on leaf menu items.
   * @param {IDcfMenuItem} item - Leaf menu item that was activated.
   * @return {void}
   */
  onLeafClick(item: IDcfMenuItem): void {
    this.navigateEvent.emit(item);
  }

  /**
   * @description Checks if a leaf item corresponds to the current active route.
   * @param {IDcfMenuItem} item - Menu leaf item to check.
   * @return {boolean} `true` if active, `false` otherwise.
   */
  isLeafActive(item: IDcfMenuItem): boolean {
    return this.activeLeaf() === item;
  }

  /**
   * @description Checks if a dropdown item contains the currently active leaf item.
   * @param {IDcfMenuItem} item - Dropdown menu item to check.
   * @return {boolean} `true` if an active descendant is present, `false` otherwise.
   */
  isDropdownActive(item: IDcfMenuItem): boolean {
    return this.ancestorDropdowns().has(item);
  }

  /**
   * @description Generates or retrieves a stable unique element ID for a menu item's child group.
   * @param {IDcfMenuItem} item - Menu item owning the child group.
   * @return {string} DOM element identifier string.
   */
  getGroupId(item: IDcfMenuItem): string {
    let id = this.itemIds.get(item);
    if (!id) {
      id = `${this.instanceId()}-group-${++this.itemIdCounter}`;
      this.itemIds.set(item, id);
    }
    return id;
  }

  /**
   * @description TrackBy callback for recursive menu item iteration.
   * @param {number} _index - Position index of the item.
   * @param {IDcfMenuItem} item - Menu item being tracked.
   * @return {string} Unique tracking identity.
   */
  trackByItem(_index: number, item: IDcfMenuItem): string {
    return this.getGroupId(item);
  }

  /**
   * @description Returns all currently visible and focusable interactive elements across main nav and footer.
   * @return {HTMLElement[]} Array of visible buttons and anchor elements.
   */
  getVisibleItems(): HTMLElement[] {
    const body = this.menuBodyRef()?.nativeElement ?? this.navRef()?.nativeElement;
    if (!body) {
      return [];
    }
    const elements = Array.from(
      body.querySelectorAll<HTMLElement>(
        '.dcf-menu-main-items button, .dcf-menu-main-items a[href], .dcf-menu-footer-items button, .dcf-menu-footer-items a[href]'
      )
    );
    return elements.filter((el) => !el.closest('.dcf-group-closed') && !el.closest('[hidden]'));
  }

  /**
   * @description Closes the expandable group container associated with the provided group ID.
   * @param {string} groupId - ID of the target group element.
   * @private
   * @return {void}
   */
  private closeGroupById(groupId: string): void {
    this.openGroupIds.update((openSet) => {
      if (openSet.has(groupId)) {
        const next = new Set(openSet);
        next.delete(groupId);
        return next;
      }
      return openSet;
    });
    this.cdr.markForCheck();
  }

  /**
   * @description Handles keyboard navigation keys over visible items according to ARIA disclosure patterns.
   * @param {KeyboardEvent} event - Native keyboard event originating from the menu nav.
   * @return {void}
   */
  handleKeyDown(event: KeyboardEvent): void {
    const visibleItems = this.getVisibleItems();
    if (visibleItems.length === 0) {
      return;
    }

    const current = document.activeElement as HTMLElement | null;
    const currentIndex = current ? visibleItems.indexOf(current) : -1;
    if (currentIndex === -1 || !current) {
      return;
    }

    const target = event.target as HTMLElement | null;
    const targetItem = target?.closest<HTMLElement>('button, a[href]') ?? null;
    if (
      target &&
      target !== this.navRef()?.nativeElement &&
      target !== this.menuBodyRef()?.nativeElement &&
      (!targetItem || !visibleItems.includes(targetItem))
    ) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (currentIndex < visibleItems.length - 1) {
          visibleItems[currentIndex + 1].focus();
        }
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (currentIndex > 0) {
          visibleItems[currentIndex - 1].focus();
        }
        break;
      }
      case 'Home': {
        event.preventDefault();
        visibleItems[0]?.focus();
        break;
      }
      case 'End': {
        event.preventDefault();
        visibleItems[visibleItems.length - 1]?.focus();
        break;
      }
      case 'ArrowRight': {
        const isExpanded = current.getAttribute('aria-expanded');
        if (isExpanded === 'false') {
          event.preventDefault();
          current.click();
        } else if (isExpanded === 'true') {
          event.preventDefault();
          const targetId = current.getAttribute('aria-controls');
          if (targetId) {
            const bodyEl = this.menuBodyRef()?.nativeElement ?? this.navRef()?.nativeElement;
            const groupEl = bodyEl?.querySelector<HTMLElement>(`#${targetId}`);
            const firstChild = groupEl?.querySelector<HTMLElement>('button, a[href]');
            firstChild?.focus();
          }
        }
        break;
      }
      case 'ArrowLeft': {
        const isExpanded = current.getAttribute('aria-expanded');
        if (isExpanded === 'true') {
          event.preventDefault();
          current.click();
        } else {
          const parentGroup = current.closest<HTMLElement>('.dcf-menu-child-group');
          const bodyEl = this.menuBodyRef()?.nativeElement ?? this.navRef()?.nativeElement;
          if (parentGroup && bodyEl) {
            const groupId = parentGroup.id;
            const toggleBtn = bodyEl.querySelector<HTMLElement>(`[aria-controls="${groupId}"]`);
            if (toggleBtn) {
              event.preventDefault();
              toggleBtn.focus();
            }
          }
        }
        break;
      }
      case 'Escape': {
        const isExpanded = current.getAttribute('aria-expanded');
        if (isExpanded === 'true') {
          event.preventDefault();
          current.click();
        } else {
          const parentGroup = current.closest<HTMLElement>('.dcf-menu-child-group');
          const bodyEl = this.menuBodyRef()?.nativeElement ?? this.navRef()?.nativeElement;
          if (parentGroup && bodyEl) {
            const groupId = parentGroup.id;
            const toggleBtn = bodyEl.querySelector<HTMLElement>(`[aria-controls="${groupId}"]`);
            if (toggleBtn) {
              event.preventDefault();
              this.closeGroupById(groupId);
              toggleBtn.focus();
            }
          }
        }
        break;
      }
      default:
        break;
    }
  }
}
