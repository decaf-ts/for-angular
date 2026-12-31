/**
 * @module lib/components/dialog/theme
 * @description Tailwind class slots of the dialog component.
 * @summary Holds the constants and interfaces that belong only to {@link DcfDialogComponent}.
 * Buttons are styled by the library kit through their own props; the overlay and surface colours
 * come from the library palette tokens, which flip under `.dcf-palette-dark`.
 */
import type { IDialogSize } from './dialog-resize';

/**
 * @description Width presets of the dialog, named after the decaf `ElementSizes` vocabulary.
 * @typedef {string} DialogSize
 * @memberOf module:lib/components/dialog/theme
 */
export type DialogSize = 'small' | 'default' | 'large' | 'xlarge' | 'expand' | 'full';

/**
 * @description Presets the dialog surface can enter and leave with.
 * @summary The scrim always fades through `DcfAnimationDirective`; the preset drives the
 * directive's `animationChild` on the dialog `section`: `slide-bottom` rises 10px while fading,
 * `fade` fades in place and `scale` enters from scale 1.5.
 * @const DIALOG_ANIMATIONS
 * @memberOf module:lib/components/dialog/theme
 */
export const DIALOG_ANIMATIONS = ['slide-bottom', 'fade', 'scale'] as const;

/**
 * @description Preset the dialog surface enters and leaves with.
 * @type {DialogAnimation}
 * @memberOf module:lib/components/dialog/theme
 */
export type DialogAnimation = (typeof DIALOG_ANIMATIONS)[number];

/**
 * @description Preset used when the `animation` input is not a valid member.
 * @const DIALOG_DEFAULT_ANIMATION
 * @memberOf module:lib/components/dialog/theme
 */
export const DIALOG_DEFAULT_ANIMATION: DialogAnimation = 'slide-bottom';

/**
 * @description Tailwind class slots rendered by the dialog.
 * @property {string} overlay - Full-viewport scrim in the top layer that centres the dialog.
 * @property {string} overlayInset - Space kept around the dialog, dropped in fullscreen.
 * @property {string} overlayBlur - Blur of the page behind the scrim, on unless `backdropBlur` is `false`.
 * @property {string} dialog - Dialog surface: column layout and elevated colours.
 * @property {string} windowed - Corners, border and shadow, dropped in fullscreen.
 * @property {Readonly<Record<DialogSize, string>>} size - Width cap of each `size` preset.
 * @property {Readonly<Record<DialogSize, string>>} heightCap - Height limit of each `size`
 * preset (its width × 1.2), used by `maxHeight="inherit"`.
 * @property {string} uncapped - Height limit of the screen: `maxHeight="auto"`, fullscreen and a
 * resized dialog.
 * @property {string} fullscreen - Dialog size in fullscreen; replaces the preset.
 * @property {string} resized - Dialog limits after a resize; replaces the preset, whose width
 * cap would hold the new width back.
 * @property {IDialogSize} minSize - Smallest dialog size a resize can reach, in CSS pixels.
 * @property {number} resizeStep - Pixels an arrow key on the resize handle changes the size by.
 * @property {number} resizeLargeStep - The same with Shift.
 * @property {string} framed - Dialog padding and rhythm when it renders header, body and footer.
 * @property {string} framedBlank - Framed dialog with `bodySize="blank"`: no padding of its own;
 * header and footer keep theirs.
 * @property {string} bodyBlank - Body with `bodySize="blank"`: no padding or margins; hands its
 * height limit to the content.
 * @property {string} headless - Dialog scrolling when the caller's content is alone in it.
 * @property {string} header - Header row: heading on the start side, controls on the end side.
 * @property {string} heading - Growing cell that holds the title.
 * @property {string} titleRow - Title icon and title on one line.
 * @property {string} title - Dialog heading typography.
 * @property {string} description - Muted line under the title.
 * @property {string} controls - Header controls row.
 * @property {string} iconButton - Square box of the built-in icon-only buttons.
 * @property {string} body - Scrolling body region; the negative margins leave room for focus rings.
 * @property {string} footer - Footer row, aligned to the end. A `div` projected with no class of its own
 * disappears (`contents`), so its buttons are the items of this row; one with a class arranges itself.
 * @property {string} resizeHandle - Pointer and keyboard target of the resize in the bottom end
 * corner; its inset focus ring follows the dialog corner, which would clip an outer one.
 * @interface IDialogTheme
 * @memberOf module:lib/components/dialog/theme
 */
export interface IDialogTheme {
  readonly overlay: string;
  readonly overlayInset: string;
  readonly overlayBlur: string;
  readonly dialog: string;
  readonly windowed: string;
  readonly size: Readonly<Record<DialogSize, string>>;
  readonly heightCap: Readonly<Record<DialogSize, string>>;
  readonly uncapped: string;
  readonly fullscreen: string;
  readonly resized: string;
  readonly minSize: IDialogSize;
  readonly resizeStep: number;
  readonly resizeLargeStep: number;
  readonly framed: string;
  readonly framedBlank: string;
  readonly bodyBlank: string;
  readonly headless: string;
  readonly header: string;
  readonly heading: string;
  readonly titleRow: string;
  readonly title: string;
  readonly description: string;
  readonly controls: string;
  readonly iconButton: string;
  readonly body: string;
  readonly footer: string;
  readonly resizeHandle: string;
}

/**
 * @description Tailwind classes consumed by the dialog template.
 * @summary The overlay resets the UA `[popover]` box (`m-0 size-full max-h-none max-w-none border-0`)
 * so the top-layer scrim covers the whole viewport. The resize handle box is a fraction of
 * `--dcf-control-height` (24px at the 36px base).
 * @const dialogTheme
 * @type {IDialogTheme}
 * @memberOf module:lib/components/dialog/theme
 */
export const dialogTheme = {
  overlay:
    'fixed inset-0 z-[1000] m-0 flex size-full max-h-none max-w-none items-center justify-center border-0 bg-gray-900/50',
  overlayInset: 'p-4',
  overlayBlur: 'backdrop-blur-sm',
  dialog:
    'relative flex w-full flex-col bg-white text-gray-900 outline-none dark:bg-gray-800 dark:text-gray-100',
  windowed: 'rounded-xl border border-gray-200 shadow-2xl dark:border-gray-700',
  size: {
    small: 'max-w-sm',
    default: 'max-w-lg',
    large: 'max-w-2xl',
    xlarge: 'max-w-4xl',
    expand: 'max-w-6xl',
    full: 'h-full max-w-full',
  },
  heightCap: {
    small: 'max-h-[min(100%,28.8rem)]',
    default: 'max-h-[min(100%,38.4rem)]',
    large: 'max-h-[min(100%,50.4rem)]',
    xlarge: 'max-h-[min(100%,67.2rem)]',
    expand: 'max-h-[min(100%,86.4rem)]',
    full: 'max-h-full',
  },
  uncapped: 'max-h-full',
  fullscreen: 'h-dvh max-w-none',
  resized: 'max-w-full shrink-0',
  minSize: { width: 320, height: 200 },
  resizeStep: 16,
  resizeLargeStep: 64,
  framed: 'gap-4 overflow-hidden p-5',
  framedBlank: 'overflow-hidden [&>header]:p-5 [&>footer]:p-5',
  bodyBlank: 'flex min-h-0 flex-1 flex-col overflow-auto rounded-b-xl [&>*]:min-h-0',
  headless: 'overflow-auto',
  header: 'flex shrink-0 items-start justify-between gap-3',
  heading: 'min-w-0 flex-1',
  titleRow: 'flex items-center gap-2',
  title: 'm-0 min-w-0 text-lg font-semibold wrap-break-word',
  description: 'm-0 mt-1 text-sm text-gray-500 wrap-break-word dark:text-gray-400',
  controls: 'flex shrink-0 items-center gap-1',
  iconButton: 'aspect-square px-0!',
  body: '-mx-5 -my-1 min-h-0 flex-1 overflow-auto px-5 py-1',
  footer: 'flex shrink-0 flex-wrap items-center justify-end gap-2 [&>div[dcfdialogfooter]:not([class])]:contents',
  resizeHandle:
    'absolute right-0 bottom-0 flex size-[calc(var(--dcf-control-height)*2/3)] cursor-nwse-resize touch-none items-center justify-center rounded-tl-md rounded-br-xl text-gray-500 select-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-[var(--dcf-color-primary)] dark:text-gray-400',
} as const satisfies IDialogTheme;
