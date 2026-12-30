/**
 * @module lib/components/dialog/dialog-resize.spec
 * @summary Clamp rules and key mapping of the dialog resize.
 * @description Contract coverage for {@link resizeDialog} and {@link resizeKeyDelta}.
 */
import { describe, expect, it } from 'vitest';

import { resizeDialog, resizeKeyDelta } from './dialog-resize';

const size = (width: number, height: number): { width: number; height: number } => ({ width, height });

describe('resizeDialog', () => {
  const start = size(500, 400);
  const min = size(320, 200);
  const max = size(1000, 700);

  it.each([
    ['adds the drag distance', size(100, 50), max, size(600, 450)],
    ['stops at the minimum', size(-1000, -1000), max, size(320, 200)],
    ['stops at the available space', size(5000, 5000), max, size(1000, 700)],
    ['lets an available space below the minimum win', size(-1000, -1000), size(280, 150), size(280, 150)],
    ['clamps each axis on its own', size(5000, -1000), max, size(1000, 200)],
  ])('[C26] %s', (_name, delta, available, expected) => {
    expect(resizeDialog(start, delta, min, available)).toEqual(expected);
  });
});

describe('resizeKeyDelta', () => {
  it.each([
    ['ArrowRight', size(16, 0)],
    ['ArrowLeft', size(-16, 0)],
    ['ArrowDown', size(0, 16)],
    ['ArrowUp', size(0, -16)],
    ['Enter', null],
  ])('maps %s to one step on its axis', (key, expected) => {
    expect(resizeKeyDelta(key, 16)).toEqual(expected);
  });
});
