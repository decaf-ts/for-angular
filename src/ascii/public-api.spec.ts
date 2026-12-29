import { describe, expect, it } from 'vitest';
import { kit as deprecatedKit } from '@decaf-ts/for-angular/ascii';
import { kit as kitNamespace, sea, snapshot, spinning, torus } from '@decaf-ts/for-angular/ascii-kit';
import { banner, drawable, fonts, shadows } from '@decaf-ts/for-angular/ascii-core';

describe('ascii secondary entry export surfaces', () => {
  it('keeps the deprecated kit alias on the ascii entry identical to ascii-kit', () => {
    expect(typeof deprecatedKit).toBe('object');
    expect(deprecatedKit).not.toBeNull();
    expect(typeof deprecatedKit.sea).toBe('function');
    expect(typeof deprecatedKit.spinning).toBe('function');
    expect(deprecatedKit).toBe(kitNamespace);
    expect(deprecatedKit.sea).toBe(sea);
    expect(deprecatedKit.spinning).toBe(spinning);
  });

  it('exports the ascii-kit namespace and representative named members', () => {
    expect(typeof kitNamespace).toBe('object');
    expect(kitNamespace).not.toBeNull();
    expect(typeof sea).toBe('function');
    expect(typeof torus).toBe('function');
    expect(typeof spinning).toBe('function');
    expect(typeof snapshot).toBe('function');
    expect(kitNamespace.sea).toBe(sea);
    expect(kitNamespace.torus).toBe(torus);
    expect(kitNamespace.spinning).toBe(spinning);
    expect(kitNamespace.snapshot).toBe(snapshot);
  });

  it('exports the ascii-core banner builder and shared primitives', () => {
    expect(typeof banner).toBe('function');
    expect(typeof drawable).toBe('function');
    expect(typeof fonts).toBe('object');
    expect(fonts).not.toBeNull();
    expect(typeof shadows).toBe('object');
    expect(shadows).not.toBeNull();
    expect(fonts.block.height).toBe(5);
    expect(Object.keys(shadows).length).toBeGreaterThan(0);
    expect(drawable('hi')).toBe('hi');
    expect(drawable('hi~')).toBe('hi');
    const piece = banner('hi');
    expect(typeof piece.default).toBe('function');
    expect(piece.meta.rows).toBeGreaterThan(0);
  });
});
