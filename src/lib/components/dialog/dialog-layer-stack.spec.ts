/**
 * @module lib/components/dialog/dialog-layer-stack.spec
 * @summary Order, removal and focus hand-over of the dialog layer stack.
 * @description Contract coverage for {@link pushDialogLayer}, {@link removeDialogLayer},
 * {@link isTopDialogLayer}, {@link dialogLayerCount} and {@link resetDialogLayers}.
 */
import { beforeEach, describe, expect, it } from 'vitest';

import type { IDialogLayer } from './dialog-layer-stack';
import {
  dialogLayerCount,
  isTopDialogLayer,
  pushDialogLayer,
  removeDialogLayer,
  resetDialogLayers,
} from './dialog-layer-stack';

describe('dialog layer stack', () => {
  const layer = (): IDialogLayer => ({ returnFocus: document.createElement('button') });

  beforeEach(() => resetDialogLayers());

  it('makes only the last pushed layer topmost', () => {
    const first = layer();
    const second = layer();
    expect(isTopDialogLayer(first)).toBe(false);
    pushDialogLayer(first);
    pushDialogLayer(second);
    expect(isTopDialogLayer(first)).toBe(false);
    expect(isTopDialogLayer(second)).toBe(true);
    pushDialogLayer(first);
    expect(isTopDialogLayer(first)).toBe(true);
    expect(dialogLayerCount()).toBe(2);
  });

  it('returns the focus target of a removed topmost layer, once', () => {
    const only = layer();
    pushDialogLayer(only);
    expect(removeDialogLayer(only)).toBe(only.returnFocus);
    expect(removeDialogLayer(only)).toBeNull();
    expect(dialogLayerCount()).toBe(0);
  });

  it('hands the focus target of a removed lower layer to the one above', () => {
    const first = layer();
    const second = layer();
    pushDialogLayer(first);
    pushDialogLayer(second);
    expect(removeDialogLayer(first)).toBeNull();
    expect(isTopDialogLayer(second)).toBe(true);
    expect(removeDialogLayer(second)).toBe(first.returnFocus);
  });
});
