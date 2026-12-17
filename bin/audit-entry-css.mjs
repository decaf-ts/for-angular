// Compiled-CSS audit for one secondary entry point (roadmap follow-up step 1, "Inventory per entry").
//
// Usage: node bin/audit-entry-css.mjs <entry> [--json] [--sheet <compiled-sheet>] [--self-check]
//
// Compiles nothing itself. It reads the Storybook sheet
// (`./node_modules/.bin/tailwindcss -i src/tailwind.css -o /tmp/sb.css --minify`, default
// `/tmp/sb.css`) and classifies every class token the entry's `theme.ts` class slots, template
// `class="..."` attributes and `[class.x]` bindings name:
//
//   compiled      - the sheet compiles a selector for the token
//   custom-scss   - the entry's `.scss` declares the class
//   legacy-hook   - a project selector hook (BEM `__`/`--`, `dcf-*`, a spec queries it, or it
//                   shares its family with another hook in the entry)
//   dead-utility  - nothing compiles or declares it: a utility no Tailwind token defines
//
// One pass builds one record per token (`{ token, sources, verdict }`); the printed sections and
// the report fold over that array, so a count and a table line cannot disagree.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_SHEET = '/tmp/sb.css';

const VERDICTS = {
  COMPILED: 'compiled',
  CUSTOM: 'custom-scss',
  HOOK: 'legacy-hook',
  DEAD: 'dead-utility',
};

/**
 * Escapes a class token into the selector Tailwind emits for it: every character outside
 * `[A-Za-z0-9_-]` (the `.` of `gap-0.5`, the brackets and colon of arbitrary values) is
 * backslash-escaped. Probing `token -> '.escaped'` is exact; parsing the sheet back is not.
 *
 * @param {string} token - class token as written in source
 * @returns {string} selector body without the leading dot
 */
export function escapeSelector(token) {
  return token.replace(/[^A-Za-z0-9_-]/g, (char) => '\\' + char);
}

/**
 * @param {string} token - class token
 * @param {string} css - compiled stylesheet
 * @returns {boolean} true when the sheet compiles a selector for the token
 */
export function isCompiled(token, css) {
  return css.includes('.' + escapeSelector(token));
}

/**
 * @param {string} token - class token
 * @returns {string} its family: the first hyphen/underscore segment (`rw-fact-running` -> `rw`)
 */
const familyOf = (token) => token.split(/[-_]/)[0];

/**
 * Classifies one token following the audit method's order: compiled, then the entry's SCSS, then
 * the legacy selector hooks, and only then dead.
 *
 * @param {string} token - class token
 * @param {{ css: string, scssText: string, specText: string, hookFamilies?: Set<string> }} ctx -
 * compiled sheet, the entry's SCSS and spec text, and the families that carry more than one
 * non-compiled token in this entry (a block-level hook's family, e.g. `rw` for `rw-dialog` +
 * `rw-button`)
 * @returns {'compiled' | 'custom-scss' | 'legacy-hook' | 'dead-utility'} the verdict
 */
export function classifyToken(token, ctx) {
  const { css, scssText, specText, hookFamilies = new Set() } = ctx;
  if (isCompiled(token, css)) return VERDICTS.COMPILED;
  const declared = new RegExp(
    '\\.' + token.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&') + '(?![A-Za-z0-9_-])'
  ).test(scssText);
  if (declared) return VERDICTS.CUSTOM;
  if (/(?:__|--)[a-z0-9-]+$/.test(token) || specText.includes(token) || token.startsWith('dcf-'))
    return VERDICTS.HOOK;
  if (hookFamilies.has(familyOf(token))) return VERDICTS.HOOK;
  return VERDICTS.DEAD;
}

/**
 * Removes block and line comments so a quoted sentence in a JSDoc block ("+N more sessions need
 * a decision") is not read as a class slot: its words would enter the inventory as tokens and a
 * zero-consumer prose word then reads as a legacy hook.
 *
 * @param {string} text - source file contents
 * @returns {string} the contents without comments
 */
export function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

const walk = (dir, out = []) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file, out);
    else out.push(file);
  }
  return out;
};

/**
 * Collects the class tokens of one entry and classifies each of them.
 *
 * @param {string} entry - entry directory name under `src/` (e.g. `harness-ui`)
 * @param {string} sheetPath - compiled Tailwind sheet
 * @returns {{ entry: string, files: { themes: number, templates: number, scripts: number, scss: number, specs: number }, records: Array<{ token: string, sources: string[], verdict: string }> }}
 * @throws {Error} when the entry directory or the compiled sheet is missing
 */
export function auditEntry(entry, sheetPath = DEFAULT_SHEET) {
  const entryDir = path.join(ROOT, 'src', entry);
  if (!fs.existsSync(entryDir)) throw new Error(`Entry not found: src/${entry}`);
  if (!fs.existsSync(sheetPath)) {
    throw new Error(
      `Compiled sheet not found: ${sheetPath} — compile it with ` +
        `./node_modules/.bin/tailwindcss -i src/tailwind.css -o ${sheetPath} --minify`
    );
  }
  const css = fs.readFileSync(sheetPath, 'utf8');
  const all = walk(entryDir);
  const pick = (suffix) => all.filter((file) => file.endsWith(suffix));
  const themes = pick('/theme.ts');
  const templates = pick('.component.html');
  const scripts = pick('.component.ts');
  const scss = pick('.scss');
  const specs = pick('.spec.ts');

  const tokens = new Map();
  const add = (token, file) => {
    token = token.trim().replace(/^!/, '').replace(/!$/, '');
    if (!token || /[{}()=;'"`,]/.test(token)) return;
    if (!/^[a-zA-Z\[&]/.test(token)) return;
    if (!tokens.has(token)) tokens.set(token, new Set());
    tokens.get(token).add(path.relative(ROOT, file));
  };
  // A theme.ts literal counts as a class slot only when it compiles or holds more than one
  // token; that drops the union-type member literals ('previous' | 'next' | 'today').
  const addList = (text, file) => {
    const parts = text.split(/\s+/).filter(Boolean);
    const list = parts.length > 1;
    for (const token of parts) if (list || isCompiled(token, css)) add(token, file);
  };
  for (const file of themes)
    for (const match of stripComments(fs.readFileSync(file, 'utf8')).matchAll(/(['"])((?:[^'"\\\n]|\\.)*)\1/g))
      addList(match[2], file);
  for (const file of templates)
    for (const match of fs.readFileSync(file, 'utf8').matchAll(/class="([^"]*)"/g))
      addList(match[1], file);
  for (const file of scripts)
    for (const match of fs.readFileSync(file, 'utf8').matchAll(/\[class\.([A-Za-z0-9_:-]+)\]/g))
      add(match[1], file);

  const scssText = scss.map((file) => fs.readFileSync(file, 'utf8')).join('\n');
  const specText = specs.map((file) => fs.readFileSync(file, 'utf8')).join('\n');
  const ctx = { css, scssText, specText };

  const counts = new Map();
  for (const token of tokens.keys()) {
    const verdict = classifyToken(token, ctx);
    if (verdict !== VERDICTS.COMPILED && verdict !== VERDICTS.CUSTOM) {
      const family = familyOf(token);
      counts.set(family, (counts.get(family) || 0) + 1);
    }
  }
  ctx.hookFamilies = new Set([...counts].filter(([, count]) => count >= 2).map(([family]) => family));

  const records = [...tokens]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([token, where]) => ({ token, sources: [...where], verdict: classifyToken(token, ctx) }));

  return {
    entry,
    files: {
      themes: themes.length,
      templates: templates.length,
      scripts: scripts.length,
      scss: scss.length,
      specs: specs.length,
    },
    records,
  };
}

/**
 * Folds an audit result into the four verdict sections.
 *
 * @param {{ records: Array<{ token: string, sources: string[], verdict: string }> }} result - audit
 * result from {@link auditEntry}
 * @returns {{ dead: string[], hooks: string[], custom: string[], compiled: string[] }} token lists
 * per verdict
 */
export function fold(result) {
  const by = (verdict) =>
    result.records.filter((record) => record.verdict === verdict).map((record) => record.token);
  return {
    dead: by(VERDICTS.DEAD),
    hooks: by(VERDICTS.HOOK),
    custom: by(VERDICTS.CUSTOM),
    compiled: by(VERDICTS.COMPILED),
  };
}

/**
 * Asserts the classifier on in-memory fixtures (a compiled utility, an arbitrary-value utility,
 * a BEM hook, a `dcf-*` hook, a dead utility and a custom SCSS class) so the escaping rule and
 * the verdict order cannot silently regress.
 *
 * @returns {number} number of fixture assertions that passed
 * @throws {Error} naming the fixture and verdict when one mismatches
 */
export function selfCheck() {
  const fixtures = [
    {
      name: 'compiled utility',
      token: 'bg-primary-500',
      ctx: { css: '.bg-primary-500{background-color:var(--color-primary-500)}', scssText: '', specText: '' },
      expected: VERDICTS.COMPILED,
    },
    {
      name: 'arbitrary-value utility',
      token: 'bg-[#013]',
      ctx: { css: '.bg-\\[\\#013\\]{background-color:#013}', scssText: '', specText: '' },
      expected: VERDICTS.COMPILED,
    },
    {
      name: 'BEM selector hook',
      token: 'dcf-card__header',
      ctx: { css: '.flex{display:flex}', scssText: '', specText: '' },
      expected: VERDICTS.HOOK,
    },
    {
      name: 'dcf-* selector hook',
      token: 'dcf-cron-selector-field',
      ctx: { css: '.flex{display:flex}', scssText: '', specText: '' },
      expected: VERDICTS.HOOK,
    },
    {
      name: 'dead utility (palette token that does not exist)',
      token: 'bg-danger-500',
      ctx: { css: '.bg-white{background-color:#fff}', scssText: '', specText: '' },
      expected: VERDICTS.DEAD,
    },
    {
      name: 'custom SCSS class',
      token: 'card-shell',
      ctx: { css: '.flex{display:flex}', scssText: '.card-shell{display:block}', specText: '' },
      expected: VERDICTS.CUSTOM,
    },
  ];
  for (const fixture of fixtures) {
    const actual = classifyToken(fixture.token, fixture.ctx);
    if (actual !== fixture.expected) {
      throw new Error(`Self-check: ${fixture.name} (${fixture.token}): expected ${fixture.expected}, got ${actual}`);
    }
  }
  const prose = "/*\n * @property {string} more - '+N more sessions need a decision' note.\n */\nexport const more = 'flex';";
  if (stripComments(prose).includes('sessions')) {
    throw new Error('Self-check: quoted prose in a comment must not reach the token extractor');
  }
  return fixtures.length + 1;
}

const main = (argv) => {
  const flags = argv.filter((arg) => arg.startsWith('--'));
  const positional = argv.filter((arg, index) => !arg.startsWith('--') && argv[index - 1] !== '--sheet');
  const sheetIndex = argv.findIndex((arg) => arg === '--sheet' || arg.startsWith('--sheet='));
  const sheet =
    sheetIndex === -1
      ? DEFAULT_SHEET
      : argv[sheetIndex].includes('=')
        ? argv[sheetIndex].split('=')[1]
        : argv[sheetIndex + 1];

  if (flags.includes('--self-check')) {
    console.log(`self-check: ${selfCheck()} fixtures ok`);
    return;
  }

  const entry = positional[0];
  if (!entry) throw new Error('Usage: node bin/audit-entry-css.mjs <entry> [--json] [--sheet <path>]');

  const result = auditEntry(entry, sheet);
  const { dead, hooks, custom, compiled } = fold(result);
  const { files, records } = result;

  if (flags.includes('--json')) {
    console.log(JSON.stringify({ entry, files, tokens: records.length, dead, hooks, custom, ok: compiled.length }));
    return;
  }

  const fmt = (tokens) =>
    tokens.length
      ? tokens
          .map(
            (token) =>
              `  ${token}\t${records
                .find((record) => record.token === token)
                .sources.join(', ')}`
          )
          .join('\n')
      : '  (none)';
  console.log(
    `entry: ${entry}  theme.ts=${files.themes} templates=${files.templates} component.ts=${files.scripts} scss=${files.scss} specs=${files.specs}  tokens=${records.length}`
  );
  console.log(`\n--- (a) DEAD UTILITY (${dead.length}) ---\n${fmt(dead)}`);
  console.log(`\n--- (b) LEGACY SELECTOR HOOK (${hooks.length}) ---\n${fmt(hooks)}`);
  console.log(`\n--- (c) CUSTOM SCSS CLASS (${custom.length}) ---\n${fmt(custom)}`);
  console.log(`\nresolved by the compiled sheet: ${compiled.length}`);
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
