/**
 * @module lib/components/dialog/dialog-layer-stack
 * @description Ordered stack of the open dialogs.
 * @summary Module-level because the dialogs of one page are unrelated component instances: the
 * last entry is the topmost dialog and the only one that reacts to Escape and Tab.
 */

/**
 * @description One open dialog on the stack.
 * @property {HTMLElement | null} returnFocus - Element that had focus before the dialog opened.
 * @interface IDialogLayer
 * @memberOf module:lib/components/dialog/dialog-layer-stack
 */
export interface IDialogLayer {
  returnFocus: HTMLElement | null;
}

const layers: IDialogLayer[] = [];

/**
 * @description Put a dialog on top of the stack.
 * @summary A layer already on the stack is moved to the top.
 * @param {IDialogLayer} layer - the dialog that opened.
 * @returns {void}
 * @function pushDialogLayer
 * @memberOf module:lib/components/dialog/dialog-layer-stack
 */
export function pushDialogLayer(layer: IDialogLayer): void {
  const index = layers.indexOf(layer);
  if (index >= 0) layers.splice(index, 1);
  layers.push(layer);
}

/**
 * @description Take a dialog off the stack and tell where focus must go.
 * @summary Focus only moves when the topmost dialog leaves. When a lower one leaves, the dialog
 * above it inherits its return target, so focus is not stolen now and still ends on the first
 * opener.
 * @param {IDialogLayer} layer - the dialog that closed or was destroyed.
 * @returns {HTMLElement | null} The element to focus, or `null` when there is nothing to restore.
 * @function removeDialogLayer
 * @memberOf module:lib/components/dialog/dialog-layer-stack
 */
export function removeDialogLayer(layer: IDialogLayer): HTMLElement | null {
  const index = layers.indexOf(layer);
  if (index < 0) return null;
  layers.splice(index, 1);
  const above = layers[index];
  if (!above) return layer.returnFocus;
  above.returnFocus = layer.returnFocus;
  return null;
}

/**
 * @description Whether a dialog is the topmost open one.
 * @param {IDialogLayer} layer - the dialog to test.
 * @returns {boolean} `true` only for the last dialog pushed and not yet removed.
 * @function isTopDialogLayer
 * @memberOf module:lib/components/dialog/dialog-layer-stack
 */
export function isTopDialogLayer(layer: IDialogLayer): boolean {
  return layers.length > 0 && layers[layers.length - 1] === layer;
}

/**
 * @description Number of open dialogs.
 * @returns {number} The stack size.
 * @function dialogLayerCount
 * @memberOf module:lib/components/dialog/dialog-layer-stack
 */
export function dialogLayerCount(): number {
  return layers.length;
}

/**
 * @description Empty the stack.
 * @summary For specs: the stack is module state and survives a `TestBed` reset.
 * @returns {void}
 * @function resetDialogLayers
 * @memberOf module:lib/components/dialog/dialog-layer-stack
 */
export function resetDialogLayers(): void {
  layers.length = 0;
}
