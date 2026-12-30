/**
 * @module lib/directives/overlay-panel/overlay-panel.helpers
 * @description Shared top-layer panel positioning used by `dcfOverlayPanel` and the tooltip directive.
 * @summary `openOverlayPanel` promotes an existing panel with the native Popover API
 * (`popover="manual"`), pins it against an anchor with flip, clamp and optional height constraint,
 * and returns the cleanup. Without `showPopover` it returns a no-op cleanup and touches nothing.
 */

/** @description Horizontal alignment against the anchor; `auto` keeps what the panel CSS declares. */
export type OverlayAlign = 'start' | 'end' | 'auto';

/** @description Horizontal alignment accepted by the helper: the directive alignments plus centring. */
export type OverlayPanelAlign = OverlayAlign | 'center';

/** @description Preferred side of the anchor; `auto` keeps what the panel CSS declares. */
export type OverlayPlacement = 'bottom' | 'top' | 'auto';

/**
 * @description Options of {@link openOverlayPanel}.
 * @property {OverlayPanelAlign} align - Horizontal alignment; `center` centres the panel on the anchor.
 * @property {OverlayPlacement} placement - Preferred side; `auto` reads the panel CSS.
 * @property {boolean} matchWidth - Minimum width equal to the anchor width.
 * @property {number} gap - Distance in px between anchor and panel.
 * @property {boolean} [inheritColor] - Sets `color: inherit` on the panel; default `true`.
 * @property {boolean} [constrain] - Limiting height (max-height plus overflow-y auto); default `true`.
 * When `false` the height is the panel `offsetHeight` and neither style is set.
 * @property {Function} [onPlace] - Called after every placement with the side actually used, the
 * final left position in px and the anchor rect.
 * @interface IOverlayPanelOptions
 * @memberOf module:lib/directives/overlay-panel/overlay-panel.helpers
 */
export interface IOverlayPanelOptions {
  readonly align: OverlayPanelAlign;
  readonly placement: OverlayPlacement;
  readonly matchWidth: boolean;
  readonly gap: number;
  readonly inheritColor?: boolean;
  readonly constrain?: boolean;
  readonly onPlace?: (side: 'top' | 'bottom', left: number, anchorRect: DOMRect) => void;
}

/**
 * @description Shows a panel in the top layer, fixed-positioned against an anchor.
 * @summary Mirrors the `DcfOverlayPanelDirective` contract: reads the CSS-declared placement in
 * `auto` mode, flips when the windowed side lacks room and clamps inside the viewport; listeners
 * on window, composed scroll ancestors, resize and the panel observer keep it in place.
 * @param {HTMLElement} panel - Element promoted to the top layer; its previous `style` attribute is restored on cleanup.
 * @param {HTMLElement} anchor - Element the panel is positioned against.
 * @param {IOverlayPanelOptions} options - Alignment, placement, sizing and callbacks.
 * @return {() => void} Cleanup that hides the popover, removes the listeners and restores the style.
 * @memberOf module:lib/directives/overlay-panel/overlay-panel.helpers
 */
export function openOverlayPanel(
  panel: HTMLElement,
  anchor: HTMLElement,
  options: IOverlayPanelOptions
): () => void {
  if (typeof panel.showPopover !== 'function') return () => undefined;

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
    options.placement === 'auto' ? (cssAbove ? 'top' : 'bottom') : (options.placement as 'top' | 'bottom');
  const align: OverlayPanelAlign =
    options.align === 'auto'
      ? Math.abs(css.right - trigger.right) < Math.abs(css.left - trigger.left)
        ? 'end'
        : 'start'
      : options.align;
  const cssGap = cssAbove ? trigger.top - css.bottom : css.top - trigger.bottom;
  const gap = options.placement === 'auto' && cssGap > 0 ? cssGap : options.gap;

  panel.setAttribute('popover', 'manual');
  // Overrides the UA `[popover]` rules; background, border and padding are left to the panel classes.
  Object.assign(panel.style, {
    position: 'fixed',
    right: 'auto',
    bottom: 'auto',
    margin: '0',
    ...(options.inheritColor === false ? {} : { color: 'inherit' }),
  });
  panel.showPopover();

  const constrain = options.constrain !== false;
  const reposition = (): void => {
    const rect = anchor.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight = document.documentElement.clientHeight || window.innerHeight;

    // Measure from the viewport origin so shrink-to-fit is not squeezed by the previous offset.
    panel.style.left = '0px';
    panel.style.top = '0px';
    if (options.matchWidth) panel.style.minWidth = `${rect.width}px`;
    const panelWidth = panel.offsetWidth;
    const height = constrain ? panel.scrollHeight + panel.offsetHeight - panel.clientHeight : panel.offsetHeight;

    const space = { bottom: viewportHeight - rect.bottom - gap, top: rect.top - gap };
    const other = side === 'bottom' ? 'top' : 'bottom';
    const placed = height > space[side] && space[other] > space[side] ? other : side;
    const available = Math.max(space[placed], 0);
    if (constrain) {
      const constrained = height > available;
      panel.style.maxHeight = constrained ? `${available}px` : '';
      panel.style.overflowY = constrained ? 'auto' : '';
    }

    const left =
      align === 'center' ? rect.left + rect.width / 2 - panelWidth / 2 : align === 'end' ? rect.right - panelWidth : rect.left;
    const clampedLeft = Math.max(0, Math.min(left, viewportWidth - panelWidth));
    panel.style.left = `${clampedLeft}px`;
    const topOffset = constrain ? Math.min(height, available) : height;
    panel.style.top = `${placed === 'bottom' ? rect.bottom + gap : rect.top - gap - topOffset}px`;
    options.onPlace?.(placed, clampedLeft, rect);
  };
  const handleScroll = (event: Event): void => {
    // The panel's own scroll does not move the anchor.
    if (!(event.target instanceof Node && panel.contains(event.target))) reposition();
  };
  // Scroll events do not leave shadow roots (`ion-content`), so listen on every composed ancestor too.
  const targets: EventTarget[] = [window, ...composedAncestors(anchor)];
  const listenerOptions = { capture: true, passive: true };
  targets.forEach((target) => target.addEventListener('scroll', handleScroll, listenerOptions));
  window.addEventListener('resize', reposition);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(reposition) : null;
  observer?.observe(panel);
  reposition();

  return () => {
    targets.forEach((target) => target.removeEventListener('scroll', handleScroll, listenerOptions));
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

/**
 * @description Composed ancestors of an element, crossing shadow root boundaries.
 * @param {Element} element - Starting element.
 * @return {Element[]} Ancestors, nearest first, including shadow hosts.
 * @memberOf module:lib/directives/overlay-panel/overlay-panel.helpers
 */
function composedAncestors(element: Element): Element[] {
  const ancestors: Element[] = [];
  let node: Element | null = element;
  while (node) {
    const root: Node = node.getRootNode();
    node = node.assignedSlot ?? node.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
    if (node) ancestors.push(node);
  }
  return ancestors;
}
