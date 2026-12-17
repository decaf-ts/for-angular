#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-graph-canvas-mini/check-harness-graph-canvas-mini-contract
 * @description Mechanical gate for the harness-ui task-graph canvas contract slice (roadmap row 83)
 * and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap row 83 is assigned to this spec in both the shared
 * roadmap and its inventory, and that row 82 (`HarnessBoardPage`, its own spec) and row 84
 * (`RunGraphMini`, the sibling spec) stay outside this spec. `--contract` validates that
 * `GraphCanvas` satisfies the repository component contract, that its consumers import it from
 * the folder path and select the stable testids, and that the shared `graph-layout.ts` helper is
 * byte-identical; it is expected to fail before the implementation and to pass at the reviewed
 * HEAD. No screenshot is produced or inspected (`POLICY.md`, 2026-12-16); a story with its
 * closing dark-mode entry is the visual contract.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-graph-canvas-mini';
const STATUS = `in spec ${SPEC}`;
const GRAPH = 'src/harness-ui/graph';
const PUBLIC_API = 'src/harness-ui/public-api.ts';
const ENTRY_README = 'src/harness-ui/README.md';
const LAYOUT = `${GRAPH}/graph-layout.ts`;
const LAYOUT_SHA256 = 'b0773b4f98260e98773c5ed0b0089f88a6a13c803efdb43684b93221675439b1';

const TESTIDS = [
  'graph-canvas',
  'graph-canvas-viewport',
  'graph-canvas-svg',
  'graph-canvas-legend',
  'graph-canvas-cycle',
  'graph-canvas-alert',
  'graph-canvas-state',
  'graph-canvas-validate',
  'graph-canvas-reload',
  'graph-canvas-help-toggle',
  'graph-canvas-help',
  'graph-canvas-focus-title',
  'graph-canvas-zoom',
  'graph-canvas-zoom-out',
  'graph-canvas-zoom-reset',
  'graph-canvas-zoom-in',
  'graph-canvas-inspector',
  'graph-canvas-inspector-close',
];
const SLOTS = [
  'root',
  'header',
  'title',
  'actions',
  'button',
  'buttonGhost',
  'srOnly',
  'banner',
  'toolbar',
  'legend',
  'legendItem',
  'legendLine',
  'legendLineDashed',
  'zoom',
  'zoomButton',
  'zoomValue',
  'focusTitle',
  'focusLabel',
  'help',
  'stage',
  'stageInspector',
  'viewport',
  'svg',
  'edge',
  'arrow',
  'node',
  'nodeAccent',
  'nodeFocused',
  'nodePicked',
  'nodeTitle',
  'nodeStatus',
  'inspector',
  'inspectorHead',
  'inspectorTitle',
  'inspectorClose',
  'inspectorMeta',
  'inspectorMetaTerm',
  'inspectorMetaValue',
  'inspectorPriorityCritical',
  'inspectorGroup',
  'inspectorGroupTitle',
  'inspectorList',
  'inspectorListItem',
  'inspectorLink',
  'inspectorState',
  'inspectorId',
  'state',
];
const STATUSES = ['backlog', 'todo', 'in_progress', 'in_review', 'done', 'blocked', 'cancelled'];
const PRIORITIES = ['low', 'medium', 'high', 'critical'];
const COMPONENT = {
  index: 83,
  cls: 'GraphCanvas',
  tag: 'ngx-decaf-graph-canvas',
  folder: `${GRAPH}/graph-canvas`,
  base: 'graph-canvas',
  old: `${GRAPH}/graph-canvas.component.ts`,
  oldSpec: `${GRAPH}/graph-canvas.component.spec.ts`,
  slots: SLOTS,
  records: { nodeBox: STATUSES, priorityAccent: PRIORITIES },
  testids: TESTIDS,
  ids: ['dcf-harness-graph-arrow', 'dcf-harness-graph-help', 'dcf-harness-graph-help-visible'],
  oldIds: ['id="harness-graph-arrow"', 'id="harness-graph-help"', 'id="harness-graph-help-visible"'],
  aria: [
    'aria-busy',
    'aria-label',
    'aria-pressed',
    'aria-expanded',
    'aria-controls',
    'aria-describedby',
    'aria-live',
    'role="region"',
    'role="status"',
    'role="alert"',
    'role="note"',
    'role="group"',
    'role="button"',
    'tabindex="0"',
  ],
  members: [
    'projectId',
    'rootTaskId',
    'graph',
    'height',
    'autoSelect',
    'autoScale',
    'scaledWidth',
    'scaledHeight',
    'zoomLabel',
    'onViewportKey',
    'nodeAriaLabel',
    'focusById',
    'togglePick',
    'orderOverride',
    'validate',
    'className',
    'uid',
    'locale',
    'refreshing',
    'enableDarkMode',
    'elementClass',
    'NgxMediaService',
    'generateRandomValue',
    'untracked',
  ],
  themeName: 'IHarnessGraphCanvasTheme',
  themeConst: 'harnessGraphCanvasTheme',
  i18n: [
    'harness.graph.title',
    'harness.graph.canvas',
    'harness.graph.validate',
    'harness.graph.cycle',
    'harness.graph.loading',
    'harness.graph.empty',
    'harness.graph.help',
    'harness.graph.helpToggle',
    'harness.graph.fullTitle',
    'harness.graph.nodeLabel',
    'harness.common.retry',
    'harness.graph.legend.title',
    'harness.graph.legend.decomposes',
    'harness.graph.legend.depends',
    'harness.graph.zoom.group',
    'harness.graph.zoom.in',
    'harness.graph.zoom.out',
    'harness.graph.zoom.reset',
    ...STATUSES.map((s) => `harness.graph.status.${s}`),
    ...PRIORITIES.map((p) => `harness.graph.priority.${p}`),
    ...[
      'title',
      'status',
      'priority',
      'owner',
      'layer',
      'parent',
      'dependsOn',
      'dependents',
      'children',
      'close',
    ].map((k) => `harness.graph.inspector.${k}`),
    ...[
      'picked',
      'released',
      'dropped',
      'movedUp',
      'movedDown',
      'edge',
    ].map((k) => `harness.graph.announce.${k}`),
  ],
  story: 'src/stories/harness-ui/harness-graph-canvas.stories.ts',
  storySpec: 'src/stories/harness-ui/harness-graph-canvas.stories.spec.ts',
  storyExports: ['Default', 'DarkMode', 'Selection', 'Keyboard', 'Help'],
  storyHooks: ['graph-canvas-inspector', 'graph-canvas-help-toggle', 'dcf-harness-graph-help-visible'],
  extra: ['stroke-dasharray'],
  apiImport: `from '../../api/types'`,
  layoutImport: `from '../graph-layout'`,
};

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));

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
  const roadmap = parseRoadmapRow(COMPONENT.index);
  if (!roadmap) {
    fail(`roadmap has no row ${COMPONENT.index}`);
  } else {
    if (roadmap.cls !== COMPONENT.cls)
      fail(`roadmap row ${COMPONENT.index} is ${roadmap.cls}, expected ${COMPONENT.cls}`);
    if (roadmap.tag !== COMPONENT.tag)
      fail(`roadmap row ${COMPONENT.index} is ${roadmap.tag}, expected ${COMPONENT.tag}`);
    if (roadmap.status !== STATUS)
      fail(`roadmap row ${COMPONENT.index} status is '${roadmap.status}', expected '${STATUS}'`);
    if (roadmap.spec !== SPEC)
      fail(`roadmap row ${COMPONENT.index} spec is '${roadmap.spec}', expected this spec`);
  }
  const inventory = parseInventoryRow(COMPONENT.index);
  if (!inventory) {
    fail(`inventory has no row ${COMPONENT.index}`);
  } else {
    if (inventory.status !== STATUS)
      fail(`inventory row ${COMPONENT.index} status is '${inventory.status}', expected '${STATUS}'`);
    if (inventory.tag !== COMPONENT.tag)
      fail(`inventory row ${COMPONENT.index} tag is '${inventory.tag}', expected ${COMPONENT.tag}`);
    if (inventory.cls !== COMPONENT.cls)
      fail(`inventory row ${COMPONENT.index} cls is '${inventory.cls}', expected ${COMPONENT.cls}`);
  }
  for (const neighbour of [82, 84]) {
    const row = parseRoadmapRow(neighbour);
    if (!row) {
      fail(`roadmap has no row ${neighbour} (it must stay outside this spec)`);
      continue;
    }
    if (row.status.includes(SPEC) || row.spec === SPEC)
      fail(`roadmap row ${neighbour} is assigned to this spec; it must stay outside it`);
  }
  const moved = `${COMPONENT.folder}/${COMPONENT.base}.component.ts`;
  if (!exists(COMPONENT.old) && !exists(moved))
    fail(`contract: ${COMPONENT.cls} exists neither at ${COMPONENT.old} nor at ${moved}`);
}

function checkComponent() {
  const component = COMPONENT;
  const file = `${component.folder}/${component.base}.component.ts`;
  if (exists(component.old)) fail(`contract: ${component.cls} still sits at the flat path ${component.old}`);
  if (exists(component.oldSpec))
    fail(`contract: the flat ${component.cls} spec still exists at ${component.oldSpec}`);
  if (!exists(file)) {
    fail(`contract: ${component.cls} has no ${file}`);
    return;
  }
  const base = `${component.folder}/${component.base}`;
  const required = [
    `${base}.component.html`,
    `${base}.component.scss`,
    `${component.folder}/theme.ts`,
    `${base}.component.spec.ts`,
    `${component.folder}/README.md`,
  ];
  for (const p of required) if (!exists(p)) fail(`contract: ${component.cls} lacks ${p}`);

  const readmePath = `${component.folder}/README.md`;
  if (exists(readmePath)) {
    const text = read(readmePath);
    if (!/Consumer API/i.test(text))
      fail(`contract: the ${component.cls} README has no Consumer API section`);
    if (!/Gotchas/i.test(text)) fail(`contract: the ${component.cls} README has no Gotchas section`);
    if (!/data-testid/i.test(text))
      fail(`contract: the ${component.cls} README does not document the data-testid contract`);
    if (!new RegExp(`${component.cls}|${component.tag}`).test(text))
      fail(`contract: the ${component.cls} README does not name the component`);
  }

  const text = read(file);
  if (/template\s*:\s*/.test(text) || /styles\s*:\s*\[/.test(text))
    fail(`contract: ${component.cls} keeps an inline template or styles`);
  if (/host\s*:\s*\{/.test(text))
    fail(`contract: ${component.cls} keeps host metadata; bind classes in the template`);
  if (!text.includes('templateUrl')) fail(`contract: ${component.cls} lacks templateUrl`);
  if (!text.includes('styleUrl')) fail(`contract: ${component.cls} lacks styleUrl`);
  if (!text.includes('@Dynamic')) fail(`contract: ${component.cls} lacks @Dynamic()`);
  if (!text.includes('implements IDecafComponent'))
    fail(`contract: ${component.cls} lacks IDecafComponent`);
  if (!text.includes('ChangeDetectionStrategy.OnPush'))
    fail(`contract: ${component.cls} lost its existing OnPush strategy`);
  if (!text.includes(component.tag)) fail(`contract: ${component.cls} lost its selector`);
  if (!text.includes(component.apiImport))
    fail(`contract: ${component.cls} does not import the entry api from ../../api/types`);
  if (text.includes(`from '../api/`))
    fail(`contract: ${component.cls} keeps the flat sibling api path`);
  if (!text.includes(component.layoutImport))
    fail(`contract: ${component.cls} does not import the shared layout helper from ../graph-layout`);
  if (!text.includes(`from '@decaf-ts/for-angular'`))
    fail(`contract: ${component.cls} does not import DcfTranslatePipe from the primary library`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail(`contract: ${component.cls} imports src/lib relatively`);
  for (const member of component.members)
    if (!text.includes(member)) fail(`contract: ${component.cls} lost the '${member}' member`);

  if (!exists(PUBLIC_API)) fail(`contract: ${PUBLIC_API} is missing`);
  else {
    const api = read(PUBLIC_API);
    const folderExport = `from './graph/${component.base}/${component.base}.component'`;
    const flatExport = `from './graph/${component.base}.component'`;
    if (!api.includes(folderExport))
      fail(`contract: ${PUBLIC_API} does not export ${component.cls} from its folder path`);
    if (api.includes(flatExport))
      fail(`contract: ${PUBLIC_API} still exports ${component.cls} from the flat path`);
  }

  const themePath = `${component.folder}/theme.ts`;
  if (exists(themePath)) {
    const theme = read(themePath);
    if (!theme.includes(component.themeName))
      fail(`contract: theme.ts lacks ${component.themeName}`);
    if (!theme.includes(component.themeConst))
      fail(`contract: theme.ts lacks ${component.themeConst}`);
    if (!theme.includes(`from '../../api/types'`))
      fail(`contract: ${component.cls} theme.ts does not import its API unions from ../../api/types`);
    for (const slot of component.slots)
      if (!new RegExp(`\\b${slot}\\b`).test(theme)) fail(`contract: theme.ts lacks the '${slot}' slot`);
    for (const [record, keys] of Object.entries(component.records)) {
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
  if (literals.length) fail(`contract: ${component.cls} carries off-palette colour ${literals.join(',')}`);
  if (ownText.includes('--dcf-alias-'))
    fail(`contract: ${component.cls} keeps an alias-variable fallback`);
  for (const keyword of ['Canvas', 'CanvasText', 'Highlight', 'ActiveText', 'GrayText'])
    if (new RegExp(`\\b${keyword}\\b`).test(ownText))
      fail(`contract: ${component.cls} keeps the '${keyword}' CSS keyword`);

  const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
  if (html) {
    if (!html.includes('elementClass()'))
      fail(`contract: ${component.cls} template does not bind elementClass()`);
    if (!html.includes('theme.')) fail(`contract: ${component.cls} template does not bind theme slots`);
    if (html.includes('class="harness-graph'))
      fail(`contract: ${component.cls} template keeps old literal component classes`);
    for (const testid of component.testids)
      if (!html.includes(`data-testid="${testid}"`))
        fail(`contract: ${component.cls} template lost the '${testid}' testid`);
    for (const attribute of component.aria)
      if (!html.includes(attribute))
        fail(`contract: ${component.cls} template lost its ${attribute} usage`);
    for (const id of component.ids)
      if (!html.includes(`id="${id}"`)) fail(`contract: ${component.cls} template lost the '${id}' id`);
    for (const oldId of component.oldIds)
      if (html.includes(oldId)) fail(`contract: ${component.cls} template keeps the old id ${oldId}`);
    for (const extra of component.extra)
      if (!html.includes(extra)) fail(`contract: ${component.cls} template lost its ${extra} usage`);
    for (const p of ['src/lib/i18n/data/en.json', 'src/lib/i18n/data/pt.json']) {
      const tree = JSON.parse(read(p));
      for (const key of component.i18n) {
        const value = catalogValue(tree, key);
        if (typeof value !== 'string' || !value.length)
          fail(`contract: ${p} lacks the '${key}' key`);
      }
    }
  }

  const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
  if (scss) {
    if (!scss.includes(':host')) fail(`contract: ${component.cls} host stylesheet has no :host rule`);
    if (!scss.includes('display: block'))
      fail(`contract: ${component.cls} host stylesheet lost the block display`);
    if ((scss.match(/\{/g) ?? []).length !== 1)
      fail(`contract: ${component.cls} host stylesheet keeps more than the :host rule`);
    for (const bad of ['@media', '@keyframes', 'color-mix', '.harness-', '.dcf-harness-'])
      if (scss.includes(bad)) fail(`contract: ${component.cls} host stylesheet keeps '${bad}'`);
  }

  const specPath = `${base}.component.spec.ts`;
  if (exists(specPath)) {
    const spec = read(specPath);
    for (const hook of [
      `from './theme'`,
      component.themeConst,
      'NgxMediaService',
      '../../testing/harness-ui-testing',
      'data-testid',
    ])
      if (!spec.includes(hook)) fail(`contract: the moved ${component.cls} spec lacks '${hook}'`);
    if (!spec.includes('TASK_STATUSES') || !spec.includes('TASK_PRIORITIES'))
      fail(`contract: the moved ${component.cls} spec does not walk TASK_STATUSES/TASK_PRIORITIES`);
    if (spec.includes(`from '../testing/`))
      fail(`contract: the moved ${component.cls} spec still imports the testing helpers from the flat path`);
    if (spec.includes('.harness-graph__'))
      fail(`contract: the moved ${component.cls} spec still selects '.harness-graph__'`);
  }

  if (!exists(component.story)) {
    fail(`contract: the ${component.cls} story ${component.story} is missing`);
  } else {
    const story = read(component.story);
    if (!dark(story)) fail(`contract: the ${component.cls} story has no dark-mode entry`);
    for (const name of component.storyExports)
      if (!new RegExp(`export const ${name}\\b`).test(story))
        fail(`contract: the ${component.cls} story lost the '${name}' export`);
    for (const hook of component.storyHooks)
      if (!story.includes(hook)) fail(`contract: the ${component.cls} story play lost '${hook}'`);
    if (story.includes('.harness-graph__'))
      fail(`contract: the ${component.cls} story still selects the old component classes`);
  }
  if (!exists(component.storySpec)) fail(`contract: the ${component.cls} story spec is missing`);
}

function checkShared() {
  if (!exists(LAYOUT)) {
    fail(`contract: ${LAYOUT} is missing`);
  } else {
    const hash = crypto.createHash('sha256').update(read(LAYOUT)).digest('hex');
    if (hash !== LAYOUT_SHA256)
      fail(`contract: ${LAYOUT} changed (sha256 ${hash}); the helper must stay untouched`);
  }
  const types = read('src/harness-ui/api/types.ts');
  for (const required of ['TASK_STATUSES', 'TASK_PRIORITIES', 'TaskGraphView', 'CycleReport'])
    if (!types.includes(required)) fail(`contract: src/harness-ui/api/types.ts lost ${required}`);

  if (!exists(ENTRY_README)) {
    fail(`contract: ${ENTRY_README} is missing`);
  } else {
    const entry = read(ENTRY_README);
    if (!entry.includes('GraphCanvas')) fail(`contract: ${ENTRY_README} does not name GraphCanvas`);
    if (!/theme.ts/.test(entry)) fail(`contract: ${ENTRY_README} no longer states the theme.ts conversion`);
    if (!/inline/i.test(entry)) fail(`contract: ${ENTRY_README} no longer states the remaining inline-style parity`);
  }

  const flatImports = [`'../graph-canvas.component'`, `graph/graph-canvas.component'`];
  const stack = ['src'];
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) {
        if (!['node_modules', 'dist', 'www', '.angular'].includes(name)) stack.push(p);
      } else if (name.endsWith('.ts') || name.endsWith('.html')) {
        const content = read(p);
        for (const flat of flatImports)
          if (content.includes(flat)) fail(`contract: ${p} still imports the flat component path ${flat}`);
      }
    }
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) {
    checkComponent();
    checkShared();
  }
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-harness-graph-canvas-mini-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-graph-canvas-mini-contract: row 83 assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
