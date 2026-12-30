import { readFileSync } from 'fs';
import { join } from 'path';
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

/**
 * Every fraction the resolvers emit up to 6 columns needs a class in `width.scss`, otherwise the
 * `[class*="dcf-width"]` default keeps the column at 100% (BUG-23-12-2026-02). `n-n` is left out:
 * that 100% default is already its width.
 */
describe('layout width classes (width.scss)', () => {
  const scss = readFileSync(join(process.cwd(), 'src/assets/theme/utils/width.scss'), 'utf-8');
  const media = scss.split(/^(?=@media )/m);
  const blocks = [
    ['@s', 'xs'],
    ['@m', 'sm'],
    ['@l', 'lg'],
    ['@xl', 'xl'],
  ].map(([suffix, token]) => ({
    suffix,
    css: media.filter((chunk) => chunk.startsWith(`@media (min-width: $dcf-width-${token})`)).join(''),
  }));
  const fractions = new Set<string>();
  for (let columns = 1; columns <= 6; columns++) {
    for (let col = 1; col < columns; col++) {
      fractions.add(resolveGridWidth(col, columns));
      fractions.add(resolveFlexWidth(col, columns, 0, 6));
    }
  }

  const escape = (selector: string): string => selector.replace(/[.\\]/g, '\\$&');
  const percent = (css: string, selector: string): number => {
    const rule = new RegExp(`^ *${escape(selector)} \\{\\s*width: (?:calc\\()?(\\d+)%(?: / (\\d+)\\))?;`, 'm').exec(
      css
    );
    return rule ? Number(rule[1]) / Number(rule[2] ?? 1) : NaN;
  };

  it.each([...fractions])('sizes %s in every breakpoint block', (fraction) => {
    const [col, columns] = fraction.split('-').map(Number);
    const expected = (col / columns) * 100;

    expect(percent(scss, `.dcf-width-${fraction}`)).toBeCloseTo(expected);
    for (const { suffix, css } of blocks) {
      const selector = `.dcf-width-${fraction}\\${suffix}`;
      expect(percent(css, selector), selector).toBeCloseTo(expected);
      // member of the block's `flex: initial` list
      expect(css).toMatch(new RegExp(`^ *${escape(selector)}(,| \\{\\n\\s*flex: initial;)`, 'm'));
    }
  });
});
