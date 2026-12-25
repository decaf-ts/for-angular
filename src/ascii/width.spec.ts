// Ported from upstream src/width.test.ts (Vitest).
import { expect, test } from 'vitest';
import { cellWidth } from './width';

test('ascii and box drawing take one cell', () => {
  for (const ch of ['a', 'Z', '0', ' ', '[', '+', '\u2500', '\u256d', '\u2591']) {
    expect(cellWidth(ch.charCodeAt(0)), JSON.stringify(ch)).toBe(1);
  }
});

test('full-width CJK takes two cells', () => {
  for (const ch of ['新', '会', '话', '中', 'Ａ', 'ア', '한']) {
    expect(cellWidth(ch.charCodeAt(0)), JSON.stringify(ch)).toBe(2);
  }
});

test("the wide ranges' own edges are counted", () => {
  expect(cellWidth(0x1100)).toBe(2);
  expect(cellWidth(0x115f)).toBe(2);
  expect(cellWidth(0x2e80)).toBe(2);
  expect(cellWidth(0xac00)).toBe(2);
  expect(cellWidth(0xf900)).toBe(2);
  expect(cellWidth(0xff01)).toBe(2);
  expect(cellWidth(0xff60)).toBe(2);
  expect(cellWidth(0x10ff)).toBe(1);
  expect(cellWidth(0xff61)).toBe(1);
});
