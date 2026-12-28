/**
 * @module lib/components/form-elements/host-width.spec
 * @description Contract for the single global host-width rule of the text-like form controls.
 * @summary The host of a custom element is `display: inline` with no width, so as a flex item it
 * shrink-wrapped to its content instead of filling its column (BUG-12-12-2026-01,
 * TICKET-12-12-2026-03). The fix is ONE rule in `src/assets/main.no-core.scss` — the shared
 * structural sheet that both consumer paths load (`main.scss` @uses it; Tailwind consumers
 * register it directly) — inside `@layer base` so utilities (`hidden`, `w-*`) win by layer
 * order. jsdom has no layout and does not load the global sheet, so this spec locks the rule's
 * shape; the geometry is proved in the browser (see `workdocs/ai/reports/host-width-2026-12-12.md`).
 */
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

const AFFECTED_TAGS = [
  'ngx-decaf-select',
  'ngx-decaf-multi-select',
  'ngx-decaf-multi-input',
  'ngx-decaf-input',
  'ngx-decaf-password-field',
  'ngx-decaf-date-picker',
  'ngx-decaf-folder-input',
  'ngx-decaf-time-picker',
  'ngx-decaf-text-area',
  'ngx-decaf-range',
];

describe('global host-width rule (TICKET-12-12-2026-03)', () => {
  const sheet = readFileSync(join(process.cwd(), 'src/assets/main.no-core.scss'), 'utf-8');
  const comment = sheet.indexOf('Library text-like form controls fill their column');
  const layerStart = sheet.indexOf('@layer base {', comment);
  let rule = '';
  if (comment >= 0 && layerStart >= 0) {
    let depth = 0;
    let end = layerStart;
    for (; end < sheet.length; end++) {
      if (sheet[end] === '{') depth++;
      if (sheet[end] === '}' && --depth === 0) break;
    }
    rule = sheet.slice(layerStart, end + 1);
  }
  const selectors = rule.slice(rule.indexOf('{') + 1, rule.indexOf('{', rule.indexOf('{') + 1));

  it('covers every text-like control in one rule inside @layer base', () => {
    expect(rule, 'the grouped rule lives in main.no-core.scss').not.toBe('');
    expect(rule.startsWith('@layer base {'), 'the rule is layered under base').toBe(true);
    for (const tag of AFFECTED_TAGS) {
      expect(selectors, `${tag} is covered`).toContain(tag);
    }
  });

  it('is a full-width block with no class-name guard, so utilities win by layer order', () => {
    expect(rule).toMatch(/display:\s*block;/);
    expect(rule).toMatch(/width:\s*100%;/);
    expect(rule, 'no class-name heuristic: @layer base + utilities handle it').not.toContain(':not(');
  });

  it('leaves checkbox and radio out (inline by design)', () => {
    expect(selectors).not.toContain('checkbox');
    expect(selectors).not.toContain('ngx-decaf-radio');
  });

  it('no component-scoped :host display rule shadows utilities (class="hidden" must hide)', () => {
    const root = join(process.cwd(), 'src/lib/components/form-elements');
    const offenders: string[] = [];
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const file = join(root, entry.name, `${entry.name}.component.scss`);
      if (!existsSync(file)) continue;
      const scss = readFileSync(file, 'utf-8')
        .replace(/\/\/.*$/gm, '')
        .replace(/\/\*[\s\S]*?\*\//g, '');
      if (/:host[^{]*\{[^}]*display\s*:/.test(scss)) offenders.push(file);
    }
    expect(offenders, 'component :host rules are unlayered and beat utilities such as .hidden').toEqual([]);
  });
});
