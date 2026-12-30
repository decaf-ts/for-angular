/**
 * @module lib/components/offcanvas/offcanvas.component
 * @description Tailwind-only side panel (offcanvas) library component.
 * @summary Exposes {@link DcfOffcanvasComponent}, a standalone `ngx-decaf-offcanvas` panel
 * modelled on the UIkit Offcanvas: anchored to the left or right viewport edge, presented in
 * `slide`, `push` or `none` mode, optionally behind a page mask, optionally shown through the
 * Popover API top layer (`fullscreen`), closed by its header button, the Escape key or a click
 * outside. Content is projected (`ng-content` plus the `offcanvasHeader` and `offcanvasFooter`
 * slots) or rendered through `ngx-decaf-renderer` by `tag` or `model`. No Ionic overlay,
 * `ion-modal` or `ion-menu` is involved: the component only animates its own subtree.
 */

import type { AfterContentChecked, ElementRef, WritableSignal } from '@angular/core';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfBaseDirective } from '../../directives/base/base.directive';
import { Dynamic } from '../../engine/decorators';
import type { KeyValue } from '../../shared/types';
import { DcfButtonComponent } from '../button/button.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfRendererComponent } from '../renderer/renderer.component';
import type {
  IOffcanvasCloseButtonProps,
  IOffcanvasCloseSettings,
  IOffcanvasTheme,
  OffcanvasCloseVariant,
  OffcanvasMode,
  OffcanvasSide,
} from './theme';
import { offcanvasTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/** Selector of the focusable elements honoured by the focus-in and Tab containment logic. */
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Fallback delay for finalizing a close (leaving the fullscreen top layer and emitting
 * `closeEvent`), in milliseconds. The leave transition runs first; engines without CSS
 * transitions (reduced-motion guards, `none` mode, jsdom) never fire `transitionend`, so the
 * deferred finalize still happens.
 */
const LEAVE_FALLBACK_MS = 320;

/**
 * @description Tailwind-only offcanvas side panel.
 * @summary Anchors a panel to the left or right edge of the viewport (`slide`/`none`) or keeps it
 * in flow so a flex sibling is pushed by layout reflow (`push`). The component never writes to
 * `body`, `html` or any element outside its own subtree except the scroll lock the overlay mode
 * documents in its README. Two-way `isOpen`, `open()`/`close()`/`toggle()` and the
 * `willOpenEvent`/`openEvent`/`willCloseEvent`/`closeEvent` lifecycle outputs drive it.
 * @class DcfOffcanvasComponent
 * @extends {DcfBaseDirective}
 * @example
 * ```html
 * <ngx-decaf-offcanvas [(isOpen)]="menuOpen" side="left" mode="slide" [overlay]="true" title="Filters">
 *   <form offcanvasFooter><button type="button" (click)="menuOpen = false">Apply</button></form>
 * </ngx-decaf-offcanvas>
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-offcanvas',
  templateUrl: './offcanvas.component.html',
  styleUrl: './offcanvas.component.scss',
  standalone: true,
  imports: [TranslatePipe, DcfButtonComponent, DcfIconComponent, DcfRendererComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfOffcanvasComponent extends DcfBaseDirective implements AfterContentChecked {
  /**
   * @description Template class slots of the offcanvas component.
   * @summary Carries the theme map consumed by the template (positioning root, mask, panel and
   * its transform states, header, body, footer and empty message).
   * @type {IOffcanvasTheme}
   * @memberOf DcfOffcanvasComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IOffcanvasTheme>>}
   */
  readonly theme = input<Partial<IOffcanvasTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IOffcanvasTheme>}
   */
  protected readonly resolvedTheme = computed<IOffcanvasTheme>(() => mergeTheme<IOffcanvasTheme>(offcanvasTheme, this.theme()));

  /**
   * @description Open state of the panel.
   * @summary Two-way model with the same name the modal uses; `open()`, `close()` and `toggle()`
   * write it, and the mounting container may bind it directly.
   * @type {ModelSignal<boolean>}
   * @default false
   */
  readonly isOpen = model<boolean>(false);

  /**
   * @description Side the panel is anchored to.
   * @summary Replaces the UIkit `flip` option. Only left and right placement exist.
   * @type {'left' | 'right'}
   * @default 'right'
   */
  readonly side = input<OffcanvasSide>('right');

  /**
   * @description Presentation mode.
   * @summary `slide` fixes the panel over the page, `push` keeps it in flow and animates its
   * width so a flex sibling is pushed by layout reflow, `none` fixes it with no transition.
   * @type {OffcanvasMode}
   * @default 'slide'
   */
  readonly mode = input<OffcanvasMode>('slide');

  /**
   * @description Whether a full-viewport page mask is rendered while the panel is open.
   * @summary Never rendered in `push` mode, where the panel is in flow instead of over the page.
   * @type {boolean}
   * @default false
   */
  readonly overlay = input<boolean>(false);

  /**
   * @description Panel width.
   * @summary Any CSS length; defaults to the sidebar width used by the kit. The panel is capped
   * at the viewport width on small screens.
   * @type {string}
   * @default '290px'
   */
  readonly width = input<string>('290px');

  /**
   * @description Panel maximum height.
   * @summary Any CSS length. When set the panel is never taller than this value: the body
   * scrolls while the header and footer stay visible. Combined with `offsetTop` the tighter of
   * the two applies, so the panel never overflows the viewport (or the flex container in `push`
   * mode). Ignored while `fullscreen` is on.
   * @type {string | undefined}
   */
  readonly maxHeight = input<string | undefined>();

  /**
   * @description Distance the panel starts below its default top edge.
   * @summary Any CSS length. The panel starts this far from the top of the area it occupies
   * today and its bottom stays inside that area: the height is capped at `calc(100% - offsetTop)`
   * so the offset never pushes the bottom past the viewport bottom (`slide`/`none`) or the flex
   * container bottom (`push`). Ignored while `fullscreen` is on.
   * @type {string | undefined}
   */
  readonly offsetTop = input<string | undefined>();

  /**
   * @description Whether the Escape key closes the open panel.
   * @type {boolean}
   * @default true
   */
  readonly escClose = input<boolean>(true);

  /**
   * @description Whether an outside click closes the panel.
   * @summary The close is armed on `pointerdown` and confirmed on the document `click` (bubble
   * phase, after the target's own handlers) on the same target, so a drag never closes the
   * panel and a clicked toggle control is not flipped back open. Never applies in `push` mode,
   * where the panel is in flow and the user keeps working on the sibling content; Escape and the
   * close button still close it there. With `overlay` the outside target is the mask.
   * @type {boolean}
   * @default true
   */
  readonly bgClose = input<boolean>(true);

  /**
   * @description Which header close control renders.
   * @summary `icon` is the icon-only button (like the modal's), `button` is a text button with
   * the translated close label, `none` renders no close control. Replaces the removed
   * `showCloseButton` boolean input.
   * @type {OffcanvasCloseVariant}
   * @default 'icon'
   */
  readonly closeButton = input<OffcanvasCloseVariant>('icon');

  /**
   * @description Caller overrides for the header close button.
   * @summary Given keys override the defaults of the chosen variant; omitted keys keep them
   * (see {@link IOffcanvasCloseButtonProps} for the key-by-key mapping).
   * @type {IOffcanvasCloseButtonProps}
   * @default {}
   */
  readonly closeButtonProps = input<IOffcanvasCloseButtonProps>({});

  /**
   * @description Whether the open panel escapes the page and covers the whole viewport height.
   * @summary While open in `slide`/`none` mode the panel is shown through the Popover API top
   * layer (`popover="manual"`), so it escapes the containing block an Ionic `.ion-page` imposes
   * on fixed descendants and paints above the application header. Content styling that reads
   * CSS custom properties from ancestors keeps resolving, because the DOM is never moved.
   * Body-appended overlays of consumer content paint below the top-layer panel while it is
   * open. In `push` mode the input has no effect: the panel is part of the flow and never
   * leaves it. Hosts without the Popover API render today's fixed behaviour.
   * @type {boolean}
   * @default false
   */
  readonly fullscreen = input<boolean>(false);

  /**
   * @description Selector of a component rendered inside the body through the renderer.
   * @type {string | undefined}
   */
  readonly tag = input<string | undefined>();

  /**
   * @description Globals forwarded to the renderer content (`tag` or `model`).
   * @type {ModelSignal<KeyValue | undefined>}
   */
  readonly globals = model<KeyValue | undefined>();

  /**
   * @description Emitted before the panel opens.
   * @summary Not cancellable in this version: there is no cancelable output pattern in the kit.
   * @type {OutputEmitterRef<void>}
   */
  readonly willOpenEvent = output<void>();

  /**
   * @description Emitted once the opening state has been applied.
   * @summary The focus move is deferred one microtask (the closed panel is `inert` until the
   * render pass removes it), so it lands right after this output.
   * @type {OutputEmitterRef<void>}
   */
  readonly openEvent = output<void>();

  /**
   * @description Emitted before the panel closes.
   * @summary Not cancellable in this version: there is no cancelable output pattern in the kit.
   * @type {OutputEmitterRef<void>}
   */
  readonly willCloseEvent = output<void>();

  /**
   * @description Emitted once the panel has finished leaving.
   * @summary Fires on the panel `transitionend` of `translate` or `transform` (the root `width`
   * transition in `push` mode) or after the 320 ms fallback, together with leaving the
   * fullscreen top layer.
   * Emitted once per close; re-opening before it finishes cancels the pending emit, and
   * destroying the component cancels it without emitting.
   * @type {OutputEmitterRef<void>}
   */
  readonly closeEvent = output<void>();

  /**
   * @description Overrides the inherited name so the component locale resolves to
   * `component.offcanvas`.
   * @type {InputSignal<string>}
   */
  override readonly name = input<string>('OffcanvasComponent');

  /** @description Panel element that receives focus and contains the focus while open. */
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panel');

  /** @description Root wrapper shown in the Popover API top layer when `fullscreen` is on. */
  private readonly rootRef = viewChild<ElementRef<HTMLElement>>('root');

  /** @description Body container scanned for projected content (empty-state detection). */
  private readonly bodyContentRef = viewChild<ElementRef<HTMLElement>>('bodyContent');

  /** @description Container of the `offcanvasHeader` projection slot. */
  private readonly headerSlotRef = viewChild<ElementRef<HTMLElement>>('headerSlot');

  /** @description Container of the `offcanvasFooter` projection slot. */
  private readonly footerSlotRef = viewChild<ElementRef<HTMLElement>>('footerSlot');

  /** @description Whether content was projected into the `offcanvasHeader` slot. */
  private readonly hasProjectedHeader = signal<boolean>(false);

  /** @description Whether content was projected into the `offcanvasFooter` slot. */
  private readonly hasProjectedFooter = signal<boolean>(false);

  /** @description Whether the header row renders (title, projected header or close button). */
  protected readonly hasHeader = computed<boolean>(
    () => this.title().length > 0 || this.hasCloseButton() || this.hasProjectedHeader()
  );

  /** @description Whether a close control renders (`closeButton` not `none`). */
  protected readonly hasCloseButton = computed<boolean>(() => this.closeButton() !== 'none');

  /**
   * @description Resolved close-button settings for the current variant.
   * @summary Variant defaults merged with the caller's `closeButtonProps`; every key is
   * present so the template needs no fallback chains.
   */
  protected readonly closeSettings = computed<IOffcanvasCloseSettings>(() => {
    const props = this.closeButtonProps() ?? {};
    const defaults: IOffcanvasCloseSettings =
      this.closeButton() === 'button'
        ? {
            fill: 'clear',
            color: 'dark',
            size: 'small',
            text: 'component.offcanvas.close',
            icon: undefined,
            ariaLabel: undefined,
            className: undefined,
          }
        : {
            fill: 'clear',
            color: 'dark',
            size: 'small',
            icon: 'ti-x',
            ariaLabel: 'component.offcanvas.close',
            text: undefined,
            className: undefined,
          };
    return { ...defaults, ...props };
  });

  /** @description Whether the footer container renders projected content. */
  protected readonly hasFooter = computed<boolean>(() => this.hasProjectedFooter());

  /** @description Whether the page mask is active (overlay requested outside `push` mode). */
  protected readonly hasOverlay = computed<boolean>(() => this.overlay() && this.mode() !== 'push');

  /** @description Whether the panel is presented in flow (`push` mode). */
  protected readonly isPush = computed<boolean>(() => this.mode() === 'push');

  /** @description Resolved panel width. */
  protected readonly panelWidth = computed<string>(() => this.width() || '290px');

  /** @description Whether the size constraints apply (ignored while `fullscreen` is on). */
  private readonly sizingApplies = computed<boolean>(() => !this.fullscreen());

  /**
   * @description Inline top offset of the panel, `null` when inactive.
   * @summary Reads `offsetTop` unless `fullscreen` is on; an empty string counts as unset.
   * @return {string | null} The margin-top value, or `null` to leave no inline margin.
   */
  protected readonly panelOffsetTop = computed<string | null>(() => {
    if (!this.sizingApplies()) return null;
    return this.offsetTop() || null;
  });

  /**
   * @description Inline maximum height of the panel, `null` when inactive.
   * @summary `maxHeight` alone caps the panel; `offsetTop` alone caps it at
   * `calc(100% - offsetTop)` so the offset never pushes the bottom out of the container; both
   * combine into `min(maxHeight, calc(100% - offsetTop))`. Empty strings count as unset.
   * @return {string | null} The max-height value, or `null` to leave no inline max-height.
   */
  protected readonly panelMaxHeight = computed<string | null>(() => {
    if (!this.sizingApplies()) return null;
    const maxHeight = this.maxHeight() || undefined;
    const offsetTop = this.offsetTop() || undefined;
    if (maxHeight && offsetTop) return `min(${maxHeight}, calc(100% - ${offsetTop}))`;
    if (maxHeight) return maxHeight;
    if (offsetTop) return `calc(100% - ${offsetTop})`;
    return null;
  });

  /** @description Whether a projected body node exists (renderer content excluded). */
  private readonly hasProjectedBody = signal<boolean>(false);

  /** @description Whether the body shows the empty-content message. */
  protected readonly isEmpty = computed<boolean>(() => !this.model() && !this.tag() && !this.hasProjectedBody());

  /** @description Previous `body` inline overflow, restored when the scroll lock releases. */
  private bodyOverflow: string | undefined;

  /** @description Element that owned focus before the panel opened. */
  private previousFocus: HTMLElement | null = null;

  /** @description Last applied open state, so lifecycle outputs fire once per transition. */
  private lastState: boolean | undefined;

  /** @description Pointer-down target that armed the outside-click close. */
  private pointerDownTarget: EventTarget | null = null;

  /** @description Whether the panel is currently shown in the top layer (`fullscreen`). */
  private fullscreenShown = false;

  /** @description Cancels the deferred close finalize (pending timer and listener). */
  private leaveTeardown: (() => void) | undefined;

  /** @description Fullscreen layer root waiting to leave the top layer when the close finishes. */
  private pendingFullscreenExit: HTMLElement | undefined;

  /** @description Whether the runtime implements the Popover API the fullscreen escape needs. */
  private readonly popoverSupported =
    typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.showPopover === 'function';

  /**
   * @description Registers the document-level listeners and reacts to every open-state change.
   * @summary Listeners are added after the first render and removed on destroy, together with
   * any active scroll lock. The open-state effect runs the enter/leave sequence: lifecycle
   * outputs, focus capture/restore, scroll lock and the panel focus move.
   */
  constructor() {
    super();
    const destroyRef = inject(DestroyRef);
    const onKeydown = (event: KeyboardEvent): void => this.handleDocumentKeydown(event);
    const onPointerDown = (event: PointerEvent): void => this.handleDocumentPointerDown(event);
    const onClick = (event: MouseEvent): void => this.handleDocumentClick(event);
    const onFocusIn = (event: FocusEvent): void => this.handleDocumentFocusIn(event);
    afterNextRender(() => {
      document.addEventListener('keydown', onKeydown);
      document.addEventListener('pointerdown', onPointerDown);
      document.addEventListener('click', onClick);
      document.addEventListener('focusin', onFocusIn);
      destroyRef.onDestroy(() => {
        document.removeEventListener('keydown', onKeydown);
        document.removeEventListener('pointerdown', onPointerDown);
        document.removeEventListener('click', onClick);
        document.removeEventListener('focusin', onFocusIn);
        this.cancelLeave();
        this.releaseScrollLock();
      });
    });
    effect(() => {
      const open = this.isOpen();
      untracked(() => this.applyOpenState(open));
    });
    effect(() => {
      const fullscreen = this.fullscreen();
      untracked(() => {
        if (!this.isOpen()) return;
        if (fullscreen) {
          this.showFullscreenLayer();
          return;
        }
        if (this.fullscreenShown) {
          const root = this.rootRef()?.nativeElement;
          if (!root) return;
          this.fullscreenShown = false;
          this.leaveFullscreenLayer(root);
        }
      });
    });
  }

  /**
   * @description Root wrapper class set for the current side, mode and open state.
   * @return {string} The composed root class string.
   */
  get rootClasses(): string {
    const placement =
      this.mode() === 'push' ? this.resolvedTheme().rootPush[this.side()] : this.resolvedTheme().rootPosition[this.side()];
    // while fullscreen may show the root in the top layer, the UA `[popover]` styles must be
    // neutralized: the opposite side is pinned auto again and the UA box decorations are zeroed
    const fullscreenLayer = this.fullscreen() && !this.isPush() ? ` ${this.resolvedTheme().rootFullscreen[this.side()]}` : '';
    const state = this.mode() === 'push' ? '' : this.resolvedTheme().rootState[this.isOpen() ? 'open' : 'closed'];
    return `${this.resolvedTheme().root} ${placement} ${fullscreenLayer} ${state} ${this.className()}`.trim();
  }

  /**
   * @description Inline width of the root wrapper in `push` mode.
   * @summary Animates from zero to the panel width so the sibling is pushed by reflow; `null`
   * outside `push` mode.
   * @return {string | null} The width value, or `null` when the panel is fixed.
   */
  get flowWidth(): string | null {
    if (!this.isPush()) return null;
    return this.isOpen() ? this.panelWidth() : '0px';
  }

  /**
   * @description Page mask class set for the current open state.
   * @return {string} The composed mask class string.
   */
  get maskClasses(): string {
    return `${this.resolvedTheme().mask} ${this.resolvedTheme().maskState[this.isOpen() ? 'open' : 'closed']}`;
  }

  /**
   * @description Panel class set for the current side, mode and open state.
   * @return {string} The composed panel class string.
   */
  get panelClasses(): string {
    const position = this.resolvedTheme().panelPosition[this.side()];
    const open = this.isOpen() ? 'open' : 'closed';
    const state = this.mode() === 'push' ? this.resolvedTheme().panelPush : this.resolvedTheme().panelTransform[this.side()][open];
    // The elevation is state-driven, never part of the panel base: a closed panel slides off
    // screen but still paints its shadow, leaking a faint vertical line on the viewport edge.
    const elevation = this.mode() === 'push' ? '' : this.resolvedTheme().panelState[open];
    return `${this.resolvedTheme().panel} ${position} ${state} ${elevation}`.trim();
  }

  /**
   * @description Opens the panel.
   * @summary Writes the open state; the enter sequence (outputs, focus, scroll lock) runs from
   * the state effect.
   * @return {void}
   */
  open(): void {
    this.isOpen.set(true);
  }

  /**
   * @description Closes the panel.
   * @summary Writes the closed state; the leave sequence (outputs, focus restore, scroll-lock
   * release) runs from the state effect.
   * @return {void}
   */
  close(): void {
    this.isOpen.set(false);
  }

  /**
   * @description Toggles the panel.
   * @return {void}
   */
  toggle(): void {
    this.isOpen.set(!this.isOpen());
  }

  /**
   * @description Applies one open-state transition.
   * @summary Emits the lifecycle outputs around the state change and performs focus capture and
   * restoration plus the overlay scroll lock. The first observed state (`false` on mount) is a
   * no-op so opening the page never emits close events.
   * @param {boolean} open - The new open state.
   * @return {void}
   */
  private applyOpenState(open: boolean): void {
    if (open === this.lastState) return;
    const first = this.lastState === undefined;
    this.lastState = open;
    if (open) {
      // re-opening before a close finished cancels the pending close emit
      this.cancelLeave();
      this.willOpenEvent.emit();
      this.captureFocus();
      this.lockScroll();
      this.schedulePanelFocus();
      this.openEvent.emit();
      this.showFullscreenLayer();
      return;
    }
    if (first) return;
    this.willCloseEvent.emit();
    this.releaseScrollLock();
    this.restoreFocus();
    this.scheduleLeave();
  }

  /**
   * @description Handles the document keydown: Escape close and overlay focus containment.
   * @summary The Escape close honours `event.defaultPrevented`: an inner control that handled the
   * key first (a date-picker dropdown, a modal select) has already claimed it, so the panel stays
   * open instead of closing twice for one keystroke.
   * @param {KeyboardEvent} event - The keydown event.
   * @return {void}
   */
  private handleDocumentKeydown(event: KeyboardEvent): void {
    if (!this.isOpen()) return;
    if (event.key === 'Escape' && this.escClose() && !event.defaultPrevented) {
      event.preventDefault();
      this.close();
      return;
    }
    if (event.key !== 'Tab' || !this.hasOverlay()) return;
    const panel = this.panelRef()?.nativeElement;
    if (!panel) return;
    const focusable = this.focusableElements(panel);
    if (!focusable.length) {
      event.preventDefault();
      panel.focus({ preventScroll: true });
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === panel)) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  }

  /**
   * @description Whether an outside interaction may close the panel.
   * @summary False with `bgClose` off and always false in `push` mode, where the panel is part of
   * the layout and the user keeps working on the sibling content.
   * @return {boolean} True when an outside click is allowed to close the panel.
   */
  private canCloseOnOutside(): boolean {
    return this.bgClose() && !this.isPush();
  }

  /**
   * @description Arms the outside-click close on `pointerdown`.
   * @summary Only a press that starts outside the panel while it is open can arm the close; the
   * matching `click` confirms it. Nothing is armed in `push` mode or with `bgClose` off.
   * @param {PointerEvent} event - The pointerdown event.
   * @return {void}
   */
  private handleDocumentPointerDown(event: PointerEvent): void {
    this.pointerDownTarget = null;
    const panel = this.panelRef()?.nativeElement;
    const target = event.target;
    if (!this.isOpen() || !this.canCloseOnOutside() || !panel || !(target instanceof Node) || panel.contains(target)) {
      return;
    }
    this.pointerDownTarget = target;
  }

  /**
   * @description Confirms the outside-click close on the document `click`.
   * @summary The bubble-phase `click` runs after the target's own handlers, so a toggle control
   * that opens or closes the panel itself is never flipped back. Closes only when the panel is
   * still open, the click landed on the target that armed the check and the browser did not
   * cancel the event; a drag (press on one element, release on another) never matches the armed
   * target and therefore never closes.
   * @param {MouseEvent} event - The click event.
   * @return {void}
   */
  private handleDocumentClick(event: MouseEvent): void {
    const armed = this.pointerDownTarget;
    this.pointerDownTarget = null;
    const panel = this.panelRef()?.nativeElement;
    if (!armed || !this.isOpen() || !this.canCloseOnOutside() || event.defaultPrevented) return;
    if (event.target !== armed || !panel || (event.target instanceof Node && panel.contains(event.target))) return;
    this.close();
  }

  /**
   * @description Pulls focus back into the panel when the overlay is on.
   * @param {FocusEvent} event - The focusin event.
   * @return {void}
   */
  private handleDocumentFocusIn(event: FocusEvent): void {
    if (!this.isOpen() || !this.hasOverlay()) return;
    const panel = this.panelRef()?.nativeElement;
    const target = event.target;
    if (!panel || !(target instanceof Node) || panel.contains(target)) return;
    this.focusPanel();
  }

  /**
   * @description Defers the focus move until the change-detection pass has removed `inert`.
   * @summary The open-state effect runs inside the render pass, when the closed panel still
   * carries `inert`; a browser refuses to focus inside an inert subtree, so the move waits one
   * microtask, after the DOM update.
   * @return {void}
   */
  private schedulePanelFocus(): void {
    queueMicrotask(() => {
      if (this.isOpen() && !this.isDestroyed) this.focusPanel();
    });
  }

  /**
   * @description Moves focus into the panel: first `autofocus` element, else the first focusable
   * element, else the panel itself.
   * @return {void}
   */
  private focusPanel(): void {
    const panel = this.panelRef()?.nativeElement;
    if (!panel) return;
    const autofocus = panel.querySelector<HTMLElement>('[autofocus]');
    const target = autofocus ?? this.focusableElements(panel)[0] ?? panel;
    if (document.activeElement !== target) target.focus({ preventScroll: true });
  }

  /**
   * @description Returns every focusable descendant of a container.
   * @param {HTMLElement} root - Container to scan.
   * @return {HTMLElement[]} Focusable elements in document order.
   */
  private focusableElements(root: HTMLElement): HTMLElement[] {
    return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (element) => element.tabIndex >= 0 && !element.hasAttribute('inert')
    );
  }

  /**
   * @description Remembers the element that owned focus before the panel opened.
   * @return {void}
   */
  private captureFocus(): void {
    this.previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }

  /**
   * @description Restores focus to the element that owned it before opening, when appropriate.
   * @summary Focus returns to the opener only when it is still inside the panel, on the panel
   * itself, or nowhere (`document.body` / no active element). When the user already moved focus
   * to an element outside the panel (for example the control they clicked to close it), that
   * focus is left where it is.
   * @return {void}
   */
  private restoreFocus(): void {
    const element = this.previousFocus;
    this.previousFocus = null;
    if (!element || !document.contains(element)) return;
    const panel = this.panelRef()?.nativeElement;
    const active = document.activeElement;
    const focusInPanel = !!panel && !!active && (active === panel || panel.contains(active));
    const focusNowhere = !active || active === document.body;
    if (!focusInPanel && !focusNowhere) return;
    element.focus({ preventScroll: true });
  }

  /**
   * @description Locks page scrolling while the overlay mask is active.
   * @summary No scroll-lock helper exists in the kit, so the body inline `overflow` is set and
   * restored byte-for-byte; the deviation is documented in the component README.
   * @return {void}
   */
  private lockScroll(): void {
    if (!this.hasOverlay() || typeof document === 'undefined') return;
    this.bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }

  /**
   * @description Restores the body inline overflow captured by {@link lockScroll}.
   * @return {void}
   */
  private releaseScrollLock(): void {
    if (this.bodyOverflow === undefined || typeof document === 'undefined') return;
    document.body.style.overflow = this.bodyOverflow;
    this.bodyOverflow = undefined;
  }

  /**
   * @description Defers the close finalize until the panel has finished leaving.
   * @summary Waits for the leave transition (`translate` or `transform` on the panel itself, or
   * `width` on the root in `push` mode), falling back to a 320 ms timer when the engine never fires
   * `transitionend` (jsdom, reduced motion, `none` mode). One wait finalizes both leaving the
   * fullscreen top layer and emitting `closeEvent`.
   * @return {void}
   */
  private scheduleLeave(): void {
    this.cancelLeave();
    if (this.fullscreenShown) {
      const layerRoot = this.rootRef()?.nativeElement;
      if (layerRoot) {
        this.fullscreenShown = false;
        this.pendingFullscreenExit = layerRoot;
      }
    }
    const root = this.rootRef()?.nativeElement;
    if (!root) {
      this.finalizeLeave();
      return;
    }
    let settled = false;
    let teardown = (): void => undefined;
    const finalize = (): void => {
      if (settled) return;
      settled = true;
      teardown();
      this.leaveTeardown = undefined;
      this.finalizeLeave();
    };
    const timer = setTimeout(finalize, LEAVE_FALLBACK_MS);
    const onTransitionEnd = (event: TransitionEvent): void => {
      if (this.isLeaveTransition(event)) finalize();
    };
    root.addEventListener('transitionend', onTransitionEnd);
    teardown = (): void => {
      clearTimeout(timer);
      root.removeEventListener('transitionend', onTransitionEnd);
    };
    this.leaveTeardown = teardown;
  }

  /**
   * @description Whether a `transitionend` ends the leave animation.
   * @summary The slide-out transition lives on the panel and bubbles to the root listener; a
   * descendant transition is ignored. Tailwind v4 animates `translate-x-*` with the CSS
   * `translate` property, so both `translate` and `transform` are accepted. In `push` mode the
   * root animates its own width instead.
   * @param {TransitionEvent} event - The transitionend event seen at the root.
   * @return {boolean} True when the event matches the leave transition.
   */
  private isLeaveTransition(event: TransitionEvent): boolean {
    if (this.isPush()) return event.propertyName === 'width' && event.target === this.rootRef()?.nativeElement;
    return (
      (event.propertyName === 'translate' || event.propertyName === 'transform') &&
      event.target === this.panelRef()?.nativeElement
    );
  }

  /**
   * @description Finalizes a close: leaves the fullscreen top layer and emits `closeEvent`.
   * @return {void}
   */
  private finalizeLeave(): void {
    const root = this.pendingFullscreenExit;
    this.pendingFullscreenExit = undefined;
    if (root) this.leaveFullscreenLayer(root);
    this.closeEvent.emit();
  }

  /**
   * @description Shows the open panel in the top layer when `fullscreen` is on.
   * @summary Sets `popover="manual"` and calls `showPopover()`. `push` mode never leaves the
   * flow, and hosts without the Popover API keep today's fixed behaviour. A failed show removes
   * the attribute again: an unshown popover renders `display: none` and would swallow the panel.
   * @return {void}
   */
  private showFullscreenLayer(): void {
    if (!this.fullscreen() || this.isPush() || !this.popoverSupported || this.fullscreenShown) return;
    this.cancelLeave();
    const root = this.rootRef()?.nativeElement;
    if (!root) return;
    this.fullscreenShown = true;
    root.setAttribute('popover', 'manual');
    try {
      root.showPopover();
    } catch {
      this.fullscreenShown = false;
      root.removeAttribute('popover');
    }
  }

  /**
   * @description Leaves the top layer immediately and clears the popover state.
   * @param {HTMLElement} panel - The panel element.
   * @return {void}
   */
  private leaveFullscreenLayer(root: HTMLElement): void {
    this.cancelLeave();
    if (typeof root.hidePopover === 'function') {
      try {
        root.hidePopover();
      } catch {
        // already hidden: nothing to undo
      }
    }
    root.removeAttribute('popover');
  }

  /** @description Cancels a pending deferred close finalize. */
  private cancelLeave(): void {
    this.leaveTeardown?.();
    this.leaveTeardown = undefined;
    this.pendingFullscreenExit = undefined;
  }

  /**
   * @description Synchronizes the projected-body detection after Angular content checks.
   * @return {void}
   */
  ngAfterContentChecked(): void {
    this.syncProjectedBody();
    this.syncProjectedSlot(this.headerSlotRef()?.nativeElement, this.hasProjectedHeader);
    this.syncProjectedSlot(this.footerSlotRef()?.nativeElement, this.hasProjectedFooter);
  }

  /**
   * @description Detects projected content inside one named slot container.
   * @param {HTMLElement | undefined} container - Slot container to scan.
   * @param {WritableSignal<boolean>} target - Signal receiving the detection result.
   * @return {void}
   */
  private syncProjectedSlot(container: HTMLElement | undefined, target: WritableSignal<boolean>): void {
    if (!container) return;
    const hasProjected = Array.from(container.childNodes).some((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) return true;
      return node.nodeType === Node.TEXT_NODE && (node.textContent?.trim().length ?? 0) > 0;
    });
    if (hasProjected !== target()) {
      target.set(hasProjected);
      this.changeDetectorRef.markForCheck();
    }
  }

  /**
   * @description Detects projected body content for the empty state.
   * @summary Element nodes that are neither the renderer host nor the empty message, and
   * non-blank text nodes, count as content. Mirrors the menu footer detection.
   * @return {void}
   */
  private syncProjectedBody(): void {
    const container = this.bodyContentRef()?.nativeElement;
    if (!container) return;
    const hasProjected = Array.from(container.childNodes).some((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as HTMLElement;
        return (
          element.tagName.toLowerCase() !== 'ngx-decaf-renderer' && !element.classList.contains('dcf-offcanvas-empty')
        );
      }
      return node.nodeType === Node.TEXT_NODE && (node.textContent?.trim().length ?? 0) > 0;
    });
    if (hasProjected !== this.hasProjectedBody()) {
      this.hasProjectedBody.set(hasProjected);
      this.changeDetectorRef.markForCheck();
    }
  }
}
