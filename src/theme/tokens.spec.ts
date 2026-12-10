import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import * as sass from 'sass';

const root = process.cwd();
let tokenCss: string | undefined;
function compileTokens(): string {
  if (!tokenCss) {
    try {
      // The dcf tokens live in two sources since the library restructure: the
      // app theme variables and the diagrams theme variables.
      tokenCss = [
        sass.compile(join(root, 'src/assets/theme/variables.scss')).css,
        sass.compile(join(root, 'src/diagrams/variables.scss')).css,
      ].join('\n');
    } catch (error) {
      throw new Error(`Could not compile theme tokens: ${String(error)}`);
    }
  }
  return tokenCss;
}

const tokens = [
  '--dcf-box-shadow-compact',
  '--dcf-shadow-glass',
  '--dcf-box-shadow-small',
  '--dcf-box-shadow-large',
  '--dcf-graph-sidebar-width',
  '--dcf-primary',
  '--dcf-text-primary',
  '--dcf-text-secondary',
  '--dcf-space-px',
  '--dcf-border-radius-small',
  '--dcf-color-warning',
  '--dcf-color-success',
  '--dcf-color-danger',
  '--dcf-color-text-tertiary',
];

const textContrastTokens = [
  ['--dcf-text-primary', 4.5],
  ['--dcf-text-secondary', 4.5],
  ['--dcf-color-text-tertiary', 3],
] as const;

function rootValue(css: string, token: string): string | undefined {
  const rootBlocks = css.match(/:root\s*\{([^}]*)\}/g) ?? [];
  for (const block of rootBlocks) {
    const value = block.match(new RegExp(`${token}:\\s*([^;]+);`))?.[1].trim();
    if (value !== undefined) return value;
  }
  return undefined;
}

function contrast(hex: string): number {
  const channels = hex
    .replace('#', '')
    .match(/.{2}/g)!
    .map((part) => parseInt(part, 16) / 255);
  const luminance = channels
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
    .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
  return 1.05 / (luminance + 0.05);
}

describe('theme token completion', () => {
  it('token completion block emitted', () => {
    const css = compileTokens();
    for (const token of tokens) expect(rootValue(css, token)).toBeDefined();
  });

  it('consumed tokens resolve', () => {
    const css = compileTokens();
    const sourceFiles = (directory: string): string[] =>
      readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const path = join(directory, entry.name);
        return entry.isDirectory()
          ? sourceFiles(path)
          : /\.(scss|css|html|ts)$/.test(entry.name)
            ? [readFileSync(path, 'utf8')]
            : [];
      });
    const source = sourceFiles(join(root, 'src')).join('\n');
    for (const token of tokens.slice(0, 10)) {
      expect(source).toContain(token);
      expect(rootValue(css, token)).toBeDefined();
    }
  });

  it('text variants contrast', () => {
    const css = compileTokens();
    for (const [token, minimumContrast] of textContrastTokens) {
      const value = rootValue(css, token);
      expect(value).toMatch(/^#[\da-f]{6}$/i);
      expect(contrast(value!)).toBeGreaterThanOrEqual(minimumContrast);
    }
  });

  it('media queries compile real', () => {
    let css: string;
    try {
      // The list-item styles moved under list/ in the restructure; the old
      // 576px/768px SCSS breakpoints were replaced by Tailwind responsive
      // utilities, so the invariant kept here is: media queries compile and
      // never carry var() (sass cannot resolve it at build time).
      css = sass.compile(join(root, 'src/lib/components/list/list-item/list-item.component.scss'), {
        loadPaths: [join(root, 'node_modules')],
      }).css;
    } catch (error) {
      throw new Error(`Could not compile list-item styles: ${String(error)}`);
    }
    expect(css).not.toMatch(/@media[^\{]*var\(/);
  });
});
