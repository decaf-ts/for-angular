/**
 * @module lib/directives/overlay-panel/overlay-panel.directive
 * @description Lifts a trigger-anchored panel into the browser top layer.
 * @summary Defines the `[dcfOverlayPanel]` attribute directive, which uses the native Popover API
 * (`popover="manual"`) so ancestor `overflow`, `z-index` and transforms cannot clip the panel.
 */
import { afterRenderEffect, DestroyRef, Directive, ElementRef, inject, input, untracked } from '@angular/core';

/** @description Horizontal alignment against the anchor; `auto` keeps what the panel CSS declares. */
export type OverlayAlign = 'start' | 'end' | 'auto';

/** @description Preferred side of the anchor; `auto` keeps what the panel CSS declares. */
export type OverlayPlacement = 'bottom' | 'top' | 'auto';

/**
 * @description Shows the host in the top layer, fixed-positioned against an anchor element.
 * @summary The host stays where Angular put it (bindings, projection, inherited palette classes and
 * focus order are unchanged). Without the Popover API the directive does nothing and the host's own
 * CSS positioning applies. Light dismiss stays with the owner of the panel.
 * @class DcfOverlayPanelDirective
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- selector fixed by the design (input-named attribute)
  selector: '[dcfOverlayPanel]',
  standalone: true,
})
export class DcfOverlayPanelDirective {
  /** @description Open state of the panel. */
  readonly dcfOverlayPanel = input.required<boolean>();
  /** @description Trigger the panel is positioned against. */
  readonly overlayAnchor = input.required<HTMLElement | ElementRef<HTMLElement> | null>();
  /** @description Horizontal edge shared with the anchor. */
  readonly overlayAlign = input<OverlayAlign>('start');
  /** @description Preferred side; flips when the panel does not fit and the other side has more room. */
  readonly overlayPlacement = input<OverlayPlacement>('bottom');
  /** @description Makes the panel at least as wide as the anchor. */
  readonly overlayMatchWidth = input(true);
  /** @description Distance in px between anchor and panel. */
  readonly overlayGap = input(4);

  private readonly panel: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private cleanup: (() => void) | null = null;

  constructor() {
    // `write` phase: runs before plain `afterNextRender` callbacks, so the owner can focus into the panel.
    afterRenderEffect({
      write: () => {
        const open = this.dcfOverlayPanel();
        const anchor = this.overlayAnchor();
        untracked(() => {
          this.close();
          const element = anchor instanceof ElementRef ? anchor.nativeElement : anchor;
          if (open && element) this.open(element);
        });
      },
    });
    inject(DestroyRef).onDestroy(() => this.close());
  }

  private open(anchor: HTMLElement): void {
    const panel = this.panel;
    if (typeof panel.showPopover !== 'function') return;

    const previousStyle = panel.getAttribute('style');
    // Read the CSS-declared placement before the popover rules take over. `max-content` keeps a narrow
    // containing block from squeezing the panel to its own width, which would hide the shared edge.
    const width = panel.style.width;
    panel.style.width = 'max-content';
    const css = panel.getBoundingClientRect();
    panel.style.width = width;
    const trigger = anchor.getBoundingClientRect();
    const cssAbove = css.height > 0 && css.bottom <= trigger.top + 1;
    const side: 'top' | 'bottom' =
      this.overlayPlacement() === 'auto'
        ? cssAbove
          ? 'top'
          : 'bottom'
        : (this.overlayPlacement() as 'top' | 'bottom');
    const align: 'start' | 'end' =
      this.overlayAlign() === 'auto'
        ? Math.abs(css.right - trigger.right) < Math.abs(css.left - trigger.left)
          ? 'end'
          : 'start'
        : (this.overlayAlign() as 'start' | 'end');
    const cssGap = cssAbove ? trigger.top - css.bottom : css.top - trigger.bottom;
    const gap = this.overlayPlacement() === 'auto' && cssGap > 0 ? cssGap : this.overlayGap();

    panel.setAttribute('popover', 'manual');
    // Overrides the UA `[popover]` rules; background, border and padding are left to the panel classes.
    Object.assign(panel.style, {
      position: 'fixed',
      right: 'auto',
      bottom: 'auto',
      margin: '0',
      color: 'inherit',
    });
    panel.showPopover();

    const reposition = (): void => this.reposition(anchor, side, align, gap);
    const handleScroll = (event: Event): void => {
      // The panel's own scroll does not move the anchor.
      if (!(event.target instanceof Node && panel.contains(event.target))) reposition();
    };
    // Scroll events do not leave shadow roots (`ion-content`), so listen on every composed ancestor too.
    const targets: EventTarget[] = [window, ...this.composedAncestors(anchor)];
    const options = { capture: true, passive: true };
    targets.forEach((target) => target.addEventListener('scroll', handleScroll, options));
    window.addEventListener('resize', reposition);
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(reposition) : null;
    observer?.observe(panel);
    reposition();

    this.cleanup = () => {
      targets.forEach((target) => target.removeEventListener('scroll', handleScroll, options));
      window.removeEventListener('resize', reposition);
      observer?.disconnect();
      try {
        panel.hidePopover();
      } catch {
        // Already hidden because the element left the document.
      }
      panel.removeAttribute('popover');
      if (previousStyle === null) panel.removeAttribute('style');
      else panel.setAttribute('style', previousStyle);
    };
  }

  private close(): void {
    this.cleanup?.();
    this.cleanup = null;
  }

  private composedAncestors(element: Element): Element[] {
    const ancestors: Element[] = [];
    let node: Element | null = element;
    while (node) {
      const root: Node = node.getRootNode();
      node = node.assignedSlot ?? node.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
      if (node) ancestors.push(node);
    }
    return ancestors;
  }

  private reposition(anchor: HTMLElement, side: 'top' | 'bottom', align: 'start' | 'end', gap: number): void {
    const panel = this.panel;
    const trigger = anchor.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight = document.documentElement.clientHeight || window.innerHeight;

    // Measure from the viewport origin so shrink-to-fit is not squeezed by the previous offset.
    panel.style.left = '0px';
    panel.style.top = '0px';
    if (this.overlayMatchWidth()) panel.style.minWidth = `${trigger.width}px`;
    const width = panel.offsetWidth;
    const height = panel.scrollHeight + panel.offsetHeight - panel.clientHeight;

    const space = { bottom: viewportHeight - trigger.bottom - gap, top: trigger.top - gap };
    const other = side === 'bottom' ? 'top' : 'bottom';
    const placed = height > space[side] && space[other] > space[side] ? other : side;
    const available = Math.max(space[placed], 0);
    const constrained = height > available;
    panel.style.maxHeight = constrained ? `${available}px` : '';
    panel.style.overflowY = constrained ? 'auto' : '';

    const left = align === 'end' ? trigger.right - width : trigger.left;
    panel.style.left = `${Math.max(0, Math.min(left, viewportWidth - width))}px`;
    panel.style.top = `${placed === 'bottom' ? trigger.bottom + gap : trigger.top - gap - Math.min(height, available)}px`;
  }
}
