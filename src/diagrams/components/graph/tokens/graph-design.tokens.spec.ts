import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as sass from 'sass';
import { GRAPH_DESIGN_TOKEN_VALUES } from './graph-design.tokens';

const root = process.cwd();
const tokensFile = join(root, 'src/diagrams/components/graph/tokens/graph-design.tokens.scss');
const variablesFile = join(root, 'src/assets/theme/variables.scss');
const themeFile = join(root, 'src/diagrams/assets/theme/graph-theme.scss');
const rendererScssFile = join(
  root,
  'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss'
);

const compiled = new Map<string, string>();

function compile(file: string): string {
  const cached = compiled.get(file);
  if (cached) return cached;
  try {
    const css = sass.compile(file, { loadPaths: [join(root, 'node_modules')] }).css;
    compiled.set(file, css);
    return css;
  } catch (error) {
    throw new Error(`Could not compile ${file}: ${String(error)}`);
  }
}

function escape(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function firstRootBlock(css: string): string {
  const blocks = [...css.matchAll(/:root\s*\{([^}]*)\}/g)].map((match) => match[1]);
  return blocks.find((block) => block.includes('--gx-space-0') || block.includes('--dcf-control-height')) ?? blocks[0] ?? '';
}

function declaration(block: string, token: string): string | undefined {
  return block.match(new RegExp(`${escape(token)}:\\s*([^;]+);`))?.[1].trim();
}

function declarations(block: string): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const match of block.matchAll(/(--[\w-]+):\s*([^;]+);/g)) vars[match[1]] = match[2].trim();
  return vars;
}

/** Desktop library token declarations with the narrow/touch media overrides applied on top. */
function libraryTokens(narrow: boolean): Record<string, string> {
  const css = compile(variablesFile);
  const desktop = declarations(firstRootBlock(css));
  if (!narrow) return desktop;
  const media = [
    ...css.matchAll(
      /@media\s*\(max-width:\s*767\.98px\),\s*\(pointer:\s*coarse\)\s*\{\s*:root\s*\{([^}]*)\}/g
    ),
  ]
    .map((match) => match[1])
    .find((block) => block.includes('--dcf-control-height'));
  if (!media) throw new Error('Narrow/touch media query not found in variables.scss');
  return { ...desktop, ...declarations(media) };
}

function expandVars(value: string, vars: Record<string, string>): string {
  let current = value.trim();
  for (let depth = 0; depth < 8; depth++) {
    const next = current.replace(
      /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\)[^()]*)*))?\)/g,
      (full, name: string, fallback?: string) => vars[name] ?? fallback?.trim() ?? full
    );
    if (next === current) return current;
    current = next;
  }
  return current;
}

/** Evaluates a simple length or calc() of px/rem terms to pixels (16px root). */
function toPx(value: string, vars: Record<string, string>): number {
  const expanded = expandVars(value, vars);
  const inner = expanded.replace(/^calc\(/, '').replace(/\)$/, '');
  let total = 0;
  let matched = 0;
  for (const match of inner.matchAll(/([+-]?)\s*(\d*\.?\d+)(px|rem)/g)) {
    const amount = Number(match[2]) * (match[3] === 'rem' ? 16 : 1);
    total += match[1] === '-' ? -amount : amount;
    matched++;
  }
  if (!matched) throw new Error(`Cannot evaluate length: ${value}`);
  return total;
}

function ruleBlock(scss: string, selector: string): string {
  const match = new RegExp(`${escape(selector)}\\s*\\{`).exec(scss);
  if (!match) throw new Error(`Selector ${selector} not found`);
  const open = match.index + match[0].length - 1;
  let depth = 0;
  for (let index = open; index < scss.length; index++) {
    if (scss[index] === '{') depth++;
    else if (scss[index] === '}') {
      depth--;
      if (depth === 0) return scss.slice(open + 1, index);
    }
  }
  throw new Error(`Unbalanced block for ${selector}`);
}

function matches(css: string, selector: string): boolean {
  return new RegExp(`${escape(selector)}\\s*\\{`).test(css);
}

describe('graph design foundation tokens — SCSS', () => {
  const css = compile(tokensFile);
  const rootBlock = firstRootBlock(css);

  it('compiles and exposes the 8-point spacing scale', () => {
    const expected: Record<string, string> = {
      '--gx-space-0': '0',
      '--gx-space-1': '4px',
      '--gx-space-2': '8px',
      '--gx-space-3': '12px',
      '--gx-space-4': '16px',
      '--gx-space-5': '24px',
      '--gx-space-6': '32px',
      '--gx-space-7': '40px',
      '--gx-space-8': '48px',
      '--gx-space-9': '64px',
    };
    for (const [token, value] of Object.entries(expected)) {
      expect(declaration(rootBlock, token)).toBe(value);
    }
    expect(declaration(rootBlock, '--gx-rhythm-section')).toBe('var(--gx-space-5)');
    expect(declaration(rootBlock, '--gx-control-padding-x')).toBe('var(--gx-space-3)');
    expect(toPx(declaration(rootBlock, '--gx-rhythm-section')!, declarations(rootBlock))).toBe(24);
    expect(toPx(declaration(rootBlock, '--gx-control-padding-x')!, declarations(rootBlock))).toBe(12);
  });

  it('aliases exactly two body sizes plus one label size to the derived text scale', () => {
    const sizes = [...rootBlock.matchAll(/--gx-font-size-([\w-]+):\s*([^;]+);/g)].map((match) => match[1]);
    expect(sizes.sort()).toEqual(['body', 'body-sm', 'label']);
    expect(declaration(rootBlock, '--gx-font-size-body-sm')).toBe('var(--text-sm)');
    expect(declaration(rootBlock, '--gx-font-size-body')).toBe('var(--text-base)');
    expect(declaration(rootBlock, '--gx-font-size-label')).toBe('var(--text-xs)');
    expect(rootBlock).not.toMatch(/--gx-font-size-[\w-]+:\s*\d/);
  });

  it('aliases the control heights to the library control token and keeps the 44px touch target', () => {
    expect(declaration(rootBlock, '--gx-control-height')).toBe('var(--dcf-control-height)');
    expect(declaration(rootBlock, '--gx-control-height-lg')).toBe('calc(var(--dcf-control-height) + 0.75rem)');
    expect(declaration(rootBlock, '--gx-touch-target')).toBe('44px');
    expect(rootBlock).not.toMatch(/--gx-control-height(?:-lg)?:\s*\d/);
    expect(css).not.toMatch(/@media\s*\(max-width:\s*640px\)/);
  });

  it('exposes a single accent and its derived variants', () => {
    expect(declaration(rootBlock, '--gx-accent')).toBe('#5b2ecc');
    expect(declaration(rootBlock, '--gx-accent-strong')).toBe('#4c25b8');
    expect(declaration(rootBlock, '--gx-accent-contrast')).toBe('#ffffff');
    expect(declaration(rootBlock, '--gx-accent-soft')).toContain('var(--gx-accent)');
  });

  it('exposes border, motion and focus primitives', () => {
    expect(declaration(rootBlock, '--gx-border-width')).toBe('1px');
    expect(declaration(rootBlock, '--gx-motion-fast')).toBe('120ms');
    expect(declaration(rootBlock, '--gx-motion-base')).toBe('160ms');
    expect(declaration(rootBlock, '--gx-focus-ring-width')).toBe('2px');
    expect(declaration(rootBlock, '--gx-focus-ring-offset')).toBe('2px');
    expect(declaration(rootBlock, '--gx-focus-ring-color')).toBe('var(--gx-accent)');
  });

  it('collapses motion under prefers-reduced-motion: reduce', () => {
    const reduced = css.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*:root\s*\{([^}]*)\}/)?.[1];
    expect(reduced).toBeDefined();
    expect(declaration(reduced!, '--gx-motion-fast')).toBe('0ms');
    expect(declaration(reduced!, '--gx-motion-base')).toBe('0ms');
  });
});

describe('graph design foundation tokens — resolve against the library tokens', () => {
  const css = compile(tokensFile);
  const rootBlock = firstRootBlock(css);
  const graphVars = declarations(rootBlock);

  it('resolves desktop values: 14/16/12px type and 36/48px controls with a 44px touch target', () => {
    const lib = libraryTokens(false);
    const vars = { ...lib, ...Object.fromEntries(Object.entries(graphVars).map(([k, v]) => [k, expandVars(v, lib)])) };
    expect(toPx(declaration(rootBlock, '--gx-font-size-body-sm')!, vars)).toBe(14);
    expect(toPx(declaration(rootBlock, '--gx-font-size-body')!, vars)).toBe(16);
    expect(toPx(declaration(rootBlock, '--gx-font-size-label')!, vars)).toBe(12);
    expect(toPx(declaration(rootBlock, '--gx-control-height')!, vars)).toBe(36);
    expect(toPx(declaration(rootBlock, '--gx-control-height-lg')!, vars)).toBe(48);
    expect(toPx(declaration(rootBlock, '--gx-touch-target')!, vars)).toBe(44);
  });

  it('resolves narrow/touch values: 16/18/14px type and 44/56px controls with a 44px touch target', () => {
    const lib = libraryTokens(true);
    const vars = { ...lib, ...Object.fromEntries(Object.entries(graphVars).map(([k, v]) => [k, expandVars(v, lib)])) };
    expect(toPx(declaration(rootBlock, '--gx-font-size-body-sm')!, vars)).toBe(16);
    expect(toPx(declaration(rootBlock, '--gx-font-size-body')!, vars)).toBe(18);
    expect(toPx(declaration(rootBlock, '--gx-font-size-label')!, vars)).toBe(14);
    expect(toPx(declaration(rootBlock, '--gx-control-height')!, vars)).toBe(44);
    expect(toPx(declaration(rootBlock, '--gx-control-height-lg')!, vars)).toBe(56);
    expect(toPx(declaration(rootBlock, '--gx-touch-target')!, vars)).toBe(44);
  });
});

describe('graph design foundation tokens — TypeScript/CSS agreement', () => {
  const css = compile(tokensFile);
  const rootBlock = firstRootBlock(css);
  const desktop = libraryTokens(false);
  const graphVars = declarations(rootBlock);
  const resolvedDesktop = { ...desktop, ...Object.fromEntries(Object.entries(graphVars).map(([k, v]) => [k, expandVars(v, desktop)])) };

  function px(value: number): string {
    return `${value}px`;
  }

  it('spacing values agree', () => {
    const { spacing } = GRAPH_DESIGN_TOKEN_VALUES;
    expect(declaration(rootBlock, '--gx-space-1')).toBe(px(spacing.halfStep));
    spacing.scale.forEach((step, index) => {
      expect(declaration(rootBlock, `--gx-space-${index + 1}`)).toBe(px(step));
    });
    expect(toPx(declaration(rootBlock, '--gx-rhythm-section')!, resolvedDesktop)).toBe(spacing.sectionRhythm);
    expect(toPx(declaration(rootBlock, '--gx-control-padding-x')!, resolvedDesktop)).toBe(spacing.controlPadding);
  });

  it('holds the desktop reference values for typography and density', () => {
    expect(GRAPH_DESIGN_TOKEN_VALUES.typography.bodySmall).toBe(14);
    expect(GRAPH_DESIGN_TOKEN_VALUES.typography.body).toBe(16);
    expect(GRAPH_DESIGN_TOKEN_VALUES.typography.label).toBe(12);
    expect(GRAPH_DESIGN_TOKEN_VALUES.density.compactControlHeight).toBe(36);
    expect(GRAPH_DESIGN_TOKEN_VALUES.density.comfortableControlHeight).toBe(48);
    expect(GRAPH_DESIGN_TOKEN_VALUES.density.touchTarget).toBe(44);
  });

  it('typography, accent, border and density values agree', () => {
    const { typography, accent, borders, density } = GRAPH_DESIGN_TOKEN_VALUES;
    expect(toPx(declaration(rootBlock, '--gx-font-size-body-sm')!, resolvedDesktop)).toBe(typography.bodySmall);
    expect(toPx(declaration(rootBlock, '--gx-font-size-body')!, resolvedDesktop)).toBe(typography.body);
    expect(toPx(declaration(rootBlock, '--gx-font-size-label')!, resolvedDesktop)).toBe(typography.label);
    expect(declaration(rootBlock, '--gx-line-height-body-sm')).toBe(String(typography.lineHeightBodySmall));
    expect(declaration(rootBlock, '--gx-line-height-body')).toBe(String(typography.lineHeightBody));
    expect(declaration(rootBlock, '--gx-line-height-label')).toBe(String(typography.lineHeightLabel));
    expect(declaration(rootBlock, '--gx-label-letter-spacing')).toBe(typography.labelLetterSpacing);
    expect(declaration(rootBlock, '--gx-accent')).toBe(accent.primary);
    expect(declaration(rootBlock, '--gx-accent-strong')).toBe(accent.strong);
    expect(declaration(rootBlock, '--gx-accent-contrast')).toBe(accent.contrast);
    expect(declaration(rootBlock, '--gx-border-width')).toBe(px(borders.width));
    expect(declaration(rootBlock, '--gx-border-width-strong')).toBe(px(borders.widthStrong));
    expect(declaration(rootBlock, '--gx-radius-sm')).toBe(px(borders.radiusSmall));
    expect(declaration(rootBlock, '--gx-radius-md')).toBe(px(borders.radiusMedium));
    expect(declaration(rootBlock, '--gx-radius-lg')).toBe(px(borders.radiusLarge));
    expect(declaration(rootBlock, '--gx-radius-xl')).toBe(px(borders.radiusExtraLarge));
    expect(declaration(rootBlock, '--gx-radius-pill')).toBe(px(borders.radiusPill));
    expect(toPx(declaration(rootBlock, '--gx-control-height')!, resolvedDesktop)).toBe(density.compactControlHeight);
    expect(toPx(declaration(rootBlock, '--gx-control-height-lg')!, resolvedDesktop)).toBe(density.comfortableControlHeight);
    expect(toPx(declaration(rootBlock, '--gx-touch-target')!, resolvedDesktop)).toBe(density.touchTarget);
  });

  it('motion and focus values agree', () => {
    const { motion, focus } = GRAPH_DESIGN_TOKEN_VALUES;
    expect(declaration(rootBlock, '--gx-motion-fast')).toBe(`${motion.fastMs}ms`);
    expect(declaration(rootBlock, '--gx-motion-base')).toBe(`${motion.baseMs}ms`);
    expect(declaration(rootBlock, '--gx-easing-standard')).toBe(motion.easing);
    expect(css).toContain(motion.reducedMotionQuery);
    expect(declaration(rootBlock, '--gx-focus-ring-width')).toBe(px(focus.ringWidth));
    expect(declaration(rootBlock, '--gx-focus-ring-offset')).toBe(px(focus.ringOffset));
    expect(declaration(rootBlock, '--gx-touch-target')).toBe(px(focus.minTouchTarget));
    expect(declaration(rootBlock, '--gx-focus-ring-color')).toBe('var(--gx-accent)');
  });

  it('CSS variable map points at real declarations', () => {
    const { cssVariables } = GRAPH_DESIGN_TOKEN_VALUES;
    for (const token of Object.values(cssVariables)) {
      expect(rootBlock).toContain(`${token}:`);
    }
  });
});

describe('graph design foundation tokens — a11y primitives', () => {
  const css = compile(tokensFile);
  const rootBlock = firstRootBlock(css);

  it('ships the keyboard focus-ring primitive', () => {
    expect(matches(css, '.gx-focus-ring:focus-visible')).toBe(true);
    const block = ruleBlock(css, '.gx-focus-ring:focus-visible');
    expect(block).toContain('outline: var(--gx-focus-ring-width) solid var(--gx-focus-ring-color)');
    expect(block).toContain('outline-offset: var(--gx-focus-ring-offset)');
  });

  it('ships the visually-hidden primitive', () => {
    expect(matches(css, '.gx-visually-hidden')).toBe(true);
    const block = ruleBlock(css, '.gx-visually-hidden');
    expect(block).toContain('position: absolute');
    expect(block).toContain('width: 1px');
    expect(block).toContain('height: 1px');
    expect(block).toContain('clip: rect(0 0 0 0)');
    expect(block).not.toContain('display: none');
  });

  it('ships the 44px touch-target primitive', () => {
    expect(matches(css, '.gx-touch-target')).toBe(true);
    const block = ruleBlock(css, '.gx-touch-target');
    expect(block).toContain('min-width: var(--gx-touch-target)');
    expect(block).toContain('min-height: var(--gx-touch-target)');
    expect(declaration(rootBlock, '--gx-touch-target')).toBe('44px');
  });

  it('ties the focus-ring colour to the single accent', () => {
    expect(declaration(rootBlock, '--gx-focus-ring-color')).toBe('var(--gx-accent)');
    expect(declaration(rootBlock, '--gx-accent')).toBe(GRAPH_DESIGN_TOKEN_VALUES.accent.primary);
  });
});

describe('graph theme loads the foundation globally', () => {
  const css = compile(themeFile);

  it('imports the design foundation tokens', () => {
    expect(css).toContain('--gx-space-4: 16px');
    expect(css).toContain('--gx-font-size-body: var(--text-base)');
    expect(css).toContain('--gx-motion-fast: 120ms');
    expect(css).toContain('--gx-focus-ring-color: var(--gx-accent)');
    expect(css).toContain('.gx-focus-ring:focus-visible');
    expect(css).toContain('.gx-touch-target');
  });
});

describe('graph shell consumes the foundation tokens', () => {
  const scss = readFileSync(rendererScssFile, 'utf8');

  it('references every token family', () => {
    expect(scss).toContain('--gx-space-');
    expect(scss).toContain('--gx-font-size-');
    expect(scss).toContain('--gx-motion-');
    expect(scss).toContain('--gx-focus-ring-');
  });

  it('canvas and side panel no longer hardcode replaced motion', () => {
    for (const selector of [
      '.graph-renderer__side',
      '.graph-renderer__side-toggle',
      '.graph-renderer__side-body',
      '.graph-renderer__canvas',
    ]) {
      const block = ruleBlock(scss, selector);
      if (/\btransition\s*:/.test(block)) {
        expect(block).toMatch(/transition:[\s\S]*var\(--gx-motion-/);
        const transition = block.match(/transition:[\s\S]*?;/)?.[0] ?? '';
        expect(transition).not.toMatch(/\d+(\.\d+)?(ms|s)\b/);
        expect(transition).not.toMatch(/\b(ease|ease-in|ease-out|ease-in-out|linear)\b/);
      }
    }
  });

  it('side panel spacing uses the spacing scale', () => {
    const header = ruleBlock(scss, '.graph-renderer__side-header');
    expect(header).toMatch(/gap:\s*var\(--gx-space-/);
    expect(header).toMatch(/padding:[\s\S]*var\(--gx-space-/);
    const body = ruleBlock(scss, '.graph-renderer__side-body');
    expect(body).toMatch(/gap:\s*var\(--gx-(rhythm-section|space-)/);
    expect(body).toMatch(/padding:[\s\S]*var\(--gx-space-/);
  });

  it('canvas and side panel take border, radius and focus primitives from tokens', () => {
    const side = ruleBlock(scss, '.graph-renderer__side');
    expect(side).toContain('border: var(--gx-border-surface)');
    expect(side).toContain('border-radius: var(--gx-radius-xl)');
    const canvas = ruleBlock(scss, '.graph-renderer__canvas');
    expect(canvas).toContain('border: var(--gx-border-surface)');
    expect(canvas).toContain('border-radius: var(--gx-radius-xl)');
    expect(scss).toContain('var(--gx-focus-ring-width)');
    expect(scss).toContain('var(--gx-focus-ring-color)');
  });

  it('all motion transitions are token-driven', () => {
    const transitions = [...scss.matchAll(/(?:^|\n)\s*transition:\s*[\s\S]*?;/g)].map((match) => match[0]);
    expect(transitions.length).toBeGreaterThan(0);
    for (const transition of transitions) {
      expect(transition).toContain('var(--gx-motion-');
      expect(transition).not.toMatch(/\d+(\.\d+)?(ms|s)\b/);
    }
  });
});
