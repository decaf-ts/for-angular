import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'fs';
import { basename, dirname, extname, join, resolve } from 'path';

/** File name of the sprite: the default `spritePath` of `ngx-decaf-icon`. */
export const SPRITE_FILE_NAME = 'icons-sprites.svg';

/** Options of `decaf angular icons`. */
export interface IIconsOptions {
  /** Folders scanned for icon names. */
  scan: string[];
  /** Output file; its base name must be {@link SPRITE_FILE_NAME}. */
  out: string;
  /** File listing icon names generated at run time. */
  keep?: string;
}

/**
 * Icon names no scan can derive, each entry commented with where it comes from and why the scan
 * cannot see it. Empty today: the scan reads every literal and fixed-part name it has met.
 */
export const EXTRA_ICON_NAMES: readonly string[] = [];

/** Result of `decaf angular icons`. */
export interface IIconsResult {
  /** Output file written. */
  out: string;
  /** Number of symbols kept in the output. */
  kept: number;
  /** Number of symbols in the full Tabler sprite. */
  total: number;
}

/** A sprite split into its wrapper text and its `<symbol>` elements, keyed by symbol id. */
export interface ISpriteParts {
  prefix: string;
  suffix: string;
  symbols: Map<string, string>;
}

const TABLER_PREFIX = 'tabler-';
const SCAN_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.html', '.htm']);
const LIBRARY_EXTENSIONS = new Set(['.mjs', '.js', '.cjs', '.html']);
const SKIP_DIRS = new Set(['node_modules', '.git', '.angular', 'dist', 'coverage']);

/**
 * Splits the full Tabler sprite into the wrapper text and its `<symbol>` elements.
 * @param {string} sprite Full sprite text.
 * @returns {ISpriteParts} Wrapper prefix and suffix plus the symbols keyed by id, in sprite order.
 */
export function parseSprite(sprite: string): ISpriteParts {
  const re = /<symbol\b[^>]*\bid="([^"]+)"[^>]*>[\s\S]*?<\/symbol>/g;
  const symbols = new Map<string, string>();
  let first = -1;
  let last = 0;
  for (const match of sprite.matchAll(re)) {
    const index = match.index ?? 0;
    symbols.set(match[1]!, match[0]);
    if (first < 0) {
      first = index;
    }
    last = index + match[0].length;
  }
  if (first < 0) {
    return { prefix: sprite, suffix: '', symbols };
  }
  return { prefix: sprite.slice(0, first), suffix: sprite.slice(last), symbols };
}

/**
 * Normalizes an icon name (`home`, `ti-home` or `tabler-home`) to its sprite symbol id.
 * @param {string} name Icon name as written in source or in the `--keep` file.
 * @returns {string} Symbol id (`tabler-home`).
 */
export function iconId(name: string): string {
  return `${TABLER_PREFIX}${name.trim().replace(/^(?:tabler|ti)-/, '')}`;
}

/** Names collected by a text scan, split into known sprite ids and unknown icon references. */
export interface IScanResult {
  kept: Set<string>;
  missing: Set<string>;
}

// A whole icon name: no trailing hyphen, so a fixed part such as `chevron-` (or `ti-`) is not one.
const LITERAL_NAME = /^(?:(?:tabler|ti)-)?[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i;
// A plain `name="..."` attribute is unambiguous, so a trailing hyphen (`home-`) is still reported.
const PLAIN_NAME = /^(?:tabler-|ti-)?[a-z0-9][a-z0-9-]*$/i;

interface IToken {
  kind: 'string' | 'template' | 'punct' | 'other';
  value: string;
}

type IBindingPart = { lit: string } | { variable: true };
type IBindingAlternatives = IBindingPart[][];

const COMPARISON = new Set(['===', '!==', '==', '!=', '<', '>', '<=', '>=']);
const BINDING_STOP = new Set([':', ')', ']', ',', '?', '&&', '||', '??']);

function tokenizeExpression(expr: string): IToken[] {
  const tokens: IToken[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i]!;
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    // compiled templates carry newlines/tabs as escapes (`\n`, `\t`, `\r`) outside the strings
    if (ch === '\\' && /[ntr]/.test(expr[i + 1] ?? '')) {
      i += 2;
      continue;
    }
    if (ch === "'" || ch === '"') {
      let value = '';
      i++;
      while (i < expr.length && expr[i] !== ch) {
        if (expr[i] === '\\' && i + 1 < expr.length) {
          value += expr[i + 1];
          i += 2;
        } else {
          value += expr[i++];
        }
      }
      i++;
      tokens.push({ kind: 'string', value });
      continue;
    }
    if (ch === '`') {
      let value = '';
      i++;
      while (i < expr.length && expr[i] !== '`') {
        if (expr[i] === '\\' && i + 1 < expr.length) {
          value += expr[i]! + expr[i + 1]!;
          i += 2;
        } else {
          value += expr[i++];
        }
      }
      i++;
      tokens.push({ kind: 'template', value });
      continue;
    }
    if (/[A-Za-z0-9_$]/.test(ch)) {
      let value = '';
      while (i < expr.length && /[A-Za-z0-9_$.]/.test(expr[i]!)) {
        value += expr[i++];
      }
      tokens.push({ kind: 'other', value });
      continue;
    }
    const three = expr.slice(i, i + 3);
    if (three === '===' || three === '!==') {
      tokens.push({ kind: 'punct', value: three });
      i += 3;
      continue;
    }
    const two = expr.slice(i, i + 2);
    if (['==', '!=', '>=', '<=', '&&', '||', '??', '?.', '=>'].includes(two)) {
      tokens.push({ kind: 'punct', value: two });
      i += 2;
      continue;
    }
    tokens.push({ kind: 'punct', value: ch });
    i++;
  }
  return tokens;
}

/**
 * Reads the possible icon-name values of a `[name]` binding. Conditions and comparison operands
 * are ignored (never taken for icon names); ternaries, `&&`/`||`/`??`, real `+` concatenations,
 * template `${}` and parentheses are expanded. A call's arguments and an index key are opaque,
 * and a non-literal operand stays a variable, so only literals joined by `+` (or `${}`) are the
 * fixed part of a name.
 * @param {string} expr Binding expression.
 * @returns {IBindingAlternatives} Each alternative is a list of literal and variable parts.
 */
function parseBindingAlternatives(expr: string): IBindingAlternatives {
  const tokens = tokenizeExpression(expr);
  let pos = 0;
  // ponytail: at most 64 alternatives; a larger fan-out is truncated, which only keeps fewer icons.
  const combine = (a: IBindingAlternatives, b: IBindingAlternatives): IBindingAlternatives => {
    const out: IBindingAlternatives = [];
    for (const left of a) {
      for (const right of b) {
        out.push([...left, ...right]);
        if (out.length >= 64) {
          return out;
        }
      }
    }
    return out;
  };
  const union = (a: IBindingAlternatives, b: IBindingAlternatives): IBindingAlternatives => [...a, ...b].slice(0, 64);
  const templateAlternatives = (raw: string): IBindingAlternatives => {
    if (!raw.includes('${')) {
      return [[{ lit: raw }]];
    }
    const parts: IBindingPart[] = [];
    const prefix = raw.slice(0, raw.indexOf('${'));
    const suffix = raw.slice(raw.lastIndexOf('}') + 1);
    if (prefix) {
      parts.push({ lit: prefix });
    }
    parts.push({ variable: true });
    if (suffix) {
      parts.push({ lit: suffix });
    }
    return [parts];
  };
  const skipBalanced = (open: string, close: string): void => {
    let depth = 0;
    while (pos < tokens.length) {
      const token = tokens[pos]!;
      if (token.kind === 'punct' && token.value === open) {
        depth++;
      } else if (token.kind === 'punct' && token.value === close) {
        depth--;
        if (!depth) {
          pos++;
          return;
        }
      }
      pos++;
    }
  };
  const parseAtom = (): IBindingAlternatives => {
    const token = tokens[pos];
    if (
      !token ||
      (token.kind === 'punct' && (BINDING_STOP.has(token.value) || COMPARISON.has(token.value) || token.value === '+'))
    ) {
      return [[]];
    }
    if (token.kind === 'string') {
      pos++;
      return [[{ lit: token.value }]];
    }
    if (token.kind === 'template') {
      pos++;
      return templateAlternatives(token.value);
    }
    if (token.kind === 'punct' && token.value === '(') {
      pos++;
      const inner = parseTernary();
      if (tokens[pos]?.kind === 'punct' && tokens[pos]!.value === ')') {
        pos++;
      }
      return inner;
    }
    if (token.kind === 'punct' && token.value === '[') {
      skipBalanced('[', ']');
      return [[{ variable: true }]];
    }
    if (token.kind === 'punct' && token.value === '!') {
      pos++;
      parseAtom();
      return [[{ variable: true }]];
    }
    // variable expression: call arguments and index keys are opaque and skipped whole
    pos++;
    while (pos < tokens.length) {
      const next = tokens[pos]!;
      if (next.kind !== 'punct') {
        break;
      }
      if (next.value === '(') {
        skipBalanced('(', ')');
        continue;
      }
      if (next.value === '[') {
        skipBalanced('[', ']');
        continue;
      }
      if ((next.value === '.' || next.value === '?.') && tokens[pos + 1]?.kind === 'other') {
        pos += 2;
        continue;
      }
      if (next.value === '!') {
        pos++;
        continue;
      }
      break;
    }
    return [[{ variable: true }]];
  };
  const parseConcat = (): IBindingAlternatives => {
    let alts = parseAtom();
    let comparison = false;
    while (pos < tokens.length) {
      const token = tokens[pos]!;
      if (token.kind === 'punct' && BINDING_STOP.has(token.value)) {
        break;
      }
      if (token.kind === 'punct' && COMPARISON.has(token.value)) {
        // a comparison operand is not an icon name
        comparison = true;
        pos++;
        parseAtom();
        continue;
      }
      if (token.kind === 'punct' && token.value === '+') {
        pos++;
        alts = combine(alts, parseAtom());
        continue;
      }
      break;
    }
    return comparison ? [[{ variable: true }]] : alts;
  };
  const parseUnion = (): IBindingAlternatives => {
    let alts = parseConcat();
    while (pos < tokens.length) {
      const token = tokens[pos]!;
      if (token.kind === 'punct' && ['&&', '||', '??'].includes(token.value)) {
        pos++;
        alts = union(alts, parseConcat());
      } else {
        break;
      }
    }
    return alts;
  };
  const parseTernary = (): IBindingAlternatives => {
    const cond = parseUnion();
    const token = tokens[pos];
    if (token?.kind === 'punct' && token.value === '?') {
      pos++;
      const whenTrue = parseTernary();
      if (tokens[pos]?.kind === 'punct' && tokens[pos]!.value === ':') {
        pos++;
      }
      const whenFalse = parseTernary();
      return union(whenTrue, whenFalse);
    }
    return cond;
  };
  return parseTernary();
}

/** Attributes of one `<ngx-decaf-icon ...>` tag, read with quote awareness (a `>` inside a quoted value does not end the tag). */
function readTagAttributes(text: string, start: number): { attrs: Map<string, string>; end: number } {
  const attrs = new Map<string, string>();
  let i = start;
  while (i < text.length) {
    while (i < text.length && /\s/.test(text[i]!)) {
      i++;
    }
    if (i >= text.length) {
      break;
    }
    if (text[i] === '>') {
      i++;
      break;
    }
    if (text[i] === '/' && text[i + 1] === '>') {
      i += 2;
      break;
    }
    let name = '';
    while (i < text.length && !/[\s=/>]/.test(text[i]!)) {
      name += text[i++];
    }
    if (!name) {
      i++;
      continue;
    }
    while (i < text.length && /\s/.test(text[i]!)) {
      i++;
    }
    if (text[i] !== '=') {
      attrs.set(name, '');
      continue;
    }
    i++;
    while (i < text.length && /\s/.test(text[i]!)) {
      i++;
    }
    const quote = text[i];
    let value = '';
    if (quote === '\\' && (text[i + 1] === '"' || text[i + 1] === "'")) {
      // compiled template: an escaped quote delimits the attribute (`name=\"home\"`)
      const sequence = text.slice(i, i + 2);
      i += 2;
      const close = text.indexOf(sequence, i);
      const stop = close < 0 ? text.length : close;
      value = text.slice(i, stop);
      i = stop + sequence.length;
    } else if (quote === '"' || quote === "'") {
      i++;
      const begin = i;
      while (i < text.length && text[i] !== quote) {
        i++;
      }
      value = text.slice(begin, i);
      i++;
    } else {
      const begin = i;
      while (i < text.length && !/[\s>]/.test(text[i]!)) {
        i++;
      }
      value = text.slice(begin, i);
    }
    attrs.set(name, value);
  }
  return { attrs, end: i };
}

function scanText(text: string, known: ReadonlySet<string>, reportMissing: boolean): IScanResult {
  const kept = new Set<string>();
  const missing = new Set<string>();
  const record = (raw: string, strict: boolean): void => {
    const id = iconId(raw);
    if (known.has(id)) {
      kept.add(id);
    } else if (strict && reportMissing) {
      missing.add(id);
    }
  };
  // Fixed part plus a variable (`'chevron-' + side` or `` `chevron-${side}` ``) brings every variant.
  // `ti-`/`tabler-` alone is not a fixed part: it would bring the whole sprite.
  const recordVariants = (prefix: string, suffix: string): void => {
    const fixedPrefix = prefix.replace(/^(?:tabler|ti)-/, '');
    if (!fixedPrefix && !suffix) {
      return;
    }
    const start = fixedPrefix ? `${TABLER_PREFIX}${fixedPrefix}` : '';
    let matched = 0;
    for (const id of known) {
      if (start && !id.startsWith(start)) {
        continue;
      }
      if (suffix && !id.endsWith(suffix)) {
        continue;
      }
      kept.add(id);
      matched++;
    }
    if (!matched && reportMissing) {
      const pattern = fixedPrefix ? `${start}*${suffix}` : `${TABLER_PREFIX}*${suffix}`;
      const kind = fixedPrefix && suffix ? 'prefix/suffix' : fixedPrefix ? 'prefix' : 'suffix';
      missing.add(`${kind} pattern "${pattern}" from a [name] binding`);
    }
  };
  const recordBinding = (expr: string): void => {
    for (const raw of parseBindingAlternatives(expr)) {
      const literals = raw.filter((part): part is { lit: string } => 'lit' in part && part.lit !== '');
      if (!literals.length) {
        continue;
      }
      if (!raw.some((part) => !('lit' in part))) {
        const name = literals.map((part) => part.lit).join('');
        // a single literal alternative (e.g. a ternary branch) is a whole name and reported missing;
        // a name built from concatenated literals only adds icons that exist
        if (LITERAL_NAME.test(name)) {
          record(name, literals.length === 1);
        }
        continue;
      }
      const parts: IBindingPart[] = [];
      for (const part of raw) {
        if ('lit' in part) {
          if (!part.lit) {
            continue;
          }
          const last = parts[parts.length - 1];
          if (last && 'lit' in last) {
            last.lit += part.lit;
          } else {
            parts.push({ lit: part.lit });
          }
        } else if (!parts.length || 'lit' in parts[parts.length - 1]!) {
          parts.push({ variable: true });
        }
      }
      const first = parts[0]!;
      const last = parts[parts.length - 1]!;
      recordVariants('lit' in first ? first.lit : '', 'lit' in last ? last.lit : '');
    }
  };
  // `tabler-icon` and `tabler-icon-*` are the component's CSS classes, not symbol references.
  // The leading lookbehind keeps a hyphenated identifier such as `ui-ti-panel` from matching.
  for (const match of text.matchAll(/(?<![A-Za-z0-9-])(?:tabler|ti)-([a-z0-9]+(?:-[a-z0-9]+)*)(?![\w-])/g)) {
    const token = match[0];
    if (token === 'tabler-icon') {
      continue;
    }
    if (token.startsWith('tabler-icon-')) {
      record(`${TABLER_PREFIX}${token.slice('tabler-icon-'.length)}`, false);
      continue;
    }
    record(token, true);
  }
  for (let index = text.indexOf('<ngx-decaf-icon'); index >= 0; index = text.indexOf('<ngx-decaf-icon', index)) {
    const next = text[index + '<ngx-decaf-icon'.length] ?? '';
    if (next && /[A-Za-z0-9-]/.test(next)) {
      index += '<ngx-decaf-icon'.length;
      continue;
    }
    const { attrs, end } = readTagAttributes(text, index + '<ngx-decaf-icon'.length);
    const plainName = attrs.get('name') ?? '';
    // Only literal names are icon references; interpolations (`{{ icon }}`) are dynamic.
    if (PLAIN_NAME.test(plainName)) {
      record(plainName, true);
    }
    const bound = attrs.get('[name]');
    if (bound !== undefined) {
      recordBinding(bound);
    }
    index = Math.max(end, index + '<ngx-decaf-icon'.length);
  }
  // Any quoted token that happens to match a sprite id (e.g. `icon: 'edit'` or a compiled `name` attribute).
  for (const match of text.matchAll(/['"`]([a-z0-9][a-z0-9-]*)['"`]/g)) {
    record(match[1]!, false);
  }
  return { kept, missing };
}

function walk(dir: string, extensions: ReadonlySet<string>, skipDirs: ReadonlySet<string>, visit: (file: string) => void): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) {
        walk(full, extensions, skipDirs, visit);
      }
    } else if (entry.isFile() && extensions.has(extname(entry.name))) {
      visit(full);
    }
  }
}

/**
 * Scans folders for Tabler icon names. Unknown `tabler-*`, `ti-*` and `<ngx-decaf-icon name="...">`
 * references are reported as missing; other quoted tokens only count when they match a sprite id.
 * @param {string[]} dirs Folders to scan recursively.
 * @param {ReadonlySet<string>} known Sprite symbol ids.
 * @returns {IScanResult} Collected ids and missing references.
 * @throws {Error} When a folder does not exist.
 */
export function scanDirectories(dirs: string[], known: ReadonlySet<string>): IScanResult {
  const kept = new Set<string>();
  const missing = new Set<string>();
  for (const dir of dirs) {
    const root = resolve(dir);
    if (!existsSync(root) || !statSync(root).isDirectory()) {
      throw new Error(`scan folder not found: ${dir}`);
    }
    walk(root, SCAN_EXTENSIONS, SKIP_DIRS, (file) => {
      const result = scanText(readFileSync(file, 'utf-8'), known, true);
      result.kept.forEach((id) => kept.add(id));
      result.missing.forEach((id) => missing.add(id));
    });
  }
  return { kept, missing };
}

/**
 * Collects the sprite ids the library itself references, from its shipped code files. Follows each
 * release automatically because it reads the installed package. It is meant for the installed
 * package (compiled `.mjs`/`.js`/`.html`); a source tree of `.ts` files would be skipped.
 * @param {string} packageRoot Root of the installed library package.
 * @param {ReadonlySet<string>} known Sprite symbol ids.
 * @returns {Set<string>} Ids referenced by the library.
 */
export function scanLibrary(packageRoot: string, known: ReadonlySet<string>): Set<string> {
  const kept = new Set<string>();
  if (!existsSync(packageRoot)) {
    return kept;
  }
  const skip = new Set(['node_modules', 'tools', 'assets', 'diagrams']);
  walk(packageRoot, LIBRARY_EXTENSIONS, skip, (file) => {
    scanText(readFileSync(file, 'utf-8'), known, false).kept.forEach((id) => kept.add(id));
  });
  return kept;
}

/**
 * Reads the icon names listed in a `--keep` file (whitespace or comma separated).
 * @param {string} file Path of the keep file.
 * @param {ReadonlySet<string>} known Sprite symbol ids.
 * @returns {IScanResult} Known ids and names absent from the sprite.
 * @throws {Error} When the file does not exist.
 */
export function readKeepFile(file: string, known: ReadonlySet<string>): IScanResult {
  const path = resolve(file);
  if (!existsSync(path)) {
    throw new Error(`keep file not found: ${file}`);
  }
  const kept = new Set<string>();
  const missing = new Set<string>();
  const body = readFileSync(path, 'utf-8')
    .split(/\r?\n/)
    .map((line) => line.replace(/#.*$/, ''))
    .join('\n');
  for (const raw of body.split(/[\s,]+/)) {
    const token = raw.trim();
    if (!token) {
      continue;
    }
    const id = iconId(token);
    if (known.has(id)) {
      kept.add(id);
    } else {
      missing.add(id);
    }
  }
  return { kept, missing };
}

function findPackageRoot(startDir: string): string | undefined {
  let current = resolve(startDir);
  while (true) {
    const pkg = join(current, 'package.json');
    if (existsSync(pkg)) {
      try {
        const name = JSON.parse(readFileSync(pkg, 'utf-8')).name;
        if (typeof name === 'string' && name !== 'tools') {
          return current;
        }
      } catch {
        // malformed package.json: keep walking
      }
    }
    const parent = dirname(current);
    if (parent === current) {
      return undefined;
    }
    current = parent;
  }
}

function resolveSpriteSource(packageRoot: string | undefined): string {
  const paths = [__dirname, process.cwd(), ...(packageRoot ? [packageRoot] : [])];
  return require.resolve('@tabler/icons-sprite/dist/tabler-sprite.svg', { paths });
}

/**
 * Writes the trimmed sprite holding the scanned app names, the library's own names, the
 * `--keep` names and {@link EXTRA_ICON_NAMES}.
 * @param {IIconsOptions} options Scan folders, output file and optional keep file.
 * @returns {IIconsResult} Output path and kept/total symbol counts.
 * @throws {Error} On an invalid output name, missing input, or names absent from the sprite.
 */
export function generateIconSprite(options: IIconsOptions): IIconsResult {
  const out = options.out;
  if (basename(out) !== SPRITE_FILE_NAME) {
    throw new Error(`output file must be named ${SPRITE_FILE_NAME} (the default spritePath of ngx-decaf-icon): ${out}`);
  }
  const packageRoot = findPackageRoot(__dirname);
  const sprite = readFileSync(resolveSpriteSource(packageRoot), 'utf-8');
  const parts = parseSprite(sprite);
  if (!parts.symbols.size) {
    throw new Error('the Tabler sprite holds no <symbol> elements');
  }
  const known = new Set(parts.symbols.keys());
  const kept = new Set<string>();
  const missing = new Set<string>();

  const scanned = scanDirectories(options.scan, known);
  scanned.kept.forEach((id) => kept.add(id));
  scanned.missing.forEach((id) => missing.add(id));

  if (packageRoot) {
    scanLibrary(packageRoot, known).forEach((id) => kept.add(id));
  }

  if (options.keep) {
    const extra = readKeepFile(options.keep, known);
    extra.kept.forEach((id) => kept.add(id));
    extra.missing.forEach((id) => missing.add(id));
  }

  for (const name of EXTRA_ICON_NAMES) {
    const id = iconId(name);
    if (known.has(id)) {
      kept.add(id);
    } else {
      missing.add(id);
    }
  }

  if (missing.size) {
    throw new Error(`icon names missing from the Tabler sprite: ${[...missing].sort().join(', ')}`);
  }

  const symbols = [...parts.symbols.entries()].filter(([id]) => kept.has(id)).map(([, xml]) => xml);
  const target = resolve(out);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${parts.prefix}${symbols.join('')}${parts.suffix}`);
  return { out: target, kept: symbols.length, total: parts.symbols.size };
}
