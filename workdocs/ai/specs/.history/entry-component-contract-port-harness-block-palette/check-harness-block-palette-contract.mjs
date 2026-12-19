#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract
 * @description Mechanical gate for the harness-ui block palette contract slice (roadmap row 80)
 * and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap row 80 is assigned to this spec in both the shared
 * roadmap and its inventory, and that rows 81 (`HarnessWorkflowCanvas`, its own spec) and 82
 * (`HarnessBoardPage`) stay outside this spec. `--contract` validates that `HarnessBlockPalette`
 * satisfies the repository component contract, that its consumers import it from the folder path
 * and select the stable testids, that the sibling workflow-canvas spec's implementer report (resolved
 * from `specs/features/<spec>/` first and `specs/.history/<spec>/` second) names the moved palette
 * folder path, and that its story keeps a dark-mode entry; it is expected to fail before the
 * implementation and to pass at the reviewed HEAD. No screenshot is produced or
 * inspected (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry is the visual
 * contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-block-palette';
const STATUS = `in spec ${SPEC}`;
const WORKFLOW = 'src/harness-ui/workflow';
const OLD = `${WORKFLOW}/harness-block-palette.component.ts`;
const OLD_SPEC = `${WORKFLOW}/harness-block-palette.component.spec.ts`;
const FOLDER = `${WORKFLOW}/harness-block-palette`;
const BASE = 'harness-block-palette';
const PUBLIC_API = 'src/harness-ui/public-api.ts';
const CANVAS_FLAT = `${WORKFLOW}/harness-workflow-canvas.component.ts`;
const CANVAS_MOVED = `${WORKFLOW}/harness-workflow-canvas/harness-workflow-canvas.component.ts`;
const CANVAS_STORY = 'src/stories/harness-ui/harness-workflow-canvas.stories.ts';
const CANVAS_PAGE_SPEC = 'src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts';
const CANVAS_SPEC = 'entry-component-contract-port-harness-workflow-canvas';
const ENTRY_README = 'src/harness-ui/README.md';
const STORY = 'src/stories/harness-ui/harness-block-palette.stories.ts';
const STORY_SPEC = 'src/stories/harness-ui/harness-block-palette.stories.spec.ts';

// Scalar theme slots: one per template element / visual role of the stylesheet.
const SLOTS = ['root', 'title', 'hint', 'list', 'label', 'plus', 'description', 'blockClass'];

// Keyed theme record: slot name, then every block class the template selects.
const RECORD = { itemClass: ['control', 'llm', 'deterministic'] };

// Palette entries rendered by BLOCK_PALETTE, in order.
const KINDS = ['trigger', 'llm', 'agent', 'human', 'command', 'branch', 'parallel', 'merge', 'notify'];

// Public members whose loss changes the component contract.
const MEMBERS = [
  'palette',
  'add',
  'className',
  'uid',
  'locale',
  'refreshing',
  'enableDarkMode',
  'elementClass',
  'NgxMediaService',
  'generateRandomValue',
  'untracked',
];

// Every translation key the palette renders (the per-kind label/description keys come from
// BLOCK_PALETTE; the class keys are built from 'harness.workflow.class.' + entry.class).
const I18N_KEYS = [
  'harness.workflow.palette.title',
  'harness.workflow.palette.hint',
  'harness.workflow.palette.add',
  ...KINDS.flatMap((kind) => [
    `harness.workflow.palette.${kind}.label`,
    `harness.workflow.palette.${kind}.description`,
  ]),
  'harness.workflow.class.control',
  'harness.workflow.class.llm',
  'harness.workflow.class.deterministic',
];

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
/**
 * Resolve a sibling spec artifact from either root it can live in: its active
 * `workdocs/ai/specs/features/<spec>/` folder, or the `workdocs/ai/specs/.history/<spec>/` archive
 * it moves to when its roadmap rows close. A gate written while the sibling was still active keeps
 * asserting the same file instead of reporting it missing (`POLICY.md`, "Archived gates").
 *
 * @param {string} spec - Sibling spec folder name.
 * @param {string} file - File inside that folder.
 * @returns {string|null} Repository-relative path, or `null` when neither root holds it.
 */
const specArtifact = (spec, file) =>
  [
    `workdocs/ai/specs/features/${spec}/${file}`,
    `workdocs/ai/specs/.history/${spec}/${file}`,
  ].find((candidate) => exists(candidate)) ?? null;
const CANVAS_REPORT = specArtifact(CANVAS_SPEC, 'REPORT.md');

function parseRoadmapRow(index) {
  for (const line of read(`${PARENT}/roadmap.md`).split('\n')) {
    const m = /^\|\s*(\d+)\s*\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|(.*)\|$/.exec(
      line
    );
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

function offPalette(text) {
  const hexes = [...text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
    .map((m) => m[0].toLowerCase())
    .filter((h) => !['#fff', '#ffffff', '#000', '#000000'].includes(h));
  const functional = [...text.matchAll(/(?:rgba?|hsla?)\(([^)]*)\)/g)]
    .map((m) => m[0])
    .filter((value) => {
      const numbers = (value.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number);
      return !(numbers.length === 3 && numbers.every((n) => n === 0 || n === 255));
    });
  const mixes = [...text.matchAll(/color-mix\(/g)].map((m) => m[0]);
  return [...new Set([...hexes, ...functional, ...mixes])];
}

function catalogValue(tree, key) {
  let node = tree;
  for (const part of key.split('.')) {
    if (!node || typeof node !== 'object' || !(part in node)) return undefined;
    node = node[part];
  }
  return node;
}

function checkRoadmapState() {
  const roadmap = parseRoadmapRow(80);
  if (!roadmap) {
    fail('roadmap has no row 80');
  } else {
    if (roadmap.cls !== 'HarnessBlockPalette')
      fail(`roadmap row 80 is ${roadmap.cls}, expected HarnessBlockPalette`);
    if (roadmap.tag !== 'ngx-decaf-harness-block-palette')
      fail(`roadmap row 80 is ${roadmap.tag}, expected ngx-decaf-harness-block-palette`);
    if (roadmap.status !== STATUS)
      fail(`roadmap row 80 status is '${roadmap.status}', expected '${STATUS}'`);
    if (roadmap.spec !== SPEC) fail(`roadmap row 80 spec is '${roadmap.spec}', expected this spec`);
  }
  const inventory = parseInventoryRow(80);
  if (!inventory) {
    fail('inventory has no row 80');
  } else {
    if (inventory.status !== STATUS)
      fail(`inventory row 80 status is '${inventory.status}', expected '${STATUS}'`);
    if (inventory.tag !== 'ngx-decaf-harness-block-palette')
      fail(`inventory row 80 tag is '${inventory.tag}', expected ngx-decaf-harness-block-palette`);
    if (inventory.cls !== 'HarnessBlockPalette')
      fail(`inventory row 80 cls is '${inventory.cls}', expected HarnessBlockPalette`);
  }
  for (const neighbour of [81, 82]) {
    const row = parseRoadmapRow(neighbour);
    if (!row) {
      fail(`roadmap has no row ${neighbour} (it must stay outside this spec)`);
      continue;
    }
    if (row.status.includes(SPEC) || row.spec === SPEC)
      fail(`roadmap row ${neighbour} is assigned to this spec; it must stay outside it`);
  }
  const moved = `${FOLDER}/${BASE}.component.ts`;
  if (!exists(OLD) && !exists(moved))
    fail(`contract: HarnessBlockPalette exists neither at ${OLD} nor at ${moved}`);
}

function checkCanvasImport() {
  // The canvas owns its own slice; this palette move keeps its palette import line valid in
  // whichever state the tree carries (flat before the canvas slice, moved after it).
  if (exists(CANVAS_FLAT)) {
    const text = read(CANVAS_FLAT);
    if (!text.includes(`from './harness-block-palette/harness-block-palette.component'`))
      fail(
        'contract: the flat HarnessWorkflowCanvas does not import the moved palette from its folder path'
      );
    if (text.includes(`from './harness-block-palette.component'`))
      fail('contract: the flat HarnessWorkflowCanvas still imports the flat palette path');
  } else if (exists(CANVAS_MOVED)) {
    const text = read(CANVAS_MOVED);
    if (!text.includes(`from '../harness-block-palette/harness-block-palette.component'`))
      fail(
        'contract: the moved HarnessWorkflowCanvas does not import the moved palette from its folder path'
      );
    if (text.includes(`from '../harness-block-palette.component'`))
      fail('contract: the moved HarnessWorkflowCanvas still imports the flat palette path');
  } else {
    fail(`contract: HarnessWorkflowCanvas exists neither at ${CANVAS_FLAT} nor at ${CANVAS_MOVED}`);
  }
}

function checkContract() {
  const file = `${FOLDER}/${BASE}.component.ts`;
  if (exists(OLD)) fail(`contract: HarnessBlockPalette still sits at the flat path ${OLD}`);
  if (exists(OLD_SPEC)) fail(`contract: the flat palette spec still exists at ${OLD_SPEC}`);
  if (!exists(file)) {
    fail(`contract: HarnessBlockPalette has no ${file}`);
    return;
  }
  const base = `${FOLDER}/${BASE}`;
  const required = [
    `${base}.component.html`,
    `${base}.component.scss`,
    `${FOLDER}/theme.ts`,
    `${base}.component.spec.ts`,
    `${FOLDER}/README.md`,
  ];
  for (const p of required) if (!exists(p)) fail(`contract: HarnessBlockPalette lacks ${p}`);

  const readmePath = `${FOLDER}/README.md`;
  if (exists(readmePath)) {
    const text = read(readmePath);
    if (!/Consumer API/i.test(text))
      fail('contract: the palette README has no Consumer API section');
    if (!/Gotchas/i.test(text)) fail('contract: the palette README has no Gotchas section');
    if (!/data-testid/i.test(text))
      fail('contract: the palette README does not document the data-testid contract');
    if (!/HarnessBlockPalette|ngx-decaf-harness-block-palette/.test(text))
      fail('contract: the palette README does not name the component');
  }

  const text = read(file);
  if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
    fail('contract: HarnessBlockPalette keeps an inline template or styles');
  if (/host\s*:\s*\{/.test(text))
    fail('contract: HarnessBlockPalette keeps host metadata; bind classes in the template');
  if (!text.includes('templateUrl')) fail('contract: HarnessBlockPalette lacks templateUrl');
  if (!text.includes('styleUrl')) fail('contract: HarnessBlockPalette lacks styleUrl');
  if (!text.includes('@Dynamic')) fail('contract: HarnessBlockPalette lacks @Dynamic()');
  if (!text.includes('implements IDecafComponent'))
    fail('contract: HarnessBlockPalette lacks IDecafComponent');
  if (!text.includes('ChangeDetectionStrategy.OnPush'))
    fail('contract: HarnessBlockPalette lost its existing OnPush strategy');
  if (!text.includes('ngx-decaf-harness-block-palette'))
    fail('contract: HarnessBlockPalette lost its selector');
  if (!text.includes('output<BlockKind>')) fail('contract: HarnessBlockPalette lost its add output');
  if (!text.includes('BLOCK_PALETTE')) fail('contract: HarnessBlockPalette lost BLOCK_PALETTE');
  if (!text.includes(`from '../../api/types'`))
    fail('contract: HarnessBlockPalette does not import the entry api from ../../api/types');
  if (text.includes(`from '../api/`))
    fail('contract: HarnessBlockPalette keeps the flat sibling api path');
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail('contract: HarnessBlockPalette imports src/lib relatively');
  for (const member of MEMBERS)
    if (!text.includes(member)) fail(`contract: HarnessBlockPalette lost the '${member}' member`);

  const publicApi = PUBLIC_API;
  if (!exists(publicApi)) fail(`contract: ${publicApi} is missing`);
  else {
    const api = read(publicApi);
    if (!api.includes(`from './workflow/harness-block-palette/harness-block-palette.component'`))
      fail(`contract: ${publicApi} does not export HarnessBlockPalette from its folder path`);
    if (api.includes(`from './workflow/harness-block-palette.component'`))
      fail(`contract: ${publicApi} still exports HarnessBlockPalette from the flat path`);
  }

  checkCanvasImport();

  if (!CANVAS_REPORT) {
    fail(
      `contract: the canvas spec REPORT.md is missing from both specs/features and specs/.history/${CANVAS_SPEC}`
    );
  } else if (!read(CANVAS_REPORT).includes('harness-block-palette/harness-block-palette.component')) {
    fail('contract: the canvas implementer report does not name the moved palette folder path');
  }

  const themePath = `${FOLDER}/theme.ts`;
  if (exists(themePath)) {
    const theme = read(themePath);
    if (!theme.includes('IHarnessBlockPaletteTheme'))
      fail('contract: theme.ts lacks IHarnessBlockPaletteTheme');
    if (!theme.includes('harnessBlockPaletteTheme'))
      fail('contract: theme.ts lacks harnessBlockPaletteTheme');
    for (const slot of SLOTS)
      if (!new RegExp(`\\b${slot}\\b`).test(theme)) fail(`contract: theme.ts lacks the '${slot}' slot`);
    for (const [record, keys] of Object.entries(RECORD)) {
      if (!new RegExp(`\\b${record}\\b`).test(theme))
        fail(`contract: theme.ts lacks the '${record}' record slot`);
      for (const key of keys)
        if (!new RegExp(`\\b${key}\\b`).test(theme))
          fail(`contract: theme.ts lacks the '${record}.${key}' entry`);
    }
  }

  const own = [text];
  for (const p of [`${base}.component.html`, `${base}.component.scss`, themePath])
    if (exists(p)) own.push(read(p));
  const ownText = own.join('\n');
  const literals = offPalette(ownText);
  if (literals.length)
    fail(`contract: HarnessBlockPalette carries off-palette colour ${literals.join(',')}`);
  if (ownText.includes('--dcf-alias-'))
    fail('contract: HarnessBlockPalette keeps an alias-variable fallback');

  const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
  if (html) {
    if (!html.includes('elementClass()'))
      fail('contract: the palette template does not bind elementClass()');
    if (!html.includes('theme.')) fail('contract: the palette template does not bind theme slots');
    if (html.includes('class="harness-palette')) fail('contract: the palette template keeps old literal component classes');
    if (!html.includes('data-testid="block-palette"'))
      fail('contract: the palette template lost the block-palette root testid');
    if (!html.includes(`'block-palette-item-'`))
      fail('contract: the palette template lost the block-palette-item-<kind> testid expression');
    for (const attribute of ['aria-label', 'aria-hidden', 'data-block-kind', 'data-block-class'])
      if (!html.includes(attribute)) fail(`contract: the palette template lost its ${attribute} usage`);
    if (!html.includes('role="list"')) fail('contract: the palette template lost role="list"');
    if (!html.includes('harness.workflow.palette.title'))
      fail('contract: the palette template lost the palette.title key');
    if (!html.includes('harness.workflow.palette.hint'))
      fail('contract: the palette template lost the palette.hint key');
    if (!html.includes('harness.workflow.palette.add'))
      fail('contract: the palette template lost the palette.add key');
    if (!html.includes(`'harness.workflow.class.'`))
      fail('contract: the palette template lost the class key expression');
    for (const p of ['src/lib/i18n/data/en.json', 'src/lib/i18n/data/pt.json']) {
      const tree = JSON.parse(read(p));
      for (const key of I18N_KEYS) {
        const value = catalogValue(tree, key);
        if (typeof value !== 'string' || !value.length) fail(`contract: ${p} lacks the '${key}' key`);
      }
    }
  }

  const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
  if (scss) {
    if (!scss.includes(':host')) fail('contract: the palette host stylesheet has no :host rule');
    if (scss.includes('.harness-palette__') || scss.includes('.dcf-harness-block-palette__'))
      fail('contract: the palette host stylesheet keeps component class rules');
    if (scss.includes('color-mix')) fail('contract: the palette host stylesheet keeps a color-mix literal');
    if (scss.includes('@media') || scss.includes('@keyframes'))
      fail('contract: the palette host stylesheet keeps a media or keyframes block');
  }

  const specPath = `${base}.component.spec.ts`;
  if (exists(specPath)) {
    const spec = read(specPath);
    for (const hook of [
      `from './theme'`,
      'harnessBlockPaletteTheme',
      'NgxMediaService',
      '../../testing/harness-ui-testing',
      'block-palette-item-',
    ])
      if (!spec.includes(hook)) fail(`contract: the moved palette spec lacks '${hook}'`);
    if (spec.includes(`from '../testing/`))
      fail('contract: the moved palette spec still imports the testing helpers from the flat path');
    if (spec.includes('.harness-palette__'))
      fail('contract: the moved palette spec still selects the old palette classes');
  }

  for (const p of [CANVAS_STORY, CANVAS_PAGE_SPEC]) {
    if (!exists(p)) {
      fail(`contract: consumer file ${p} is missing`);
      continue;
    }
    const consumer = read(p);
    if (consumer.includes('.harness-palette__'))
      fail(`contract: ${p} still selects the old '.harness-palette__' classes`);
    if (!consumer.includes('block-palette-item-'))
      fail(`contract: ${p} does not select the new block-palette-item-<kind> testid`);
  }

  if (!exists(STORY)) {
    fail(`contract: the palette story ${STORY} is missing`);
  } else {
    const story = read(STORY);
    if (!dark(story)) fail('contract: the palette story has no dark-mode entry');
    if (!/export const Default/.test(story)) fail('contract: the palette story has no Default export');
    if (!/export const DarkMode/.test(story))
      fail('contract: the palette story has no DarkMode export');
  }
  if (!exists(STORY_SPEC)) fail(`contract: the palette story spec ${STORY_SPEC} is missing`);

  if (!exists(ENTRY_README)) {
    fail(`contract: ${ENTRY_README} is missing`);
  } else {
    const entry = read(ENTRY_README);
    if (!entry.includes('HarnessBlockPalette'))
      fail(`contract: ${ENTRY_README} does not name HarnessBlockPalette`);
    if (!/theme.ts/.test(entry)) fail(`contract: ${ENTRY_README} no longer states the theme.ts conversion`);
    if (!/inline/i.test(entry)) fail(`contract: ${ENTRY_README} no longer states the remaining inline-style parity`);
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-harness-block-palette-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-block-palette-contract: row 80 assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
