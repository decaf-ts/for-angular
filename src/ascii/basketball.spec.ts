// Ported from upstream src/basketball.test.ts (Vitest).
import { expect, test } from 'vitest';
import * as basketball from './pieces/basketball';
import { loopOf, svg } from './svg';

test('basketball SVG uses the effective loop without changing configured defaults', () => {
  const { createBasketball } = basketball;
  const piece = createBasketball({ gravity: 60, restSeconds: 1 });
  const overrides = { restSeconds: 5 };
  const original = piece.meta.loop;
  const expected = createBasketball({ gravity: 60, ...overrides }).meta.loop;

  expect(loopOf(piece, overrides).every).toBe(expected);
  expect(svg(piece, { options: overrides, fps: 2 })).toContain(`animation:${expected}s `);
  expect(svg(piece, { options: overrides, seconds: 2, fps: 2 })).toContain('animation:2s ');
  expect(loopOf(piece).every).toBe(original);
  expect(piece.meta.options?.['restSeconds']).toBe(1);
  expect(loopOf(basketball, overrides).every).toBe(createBasketball(overrides).meta.loop);
  expect(() =>
    svg(piece, { options: { gravity: 1, launchSpeed: 60, restitution: 0.95 } })
  ).toThrow(/at most 30 seconds/);
});
