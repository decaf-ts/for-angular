/**
 * @module lib/components/offcanvas/theme
 * @description Theme of the offcanvas component.
 * @summary Holds the template class slots consumed by {@link DcfOffcanvasComponent}: the
 * positioning root (fixed slide/none placement and in-flow push placement), the optional page
 * mask, the side panel with its open/closed transform states, the header row with title and
 * close action, the scrollable body, the footer and the empty-content message. It also declares
 * the close-control variant union and its caller-overridable settings.
 */

import type { ElementColor, ElementFill } from '../../shared/types';
import type { ButtonSize } from '../button/theme';

/**
 * @description Side the offcanvas panel is anchored to.
 * @summary Replaces the UIkit `flip` option: `left` anchors the panel on the inline start,
 * `right` on the inline end.
 * @typedef OffcanvasSide
 * @memberOf module:lib/components/offcanvas/theme
 */
export type OffcanvasSide = 'left' | 'right';

/**
 * @description Presentation mode of the offcanvas.
 * @summary `slide` fixes the panel over the page and slides it in, `push` keeps the panel in
 * flow and animates its width so a flex sibling is pushed by layout reflow, `none` fixes the
 * panel in place with no transition. UIkit `reveal` is deliberately not supported.
 * @typedef OffcanvasMode
 * @memberOf module:lib/components/offcanvas/theme
 */
export type OffcanvasMode = 'slide' | 'push' | 'none';

/**
 * @description Open state of the offcanvas, used to key the state class maps.
 * @typedef OffcanvasState
 * @memberOf module:lib/components/offcanvas/theme
 */
export type OffcanvasState = 'open' | 'closed';

/**
 * @description Variant of the header close control.
 * @summary `icon` renders the icon-only close button (today's look, like the modal's), `button`
 * renders a text button carrying the translated close label, `none` renders no close control.
 * The boolean `showCloseButton` input is replaced by this variant.
 * @typedef OffcanvasCloseVariant
 * @memberOf module:lib/components/offcanvas/theme
 */
export type OffcanvasCloseVariant = 'icon' | 'button' | 'none';

/**
 * @description Caller overrides for the header close button.
 * @summary Every key maps to a real `ngx-decaf-button` input or to the icon/label content.
 * Given keys override the defaults of the chosen variant; omitted keys keep them.
 * @property {ElementColor} [color] - Button colour.
 * @property {ElementFill} [fill] - Button fill.
 * @property {ButtonSize} [size] - Button size.
 * @property {string} [icon] - Icon NAME rendered inside the button (icon variant default
 * `ti-x`). Rendered through `ngx-decaf-icon`, never inline SVG.
 * @property {string} [text] - Visible label rendered inside the button; overrides the
 * `button` variant's translated close label.
 * @property {string} [ariaLabel] - Accessible name; overrides the `icon` variant's translated
 * default. A button whose visible text names it needs no `ariaLabel`.
 * @property {string} [className] - Extra classes forwarded to the button's `className` input
 * (consumer hook classes, e.g. `dcf-gantt-detail-close`).
 * @interface IOffcanvasCloseButtonProps
 * @memberOf module:lib/components/offcanvas/theme
 */
export interface IOffcanvasCloseButtonProps {
  readonly color?: ElementColor;
  readonly fill?: ElementFill;
  readonly size?: ButtonSize;
  readonly icon?: string;
  readonly text?: string;
  readonly ariaLabel?: string;
  readonly className?: string;
}

/**
 * @description Resolved settings of the header close button for the current variant.
 * @summary Variant defaults merged with {@link IOffcanvasCloseButtonProps}; every key is
 * present so the template needs no fallback chains. `ariaLabel` and `text` may hold i18n KEYS
 * (the variant defaults) or caller-given literals.
 * @property {ElementColor} color - Button colour.
 * @property {ElementFill} fill - Button fill.
 * @property {ButtonSize} size - Button size.
 * @property {string | undefined} icon - Icon name, `undefined` when the variant or the caller
 * leaves it out.
 * @property {string | undefined} text - Visible label key or literal, `undefined` when the
 * button carries no text.
 * @property {string | undefined} ariaLabel - Accessible-name key or literal, `undefined` when
 * the button names itself.
 * @property {string | undefined} className - Caller hook classes, `undefined` when none.
 * @interface IOffcanvasCloseSettings
 * @memberOf module:lib/components/offcanvas/theme
 */
export interface IOffcanvasCloseSettings {
  readonly color: ElementColor;
  readonly fill: ElementFill;
  readonly size: ButtonSize;
  readonly icon?: string;
  readonly text?: string;
  readonly ariaLabel?: string;
  readonly className?: string;
}

/**
 * @description Class map describing the visual contract of the offcanvas component.
 * @summary Every slot is a plain Tailwind class string or a state record keyed on a component
 * union; a class that changes between palettes carries its `dark:` counterpart in the same
 * string. Strings never contain double spaces.
 * @property {string} root - Root wrapper: layout, stacking context and height.
 * @property {Readonly<Record<OffcanvasSide, string>>} rootPosition - Fixed viewport placement of
 * the root in `slide` and `none` modes, keyed by side.
 * @property {Readonly<Record<OffcanvasSide, string>>} rootPush - In-flow placement of the root in
 * `push` mode (the width transition lives here), keyed by side.
 * @property {Readonly<Record<OffcanvasSide, string>>} rootFullscreen - Extra root classes while
 * `fullscreen` may show the root in the Popover API top layer, keyed by side. The UA stylesheet
 * for `[popover]` declares `inset: 0` plus `margin: auto`, `border`, `padding`, `overflow: auto`
 * and a `Canvas` background; the anchored side already carries `inset-y-0` and one side of the
 * viewport, so the opposite side is pinned `auto` again, the untouched UA box decorations are
 * zeroed and the background stays transparent (the panel paints, never the root).
 * @property {Readonly<Record<OffcanvasState, string>>} rootState - Pointer interaction of the
 * root keyed by open state; a closed root never blocks the page.
 * @property {string} mask - Full-viewport page mask rendered when `overlay` is on.
 * @property {Readonly<Record<OffcanvasState, string>>} maskState - Mask opacity and pointer
 * interaction keyed by open state.
 * @property {string} panel - Side panel surface (column layout, height, surface, transition
 * timing). The shadow is NOT here: a closed off-screen panel would still paint it and leak a
 * faint vertical shadow on the viewport edge, so it lives in `panelState`.
 * @property {Readonly<Record<OffcanvasState, string>>} panelState - Panel elevation keyed by
 * open state: the shadow exists only while open, and a closed panel paints none.
 * @property {Readonly<Record<OffcanvasSide, string>>} panelPosition - Border side of the panel
 * keyed by the anchored side.
 * @property {Readonly<Record<OffcanvasSide, Readonly<Record<OffcanvasState, string>>>>}
 * panelTransform - Slide transform and visibility of the panel keyed by side and open state.
 * The closed state keeps the translate and adds `invisible` with a `visibility` transition, so
 * the panel stops painting only after the slide-out ends and cannot travel into view with a
 * host page transition; the open state transitions only the translate, so the panel is visible
 * immediately on open.
 * @property {string} panelPush - Extra panel classes for `push` mode.
 * @property {string} header - Header row holding the title, the projected `offcanvasHeader`
 * slot and the close action.
 * @property {string} headerContent - Start-side group of the header row.
 * @property {string} title - Dialog heading.
 * @property {string} actions - End-side group of the header row.
 * @property {string} closeButton - Class hook of the header close button.
 * @property {string} body - Scrollable body container.
 * @property {string} footer - Footer container projected through the `offcanvasFooter` slot.
 * @property {string} empty - Empty-content message shown when no content source is set.
 * @interface IOffcanvasTheme
 * @memberOf module:lib/components/offcanvas/theme
 */
export interface IOffcanvasTheme {
  readonly root: string;
  readonly rootPosition: Readonly<Record<OffcanvasSide, string>>;
  readonly rootPush: Readonly<Record<OffcanvasSide, string>>;
  readonly rootFullscreen: Readonly<Record<OffcanvasSide, string>>;
  readonly rootState: Readonly<Record<OffcanvasState, string>>;
  readonly mask: string;
  readonly maskState: Readonly<Record<OffcanvasState, string>>;
  readonly panel: string;
  readonly panelState: Readonly<Record<OffcanvasState, string>>;
  readonly panelPosition: Readonly<Record<OffcanvasSide, string>>;
  readonly panelTransform: Readonly<Record<OffcanvasSide, Readonly<Record<OffcanvasState, string>>>>;
  readonly panelPush: string;
  readonly header: string;
  readonly headerContent: string;
  readonly title: string;
  readonly actions: string;
  readonly closeButton: string;
  readonly body: string;
  readonly footer: string;
  readonly empty: string;
}

/**
 * @description Theme of the offcanvas component.
 * @summary Written with `as const satisfies IOffcanvasTheme` so the literal class strings survive
 * while the compiler forces every side and state member to be covered.
 * @const offcanvasTheme
 * @type {IOffcanvasTheme}
 * @memberOf module:lib/components/offcanvas/theme
 */
export const offcanvasTheme = {
  root: 'dcf-offcanvas z-50 flex h-full max-h-screen',
  rootPosition: {
    left: 'fixed inset-y-0 left-0',
    right: 'fixed inset-y-0 right-0',
  },
  rootPush: {
    left: 'relative h-full shrink-0 overflow-hidden transition-all duration-300 ease-in-out motion-reduce:transition-none',
    right:
      'relative h-full shrink-0 overflow-hidden transition-all duration-300 ease-in-out motion-reduce:transition-none',
  },
  rootFullscreen: {
    left: 'right-auto bg-transparent border-0 p-0 overflow-hidden',
    right: 'left-auto bg-transparent border-0 p-0 overflow-hidden',
  },
  rootState: {
    open: 'pointer-events-auto',
    closed: 'pointer-events-none',
  },
  mask: 'dcf-offcanvas-mask fixed inset-0 z-0 bg-gray-900/50 transition-opacity duration-300 motion-reduce:transition-none',
  maskState: {
    open: 'opacity-100',
    closed: 'pointer-events-none opacity-0',
  },
  panel:
    'dcf-offcanvas-panel pointer-events-auto relative z-10 flex h-full flex-col bg-white text-gray-900 duration-300 ease-in-out dark:bg-gray-900 dark:text-gray-100 motion-reduce:transition-none',
  panelState: {
    open: 'shadow-xl',
    closed: 'shadow-none',
  },
  panelPosition: {
    left: 'border-r border-gray-200 dark:border-gray-700',
    right: 'border-l border-gray-200 dark:border-gray-700',
  },
  panelTransform: {
    left: {
      open: 'translate-x-0 transition-[translate,transform]',
      closed: '-translate-x-full invisible transition-[translate,transform,visibility]',
    },
    right: {
      open: 'translate-x-0 transition-[translate,transform]',
      closed: 'translate-x-full invisible transition-[translate,transform,visibility]',
    },
  },
  panelPush: 'min-h-full shadow-none',
  header:
    'dcf-offcanvas-header flex shrink-0 items-center justify-between gap-3 border-b border-gray-200 px-4 py-4 dark:border-gray-700',
  headerContent: 'flex min-w-0 flex-1 items-center gap-3',
  title: 'truncate text-base font-semibold text-gray-900 dark:text-white',
  actions: 'ml-auto flex shrink-0 items-center gap-1',
  closeButton: 'dcf-offcanvas-close',
  body: 'dcf-offcanvas-body flex-1 min-h-0 overflow-y-auto overscroll-contain p-4',
  footer: 'dcf-offcanvas-footer shrink-0 border-t border-gray-200 px-4 py-3 dark:border-gray-700',
  empty: 'dcf-offcanvas-empty text-sm text-gray-500 dark:text-gray-400',
} as const satisfies IOffcanvasTheme;
