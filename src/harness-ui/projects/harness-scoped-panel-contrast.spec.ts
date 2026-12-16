/**
 * Regression coverage for SAA-3707 (scoped-panel WCAG AA contrast).
 *
 * The scoped credential/integration panels used `--dcf-alias-text-tertiary`
 * for muted copy and the raw soft state colours (`--dcf-alias-state-success`,
 * `--dcf-alias-brand-accent`, ...) as badge/error text. Both fall below 4.5:1
 * on their tinted/soft backgrounds, so SAA-3680 flagged them. The fix adds four
 * AA-safe `*-strong` alias tokens and points every scoped subtitle, label,
 * badge, and inline error at them (or at `--dcf-alias-text-secondary`).
 *
 * The component contract moved both panels onto component `theme.ts` files, so
 * the two component blocks read the theme slots as text: the muted slots keep
 * the `text-gray-500 dark:text-gray-400` pairing, the error slots keep a
 * `text-error-*` utility, and every `sourceTone` key keeps its palette family
 * with a `dark:` counterpart. jsdom cannot resolve `color-mix()`/custom
 * properties, so the companion `expectNoAxeViolations` component specs cannot
 * exercise `color-contrast` there; this suite pins the token contract and the
 * class mapping, and the same matcher still rejects the pre-fix
 * (`text-tertiary` + soft-tint) mapping.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const HERE = __dirname;
const TOKENS = resolve(HERE, '../theme/_tokens.scss');
const CREDENTIALS = resolve(HERE, 'harness-scoped-credentials/theme.ts');
const INTEGRATIONS = resolve(HERE, 'harness-scoped-integrations.component.ts');
const INTEGRATIONS_PAGE = resolve(HERE, '../integrations/harness-integrations.page.ts');

function read(file: string): string {
  return readFileSync(file, 'utf8');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Returns the declaration block for the first selector that stands on its own
 * line. Anchoring to the line start keeps a grouped descendant rule such as
 * `.foo__form .foo__error { grid-column: 1 / -1; }` from shadowing the real
 * `.foo__error { color: ... }` rule.
 */
function ruleBlock(source: string, selector: string): string {
  const pattern = new RegExp(`^[ \\t]*${escapeRegExp(selector)}[ \\t]*\\{([^}]*)\\}`, 'm');
  const match = pattern.exec(source);
  if (!match) {
    throw new Error(`Expected a style rule for selector "${selector}"`);
  }
  return match[1].replace(/\s+/g, ' ').trim();
}

/**
 * Returns the value of a custom property declaration with whitespace normalized.
 * Prettier wraps long `color-mix()` values across lines, so whitespace is
 * collapsed to single spaces and removed just inside parentheses; the result
 * is the same whether the declaration is one line or Prettier's multi-line form.
 *
 * @param source - Stylesheet text to search.
 * @param token - Custom property name, e.g. `--dcf-alias-brand-strong`.
 * @returns The normalized declaration value.
 * @throws {Error} When the token is not declared in `source`.
 */
function declarationValue(source: string, token: string): string {
  const pattern = new RegExp(`${escapeRegExp(token)}:\\s*([^;]+);`);
  const match = pattern.exec(source);
  if (!match) throw new Error(`Token "${token}" is not defined`);
  return match[1]
    .replace(/\s+/g, ' ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim();
}

/**
 * Fails when a scoped rule regresses to the non-AA mapping: muted copy on
 * `--dcf-alias-text-tertiary`, or a soft/raw state colour used as text.
 */
function assertAaTextRule(rule: string, label: string): void {
  const failures: string[] = [];
  if (/--dcf-alias-text-tertiary\b/.test(rule)) {
    failures.push('uses --dcf-alias-text-tertiary');
  }
  if (/color:\s*[^;]*--dcf-alias-(?:brand-accent|state-success|state-warning|state-danger)(?!-strong)/.test(rule)) {
    failures.push('uses a raw soft state/accent colour for text');
  }
  if (failures.length) {
    throw new Error(`${label} is not AA-safe: ${failures.join('; ')}`);
  }
}

/**
 * Returns the quoted class string of one theme slot, whitespace-normalized.
 *
 * The component contract moved the panel styling into `theme.ts` files, so the
 * AA proof reads the slot strings as text; the slot value can never be measured
 * in jsdom.
 *
 * @param source - Theme module text to search.
 * @param slot - Slot name as declared in the theme object.
 * @returns The class string of the slot.
 * @throws {Error} When the slot is not declared in `source`.
 */
function slotValue(source: string, slot: string): string {
  const pattern = new RegExp(`\\b${escapeRegExp(slot)}:\\s*'([^']*)'`);
  const match = pattern.exec(source);
  if (!match) throw new Error(`Expected a theme slot "${slot}"`);
  return match[1].replace(/\s+/g, ' ').trim();
}

/**
 * Returns the body of one inline theme map (e.g. `sourceTone`), so a key lookup
 * cannot match a same-named slot elsewhere in the file.
 *
 * @param source - Theme module text to search.
 * @param slot - Map slot name as declared in the theme object.
 * @returns The map body between its braces.
 * @throws {Error} When the map is not declared or not closed.
 */
function slotBlock(source: string, slot: string): string {
  const start = new RegExp(`\\b${escapeRegExp(slot)}:\\s*\\{`).exec(source);
  if (!start) throw new Error(`Expected a theme block "${slot}"`);
  const open = source.indexOf('{', start.index);
  const close = source.indexOf('}', open);
  if (close < 0) throw new Error(`Theme block "${slot}" is not closed`);
  return source.slice(open + 1, close);
}

/**
 * Returns the class string of one `sourceTone` key.
 *
 * @param source - Theme module text to search.
 * @param key - Source-tone key (`project`, `workspace`, `organization`, `unresolved`).
 * @returns The class string of the tone.
 * @throws {Error} When the key is not declared.
 */
function toneValue(source: string, key: string): string {
  return slotValue(slotBlock(source, 'sourceTone'), key);
}

/**
 * Muted copy must keep the locked `text-gray-500 dark:text-gray-400` pairing —
 * never the inverted pairing and never the tertiary alias.
 *
 * @param classes - Slot class string.
 * @param label - Slot name used in the assertion message.
 */
function assertMutedPairing(classes: string, label: string): void {
  expect(classes, label).toMatch(/(^|\s)text-gray-500(\s|$)/);
  expect(classes, label).toContain('dark:text-gray-400');
  expect(classes, label).not.toMatch(/(^|\s)text-gray-400(\s|$)/);
  expect(classes, label).not.toContain('dark:text-gray-500');
  expect(classes, label).not.toContain('--dcf-alias-text-tertiary');
}

/**
 * Inline errors must keep a palette error utility with its `dark:` counterpart.
 *
 * @param classes - Slot class string.
 * @param label - Slot name used in the assertion message.
 */
function assertErrorText(classes: string, label: string): void {
  expect(classes, label).toMatch(/(^|\s)text-error-\d{2,3}(\s|$)/);
  expect(classes, label).toMatch(/dark:text-error-\d{2,3}/);
}

/**
 * Every source tone must keep its palette family and a `dark:` counterpart:
 * `project` uses `primary`, `workspace` uses `success`, `organization` uses
 * `gray` and `unresolved` uses `warning`.
 *
 * @param source - Theme module text to search.
 */
function assertToneFamilies(source: string): void {
  const tones: Array<[string, string]> = [
    ['project', 'primary'],
    ['workspace', 'success'],
    ['organization', 'gray'],
    ['unresolved', 'warning'],
  ];
  for (const [key, family] of tones) {
    const classes = toneValue(source, key);
    expect(classes, `${key} tone family`).toMatch(new RegExp(`(^|\\s)text-${family}-\\d{2,3}(\\s|$)`));
    expect(classes, `${key} tone dark counterpart`).toMatch(new RegExp(`dark:text-${family}-\\d{2,3}`));
  }
}

describe('scoped-panel AA contrast tokens', () => {
  const tokens = read(TOKENS);

  it('defines the four AA-safe strong aliases against the theme foreground', () => {
    const expected: Array<[string, string]> = [
      ['--dcf-alias-brand-strong', '--dcf-alias-brand-accent'],
      ['--dcf-alias-state-success-strong', '--dcf-alias-state-success'],
      ['--dcf-alias-state-warning-strong', '--dcf-alias-state-warning'],
      ['--dcf-alias-state-danger-strong', '--dcf-alias-state-danger'],
    ];

    for (const [token, base] of expected) {
      const value = declarationValue(tokens, token);
      // Mixing 55% of the hue with the theme's primary text keeps the hue while
      // tracking light and dark foregrounds, so the same alias is AA-safe on
      // both themes instead of hard-coding a single colour.
      expect(value).toContain('color-mix(in srgb,');
      expect(value).toContain(`var(${base}) 55%`);
      expect(value).toContain('var(--dcf-alias-text-primary)');
    }
  });

  it('keeps the muted text alias at the AA-safe secondary level', () => {
    expect(declarationValue(tokens, '--dcf-alias-text-secondary')).toContain('CanvasText 78%');
    expect(declarationValue(tokens, '--dcf-alias-text-tertiary')).toContain('CanvasText 55%');
  });
});

describe('scoped credentials panel uses AA text', () => {
  const source = read(CREDENTIALS);

  it('renders the muted subtitle and inherited labels with the AA pairing', () => {
    for (const slot of ['subtitle', 'label']) assertMutedPairing(slotValue(source, slot), slot);
  });

  it('renders inline errors with the palette error text', () => {
    assertErrorText(slotValue(source, 'error'), 'error');
  });

  it('renders every source tone with its palette family and dark counterpart', () => {
    assertToneFamilies(source);
  });
});

describe('scoped integrations bindings panel uses AA text', () => {
  const source = read(INTEGRATIONS);

  it('renders the subtitle with text-secondary', () => {
    const rule = ruleBlock(source, '.harness-int-bindings__subtitle');
    expect(rule).toContain('--dcf-alias-text-secondary');
    assertAaTextRule(rule, '.harness-int-bindings__subtitle');
  });

  it('renders inline errors with the strong danger alias', () => {
    const rule = ruleBlock(source, '.harness-int-bindings__error');
    expect(rule).toContain('--dcf-alias-state-danger-strong');
    assertAaTextRule(rule, '.harness-int-bindings__error');
  });

  it('renders every source badge with its strong alias', () => {
    const badges: Array<[string, string]> = [
      ["[data-source='project']", '--dcf-alias-brand-strong'],
      ["[data-source='workspace']", '--dcf-alias-state-success-strong'],
      ["[data-source='organization']", '--dcf-alias-text-secondary'],
      ["[data-source='unresolved']", '--dcf-alias-state-warning-strong'],
    ];

    for (const [attribute, token] of badges) {
      const selector = `.harness-int-bindings__source${attribute}`;
      const rule = ruleBlock(source, selector);
      expect(rule).toContain(token);
      assertAaTextRule(rule, selector);
    }
  });
});

describe('integrations bindings subtitle uses AA text', () => {
  const source = read(INTEGRATIONS_PAGE);

  it('renders the bindings subtitle with text-secondary', () => {
    const rule = ruleBlock(source, '.integrations__bindings-subtitle');
    expect(rule).toContain('--dcf-alias-text-secondary');
    assertAaTextRule(rule, '.integrations__bindings-subtitle');
  });
});

describe('pre-fix mapping is rejected by the same matcher', () => {
  it('rejects the old text-tertiary subtitle mapping', () => {
    const prefix = 'color: var(--dcf-alias-text-tertiary, GrayText);';
    expect(() => assertAaTextRule(prefix, '.harness-credentials__subtitle')).toThrow(/text-tertiary/);
  });

  it('rejects a soft-tint badge whose text is the raw state colour', () => {
    const prefix =
      'background: var(--dcf-alias-state-success-soft, transparent); color: var(--dcf-alias-state-success, LinkText);';
    expect(() => assertAaTextRule(prefix, ".harness-credentials__source[data-source='workspace']")).toThrow(
      /raw soft state/
    );
  });
});
