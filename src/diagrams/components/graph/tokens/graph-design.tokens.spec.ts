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
const rendererHtmlFile = join(
  root,
  'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.html'
);
const workflowEditorScssFile = join(
  root,
  'src/diagrams/components/graph/components/graph-node-inspection/graph-workflow-input-editor.component.scss'
);
const workflowEditorHtmlFile = join(
  root,
  'src/diagrams/components/graph/components/graph-node-inspection/graph-workflow-input-editor.component.html'
);
const ioViewerScssFile = join(
  root,
  'src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.scss'
);
const ioViewerHtmlFile = join(
  root,
  'src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.html'
);
const headerbarScssFile = join(
  root,
  'src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss'
);
const headerbarHtmlFile = join(
  root,
  'src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.html'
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
  return (
    blocks.find((block) => block.includes('--gx-space-0') || block.includes('--dcf-control-height')) ?? blocks[0] ?? ''
  );
}

function declaration(block: string, token: string): string | undefined {
  return block.match(new RegExp(`${escape(token)}:\\s*([^;]+);`))?.[1].trim();
}

function declarations(block: string): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const match of block.matchAll(/(--[\w-]+):\s*([^;]+);/g)) vars[match[1]] = match[2].trim();
  return vars;
}

/** Desktop library token declarations with the touch (coarse pointer) media overrides applied on top. */
function libraryTokens(touch: boolean): Record<string, string> {
  const css = compile(variablesFile);
  const desktop = declarations(firstRootBlock(css));
  if (!touch) return desktop;
  const media = [...css.matchAll(/@media\s*\(pointer:\s*coarse\)\s*\{\s*:root\s*\{([^}]*)\}/g)]
    .map((match) => match[1])
    .find((block) => block.includes('--dcf-control-height'));
  if (!media) throw new Error('Touch (pointer: coarse) media query not found in variables.scss');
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

  it('aliases the control heights to the library control token and inherits the library touch token (fallback 44px)', () => {
    expect(declaration(rootBlock, '--gx-control-height')).toBe('var(--dcf-control-height)');
    expect(declaration(rootBlock, '--gx-control-height-lg')).toBe('calc(var(--dcf-control-height) + 0.75rem)');
    expect(declaration(rootBlock, '--gx-touch-target')).toBe('var(--dcf-size-touch, 44px)');
    expect(rootBlock).not.toMatch(/--gx-control-height(?:-lg)?:\s*\d/);
    expect(css).not.toMatch(/@media\s*\(max-width:\s*640px\)/);
  });

  it('exposes a single accent and its derived variants', () => {
    expect(declaration(rootBlock, '--gx-accent')).toBe('var(--dcf-color-primary, #5b2ecc)');
    expect(declaration(rootBlock, '--gx-accent-strong')).toBe('var(--dcf-color-primary-shade, #4c25b8)');
    expect(declaration(rootBlock, '--gx-accent-contrast')).toBe('var(--dcf-color-primary-contrast, #ffffff)');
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

  it('resolves desktop values: 14/16/12px type and 36/48px controls with a 42px touch target', () => {
    const lib = libraryTokens(false);
    const vars = { ...lib, ...Object.fromEntries(Object.entries(graphVars).map(([k, v]) => [k, expandVars(v, lib)])) };
    expect(toPx(declaration(rootBlock, '--gx-font-size-body-sm')!, vars)).toBe(14);
    expect(toPx(declaration(rootBlock, '--gx-font-size-body')!, vars)).toBe(16);
    expect(toPx(declaration(rootBlock, '--gx-font-size-label')!, vars)).toBe(12);
    expect(toPx(declaration(rootBlock, '--gx-control-height')!, vars)).toBe(36);
    expect(toPx(declaration(rootBlock, '--gx-control-height-lg')!, vars)).toBe(48);
    expect(toPx(declaration(rootBlock, '--gx-touch-target')!, vars)).toBe(42);
  });

  it('resolves touch (coarse pointer) values: 16/18/14px type and 42/54px controls with a 42px touch target', () => {
    const lib = libraryTokens(true);
    const vars = { ...lib, ...Object.fromEntries(Object.entries(graphVars).map(([k, v]) => [k, expandVars(v, lib)])) };
    expect(toPx(declaration(rootBlock, '--gx-font-size-body-sm')!, vars)).toBe(16);
    expect(toPx(declaration(rootBlock, '--gx-font-size-body')!, vars)).toBe(18);
    expect(toPx(declaration(rootBlock, '--gx-font-size-label')!, vars)).toBe(14);
    expect(toPx(declaration(rootBlock, '--gx-control-height')!, vars)).toBe(42);
    expect(toPx(declaration(rootBlock, '--gx-control-height-lg')!, vars)).toBe(54);
    expect(toPx(declaration(rootBlock, '--gx-touch-target')!, vars)).toBe(42);
  });
});

describe('graph design foundation tokens — TypeScript/CSS agreement', () => {
  const css = compile(tokensFile);
  const rootBlock = firstRootBlock(css);
  const desktop = libraryTokens(false);
  const graphVars = declarations(rootBlock);
  const resolvedDesktop = {
    ...desktop,
    ...Object.fromEntries(Object.entries(graphVars).map(([k, v]) => [k, expandVars(v, desktop)])),
  };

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
    expect(GRAPH_DESIGN_TOKEN_VALUES.density.touchTarget).toBe(42);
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
    expect(declaration(rootBlock, '--gx-accent')).toBe(`var(--dcf-color-primary, ${accent.primary})`);
    expect(declaration(rootBlock, '--gx-accent-strong')).toBe(`var(--dcf-color-primary-shade, ${accent.strong})`);
    expect(declaration(rootBlock, '--gx-accent-contrast')).toBe(
      `var(--dcf-color-primary-contrast, ${accent.contrast})`
    );
    expect(declaration(rootBlock, '--gx-border-width')).toBe(px(borders.width));
    expect(declaration(rootBlock, '--gx-border-width-strong')).toBe(px(borders.widthStrong));
    expect(toPx(declaration(rootBlock, '--gx-radius-sm')!, resolvedDesktop)).toBe(borders.radiusSmall);
    expect(toPx(declaration(rootBlock, '--gx-radius-md')!, resolvedDesktop)).toBe(borders.radiusMedium);
    expect(toPx(declaration(rootBlock, '--gx-radius-lg')!, resolvedDesktop)).toBe(borders.radiusLarge);
    expect(toPx(declaration(rootBlock, '--gx-radius-xl')!, resolvedDesktop)).toBe(borders.radiusExtraLarge);
    expect(declaration(rootBlock, '--gx-radius-pill')).toBe(px(borders.radiusPill));
    expect(toPx(declaration(rootBlock, '--gx-control-height')!, resolvedDesktop)).toBe(density.compactControlHeight);
    expect(toPx(declaration(rootBlock, '--gx-control-height-lg')!, resolvedDesktop)).toBe(
      density.comfortableControlHeight
    );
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
    // The graph floor inherits the library touch token; 42px is the fallback-free value of `--dcf-size-touch`.
    expect(declaration(rootBlock, '--gx-touch-target')).toBe('var(--dcf-size-touch, 44px)');
    expect(focus.minTouchTarget).toBe(42);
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

  it('ships the touch-target primitive', () => {
    expect(matches(css, '.gx-touch-target')).toBe(true);
    const block = ruleBlock(css, '.gx-touch-target');
    expect(block).toContain('min-width: var(--gx-touch-target)');
    expect(block).toContain('min-height: var(--gx-touch-target)');
    expect(declaration(rootBlock, '--gx-touch-target')).toBe('var(--dcf-size-touch, 44px)');
  });

  it('ties the focus-ring colour to the single accent', () => {
    expect(declaration(rootBlock, '--gx-focus-ring-color')).toBe('var(--gx-accent)');
    expect(declaration(rootBlock, '--gx-accent')).toBe(
      `var(--dcf-color-primary, ${GRAPH_DESIGN_TOKEN_VALUES.accent.primary})`
    );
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

  it('remaps the ng-diagram component tokens and keeps dark mode class-based', () => {
    const scss = readFileSync(themeFile, 'utf8');
    const tokensScss = readFileSync(tokensFile, 'utf8');
    expect(scss).toContain('@use "./ng-diagram"');
    expect(scss).toContain('--gx-node-surface: var(--dcf-color-surface');
    expect(scss).toContain('--gx-node-border: var(--dcf-color-outline');
    expect(scss).toContain('--gx-node-text: var(--dcf-color-text-primary');
    expect(scss).toContain('html.dcf-palette-dark');
    expect(scss).not.toMatch(/@media\s*\(prefers-color-scheme/);
    expect(tokensScss).not.toMatch(/@media\s*\(prefers-color-scheme/);
    const ngDiagram = readFileSync(join(root, 'src/diagrams/assets/theme/ng-diagram.scss'), 'utf8');
    expect(ngDiagram).toContain('--ngd-diagram-background-color: var(--dcf-background-color)');
    expect(ngDiagram).toContain('--ngd-node-background-color: var(--dcf-color-surface)');
    expect(ngDiagram).toContain('--ngd-port-background-color: var(--dcf-color-surface)');
  });
});

describe('graph canvas node templates — flat, kit-token surfaces', () => {
  const templates = [
    'graph-node-template/graph-node-template.component.scss',
    'boundary-node-template/boundary-node-template.component.scss',
    'graph-ghost-node-template/graph-ghost-node-template.component.scss',
  ];

  for (const template of templates) {
    it(`${template} has no colour literal and no gradient`, () => {
      const scss = readFileSync(
        join(root, 'src/diagrams/components/graph/components', template),
        'utf8'
      );
      expect(scss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(scss).not.toMatch(/rgba?\(/);
      expect(scss).not.toMatch(/(?:linear|radial)-gradient\(/);
      expect(scss).toMatch(/var\(--gx-node-/);
    });
  }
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

function htmlTags(html: string, tag: 'input' | 'textarea'): string[] {
  return [...html.matchAll(new RegExp(`<${tag}\\b[\\s\\S]*?>`, 'g'))].map((match) => match[0]);
}

function focusVisibleRules(css: string): Array<{ selector: string; body: string }> {
  const rules: Array<{ selector: string; body: string }> = [];
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = (match[1] ?? '').trim();
    if (selector.includes(':focus-visible')) rules.push({ selector, body: match[2] ?? '' });
  }
  return rules;
}

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((offset) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(first: string, second: string): number {
  const lighter = Math.max(relativeLuminance(first), relativeLuminance(second));
  const darker = Math.min(relativeLuminance(first), relativeLuminance(second));
  return (lighter + 0.05) / (darker + 0.05);
}

describe('graph text fields draw one focus indicator', () => {
  const css = compile(tokensFile);
  const rootBlock = firstRootBlock(css);
  const rendererHtml = readFileSync(rendererHtmlFile, 'utf8');
  const workflowEditorHtml = readFileSync(workflowEditorHtmlFile, 'utf8');
  const ioViewerHtml = readFileSync(ioViewerHtmlFile, 'utf8');
  const ioViewerScss = readFileSync(ioViewerScssFile, 'utf8');
  const headerbarHtml = readFileSync(headerbarHtmlFile, 'utf8');

  it('ships the field-focus primitive with one border + glow indicator and a transparent forced-colors outline', () => {
    expect(matches(css, '.gx-field-focus:focus-visible')).toBe(true);
    const block = ruleBlock(css, '.gx-field-focus:focus-visible');
    expect(block).toContain('border-color: var(--gx-focus-ring-color)');
    expect(block).toContain('box-shadow: 0 0 0 var(--gx-focus-field-glow-width) var(--gx-focus-field-glow-color)');
    expect(block).toContain('outline: 2px solid transparent');
    expect(block).toContain('outline-offset: 2px');
    expect(block).not.toMatch(/outline\s*:[^;]*solid\s+var\(--gx-focus-ring-color\)/);
    expect(block).not.toMatch(/(?:^|[;\s])outline\s*:\s*(?:none|0)\b/);
  });

  it('declares the field-focus tokens in :root and mirrors them in GRAPH_DESIGN_TOKEN_VALUES', () => {
    expect(declaration(rootBlock, '--gx-focus-field-glow-width')).toBe('3px');
    expect(declaration(rootBlock, '--gx-focus-field-glow-color')).toBe(
      'color-mix(in srgb, var(--gx-focus-ring-color) 20%, transparent)'
    );
    expect(declaration(rootBlock, '--gx-accent-lifted')).toBe('#a78bfa');
    const focus = GRAPH_DESIGN_TOKEN_VALUES.focus as unknown as Record<string, unknown>;
    expect(focus['fieldGlowWidth']).toBe(3);
    expect(focus['fieldGlowColor']).toBe('color-mix(in srgb, var(--gx-focus-ring-color) 20%, transparent)');
    const accent = GRAPH_DESIGN_TOKEN_VALUES.accent as unknown as Record<string, unknown>;
    expect(accent['lifted']).toBe('#a78bfa');
    expect(GRAPH_DESIGN_TOKEN_VALUES.cssVariables['focusFieldGlowWidth']).toBe('--gx-focus-field-glow-width');
    expect(GRAPH_DESIGN_TOKEN_VALUES.cssVariables['focusFieldGlowColor']).toBe('--gx-focus-field-glow-color');
    expect(GRAPH_DESIGN_TOKEN_VALUES.cssVariables['accentLifted']).toBe('--gx-accent-lifted');
  });

  it('keeps solid field borders and visible focus outlines out of the same component text-field rule', () => {
    const sheets: Array<[string, string]> = [
      ['graph-renderer.component.scss', compile(rendererScssFile)],
      ['graph-workflow-input-editor.component.scss', compile(workflowEditorScssFile)],
      ['graph-io-viewer.component.scss', compile(ioViewerScssFile)],
      ['graph-headerbar.component.scss', compile(headerbarScssFile)],
    ];
    const fieldHooks = [
      /\.graph-renderer__field\s+(?:input|textarea)/,
      /\.graph-renderer__snapshot-text/,
      /\.graph-renderer__palette-search-input/,
      /\.graph-io__search-input/,
      /\.graph-workflow-input-editor__control/,
      /\.dcf-workflow-name-input/,
      /\.dcf-tag-editor-input/,
    ];
    for (const [file, sheet] of sheets) {
      for (const rule of focusVisibleRules(sheet)) {
        if (rule.selector.includes('checkbox')) continue;
        if (!fieldHooks.some((hook) => hook.test(rule.selector))) continue;
        expect(rule.body, `${file}: ${rule.selector}`).not.toMatch(/(?:^|[;\s])border(?:-color)?\s*:/);
        expect(rule.body, `${file}: ${rule.selector}`).not.toMatch(/(?:^|[;\s])outline\s*:/);
      }
    }
  });

  it('replaces the io viewer undeclared --gx-focus-ring reference', () => {
    expect(ioViewerScss).not.toMatch(/--gx-focus-ring(?![\w-])/);
  });

  it('keeps the renderer checkbox on the outline ring and excludes it from the field rule', () => {
    const rendererCss = compile(rendererScssFile);
    const checkboxRule = '.graph-renderer__field input[type=checkbox]:focus-visible';
    expect(matches(rendererCss, checkboxRule)).toBe(true);
    const block = ruleBlock(rendererCss, checkboxRule);
    expect(block).toContain('outline: var(--gx-focus-ring-width) solid var(--gx-focus-ring-color)');
    expect(block).toContain('outline-offset: var(--gx-focus-ring-offset)');
    expect(rendererCss).not.toMatch(/\.graph-renderer__field input:focus-visible/);
    expect(rendererCss).not.toMatch(/\.graph-renderer__field textarea:focus-visible/);
    expect(rendererCss).toContain('.graph-renderer__field input:not([type=checkbox])');
  });

  it('lifts the focus accent on the always-dark palette popup', () => {
    const rendererCss = compile(rendererScssFile);
    const popup = ruleBlock(rendererCss, '.graph-renderer__palette-popup');
    expect(popup).toContain('--gx-focus-ring-color: var(--gx-accent-lifted)');
    expect(declaration(rootBlock, '--gx-accent-lifted')).toBe('#a78bfa');
    expect(contrastRatio('#a78bfa', '#0f172a')).toBeGreaterThanOrEqual(3);
  });

  it('marks the renderer text fields with the shared field-focus class, never the checkbox or the annotation text', () => {
    for (const tag of htmlTags(rendererHtml, 'input')) {
      if (/type="checkbox"/.test(tag)) {
        expect(tag).not.toContain('gx-field-focus');
      } else {
        expect(tag).toContain('gx-field-focus');
      }
    }
    for (const tag of htmlTags(rendererHtml, 'textarea')) {
      if (/graph-annotation__text/.test(tag)) {
        expect(tag).not.toContain('gx-field-focus');
      } else {
        expect(tag).toContain('gx-field-focus');
      }
    }
    expect(rendererHtml).toContain('class="graph-renderer__snapshot-text gx-field-focus"');
    expect(rendererHtml).toContain('class="graph-renderer__palette-search-input gx-field-focus"');
  });

  it('marks every workflow input editor text-like control and leaves the checkbox outline-only', () => {
    for (const tag of [...htmlTags(workflowEditorHtml, 'input'), ...htmlTags(workflowEditorHtml, 'textarea')]) {
      if (/type="checkbox"/.test(tag)) {
        expect(tag).not.toContain('gx-field-focus');
      } else {
        expect(tag).toContain('gx-field-focus');
      }
    }
    expect(workflowEditorHtml).toContain('class="graph-workflow-input-editor__control gx-field-focus"');
  });

  it('marks the io viewer search input with the shared field-focus class', () => {
    const search = htmlTags(ioViewerHtml, 'input').filter((tag) => tag.includes('graph-io__search-input'));
    expect(search).toHaveLength(1);
    expect(search[0]).toContain('gx-field-focus');
  });

  it('marks the headerbar text inputs with the field-focus class and keeps dcf-focusable on its buttons', () => {
    expect(headerbarHtml).toContain('class="dcf-workflow-name-input gx-field-focus"');
    expect(headerbarHtml).toContain('class="dcf-tag-editor-input gx-field-focus"');
    const headerbarCss = compile(headerbarScssFile);
    const selectors = focusVisibleRules(headerbarCss).map((rule) => rule.selector);
    expect(selectors.some((selector) => selector.includes('.dcf-workflow-name-input'))).toBe(false);
    expect(selectors.some((selector) => selector.includes('.dcf-tag-editor-input'))).toBe(false);
    expect(selectors.some((selector) => selector.includes('.dcf-workflow-name:focus-visible'))).toBe(true);
    expect(selectors.some((selector) => selector.includes('.dcf-add-tag:focus-visible'))).toBe(true);
    const header = ruleBlock(headerbarCss, '.dcf-header');
    expect(header).toContain('--gx-focus-ring-color: #5b2ecc');
    expect(header).toContain('color-mix(in srgb, #5b2ecc 20%, transparent)');
  });
});
