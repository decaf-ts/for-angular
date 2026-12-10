import { resolveFlexWidth, resolveGridWidth } from './layout.helpers';

/**
 * Width resolvers under the upstream `LayoutComponent` contract: grid fractions are raw
 * `${col}-${colsLength}` (collapse to `1-1` at the declared count), flex fractions use the row
 * weight and normalize only the numeric `2-4`/`3-6`; strings pass through verbatim.
 */
describe('layout width resolvers (upstream contract)', () => {
  it('C1: emits raw grid fractions and collapses at the declared count', () => {
    expect([
      resolveGridWidth(1, 3),
      resolveGridWidth(2, 4),
      resolveGridWidth(2, 6),
      resolveGridWidth(3, 6),
      resolveGridWidth(4, 6),
      resolveGridWidth(3, 3),
      resolveGridWidth(5, 3),
      resolveGridWidth(1, 1),
      resolveGridWidth(2, 5),
      resolveGridWidth(1, 9),
      resolveGridWidth(2, 7),
    ]).toEqual(['1-3', '2-4', '2-6', '3-6', '4-6', '1-1', '1-1', '1-1', '2-5', '1-9', '2-7']);
  });

  it('C2: passes declared strings through in grid mode (only half/full alias)', () => {
    expect(['half', 'full', '3-6', '2-4', 'auto', 'expand', 'abc'].map((width) => resolveGridWidth(width, 6))).toEqual([
      '1-2',
      '1-1',
      '3-6',
      '2-4',
      'auto',
      'expand',
      'abc',
    ]);
  });

  it('C2b: flex mode also normalizes declared 2-4 and 3-6 to 1-2 (upstream)', () => {
    expect(
      ['half', 'full', '3-6', '2-4', 'auto', 'expand', 'abc'].map((width) => resolveFlexWidth(width, 6, 0, 6))
    ).toEqual(['1-2', '1-1', '1-2', '1-2', 'auto', 'expand', 'abc']);
  });

  it('C3: supplies defaults for absent and zero columns', () => {
    expect([resolveGridWidth(undefined, 3), resolveGridWidth(0, 3), resolveFlexWidth(undefined, 3, 0, 6)]).toEqual([
      '1-1',
      '1-1',
      '1-1',
    ]);
  });

  it('C4: resolves flex weights against the row total and normalizes 2-4/3-6', () => {
    expect([
      resolveFlexWidth(1, 2, 0, 6),
      resolveFlexWidth(2, 3, 0, 6),
      resolveFlexWidth(2, 4, 0, 6),
      resolveFlexWidth(3, 6, 0, 6),
      resolveFlexWidth(2, 6, 0, 6),
      resolveFlexWidth(1, 7, 0, 6),
      resolveFlexWidth(2, 8, 1, 6),
    ]).toEqual(['1-2', '2-3', '1-2', '1-2', '2-6', '1-1', '2-2']);
  });
});
