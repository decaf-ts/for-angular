#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract
 * @description Mechanical gate for the gen-ui mermaid and plot contract slice and its shared-roadmap
 * state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 113 and 114 are assigned to this spec in both
 * the shared roadmap and its inventory, and that each component still exists somewhere. `--contract`
 * validates that `GenuiMermaidComponent` and `GenuiPlotComponent` satisfy the component contract; it
 * is expected to fail before the implementation and to pass at the reviewed HEAD. No screenshot is
 * produced or inspected (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry and a
 * Default play is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-genui-mermaid-plot';
const STATUS = `in spec ${SPEC}`;
const VALID_STATUS = /^(ported|pending|excluded|in spec [\w-]+|done [0-9a-f]{7,40})$/;
const OLD_DIR = 'src/gen-ui/components/engines';
const CHOSEN = [
  {
    row: 113,
    cls: 'GenuiMermaidComponent',
    tag: 'ngx-decaf-genui-mermaid',
    base: 'genui-mermaid',
    oldFiles: [`${OLD_DIR}/genui-mermaid.component.ts`],
    folder: 'src/gen-ui/components/genui-mermaid',
    uidPrefix: 'dcf-genui-mermaid-',
    themeInterface: 'IGenuiMermaidTheme',
    themeConst: 'genuiMermaidTheme',
    slots: ['root', 'empty'],
    hooks: {
      root: 'genui-mermaid',
      empty: 'genui-empty',
    },
    requiredHtml: [
      'html()',
      '[innerHTML]',
      'failureText()',
      'loadingText',
      'elementClass()',
      'theme.empty',
    ],
    requiredTs: [
      `securityLevel: 'strict'`,
      'bypassSecurityTrustHtml',
      'MERMAID_DIAGRAM_KINDS',
      'prepareSankeySource',
      'repairMermaidSource',
      'mermaid-safe',
    ],
    requiredScss: ['::ng-deep svg'],
    specStylesheet: null,
    requiredSpec: ['NgxRenderingEngine', 'GenuiAssetLoaderService'],
    requireDefaultPlay: true,
  },
  {
    row: 114,
    cls: 'GenuiPlotComponent',
    tag: 'ngx-decaf-genui-plot',
    base: 'genui-plot',
    oldFiles: [`${OLD_DIR}/genui-plot.component.ts`],
    folder: 'src/gen-ui/components/genui-plot',
    uidPrefix: 'dcf-genui-plot-',
    themeInterface: 'IGenuiPlotTheme',
    themeConst: 'genuiPlotTheme',
    slots: ['root', 'empty', 'legend', 'swatch'],
    hooks: {
      root: 'genui-plot',
      empty: 'genui-empty',
      legend: 'genui-legend',
      swatch: 'genui-legend__swatch',
    },
    requiredHtml: [
      'viewBox="0 0 100 60"',
      'role="img"',
      'aria-label',
      'series()',
      'title()',
      'elementClass()',
      'theme.empty',
      'theme.legend',
      'theme.swatch',
      '[style.stroke]',
      '[style.fill]',
      '[style.background]',
    ],
    requiredTs: [
      'sampleExpr',
      '--dsl-g-chart-1',
      '--dsl-g-chart-6',
      '--dcf-color-secondary',
      '--dcf-color-success-shade',
      '--dcf-color-warning-shade',
      '--dcf-color-contrast-black',
      '--dcf-color-primary',
      '--dcf-color-tertiary',
      '--dcf-color-danger',
      '--genui-plot-chart-4',
    ],
    requiredScss: ['height: 220px', '--genui-plot-chart-4', '--dcf-color-contrast-white'],
    specStylesheet: 'src/gen-ui/components/genui-plot/genui-plot.component.scss',
    requiredSpec: ['NgxRenderingEngine', '--dcf-color-'],
    requireDefaultPlay: true,
  },
];
const WIRING = [
  {
    path: 'src/gen-ui/index.ts',
    mermaid: `from './components/genui-mermaid/genui-mermaid.component'`,
    plot: `from './components/genui-plot/genui-plot.component'`,
    oldMermaid: `from './components/engines/genui-mermaid.component'`,
    oldPlot: `from './components/engines/genui-plot.component'`,
  },
  {
    path: 'src/gen-ui/components/genui-node/genui-node.component.ts',
    mermaid: `'../genui-mermaid/genui-mermaid.component'`,
    plot: `'../genui-plot/genui-plot.component'`,
    oldMermaid: `'../engines/genui-mermaid.component'`,
    oldPlot: `'../engines/genui-plot.component'`,
  },
];
/**
 * Exact default series chains (criterion 14, review round 2). They are pinned because the first
 * conversion failed WCAG 2.2 SC 1.4.11: the light-passing token is the chain fallback and only
 * primary needs a dark override.
 */
const PLOT_PALETTE_CHAINS = [
  'var(--dsl-g-chart-1, var(--dsw-alias-chart-1, var(--decaf-accent-color, var(--dcf-color-secondary))))',
  'var(--dsl-g-chart-2, var(--dsw-alias-chart-2, var(--dcf-color-success-shade)))',
  'var(--dsl-g-chart-3, var(--dsw-alias-chart-3, color-mix(in srgb, var(--dcf-color-warning-shade) 85%, var(--dcf-color-contrast-black))))',
  'var(--dsl-g-chart-4, var(--dsw-alias-chart-4, var(--genui-plot-chart-4, var(--dcf-color-primary))))',
  'var(--dsl-g-chart-5, var(--dsw-alias-chart-5, var(--dcf-color-tertiary)))',
  'var(--dsl-g-chart-6, var(--dsw-alias-chart-6, var(--dcf-color-danger)))',
];
const PLOT_DARK_OVERRIDE =
  '--genui-plot-chart-4: color-mix(in srgb, var(--dcf-color-primary) 55%, var(--dcf-color-contrast-white));';
/** Resolved inks per series on the light surface and on the dark surfaces (criterion 14). */
const PLOT_INKS = [
  { index: 0, light: '#2563eb', dark: '#87a9f4' },
  { index: 1, light: '#009e89', dark: '#009e89' },
  { index: 2, light: '#c07200', dark: '#c07200' },
  { index: 3, light: '#5b2ecc', dark: '#a58ce3' },
  { index: 4, light: '#0891b2', dark: '#0891b2' },
  { index: 5, light: '#dc2626', dark: '#dc2626' },
];
/** The real surfaces: light gen-ui block, dark card gray-8, dark page gray-9. */
const PLOT_SURFACES = [
  { name: 'light #fff', hex: '#ffffff' },
  { name: 'dark gray-8 #1e293b', hex: '#1e293b' },
  { name: 'dark gray-9 #111827', hex: '#111827' },
];

function channelLuminance(channel) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex) {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

function contrastRatio(a, b) {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function checkPlotPalette(text, scss) {
  for (const chain of PLOT_PALETTE_CHAINS) {
    if (!text.includes(chain)) fail(`contract: plot default chain missing '${chain}'`);
  }
  if (!/:\s*host-context\(\.dcf-palette-dark\)/.test(scss))
    fail('contract: plot stylesheet has no :host-context(.dcf-palette-dark) override');
  if (!scss.includes(PLOT_DARK_OVERRIDE))
    fail('contract: plot stylesheet has no --genui-plot-chart-4 dark override');
  for (const ink of PLOT_INKS) {
    for (const surface of PLOT_SURFACES) {
      const color = surface.name.startsWith('light') ? ink.light : ink.dark;
      const ratio = contrastRatio(color, surface.hex);
      if (ratio < 3)
        fail(
          `contract: plot series ${ink.index} ink ${color} is ${ratio.toFixed(2)}:1 on ${surface.name}, below the 3:1 floor`
        );
    }
  }
}

const PALETTE_SPEC = 'src/gen-ui/components/genui-palette.spec.ts';
const PALETTE_IMPORTS = [
  { cls: 'GenuiMermaidComponent', base: 'genui-mermaid' },
  { cls: 'GenuiPlotComponent', base: 'genui-plot' },
];

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));

function parseRoadmapRow(index) {
  for (const line of read(`${PARENT}/roadmap.md`).split('\n')) {
    const m = /^\|\s*(\d+)\s*\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|(.*)\|$/.exec(line);
    if (!m || Number(m[1]) !== index) continue;
    return {
      entry: m[2].trim(),
      cls: m[3].trim().replace(/`/g, ''),
      tag: m[4].trim().replace(/`/g, ''),
      status: m[6].trim(),
      spec: m[7].trim(),
    };
  }
  return null;
}

function parseInventoryRow(index) {
  const lines = read(`${PARENT}/evidence/inventory.tsv`).trim().split('\n');
  const header = lines.shift().split('\t');
  for (const line of lines) {
    const cells = line.split('\t');
    const row = {};
    header.forEach((key, i) => (row[key] = cells[i] ?? ''));
    if (Number(row.idx) === index) return row;
  }
  return null;
}

function findStory(chosen) {
  const stack = ['src/stories'];
  const matches = [];
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) stack.push(p);
      else if (name.endsWith('.stories.ts')) {
        const text = read(p);
        if (text.includes(chosen.cls) || text.includes(chosen.tag)) matches.push({ path: p, text });
      }
    }
  }
  const dark = (text) =>
    /name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(text) || text.includes('DarkMode');
  return matches.find((m) => dark(m.text)) ?? matches[0] ?? null;
}

function dark(text) {
  return /name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(text) || text.includes('DarkMode');
}

function offPalette(text) {
  const hexes = [...text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
    .map((m) => m[0].toLowerCase())
    .filter((h) => !['#fff', '#ffffff', '#000', '#000000'].includes(h));
  const functional = [...text.matchAll(/(?:rgba?|hsla?)\(([^)]*)\)/g)]
    .map((m) => m[0])
    .filter((value) => {
      // White/black alpha overlays are palette-safe; any other functional colour is a literal.
      const numbers = (value.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number);
      return !(numbers.length === 3 && numbers.every((n) => n === 0 || n === 255));
    });
  return [...new Set([...hexes, ...functional])];
}

function checkRoadmapState() {
  for (const chosen of CHOSEN) {
    const roadmap = parseRoadmapRow(chosen.row);
    if (!roadmap) {
      fail(`roadmap has no row ${chosen.row}`);
    } else {
      if (roadmap.entry !== 'gen-ui')
        fail(`roadmap row ${chosen.row} is entry ${roadmap.entry}, expected gen-ui`);
      if (roadmap.cls !== chosen.cls)
        fail(`roadmap row ${chosen.row} is ${roadmap.cls}, expected ${chosen.cls}`);
      if (roadmap.tag !== chosen.tag)
        fail(`roadmap row ${chosen.row} is ${roadmap.tag}, expected ${chosen.tag}`);
      if (roadmap.status !== STATUS)
        fail(`roadmap row ${chosen.row} status is '${roadmap.status}', expected '${STATUS}'`);
      if (roadmap.spec !== SPEC)
        fail(`roadmap row ${chosen.row} spec is '${roadmap.spec}', expected this spec`);
    }
    const inventory = parseInventoryRow(chosen.row);
    if (!inventory) {
      fail(`inventory has no row ${chosen.row}`);
    } else {
      if (inventory.status !== STATUS)
        fail(`inventory row ${chosen.row} status is '${inventory.status}', expected '${STATUS}'`);
      if (inventory.tag !== chosen.tag)
        fail(`inventory row ${chosen.row} tag is '${inventory.tag}', expected '${chosen.tag}'`);
      if (inventory.cls !== chosen.cls)
        fail(`inventory row ${chosen.row} cls is '${inventory.cls}', expected '${chosen.cls}'`);
    }
    const moved = `${chosen.folder}/${chosen.base}.component.ts`;
    if (!chosen.oldFiles.some((p) => exists(p)) && !exists(moved))
      fail(`contract: ${chosen.cls} exists neither at ${chosen.oldFiles[0]} nor at ${moved}`);
  }
  const excluded = parseRoadmapRow(101);
  if (!excluded || excluded.status !== 'excluded')
    fail('roadmap row 101 must stay excluded (graph editor)');
  for (const row of [102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 115]) {
    const parsed = parseRoadmapRow(row);
    if (!parsed || !VALID_STATUS.test(parsed.status))
      fail(`roadmap row ${row} has invalid status '${parsed ? parsed.status : 'missing'}'`);
    else if (parsed.status === STATUS)
      fail(`roadmap row ${row} must not be assigned to this spec`);
  }
}

function checkContract() {
  for (const chosen of CHOSEN) {
    for (const old of chosen.oldFiles) {
      if (exists(old)) fail(`contract: ${chosen.cls} still sits at the flat path ${old}`);
    }
    const file = `${chosen.folder}/${chosen.base}.component.ts`;
    if (!exists(file)) {
      fail(`contract: ${chosen.cls} has no ${file}`);
      continue;
    }
    const base = file.replace(/\.component\.ts$/, '');
    const required = [
      `${base}.component.html`,
      `${base}.component.scss`,
      path.join(chosen.folder, 'theme.ts'),
      `${base}.component.spec.ts`,
      path.join(chosen.folder, 'README.md'),
    ];
    for (const p of required) if (!exists(p)) fail(`contract: ${chosen.cls} lacks ${p}`);

    const readme = path.join(chosen.folder, 'README.md');
    if (exists(readme)) {
      const text = read(readme);
      if (!/Consumer API/i.test(text))
        fail(`contract: ${chosen.cls} README has no Consumer API section`);
      if (!/Gotchas/i.test(text)) fail(`contract: ${chosen.cls} README has no Gotchas section`);
    }

    const text = read(file);
    const theme = path.join(chosen.folder, 'theme.ts');
    const themeText = exists(theme) ? read(theme) : '';
    if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
      fail(`contract: ${chosen.cls} keeps an inline template or styles`);
    if (!/templateUrl\s*:/.test(text) || !/styleUrl\s*:/.test(text))
      fail(`contract: ${chosen.cls} no longer renders through templateUrl/styleUrl`);
    if (!text.includes('@Dynamic')) fail(`contract: ${chosen.cls} lacks @Dynamic()`);
    if (!text.includes('implements IDecafComponent'))
      fail(`contract: ${chosen.cls} lacks IDecafComponent`);
    if (!text.includes('enableDarkMode'))
      fail(`contract: ${chosen.cls} lacks the enableDarkMode input`);
    if (!text.includes(chosen.uidPrefix))
      fail(`contract: ${chosen.cls} lacks the ${chosen.uidPrefix} uid default`);
    if (!text.includes(chosen.tag)) fail(`contract: ${chosen.cls} lost its selector`);
    if (!text.includes('elementClass')) fail(`contract: ${chosen.cls} lacks elementClass`);
    if (!/theme\.root|\.root\b/.test(text))
      fail(`contract: ${chosen.cls} has no root slot reference in the component`);
    if (!text.includes('AngularEngineKeys.DARK_PALETTE_CLASS'))
      fail(`contract: ${chosen.cls} lacks the dark-palette class toggle`);
    if (!text.includes('untracked')) fail(`contract: ${chosen.cls} lacks the untracked dark effect`);
    if (!text.includes('NgxMediaService')) fail(`contract: ${chosen.cls} lacks NgxMediaService`);
    for (const needle of chosen.requiredTs)
      if (!text.includes(needle)) fail(`contract: ${chosen.cls} lacks '${needle}' in the component`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${chosen.cls} imports src/lib relatively`);

    const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
    for (const needle of chosen.requiredHtml)
      if (!html.includes(needle)) fail(`contract: ${chosen.cls} html lacks '${needle}'`);
    for (const slot of chosen.slots) {
      if (slot === 'root') continue;
      if (!new RegExp(`\\btheme\\.${slot}\\b`).test(html))
        fail(`contract: ${chosen.cls} template does not bind theme.${slot}`);
    }

    const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
    if (!/^\s*@use\s+['"]\.\.\/genui-palette['"];/.test(scss))
      fail(`contract: ${chosen.cls} does not start with @use ../genui-palette`);
    if (!/genui-palette\.dark-palette/.test(scss))
      fail(`contract: ${chosen.cls} does not compile genui-palette.dark-palette`);
    for (const needle of chosen.requiredScss)
      if (!scss.includes(needle)) fail(`contract: ${chosen.cls} scss lacks '${needle}'`);
    if (chosen.cls === 'GenuiPlotComponent') checkPlotPalette(text, scss);

    if (exists(theme)) {
      if (!themeText.includes(chosen.themeInterface))
        fail(`contract: theme.ts lacks ${chosen.themeInterface}`);
      if (!themeText.includes(chosen.themeConst))
        fail(`contract: theme.ts lacks ${chosen.themeConst}`);
      for (const slot of chosen.slots) {
        if (!new RegExp(`\\b${slot}\\s*:`).test(themeText))
          fail(`contract: theme.ts lacks the '${slot}' slot`);
        const hook = chosen.hooks[slot];
        if (!hook) fail(`contract: ${chosen.cls} has no hook for slot '${slot}'`);
        else if (!themeText.includes(hook))
          fail(`contract: theme.ts lacks the '${hook}' hook value`);
      }
    }

    const own = [text, html, scss];
    if (exists(theme)) own.push(themeText);
    const literals = offPalette(own.join('\n'));
    if (literals.length)
      fail(`contract: ${chosen.cls} carries off-palette colour ${literals.join(',')}`);

    const spec = `${base}.component.spec.ts`;
    if (exists(spec)) {
      const specText = read(spec);
      if (chosen.specStylesheet && !specText.includes(chosen.specStylesheet))
        fail(`contract: ${spec} does not read the moved stylesheet path`);
      if (!specText.includes(chosen.themeConst))
        fail(`contract: ${spec} does not assert the ${chosen.themeConst} slots`);
      if (!specText.includes('NgxMediaService'))
        fail(`contract: ${spec} does not prove the dark palette reaction`);
      for (const needle of chosen.requiredSpec)
        if (!specText.includes(needle))
          fail(`contract: ${spec} lacks '${needle}'`);
    } else {
      fail(`contract: ${chosen.cls} has no ${spec}`);
    }

    const story = findStory(chosen);
    if (!story) fail(`contract: ${chosen.cls} has no story`);
    else {
      if (!dark(story.text)) fail(`contract: ${chosen.cls} story has no dark-mode entry`);
      if (!story.text.includes('play:')) fail(`contract: ${chosen.cls} story has no play function`);
      if (
        chosen.requireDefaultPlay &&
        !/export const Default[\s\S]{0,700}?play\s*:/.test(story.text)
      )
        fail(`contract: ${chosen.cls} story has no Default play`);
    }
    const storySpec = story ? story.path.replace(/\.stories\.ts$/, '.stories.spec.ts') : null;
    if (storySpec && !exists(storySpec))
      fail(`contract: ${chosen.cls} story has no ${storySpec}`);
    else if (storySpec && !read(storySpec).includes('play'))
      fail(`contract: ${chosen.cls} story spec does not pin the Default play`);
  }

  for (const wire of WIRING) {
    if (!exists(wire.path)) {
      fail(`contract: wiring file ${wire.path} is missing`);
      continue;
    }
    const text = read(wire.path);
    if (!text.includes(wire.mermaid))
      fail(`contract: ${wire.path} does not import the mermaid from its folder`);
    if (text.includes(wire.oldMermaid))
      fail(`contract: ${wire.path} still imports the mermaid from engines/`);
    if (!text.includes(wire.plot))
      fail(`contract: ${wire.path} does not import the plot from its folder`);
    if (text.includes(wire.oldPlot))
      fail(`contract: ${wire.path} still imports the plot from engines/`);
  }
  if (exists(PALETTE_SPEC)) {
    const text = read(PALETTE_SPEC);
    for (const item of PALETTE_IMPORTS) {
      if (!text.includes(`'./${item.base}/${item.base}.component'`))
        fail(`contract: ${PALETTE_SPEC} does not import ${item.cls} from its folder`);
      if (text.includes(`'./engines/${item.base}.component'`))
        fail(`contract: ${PALETTE_SPEC} still imports ${item.cls} from engines/`);
      if (!text.includes(`['${item.cls}', ${item.cls}]`))
        fail(`contract: ${PALETTE_SPEC} does not list ${item.cls} in its component table`);
    }
  } else {
    fail(`contract: ${PALETTE_SPEC} is missing`);
  }
  const modulePath = 'src/gen-ui/genui.module.ts';
  if (exists(modulePath)) {
    const text = read(modulePath);
    if (text.includes('genui-mermaid') || text.includes('genui-plot'))
      fail(`contract: ${modulePath} must not add the mermaid or plot component`);
  }

  const entryReadme = 'src/gen-ui/README.md';
  if (!exists(entryReadme)) {
    fail(`contract: ${entryReadme} is missing`);
  } else {
    const text = read(entryReadme);
    for (const chosen of CHOSEN) {
      if (!text.includes(chosen.cls))
        fail(`contract: ${entryReadme} does not name ${chosen.cls}`);
      if (!text.includes(`components/${chosen.base}/`))
        fail(`contract: ${entryReadme} does not name the components/${chosen.base}/ folder`);
    }
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-genui-mermaid-plot-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
