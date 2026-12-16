#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/check-genui-panel-dock-contract
 * @description Mechanical gate for the gen-ui panel-dock contract slice and its shared-roadmap
 * state. Run from the repository root.
 * @summary Default mode validates that roadmap row 121 is assigned to this spec in both the shared
 * roadmap and its inventory, that the component still exists in its folder, that row 101 stays
 * excluded and that every other row keeps a valid status (the 20 rows restored on 2026-12-16 keep
 * their sibling assignment). `--contract` validates that `GenuiPanelDockComponent` satisfies the
 * component contract; it is expected to fail before the implementation and to pass at the reviewed
 * HEAD. It also pins the literal slot-to-hook mapping, the close-button/title/empty template
 * strings, and the sha256 of the four behavior-contract files the dock must leave unchanged. No
 * screenshot is produced or inspected (`POLICY.md`, 2026-12-16); the existing story set with its
 * closing dark-mode entry and plays is the visual contract.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-genui-panel-dock';
const STATUS = `in spec ${SPEC}`;
const VALID_STATUS = /^(ported|pending|excluded|in spec [\w-]+|done [0-9a-f]{7,40})$/;
const ROWS = 173;
const ROW = {
  row: 121,
  cls: 'GenuiPanelDockComponent',
  tag: 'ngx-decaf-genui-panel-dock',
  base: 'genui-panel-dock',
  folder: 'src/gen-ui/components/genui-panel-dock',
  uidPrefix: 'dcf-genui-panel-dock-',
  themeInterface: 'IGenuiPanelDockTheme',
  themeConst: 'genuiPanelDockTheme',
  slots: ['root', 'header', 'badge', 'title', 'close', 'body', 'empty'],
  hooks: {
    root: 'genui-panel',
    header: 'genui-panel__header',
    badge: 'genui-panel__badge',
    title: 'genui-panel__title',
    close: 'genui-panel__close',
    body: 'genui-panel__body',
    empty: 'genui-panel__empty',
  },
  requiredHtml: [
    'elementClass()',
    '[attr.aria-label]="title"',
    'theme.header',
    'theme.badge',
    'theme.title',
    'theme.close',
    'theme.body',
    'theme.empty',
    'panelSpec',
    'ngx-decaf-genui-block',
    '[context]="context()"',
    '(action)="action.emit($event)"',
    '(openLink)="openLink.emit($event)"',
    'type="button"',
    '[attr.aria-label]="closeLabel"',
    '(click)="close()"',
    '{{ spec()?.title ?? title }}',
    '@else',
  ],
  requiredTs: [
    'GenuiPanelService',
    'forSession(',
    'clear(',
    'closed',
    'ngx-decaf-genui-panel-dock',
    'panel.title',
    'panel.empty',
    'panel.close',
    'panel.badge',
  ],
  requiredScss: [
    '--decaf-border-color',
    '--decaf-surface-color',
    '--decaf-muted-color',
    '--dcf-color-secondary',
    '--dcf-color-secondary-shade',
    'display: flex',
    'flex-direction: column',
    'border-radius',
    'text-transform',
    'overflow: auto',
  ],
  requiredSpec: [
    'NgxRenderingEngine',
    'ngx-decaf-genui-panel-dock',
    'NgxMediaService',
    'elementClass',
    'dcf-genui-panel-dock-',
    'genuiPanelDockTheme',
  ],
  requireDefaultPlay: true,
};
const INDEX = 'src/gen-ui/index.ts';
const MODULE = 'src/gen-ui/genui.module.ts';
const PALETTE_SPEC = 'src/gen-ui/components/genui-palette.spec.ts';
const ENTRY_README = 'src/gen-ui/README.md';
// C2: the dock keeps the session store, panel merge, render context and i18n catalogs unchanged.
// The hashes are the reviewed-HEAD contract; a change here must re-prove the dock behavior.
const UNCHANGED = {
  'src/gen-ui/genui-panel.service.ts': '4f801001a75a904c0d37f8a87d4c5b72a5e885a5fb09b59c1a17c8cd7d42aef5',
  'src/gen-ui/panel.ts': 'efadc4af578423b7f74a4b24d67a9866316e6306de3d60b4fedffd1059de46e3',
  'src/gen-ui/render-context.ts': '0028b61c0c3f35f1b73b4222a5830bcdf041afb70a11fce17c43fd15fd8db558',
  'src/gen-ui/i18n/genui-i18n.ts': '9e0e5a6ee22e5cb99a059aae1a00edd1f7ece5b71bf1d4a22bdd0548467c8260',
};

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

function storyPath() {
  return `src/stories/gen-ui/${ROW.base}.stories.ts`;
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
  const roadmap = parseRoadmapRow(ROW.row);
  if (!roadmap) {
    fail(`roadmap has no row ${ROW.row}`);
  } else {
    if (roadmap.entry !== 'gen-ui')
      fail(`roadmap row ${ROW.row} is entry ${roadmap.entry}, expected gen-ui`);
    if (roadmap.cls !== ROW.cls)
      fail(`roadmap row ${ROW.row} is ${roadmap.cls}, expected ${ROW.cls}`);
    if (roadmap.tag !== ROW.tag) fail(`roadmap row ${ROW.row} is ${roadmap.tag}, expected ${ROW.tag}`);
    if (roadmap.status !== STATUS)
      fail(`roadmap row ${ROW.row} status is '${roadmap.status}', expected '${STATUS}'`);
    if (roadmap.spec !== SPEC) fail(`roadmap row ${ROW.row} spec is '${roadmap.spec}', expected this spec`);
  }
  const inventory = parseInventoryRow(ROW.row);
  if (!inventory) {
    fail(`inventory has no row ${ROW.row}`);
  } else {
    if (inventory.status !== STATUS)
      fail(`inventory row ${ROW.row} status is '${inventory.status}', expected '${STATUS}'`);
    if (inventory.tag !== ROW.tag) fail(`inventory row ${ROW.row} tag is '${inventory.tag}', expected ${ROW.tag}`);
    if (inventory.cls !== ROW.cls)
      fail(`inventory row ${ROW.row} cls is '${inventory.cls}', expected ${ROW.cls}`);
  }
  const file = `${ROW.folder}/${ROW.base}.component.ts`;
  if (!exists(file)) fail(`contract: ${ROW.cls} exists neither at the flat path nor at ${file}`);
  const excluded = parseRoadmapRow(101);
  if (!excluded || excluded.status !== 'excluded')
    fail('roadmap row 101 must stay excluded (graph editor)');
  for (let row = 1; row <= ROWS; row++) {
    if (row === ROW.row) continue;
    const parsed = parseRoadmapRow(row);
    if (!parsed || !VALID_STATUS.test(parsed.status))
      fail(`roadmap row ${row} has invalid status '${parsed ? parsed.status : 'missing'}'`);
    else if (parsed.status === STATUS) fail(`roadmap row ${row} must not be assigned to this spec`);
  }
}

function checkContract() {
  const file = `${ROW.folder}/${ROW.base}.component.ts`;
  if (!exists(file)) {
    fail(`contract: ${ROW.cls} has no ${file}`);
    return;
  }
  for (const [shared, expected] of Object.entries(UNCHANGED)) {
    if (!exists(shared)) {
      fail(`contract: ${ROW.cls} depends on ${shared}, which is missing`);
      continue;
    }
    const actual = createHash('sha256').update(read(shared)).digest('hex');
    if (actual !== expected) fail(`contract: ${ROW.cls} left ${shared} changed (C2 requires it unchanged)`);
  }
  const base = file.replace(/\.component\.ts$/, '');
  const required = [
    `${base}.component.html`,
    `${base}.component.scss`,
    path.join(ROW.folder, 'theme.ts'),
    `${base}.component.spec.ts`,
    path.join(ROW.folder, 'README.md'),
  ];
  for (const p of required) if (!exists(p)) fail(`contract: ${ROW.cls} lacks ${p}`);

  const readme = path.join(ROW.folder, 'README.md');
  if (exists(readme)) {
    const text = read(readme);
    if (!/Consumer API/i.test(text)) fail(`contract: ${ROW.cls} README has no Consumer API section`);
    if (!/Gotchas/i.test(text)) fail(`contract: ${ROW.cls} README has no Gotchas section`);
  }

  const text = read(file);
  const theme = path.join(ROW.folder, 'theme.ts');
  const themeText = exists(theme) ? read(theme) : '';
  if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
    fail(`contract: ${ROW.cls} keeps an inline template or styles`);
  if (/styleUrls\s*:/.test(text)) fail(`contract: ${ROW.cls} still declares styleUrls (use styleUrl)`);
  if (!/templateUrl\s*:/.test(text) || !/styleUrl\s*:/.test(text))
    fail(`contract: ${ROW.cls} no longer renders through templateUrl/styleUrl`);
  if (!text.includes('@Dynamic')) fail(`contract: ${ROW.cls} lacks @Dynamic()`);
  if (!text.includes('implements IDecafComponent')) fail(`contract: ${ROW.cls} lacks IDecafComponent`);
  if (!text.includes('enableDarkMode')) fail(`contract: ${ROW.cls} lacks the enableDarkMode input`);
  if (!text.includes(ROW.uidPrefix)) fail(`contract: ${ROW.cls} lacks the ${ROW.uidPrefix} uid default`);
  if (!text.includes(ROW.tag)) fail(`contract: ${ROW.cls} lost its selector`);
  if (!text.includes('elementClass')) fail(`contract: ${ROW.cls} lacks elementClass`);
  if (!/theme\.root|\.root\b/.test(text)) fail(`contract: ${ROW.cls} has no root slot reference in the component`);
  if (!text.includes('AngularEngineKeys.DARK_PALETTE_CLASS'))
    fail(`contract: ${ROW.cls} lacks the dark-palette class toggle`);
  if (!text.includes('untracked')) fail(`contract: ${ROW.cls} lacks the untracked dark effect`);
  if (!text.includes('NgxMediaService')) fail(`contract: ${ROW.cls} lacks NgxMediaService`);
  if (/ChangeDetectionStrategy/.test(text) || /changeDetection\s*:/.test(text))
    fail(`contract: ${ROW.cls} adds a change-detection strategy (POLICY)`);
  for (const needle of ROW.requiredTs)
    if (!text.includes(needle)) fail(`contract: ${ROW.cls} lacks '${needle}' in the component`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail(`contract: ${ROW.cls} imports src/lib relatively`);

  const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
  for (const needle of ROW.requiredHtml)
    if (!html.includes(needle)) fail(`contract: ${ROW.cls} html lacks '${needle}'`);
  if (!html.includes('elementClass()')) fail(`contract: ${ROW.cls} template does not bind elementClass()`);
  for (const slot of ROW.slots) {
    if (slot === 'root') continue;
    if (!new RegExp(`\\btheme\\.${slot}\\b`).test(html))
      fail(`contract: ${ROW.cls} template does not bind theme.${slot}`);
  }

  const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
  if (!/^\s*@use\s+['"]\.\.\/genui-palette['"];/.test(scss))
    fail(`contract: ${ROW.cls} does not start with @use ../genui-palette`);
  if (!/genui-palette\.dark-palette/.test(scss))
    fail(`contract: ${ROW.cls} does not compile genui-palette.dark-palette`);
  for (const needle of ROW.requiredScss)
    if (!scss.includes(needle)) fail(`contract: ${ROW.cls} scss lacks '${needle}'`);

  if (exists(theme)) {
    if (!themeText.includes(ROW.themeInterface)) fail(`contract: theme.ts lacks ${ROW.themeInterface}`);
    if (!themeText.includes(ROW.themeConst)) fail(`contract: theme.ts lacks ${ROW.themeConst}`);
    if (!/as const satisfies/.test(themeText)) fail(`contract: ${ROW.cls} theme.ts lacks 'as const satisfies'`);
    for (const slot of ROW.slots) {
      const hook = ROW.hooks[slot];
      if (!hook) {
        fail(`contract: ${ROW.cls} has no hook for slot '${slot}'`);
        continue;
      }
      if (!new RegExp(`\\b${slot}\\s*:\\s*['"]${hook}['"]`).test(themeText))
        fail(`contract: theme.ts does not map the '${slot}' slot to the '${hook}' hook`);
    }
  }

  const own = [text, html, scss];
  if (exists(theme)) own.push(themeText);
  const literals = offPalette(own.join('\n'));
  if (literals.length) fail(`contract: ${ROW.cls} carries off-palette colour ${literals.join(',')}`);

  const spec = `${base}.component.spec.ts`;
  if (exists(spec)) {
    const specText = read(spec);
    if (!specText.includes(ROW.themeConst))
      fail(`contract: ${spec} does not assert the ${ROW.themeConst} slots`);
    if (!specText.includes('NgxMediaService')) fail(`contract: ${spec} does not prove the dark palette reaction`);
    for (const needle of ROW.requiredSpec)
      if (!specText.includes(needle)) fail(`contract: ${spec} lacks '${needle}'`);
  } else {
    fail(`contract: ${ROW.cls} has no ${spec}`);
  }

  const story = storyPath();
  if (!exists(story)) {
    fail(`contract: ${ROW.cls} has no dedicated story at ${story}`);
  } else {
    const storyText = read(story);
    if (!dark(storyText)) fail(`contract: ${ROW.cls} story has no dark-mode entry`);
    if (!storyText.includes('play:')) fail(`contract: ${ROW.cls} story has no play function`);
    if (ROW.requireDefaultPlay && !/export const Default[\s\S]{0,1200}?play\s*:/.test(storyText))
      fail(`contract: ${ROW.cls} story has no Default play`);
  }
  const storySpec = story.replace(/\.stories\.ts$/, '.stories.spec.ts');
  if (!exists(storySpec)) fail(`contract: ${ROW.cls} story has no ${storySpec}`);
  else if (!read(storySpec).includes('play')) fail(`contract: ${ROW.cls} story spec does not pin the play functions`);

  if (!exists(INDEX)) {
    fail(`contract: ${INDEX} is missing`);
  } else if (!read(INDEX).includes(`from './components/${ROW.base}/${ROW.base}.component'`)) {
    fail(`contract: ${INDEX} does not export ${ROW.cls} from its folder`);
  }
  if (!exists(MODULE)) {
    fail(`contract: ${MODULE} is missing`);
  } else {
    const textModule = read(MODULE);
    if (!textModule.includes(`from './components/${ROW.base}/${ROW.base}.component'`))
      fail(`contract: ${MODULE} does not import ${ROW.cls} from its folder`);
    if (!textModule.includes(ROW.cls)) fail(`contract: ${MODULE} does not list ${ROW.cls}`);
  }
  if (exists(PALETTE_SPEC)) {
    const textPalette = read(PALETTE_SPEC);
    if (!textPalette.includes(`'./${ROW.base}/${ROW.base}.component'`))
      fail(`contract: ${PALETTE_SPEC} does not import ${ROW.cls} from its folder`);
    if (!textPalette.includes(`['${ROW.cls}', ${ROW.cls}]`))
      fail(`contract: ${PALETTE_SPEC} does not list ${ROW.cls} in its component table`);
  } else {
    fail(`contract: ${PALETTE_SPEC} is missing`);
  }

  if (!exists(ENTRY_README)) {
    fail(`contract: ${ENTRY_README} is missing`);
  } else {
    const textReadme = read(ENTRY_README);
    if (!textReadme.includes(ROW.cls)) fail(`contract: ${ENTRY_README} does not name ${ROW.cls}`);
    if (!textReadme.includes(`components/${ROW.base}/`))
      fail(`contract: ${ENTRY_README} does not name the components/${ROW.base}/ folder`);
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-genui-panel-dock-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-genui-panel-dock-contract: row 121 assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
