/**
 * @module lib/components/menu/imenu.component
 * @description Ionic-native variant of the navigation menu component.
 * @summary Extends {@link DcfMenuComponent} and wraps the TailAdmin sidebar in an `ion-menu`, so
 * the menu keeps its exact aspect and full feature set (route-driven tree, dropdowns, rail
 * collapsing, keyboard navigation) while gaining Ionic's native menu capabilities: swipe
 * gestures, overlay/reveal/push transition types, side placement, split-pane integration and
 * menu-controller control. All menu inputs and models are inherited unchanged; the variant adds
 * the ion-menu shell props, the opt-in auto-close on leaf navigation, the desktop collapse-button
 * position, the two-state `hoverable: false` mode and the horizontal `borders` selection.
 */

import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  computed,
  untracked,
  viewChild,
} from '@angular/core';
import { IonMenu, MenuController } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { Dynamic } from '../../engine/decorators';
import { NgxMenuService } from '../../services/menu/menu.service';
import type { IDcfMenuItem } from '../../shared/interfaces';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfMenuListComponent } from '../menu/menu-list.component';
import { DcfMenuComponent } from '../menu/menu.component';
import { mergeTheme } from '../../shared/helpers';
import { menuTheme } from '../menu/theme';
import type { IMenuTheme } from '../menu/theme';
import { IMENU_HOVER_CLOSE_DELAY, IMENU_HOVER_OPEN_DELAY } from './theme';
import type { CollapseButtonPosition, MenuBorders } from './theme';

/**
 * @description Menu component rendering the decaf sidebar inside a native ion-menu.
 * @summary Inherits the full menu pipeline (builders, handlers, rail collapsing, active-route
 * tracking, ARIA keyboard navigation) and hosts its panel inside an `ion-menu` bound to the
 * shell props `contentId`, `type`, `side`, `swipeGesture`, `menuId` and `disabled`. Leaf
 * navigation automatically closes the menu through the Ionic menu controller when
 * `autoCloseOnNavigate` is enabled (default). For a persistent desktop sidebar, place the
 * component inside an `ion-split-pane` as in the host application shell.
 * @class DcfIMenuComponent
 * @extends {DcfMenuComponent}
 * @example
 * ```html
 * <ngx-decaf-imenu contentId="main-content" type="overlay" [(collapsed)]="isCollapsed">
 *   <div menuHeader class="p-4 font-bold">App Brand</div>
 * </ngx-decaf-imenu>
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-imenu',
  imports: [IonMenu, TranslatePipe, DcfIconComponent, DcfMenuListComponent],
  templateUrl: './imenu.component.html',
  styleUrl: './imenu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.dcf-imenu-glass]': 'glassEffect()' },
})
export class DcfIMenuComponent extends DcfMenuComponent {
  /** @description Consumer theme override input. */
  override readonly theme = input<Partial<IMenuTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected override readonly resolvedTheme = computed<IMenuTheme>(() =>
    mergeTheme<IMenuTheme>(menuTheme, this.theme())
  );

  /** @description Ionic menu controller used to close the menu on leaf navigation. */
  private readonly ionicMenuController = inject(MenuController);

  private readonly imenuDestroyRef = inject(DestroyRef);
  private readonly imenuService = inject(NgxMenuService);
  private hoverOpenTimer: ReturnType<typeof setTimeout> | undefined;
  private hoverCloseTimer: ReturnType<typeof setTimeout> | undefined;
  private imenuDestroyed = false;
  private pointerInteracting = false;
  private pointerCleanup?: () => void;

  /**
   * @description Constructs the variant and registers the hover timer teardown.
   */
  constructor() {
    super();
    this.imenuDestroyRef.onDestroy(() => {
      this.imenuDestroyed = true;
      clearTimeout(this.hoverOpenTimer);
      clearTimeout(this.hoverCloseTimer);
      this.pointerCleanup?.();
    });
  }

  /** @description Owns the desktop pane-mode effect (kept open while the breakpoint matches). */
  private readonly paneModeEffect = effect(() => {
    const desktop = this.isMatchingBreakpoint();
    const menuElement = this.menuElement();
    const id = this.menuId() || this.instanceId();
    untracked(() => {
      if (desktop && menuElement) {
        // In-place open (animate=false): a desktop pane must never slide from the closed park.
        void menuElement.open(false);
      } else if (!desktop) {
        void this.ionicMenuController.close(id);
      }
    });
  });

  /** @description Opens a non-hoverable menu when it enters the desktop layout, then restores the saved choice. */
  private readonly startOpenEffect = effect(() => {
    if (this.hoverable() || this.fixedOnly() || !this.isMatchingBreakpoint()) return;
    untracked(() => {
      this.collapsed.set(false);
      this.fixed.set(true);
      const chosen = this.imenuService.applyChosenMenuState();
      // The service alone is not enough: a two-way binding does not hand back a value that
      // left and returned within one tick, so the component takes the choice itself.
      if (chosen) {
        this.collapsed.set(chosen.collapsed);
        this.fixed.set(chosen.fixed);
      }
    });
  });

  /** @description Turns the open-unpinned state, which a non-hoverable menu does not have, into open. */
  private readonly twoStatesEffect = effect(() => {
    if (this.hoverable() || !this.isMatchingBreakpoint() || this.collapsed() || this.fixed()) return;
    untracked(() => this.fixed.set(true));
  });

  /** @description Host element of the ion-menu shell. */
  private readonly menuElement = viewChild<IonMenu>('menuElement');

  /** @description Sidebar aside panel element inside ion-menu. */
  private readonly panelElement = viewChild<ElementRef<HTMLElement>>('panelElement');

  /**
   * @description Id of the main content element the menu targets.
   * @summary Required by ion-menu to know which content to push/reveal over; must match the
   * `contentId` of the app's main `ion-router-outlet`/`ion-content`.
   */
  readonly contentId = input.required<string>();

  /** @description Explicit ion-menu identifier for the menu controller; defaults to the menu instance id. */
  readonly menuId = input<string>('');

  /** @description Native ion-menu transition type: `overlay`, `reveal` or `push`. */
  readonly type = input<'overlay' | 'reveal' | 'push'>('overlay');

  /** @description Native ion-menu side placement: `start` or `end`. */
  readonly side = input<'start' | 'end'>('start');

  /** @description Whether the native swipe gesture can open and close the menu. */
  readonly swipeGesture = input<boolean>(true);

  /** @description Whether the ion-menu is disabled. */
  readonly disabled = input<boolean>(false);

  /** @description Whether leaf navigation automatically closes the menu via the menu controller. */
  readonly autoCloseOnNavigate = input<boolean>(true);

  /**
   * @description Placement of the desktop collapse button.
   * @summary `inline` (default) keeps the icon-only control on the logo row and over the logo
   * place in the collapsed rail (revealed on keyboard focus, or pointer hover when `hoverable` is
   * false); `below` stacks the labelled control under the logo.
   * @type {InputSignal<CollapseButtonPosition>}
   * @default 'inline'
   */
  readonly collapseButtonPosition = input<CollapseButtonPosition>('inline');

  /**
   * @description Whether hovering or focusing the collapsed rail expands the menu over the page.
   * @summary `false` leaves two desktop states only, open (pinned, pushing the page) and closed
   * (rail), switched by the collapse button; the menu starts open unless a saved choice says otherwise.
   */
  readonly hoverable = input<boolean>(true);

  /**
   * @description Horizontal separator lines rendered by the menu.
   * @summary `top` is the line under the logo, `bottom` the line above the footer, `all` both,
   * `none` neither. The vertical edge between the menu and the page always stays.
   * @type {InputSignal<MenuBorders>}
   * @default 'all'
   */
  readonly borders = input<MenuBorders>('all');

  /**
   * @description Effective separator lines after the `inline` collapse-button fallback.
   * @summary With `collapseButtonPosition = 'inline'`, `all` resolves to `bottom` only (the line
   * under the logo would not align with the page header); an explicit `top` is respected.
   * @type {ComputedSignal<{ top: boolean; bottom: boolean }>}
   */
  protected readonly resolvedBorders = computed<{ top: boolean; bottom: boolean }>(() => {
    const borders = this.borders();
    if (borders === 'all' && this.collapseButtonPosition() === 'inline') {
      return { top: false, bottom: true };
    }
    return { top: borders === 'top' || borders === 'all', bottom: borders === 'bottom' || borders === 'all' };
  });

  /**
   * @description Renders the sidebar with a frosted-glass background.
   * @summary Adds translucency plus a backdrop blur to the panel (and clears the opaque
   * backgrounds of the inner layers), following the ew-frontend glass treatment.
   */
  readonly glassEffect = input<boolean>(false);

  /**
   * @description Handles external menu-toggle requests (e.g. the shared header button).
   * @summary Below the breakpoint the ion-menu is a drawer, so the toggle opens/closes it
   * through the menu controller; at/above it the inherited rail pin/collapse applies.
   * @return {void}
   */
  override toggleCollapse(): void {
    this.clearPointerInteraction();
    if (!this.isMatchingBreakpoint()) {
      void this.ionicMenuController.toggle(this.menuId() || this.instanceId());
      return;
    }
    super.toggleCollapse();
    // Without hover there is no open-unpinned step: go straight on to pinned.
    if (!this.hoverable() && !this.collapsed() && !this.fixed()) {
      super.toggleCollapse();
    }
  }

  /**
   * @description Handles a leaf navigation click, closing the hosting ion-menu drawer.
   * @summary Reuses the inherited emit and, when `autoCloseOnNavigate` is enabled, closes the
   * ion-menu through the Ionic menu controller below the breakpoint only: on the desktop pane
   * a controller close parks the panel content off-screen (Ionic hides closed menus), leaving
   * an empty rail; the desktop pane is managed by the pane-mode effect instead.
   * @param {IDcfMenuItem} item - Leaf menu item that was activated.
   * @return {void}
   */
  override onLeafClick(item: IDcfMenuItem): void {
    this.clearPointerInteraction();
    super.onLeafClick(item);
    if (!this.isMatchingBreakpoint() && this.autoCloseOnNavigate()) {
      void this.ionicMenuController.close(this.menuId() || this.instanceId());
    }
  }

  /**
   * @description Expands/collapses on the header-toggle request.
   * @summary The shared header button never decides fixedness: below the breakpoint it only
   * toggles the ion-menu drawer through the controller; at desktop widths it delegates to
   * the inherited expand/collapse.
   * @return {void}
   */
  override toggleExpanded(): void {
    if (!this.isMatchingBreakpoint()) {
      void this.ionicMenuController.toggle(this.menuId() || this.instanceId());
      return;
    }
    if (!this.hoverable()) {
      this.toggleCollapse();
      return;
    }
    super.toggleExpanded();
  }

  /**
   * @description Extends the shared navigation reaction by closing the overlay drawer.
   * @summary On the same NavigationEnd trigger (including history popstate), a
   * below-breakpoint ion-menu drawer closes through the menu controller when
   * `autoCloseOnNavigate` is enabled, matching the leaf-click behavior; the desktop pane is
   * left untouched.
   * @return {void}
   */
  protected override handleNavigationEnd(): void {
    super.handleNavigationEnd();
    if (!this.isMatchingBreakpoint() && this.autoCloseOnNavigate()) {
      void this.ionicMenuController.close(this.menuId() || this.instanceId());
    }
  }

  /**
   * @description Debounce-expands the unpinned rail on mouseenter (ew-frontend parity).
   * @summary Desktop only and never on a pinned menu: after the open delay the hover
   * expansion writes the real collapsed state, so a completed navigation collapses the rail
   * even with the pointer still over the panel.
   * @return {void}
   */
  protected handlePanelMouseEnter(): void {
    clearTimeout(this.hoverCloseTimer);
    if (!this.hoverable() || !this.isMatchingBreakpoint() || this.fixed() || !this.collapsed()) {
      return;
    }
    this.hoverOpenTimer = setTimeout(() => {
      if (!this.imenuDestroyed && !this.fixed() && this.collapsed()) {
        this.collapsed.set(false);
      }
    }, IMENU_HOVER_OPEN_DELAY);
  }

  /**
   * @description Debounce-collapses the expanded unpinned rail on mouseleave.
   * @summary Mirrors the ew-frontend rule: after the close delay the rail collapses only
   * when the pointer moved to another element in the document (`relatedTarget` defined);
   * leaving the window entirely keeps the rail open. A focus-visible element inside the
   * panel keeps it open too.
   * @param {EventTarget | null} relatedTarget - Element now under the pointer, if any.
   * @return {void}
   */
  protected handlePanelMouseLeave(relatedTarget: EventTarget | null): void {
    clearTimeout(this.hoverOpenTimer);
    if (!this.isMatchingBreakpoint() || this.fixed() || this.collapsed()) {
      return;
    }
    if (relatedTarget === null) {
      return;
    }
    this.scheduleHoverClose();
  }

  /**
   * @description Whether keyboard focus currently holds the expanded panel open.
   * @summary True only when the active element is inside the panel, is not the panel
   * itself and matches `:focus-visible` (a clicked button does not; a text box does).
   * @return {boolean} `true` when a focus-visible element inside the panel holds it open.
   */
  private focusHoldsPanel(): boolean {
    const panel = this.panelElement()?.nativeElement;
    const active = document.activeElement;
    return !!panel && !!active && active !== panel && panel.contains(active) && active.matches(':focus-visible');
  }

  /**
   * @description Schedules the debounced hover collapse.
   * @summary Cancels a pending close timer and, after `IMENU_HOVER_CLOSE_DELAY`, collapses
   * the rail unless the component was destroyed, is pinned, or a focus-visible element
   * inside the panel holds it open.
   * @return {void}
   */
  private scheduleHoverClose(): void {
    clearTimeout(this.hoverCloseTimer);
    this.hoverCloseTimer = setTimeout(() => {
      if (this.imenuDestroyed || this.fixed()) {
        return;
      }
      if (this.focusHoldsPanel()) {
        return;
      }
      this.collapsed.set(true);
    }, IMENU_HOVER_CLOSE_DELAY);
  }

  /**
   * @description Tracks active pointer interaction so mouse clicks on rail controls do not trigger focus-expansion prematurely.
   * @return {void}
   */
  protected handlePanelPointerDown(): void {
    this.pointerCleanup?.();
    this.pointerInteracting = true;
    if (typeof window === 'undefined') {
      return;
    }
    const reset = (): void => {
      this.clearPointerInteraction();
    };
    window.addEventListener('pointerup', reset, { once: true });
    window.addEventListener('pointercancel', reset, { once: true });
    this.pointerCleanup = () => {
      window.removeEventListener('pointerup', reset);
      window.removeEventListener('pointercancel', reset);
    };
  }

  /**
   * @description Clears the active pointer-interaction guard and detaches window listeners.
   * @return {void}
   */
  private clearPointerInteraction(): void {
    this.pointerInteracting = false;
    this.pointerCleanup?.();
    this.pointerCleanup = undefined;
  }

  /**
   * @description Expands the unpinned collapsed rail when keyboard focus enters the panel so labels become visible.
   * @return {void}
   */
  protected handlePanelFocusIn(): void {
    clearTimeout(this.hoverCloseTimer);
    if (
      !this.hoverable() ||
      !this.isMatchingBreakpoint() ||
      this.fixed() ||
      !this.collapsed() ||
      this.pointerInteracting
    ) {
      return;
    }
    this.collapsed.set(false);
  }

  /**
   * @description Collapses the unpinned rail when keyboard focus leaves the panel unless the pointer is hovering over it.
   * @summary When `relatedTarget` is null (focus lost without a target) the decision is deferred
   * one zero-delay timer tick (not a microtask, which zone.js can drain before `removeChild`
   * finishes): if the focused element is still in the DOM the rail closes immediately as
   * before; if it was removed (the panel swapped its content while opening) the hover-close
   * timer is scheduled instead, so a replacement focus can take over.
   * @param {FocusEvent} event - Focus-out event emitted by the panel.
   * @return {void}
   */
  protected handlePanelFocusOut(event: FocusEvent): void {
    if (!this.isMatchingBreakpoint() || this.fixed() || this.collapsed()) {
      return;
    }
    const panel = this.panelElement()?.nativeElement;
    const relatedTarget = event.relatedTarget as Node | null;
    if (panel && relatedTarget && panel.contains(relatedTarget)) {
      return;
    }
    if (panel?.matches(':hover')) {
      return;
    }
    if (relatedTarget !== null) {
      this.collapsed.set(true);
      return;
    }
    const target = event.target as Node | null;
    setTimeout(() => {
      if (this.imenuDestroyed || this.fixed() || this.collapsed()) {
        return;
      }
      if (target?.isConnected) {
        if (panel?.contains(document.activeElement) || panel?.matches(':hover')) {
          return;
        }
        this.collapsed.set(true);
      } else {
        this.scheduleHoverClose();
      }
    }, 0);
  }
}
