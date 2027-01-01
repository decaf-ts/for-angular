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
 * @param {string} name Icon name as written in source.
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
const ATTRIBUTE_VALUE = '(?:"([^"]*)"|\'([^\']*)\')';

function scanText(text: string, known: ReadonlySet<string>, reportMissing: boolean): IScanResult {
  // Compiled templates hold their quotes escaped (`name=\"home\"`); read them as plain quotes.
  text = text.replace(/\\(["'])/g, '$1');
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
    for (const id of known) {
      if (start && !id.startsWith(start)) {
        continue;
      }
      if (suffix && !id.endsWith(suffix)) {
        continue;
      }
      kept.add(id);
    }
  };
  const recordBinding = (expr: string): void => {
    for (const literal of expr.matchAll(/'([^']*)'|"([^"]*)"/g)) {
      const value = literal[1] ?? literal[2] ?? '';
      if (LITERAL_NAME.test(value)) {
        record(value, true);
      }
    }
    for (const template of expr.matchAll(/`([^`]*)`/g)) {
      const value = template[1] ?? '';
      if (value.includes('${')) {
        recordVariants(value.slice(0, value.indexOf('${')), value.slice(value.lastIndexOf('}') + 1));
      } else if (LITERAL_NAME.test(value)) {
        record(value, true);
      }
    }
    const leading = /^\s*(?:'([^']*)'|"([^"]*)")\s*\+/.exec(expr);
    if (leading) {
      recordVariants(leading[1] ?? leading[2] ?? '', '');
    }
    const trailing = /\+\s*(?:'([^']*)'|"([^"]*)")\s*$/.exec(expr);
    if (trailing) {
      recordVariants('', trailing[1] ?? trailing[2] ?? '');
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
  for (const match of text.matchAll(/<ngx-decaf-icon\b[^>]*>/g)) {
    const tag = match[0];
    const plain = new RegExp(`(?:^|\\s)name\\s*=\\s*${ATTRIBUTE_VALUE}`).exec(tag);
    const plainName = plain?.[1] ?? plain?.[2] ?? '';
    // Only literal names are icon references; interpolations are dynamic.
    if (plain && LITERAL_NAME.test(plainName)) {
      record(plainName, true);
    }
    const bound = new RegExp(`(?:^|\\s)\\[name\\]\\s*=\\s*${ATTRIBUTE_VALUE}`).exec(tag);
    if (bound) {
      recordBinding(bound[1] ?? bound[2] ?? '');
    }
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
 * Writes the trimmed sprite holding the scanned app names, the library's own names and
 * {@link EXTRA_ICON_NAMES}.
 * @param {IIconsOptions} options Scan folders and output file.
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
