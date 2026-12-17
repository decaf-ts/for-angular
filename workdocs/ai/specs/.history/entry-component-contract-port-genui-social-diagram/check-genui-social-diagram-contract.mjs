#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-genui-social-diagram/check-genui-social-diagram-contract
 * @description Mechanical gate for the gen-ui social post and diagram contract slice and its
 * shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 104 and 110 are assigned to this spec in both
 * the shared roadmap and its inventory, and that each component still exists somewhere. `--contract`
 * validates that `GenuiSocialPostComponent` and `GenuiDiagramComponent` satisfy the component
 * contract; it is expected to fail before the implementation and to pass at the reviewed HEAD. No
 * screenshot is produced or inspected (`POLICY.md`, 2026-12-16); a story with its closing
 * dark-mode entry is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-genui-social-diagram';
const STATUS = `in spec ${SPEC}`;
const VALID_STATUS = /^(ported|pending|excluded|in spec [\w-]+|done [0-9a-f]{7,40})$/;
const CHOSEN = [
  {
    row: 104,
    cls: 'GenuiSocialPostComponent',
    tag: 'ngx-decaf-genui-social-post',
    base: 'genui-social-post',
    oldDir: 'src/gen-ui/components/renderers',
    old: 'src/gen-ui/components/renderers/genui-social-post.component.ts',
    folder: 'src/gen-ui/components/genui-social-post',
    uidPrefix: 'dcf-genui-social-post-',
    themeInterface: 'IGenuiSocialPostTheme',
    themeConst: 'genuiSocialPostTheme',
    slots: [
      'root',
      'rootX',
      'rootLinkedIn',
      'xPost',
      'xGutter',
      'avatar',
      'threadLine',
      'xBody',
      'xHeader',
      'xName',
      'verified',
      'xMeta',
      'xText',
      'media',
      'xMedia',
      'xQuote',
      'xQuoteText',
      'xFooter',
      'counter',
      'counterTrack',
      'counterFill',
      'counterText',
      'summary',
      'liWrap',
      'liHeader',
      'liAuthor',
      'liName',
      'liHeadline',
      'liMeta',
      'globe',
      'liText',
      'liInline',
      'seeMore',
      'liMedia',
      'liActions',
      'foldBar',
      'foldNote',
      'deviceSwitch',
      'entity',
    ],
    hooks: [
      'genui-social',
      'genui-social--x',
      'genui-social--li',
      'genui-social__x-post',
      'genui-social__x-gutter',
      'genui-social__avatar',
      'genui-social__thread-line',
      'genui-social__x-body',
      'genui-social__x-header',
      'genui-social__x-name',
      'genui-social__verified',
      'genui-social__x-meta',
      'genui-social__x-text',
      'genui-social__media',
      'genui-social__x-media',
      'genui-social__x-quote',
      'genui-social__x-quote-text',
      'genui-social__x-footer',
      'genui-social__counter',
      'genui-social__counter-track',
      'genui-social__counter-fill',
      'genui-social__counter-text',
      'genui-social__summary',
      'genui-social__li-wrap',
      'genui-social__li-header',
      'genui-social__li-author',
      'genui-social__li-name',
      'genui-social__li-headline',
      'genui-social__li-meta',
      'genui-social__globe',
      'genui-social__li-text',
      'genui-social__li-inline',
      'genui-social__see-more',
      'genui-social__li-media',
      'genui-social__li-actions',
      'genui-social__fold-bar',
      'genui-social__fold-note',
      'genui-social__device-switch',
      'genui-social__entity',
    ],
    dataHooks: [
      'data-genui-x-post',
      'data-genui-linkedin-post',
      'data-thread',
      'data-count',
      'data-level',
      'data-valid',
      'data-device',
      'data-truncated',
      'data-url',
    ],
    tokenProbe: 'var(--dsw-static-',
    tokenShape: /var\(\s*--dsw-static-[a-z0-9-]+\s*,\s*var\(\s*--dcf-color-[a-z0-9-]+\s*\)\s*\)/,
    paletteImport: `'./genui-social-post/genui-social-post.component'`,
    paletteOld: `'./renderers/genui-social-post.component'`,
  },
  {
    row: 110,
    cls: 'GenuiDiagramComponent',
    tag: 'ngx-decaf-genui-diagram',
    base: 'genui-diagram',
    oldDir: 'src/gen-ui/components/engines',
    old: 'src/gen-ui/components/engines/genui-diagram.component.ts',
    folder: 'src/gen-ui/components/genui-diagram',
    uidPrefix: 'dcf-genui-diagram-',
    themeInterface: 'IGenuiDiagramTheme',
    themeConst: 'genuiDiagramTheme',
    slots: ['root', 'title', 'empty', 'zone', 'edge', 'edgeLabel', 'node', 'label', 'sub', 'tag'],
    hooks: [
      'genui-diagram',
      'genui-diagram__title',
      'genui-empty',
      'genui-diagram__zone',
      'genui-diagram__edge',
      'genui-diagram__edge-label',
      'genui-diagram__node',
      'genui-diagram__label',
      'genui-diagram__sub',
      'genui-diagram__tag',
    ],
    dataHooks: ['data-variant', 'data-kind', 'data-type'],
    tokenProbe: 'var(--dcf-color-',
    tokenShape: null,
    paletteImport: `'./genui-diagram/genui-diagram.component'`,
    paletteOld: null,
  },
];
const WIRING = [
  {
    path: 'src/gen-ui/index.ts',
    social: `from './components/genui-social-post/genui-social-post.component'`,
    diagram: `from './components/genui-diagram/genui-diagram.component'`,
    oldSocial: `from './components/renderers/genui-social-post.component'`,
    oldDiagram: `from './components/engines/genui-diagram.component'`,
  },
  {
    path: 'src/gen-ui/genui.module.ts',
    social: `'./components/genui-social-post/genui-social-post.component'`,
    diagram: null,
    oldSocial: `'./components/renderers/genui-social-post.component'`,
    oldDiagram: null,
  },
  {
    path: 'src/gen-ui/components/genui-node/genui-node.component.ts',
    social: `'../genui-social-post/genui-social-post.component'`,
    diagram: `'../genui-diagram/genui-diagram.component'`,
    oldSocial: `'../renderers/genui-social-post.component'`,
    oldDiagram: `'../engines/genui-diagram.component'`,
  },
  {
    path: 'src/gen-ui/components/genui-palette.spec.ts',
    social: `'./genui-social-post/genui-social-post.component'`,
    diagram: `'./genui-diagram/genui-diagram.component'`,
    oldSocial: `'./renderers/genui-social-post.component'`,
    oldDiagram: null,
  },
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
        fail(`inventory row ${chosen.row} tag is '${inventory.tag}', expected ${chosen.tag}`);
      if (inventory.cls !== chosen.cls)
        fail(`inventory row ${chosen.row} cls is '${inventory.cls}', expected ${chosen.cls}`);
    }
    const moved = `${chosen.folder}/${chosen.base}.component.ts`;
    if (!exists(chosen.old) && !exists(moved))
      fail(`contract: ${chosen.cls} exists neither at ${chosen.old} nor at ${moved}`);
  }
  const excluded = parseRoadmapRow(101);
  if (!excluded || excluded.status !== 'excluded')
    fail('roadmap row 101 must stay excluded (graph editor)');
  for (const row of [102, 103, 105, 106, 107, 108, 109]) {
    const parsed = parseRoadmapRow(row);
    if (!parsed || !VALID_STATUS.test(parsed.status))
      fail(`roadmap row ${row} has invalid status '${parsed ? parsed.status : 'missing'}'`);
    else if (parsed.status === STATUS)
      fail(`roadmap row ${row} must not be assigned to this spec`);
  }
}

function checkContract() {
  for (const chosen of CHOSEN) {
    const file = `${chosen.folder}/${chosen.base}.component.ts`;
    if (exists(chosen.old)) fail(`contract: ${chosen.cls} still sits at the flat path ${chosen.old}`);
    for (const ext of ['html', 'scss', 'spec.ts']) {
      const old = `${chosen.oldDir}/${chosen.base}.component.${ext}`;
      if (exists(old)) fail(`contract: ${chosen.cls} keeps the flat file ${old}`);
    }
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
    if (!text.includes('AngularEngineKeys.DARK_PALETTE_CLASS'))
      fail(`contract: ${chosen.cls} lacks the dark-palette class toggle`);
    if (!text.includes('untracked')) fail(`contract: ${chosen.cls} lacks the untracked dark effect`);
    if (!text.includes('NgxMediaService')) fail(`contract: ${chosen.cls} lacks NgxMediaService`);
    if (![text, themeText].join('\n').includes(chosen.tokenProbe))
      fail(`contract: ${chosen.cls} carries no ${chosen.tokenProbe} palette token chain`);
    if (chosen.tokenShape && !chosen.tokenShape.test([text, themeText].join('\n')))
      fail(`contract: ${chosen.cls} lacks the var(--dsw-static-*, var(--dcf-color-*)) token shape`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${chosen.cls} imports src/lib relatively`);

    const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
    for (const hook of chosen.dataHooks)
      if (!html.includes(hook)) fail(`contract: ${chosen.cls} lost the '${hook}' data hook`);
    for (const hook of chosen.hooks)
      if (!html.includes(hook)) fail(`contract: ${chosen.cls} lost the '${hook}' class hook in its template`);

    const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
    if (!/^\s*@use\s+['"]\.\.\/genui-palette['"];/.test(scss))
      fail(`contract: ${chosen.cls} does not start with @use ../genui-palette`);
    if (!/genui-palette\.dark-palette/.test(scss))
      fail(`contract: ${chosen.cls} does not compile genui-palette.dark-palette`);

    if (exists(theme)) {
      if (!themeText.includes(chosen.themeInterface))
        fail(`contract: theme.ts lacks ${chosen.themeInterface}`);
      if (!themeText.includes(chosen.themeConst))
        fail(`contract: theme.ts lacks ${chosen.themeConst}`);
      for (const slot of chosen.slots) {
        if (!new RegExp(`\\b${slot}\\s*:`).test(themeText))
          fail(`contract: theme.ts lacks the '${slot}' slot`);
      }
      for (const hook of chosen.hooks)
        if (!themeText.includes(hook)) fail(`contract: theme.ts lacks the '${hook}' hook value`);
    }

    const own = [text, html, scss];
    if (exists(theme)) own.push(themeText);
    const literals = offPalette(own.join('\n'));
    if (literals.length)
      fail(`contract: ${chosen.cls} carries off-palette colour ${literals.join(',')}`);

    const spec = `${base}.component.spec.ts`;
    if (exists(spec)) {
      const specText = read(spec);
      if (!specText.includes(`${chosen.folder}/${chosen.base}.component.scss`))
        fail(`contract: ${spec} does not read the moved stylesheet path`);
      if (!specText.includes(chosen.themeConst))
        fail(`contract: ${spec} does not assert the ${chosen.themeConst} slots`);
    } else {
      fail(`contract: ${chosen.cls} has no ${spec}`);
    }

    const story = findStory(chosen);
    if (!story) fail(`contract: ${chosen.cls} has no story`);
    else {
      if (!dark(story.text)) fail(`contract: ${chosen.cls} story has no dark-mode entry`);
      if (!story.text.includes('play:')) fail(`contract: ${chosen.cls} story has no play function`);
    }
    const storySpec = story ? story.path.replace(/\.stories\.ts$/, '.stories.spec.ts') : null;
    if (storySpec && !exists(storySpec))
      fail(`contract: ${chosen.cls} story has no ${storySpec}`);
  }

  for (const wire of WIRING) {
    if (!exists(wire.path)) {
      fail(`contract: wiring file ${wire.path} is missing`);
      continue;
    }
    const text = read(wire.path);
    if (!text.includes(wire.social))
      fail(`contract: ${wire.path} does not import the social post from its folder`);
    if (text.includes(wire.oldSocial))
      fail(`contract: ${wire.path} still imports the social post from renderers/`);
    if (wire.diagram !== null) {
      if (!text.includes(wire.diagram))
        fail(`contract: ${wire.path} does not import the diagram from its folder`);
      if (wire.oldDiagram !== null && text.includes(wire.oldDiagram))
        fail(`contract: ${wire.path} still imports the diagram from engines/`);
    }
  }
  const palette = 'src/gen-ui/components/genui-palette.spec.ts';
  if (exists(palette)) {
    const text = read(palette);
    for (const chosen of CHOSEN) {
      if (!text.includes(chosen.paletteImport))
        fail(`contract: ${palette} does not import ${chosen.cls} from its folder`);
      if (chosen.paletteOld !== null && text.includes(chosen.paletteOld))
        fail(`contract: ${palette} still imports ${chosen.cls} from the old path`);
      if (!text.includes(`['${chosen.cls}', ${chosen.cls}]`))
        fail(`contract: ${palette} does not list ${chosen.cls} in its component table`);
    }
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
    console.error(`\ncheck-genui-social-diagram-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
