#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract
 * @description Mechanical gate for the gen-ui action-provenance and block contract slice and its
 * shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 117 and 118 are assigned to this spec in both
 * the shared roadmap and its inventory, and that each component still exists in its folder. `--contract`
 * validates that `GenuiActionProvenanceComponent` and `GenuiBlockComponent` satisfy the component
 * contract; it is expected to fail before the implementation and to pass at the reviewed HEAD. No
 * screenshot is produced or inspected (`POLICY.md`, 2026-12-16); a story with its closing dark-mode
 * entry and a Default play is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-genui-action-provenance-block';
const STATUS = `in spec ${SPEC}`;
const VALID_STATUS = /^(ported|pending|excluded|in spec [\w-]+|done [0-9a-f]{7,40})$/;
const CHOSEN = [
  {
    row: 117,
    cls: 'GenuiActionProvenanceComponent',
    tag: 'ngx-decaf-genui-action-provenance',
    base: 'genui-action-provenance',
    folder: 'src/gen-ui/components/genui-action-provenance',
    uidPrefix: 'dcf-genui-action-provenance-',
    themeInterface: 'IGenuiActionProvenanceTheme',
    themeConst: 'genuiActionProvenanceTheme',
    slots: ['root', 'dot', 'label', 'name', 'status', 'details', 'json', 'empty', 'summary'],
    hooks: {
      root: 'genui-provenance',
      dot: 'genui-provenance__dot',
      label: 'genui-provenance__label',
      name: 'genui-provenance__name',
      status: 'genui-provenance__status',
      details: 'genui-provenance__details',
      json: 'genui-provenance__json',
      empty: 'genui-provenance__empty',
      summary: 'genui-provenance__summary',
    },
    requiredHtml: [
      'role="status"',
      '[attr.data-status]',
      '[attr.aria-label]="title"',
      'statusLabel()',
      'details()',
      'payloadLabel',
      'emptyLabel',
      'aria-hidden',
      'elementClass()',
    ],
    requiredTs: [
      'GenuiActionService',
      'JSON.stringify',
      'slice(0, 157)',
      'provenance.pending',
      'provenance.failed',
      'provenance.sent',
      'provenance.title',
      'block.actionName',
      'block.payload',
      'block.noPayload',
      'statusLabel',
      'details',
      'ngx-decaf-genui-action-provenance',
    ],
    // The status fill moved to `ngx-decaf-badge` (owner request: no duplicated UI), so the three
    // `--dcf-color-*` literals left the stylesheet; the badge theme owns status colour now.
    requiredScss: [
      'display: flex',
      'flex-wrap: wrap',
      'border-radius',
      'max-height: 10rem',
    ],
    requiredSpec: [
      'NgxRenderingEngine',
      'ngx-decaf-genui-action-provenance',
      'NgxMediaService',
      'elementClass',
      'dcf-genui-action-provenance-',
    ],
    requireDefaultPlay: true,
  },
  {
    row: 118,
    cls: 'GenuiBlockComponent',
    tag: 'ngx-decaf-genui-block',
    base: 'genui-block',
    folder: 'src/gen-ui/components/genui-block',
    uidPrefix: 'dcf-genui-block-',
    themeInterface: 'IGenuiBlockTheme',
    themeConst: 'genuiBlockTheme',
    slots: ['root', 'header', 'badge', 'title', 'items', 'panelHint'],
    hooks: {
      root: 'genui-block',
      header: 'genui-block__header',
      badge: 'genui-block__badge',
      title: 'genui-block__title',
      items: 'genui-block__items',
      panelHint: 'genui-block__panel-hint',
    },
    requiredHtml: [
      'data-genui-block',
      'data-genui-spec',
      'elementClass()',
      'spec().title',
      'panel.badge',
      'spec().panel',
      'block.panelFallback',
      'spec().gap ?? 16',
      'ngx-decaf-genui-node',
      'ngx-decaf-genui-action-provenance',
    ],
    requiredTs: [
      'collectSecretIds',
      'loadBlockState',
      'saveBlockState',
      'GenuiBlockState',
      'configuredKey',
      'stateKey',
      'persist',
      'relay',
      'ngx-decaf-genui-block',
    ],
    requiredScss: [
      'display: flex',
      'flex-direction: column',
      'border:',
      'border-radius',
      '--decaf-surface-color',
      '--decaf-border-color',
      '--decaf-accent-color',
      '--decaf-muted-color',
    ],
    requiredSpec: [
      'NgxRenderingEngine',
      'ngx-decaf-genui-block',
      'NgxMediaService',
      'elementClass',
      'dcf-genui-block-',
      'panelHint',
    ],
    requireDefaultPlay: true,
  },
];
const INDEX = 'src/gen-ui/index.ts';
const MODULE = 'src/gen-ui/genui.module.ts';
const PALETTE_SPEC = 'src/gen-ui/components/genui-palette.spec.ts';
const ENTRY_README = 'src/gen-ui/README.md';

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

function dark(text) {
  return /name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(text) || text.includes('DarkMode');
}

function findStory(chosen) {
  const exact = `src/stories/gen-ui/${chosen.base}.stories.ts`;
  if (exists(exact)) return { path: exact, text: read(exact) };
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
        fail(`inventory row ${chosen.row} cls is '${inventory.cls}', expected ${chosen.cls}`);
    }
    const file = `${chosen.folder}/${chosen.base}.component.ts`;
    if (!exists(file)) fail(`contract: ${chosen.cls} exists neither at the flat path nor at ${file}`);
  }
  const excluded = parseRoadmapRow(101);
  if (!excluded || excluded.status !== 'excluded')
    fail('roadmap row 101 must stay excluded (graph editor)');
  // Row 119 was removed on 2026-12-16: it is assigned to
  // entry-component-contract-port-genui-fence-node, the next gen-ui slice.
  const outside = [102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116];
  for (const row of outside) {
    const parsed = parseRoadmapRow(row);
    if (!parsed || !VALID_STATUS.test(parsed.status))
      fail(`roadmap row ${row} has invalid status '${parsed ? parsed.status : 'missing'}'`);
    else if (parsed.status === STATUS) fail(`roadmap row ${row} must not be assigned to this spec`);
  }
}

function checkContract() {
  for (const chosen of CHOSEN) {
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
    if (/styleUrls\s*:/.test(text))
      fail(`contract: ${chosen.cls} still declares styleUrls (use styleUrl)`);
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
    if (/ChangeDetectionStrategy/.test(text) || /changeDetection\s*:/.test(text))
      fail(`contract: ${chosen.cls} adds a change-detection strategy (POLICY)`);
    for (const needle of chosen.requiredTs)
      if (!text.includes(needle)) fail(`contract: ${chosen.cls} lacks '${needle}' in the component`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${chosen.cls} imports src/lib relatively`);

    const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
    for (const needle of chosen.requiredHtml)
      if (!html.includes(needle)) fail(`contract: ${chosen.cls} html lacks '${needle}'`);
    if (!html.includes('elementClass()'))
      fail(`contract: ${chosen.cls} template does not bind elementClass()`);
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

    if (exists(theme)) {
      if (!themeText.includes(chosen.themeInterface))
        fail(`contract: theme.ts lacks ${chosen.themeInterface}`);
      if (!themeText.includes(chosen.themeConst))
        fail(`contract: theme.ts lacks ${chosen.themeConst}`);
      if (!/as const satisfies/.test(themeText))
        fail(`contract: ${chosen.cls} theme.ts lacks 'as const satisfies'`);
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
      if (!specText.includes(chosen.themeConst))
        fail(`contract: ${spec} does not assert the ${chosen.themeConst} slots`);
      if (!specText.includes('NgxMediaService'))
        fail(`contract: ${spec} does not prove the dark palette reaction`);
      for (const needle of chosen.requiredSpec)
        if (!specText.includes(needle)) fail(`contract: ${spec} lacks '${needle}'`);
    } else {
      fail(`contract: ${chosen.cls} has no ${spec}`);
    }

    const story = findStory(chosen);
    if (!story) fail(`contract: ${chosen.cls} has no dedicated story`);
    else {
      if (!dark(story.text)) fail(`contract: ${chosen.cls} story has no dark-mode entry`);
      if (!story.text.includes('play:')) fail(`contract: ${chosen.cls} story has no play function`);
      if (
        chosen.requireDefaultPlay &&
        !/export const Default[\s\S]{0,1200}?play\s*:/.test(story.text)
      )
        fail(`contract: ${chosen.cls} story has no Default play`);
    }
    const storySpec = story ? story.path.replace(/\.stories\.ts$/, '.stories.spec.ts') : null;
    if (storySpec && !exists(storySpec))
      fail(`contract: ${chosen.cls} story has no ${storySpec}`);
    else if (storySpec && !read(storySpec).includes('play'))
      fail(`contract: ${chosen.cls} story spec does not pin the Default play`);
  }

  if (!exists(INDEX)) {
    fail(`contract: ${INDEX} is missing`);
  } else {
    const text = read(INDEX);
    for (const chosen of CHOSEN) {
      if (!text.includes(`from './components/${chosen.base}/${chosen.base}.component'`))
        fail(`contract: ${INDEX} does not export ${chosen.cls} from its folder`);
    }
  }
  if (!exists(MODULE)) {
    fail(`contract: ${MODULE} is missing`);
  } else {
    const text = read(MODULE);
    for (const chosen of CHOSEN) {
      if (!text.includes(`from './components/${chosen.base}/${chosen.base}.component'`))
        fail(`contract: ${MODULE} does not import ${chosen.cls} from its folder`);
      if (!text.includes(chosen.cls))
        fail(`contract: ${MODULE} does not list ${chosen.cls}`);
    }
  }
  if (exists(PALETTE_SPEC)) {
    const text = read(PALETTE_SPEC);
    for (const chosen of CHOSEN) {
      if (!text.includes(`'./${chosen.base}/${chosen.base}.component'`))
        fail(`contract: ${PALETTE_SPEC} does not import ${chosen.cls} from its folder`);
      if (!text.includes(`['${chosen.cls}', ${chosen.cls}]`))
        fail(`contract: ${PALETTE_SPEC} does not list ${chosen.cls} in its component table`);
    }
  } else {
    fail(`contract: ${PALETTE_SPEC} is missing`);
  }

  if (!exists(ENTRY_README)) {
    fail(`contract: ${ENTRY_README} is missing`);
  } else {
    const text = read(ENTRY_README);
    for (const chosen of CHOSEN) {
      if (!text.includes(chosen.cls))
        fail(`contract: ${ENTRY_README} does not name ${chosen.cls}`);
      if (!text.includes(`components/${chosen.base}/`))
        fail(`contract: ${ENTRY_README} does not name the components/${chosen.base}/ folder`);
    }
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-genui-action-provenance-block-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
