/**
 * @module lib/components/dialog/dialog-resize
 * @description Size arithmetic of the dialog resize handle.
 * @summary Pure helpers behind {@link DcfDialogComponent}'s drag and keyboard resize: clamp a
 * requested delta between the dialog minimum and the space available, and map an arrow key to
 * the delta it asks for.
 */

/**
 * @description A size in CSS pixels.
 * @property {number} width - Horizontal size.
 * @property {number} height - Vertical size.
 * @interface IDialogSize
 * @memberOf module:lib/components/dialog/dialog-resize
 */
export interface IDialogSize {
  readonly width: number;
  readonly height: number;
}

/**
 * @description Size of the dialog after a drag of its resize handle or an arrow key on it.
 * @summary Each axis is the start size plus the distance, kept between `min` and `max`. When the
 * available space is smaller than the minimum, the available space wins.
 * @param {IDialogSize} start - dialog size when the drag started, or before the key press.
 * @param {IDialogSize} delta - pointer distance since then, or the step of the key.
 * @param {IDialogSize} min - smallest allowed size.
 * @param {IDialogSize} max - available space (the overlay without its padding).
 * @returns {IDialogSize} The clamped size.
 * @function resizeDialog
 * @memberOf module:lib/components/dialog/dialog-resize
 */
export function resizeDialog(start: IDialogSize, delta: IDialogSize, min: IDialogSize, max: IDialogSize): IDialogSize {
  const clamp = (axis: keyof IDialogSize): number =>
    Math.min(max[axis], Math.max(min[axis], start[axis] + delta[axis]));
  return { width: clamp('width'), height: clamp('height') };
}

/**
 * @description Size change asked by one arrow key on the resize handle.
 * @summary Right and down grow the dialog, left and up shrink it, one axis at a time, as if the
 * handle were dragged that way.
 * @param {string} key - `KeyboardEvent.key` of the pressed key.
 * @param {number} step - pixels per key press.
 * @returns {IDialogSize | null} The distance for {@link resizeDialog}, or `null` for any other key.
 * @function resizeKeyDelta
 * @memberOf module:lib/components/dialog/dialog-resize
 */
export function resizeKeyDelta(key: string, step: number): IDialogSize | null {
  switch (key) {
    case 'ArrowRight':
      return { width: step, height: 0 };
    case 'ArrowLeft':
      return { width: -step, height: 0 };
    case 'ArrowDown':
      return { width: 0, height: step };
    case 'ArrowUp':
      return { width: 0, height: -step };
    default:
      return null;
  }
}
