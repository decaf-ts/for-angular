#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract
 * @description Mechanical gate for the harness-ui workflow canvas contract slice (roadmap row 81)
 * and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap row 81 is assigned to this spec in both the shared
 * roadmap and its inventory, and that rows 80 (`HarnessBlockPalette`, its own palette spec) and 82
 * (`HarnessBoardPage`, its own board spec) stay outside the spec. `--contract` validates that
 * `HarnessWorkflowCanvas` satisfies the repository component contract, that its consumers select
 * the stable testids, and that its story keeps a dark-mode entry; it is expected to fail before the
 * implementation and to pass at the reviewed HEAD. No screenshot is produced or inspected
 * (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-workflow-canvas';
const STATUS = `in spec ${SPEC}`;
const WORKFLOW = 'src/harness-ui/workflow';
const OLD = `${WORKFLOW}/harness-workflow-canvas.component.ts`;
const FOLDER = `${WORKFLOW}/harness-workflow-canvas`;
const BASE = 'harness-workflow-canvas';
const PALETTE_FLAT = `${WORKFLOW}/harness-block-palette.component.ts`;
const PALETTE_FOLDER = `${WORKFLOW}/harness-block-palette`;
const APP_PAGE_TS = 'src/app/pages/harness/workflow-canvas/workflow-canvas.page.ts';
const APP_PAGE_SPEC = 'src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts';
const STORY = 'src/stories/harness-ui/harness-workflow-canvas.stories.ts';

// Scalar theme slots: one per template element / visual role of the current stylesheet.
const SLOTS = [
  'root', 'header', 'heading', 'title', 'mix', 'counts', 'meta', 'actions',
  'button', 'buttonPrimary', 'buttonDanger', 'alert', 'status', 'list', 'chip', 'chipActive',
  'chipMeta', 'body', 'canvas', 'field', 'input', 'toolbar', 'toolbarField', 'toolbarHint',
  'canvasframe', 'stagescroll', 'stage', 'wires', 'wireLabel', 'nodes', 'node', 'nodeActive',
  'nodeHeld', 'nodeHead', 'nodeKind', 'nodeSelected', 'nodeGate', 'nodeLabel', 'nodeIo', 'port',
  'portIn', 'portOut', 'legend', 'swatch', 'stageHint', 'edges', 'edgeForm', 'edgeList', 'edge',
  'subtitle', 'link', 'linkNeutral', 'run', 'runForm', 'live', 'liveDot', 'runs', 'runsHead',
  'hint', 'runList', 'runChip', 'runChipActive', 'runChipId', 'runChipStatus', 'runChipCost',
  'empty', 'runResult', 'runHead', 'runSummary', 'runId', 'runTime', 'gate', 'costs',
  'costsRowActive', 'logs', 'logList', 'logEntry', 'logHead', 'logEvent', 'logLine',
  'logLineError', 'log',
];

// Keyed theme records: slot name, then every key the template selects.
const RECORDS = {
  badge: ['deterministic', 'mixed', 'llm'],
  wire: ['default', 'true', 'false'],
  nodeTone: ['control', 'llm', 'agent', 'human', 'deterministic'],
  swatchTone: ['llm', 'agent', 'human', 'deterministic', 'branch'],
  nodeStatus: ['pending', 'running', 'awaiting_human', 'succeeded', 'failed', 'blocked', 'cancelled'],
  state: ['pending', 'running', 'awaiting_human', 'succeeded', 'failed', 'blocked', 'cancelled'],
  validation: ['valid', 'invalid'],
  logEntryEvent: ['run-end', 'cancel'],
};

// Public members whose loss changes the component contract.
const MEMBERS = [
  'loading', 'error', 'message', 'workflows', 'agents', 'selected', 'doc', 'name',
  'selectedNodeId', 'addBlockKind', 'palette', 'validation', 'run', 'live', 'runs', 'runInput',
  'starting', 'cancelling', 'streaming', 'edgeFrom', 'edgeTo', 'edgeBranch', 'mix',
  'selectedNode', 'stage', 'meta', 'liveRun', 'blocks', 'logEntries', 'status', 'isActive',
  'canCancel', 'elapsedMs', 'reloadRuns', 'openRun', 'formatTime', 'formatDuration',
  'durationOf', 'blockTokens', 'blockCost', 'newWorkflow', 'addBlock', 'addSelectedBlock',
  'selectNodeById', 'patchBlock', 'removeBlock', 'addEdge', 'removeEdge', 'save', 'validate',
  'publish', 'runWorkflow', 'cancelRun', 'resume',
];

// Static data-testids the template carries today (kept) plus the additive canvas hooks.
const TESTIDS = [
  'studio-workflows-page', 'workflow-meta', 'workflow-meta-cap', 'workflow-new', 'workflow-save',
  'workflow-validate', 'workflow-publish', 'workflow-canvas-toolbar', 'workflow-add-block-kind',
  'workflow-add-block', 'workflow-select-node', 'workflow-canvas-hint',
  'workflow-stage-scroll-hint', 'workflow-add-edge', 'workflow-run-input', 'workflow-run-start',
  'workflow-run-cancel', 'workflow-run-live', 'workflow-runs', 'workflow-runs-reload',
  'workflow-runs-empty', 'workflow-run-detail', 'workflow-run-id', 'workflow-run-status',
  'workflow-run-elapsed', 'workflow-run-total', 'workflow-run-pending', 'workflow-run-error',
  'workflow-run-blocks', 'workflow-run-logs',
  'workflow-mix', 'workflow-name-input', 'workflow-alert', 'workflow-status',
  'workflow-validation', 'workflow-stage-scroll', 'workflow-edges', 'workflow-remove-edge',
  'workflow-node-selected',
];

// Dynamic testid expressions the template builds today (kept) plus the additive canvas hooks.
const DYNAMIC_TESTIDS = [
  "'workflow-run-'", "'workflow-run-resume-'", "'workflow-block-'", "'workflow-log-entry-'",
  "'workflow-log-'", "'workflow-log-output-'", "'workflow-log-error-'",
  "'workflow-node-'", "'workflow-chip-'", "'workflow-edge-'",
];

const I18N_KEYS = [
  'harness.workflow.title', 'harness.workflow.badge.', 'harness.workflow.meta.nodes',
  'harness.workflow.meta.gates', 'harness.workflow.meta.cap', 'harness.workflow.meta.perRun',
  'harness.workflow.action.new', 'harness.workflow.action.save', 'harness.workflow.action.validate',
  'harness.workflow.action.publish', 'harness.workflow.field.name',
  'harness.workflow.toolbar.addLabel', 'harness.workflow.toolbar.addBlock',
  'harness.workflow.toolbar.selectLabel', 'harness.workflow.toolbar.noSelection',
  'harness.workflow.toolbar.hint', 'harness.workflow.stage.label', 'harness.workflow.stage.selected',
  'harness.workflow.stage.held', 'harness.workflow.stage.gate', 'harness.workflow.stage.legend',
  'harness.workflow.stage.tone.llm', 'harness.workflow.stage.tone.agent',
  'harness.workflow.stage.tone.human', 'harness.workflow.stage.tone.deterministic',
  'harness.workflow.stage.tone.branch', 'harness.workflow.stage.scrollHint',
  'harness.workflow.stage.selectNode', 'harness.workflow.edges.title',
  'harness.workflow.edges.from', 'harness.workflow.edges.to', 'harness.workflow.edges.always',
  'harness.workflow.edges.add', 'harness.workflow.edges.remove',
  'harness.workflow.validation.valid', 'harness.workflow.validation.invalid',
  'harness.workflow.run.title', 'harness.workflow.run.input', 'harness.workflow.run.start',
  'harness.workflow.run.starting', 'harness.workflow.run.cancel', 'harness.workflow.run.cancelling',
  'harness.workflow.run.live', 'harness.workflow.run.elapsed', 'harness.workflow.run.total',
  'harness.workflow.run.tokens', 'harness.workflow.run.started', 'harness.workflow.run.finished',
  'harness.workflow.run.gate', 'harness.workflow.run.block', 'harness.workflow.run.status',
  'harness.workflow.run.duration', 'harness.workflow.run.cost', 'harness.workflow.run.waiting',
  'harness.workflow.run.logs', 'harness.workflow.run.output', 'harness.workflow.run.error',
  'harness.workflow.runs.title', 'harness.workflow.runs.hint', 'harness.workflow.runs.load',
  'harness.workflow.runs.empty',
];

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

function findStory() {
  const stack = ['src/stories'];
  const matches = [];
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) stack.push(p);
      else if (name.endsWith('.stories.ts')) {
        const text = read(p);
        if (text.includes('HarnessWorkflowCanvas') || text.includes('ngx-decaf-harness-workflow-canvas'))
          matches.push({ path: p, text });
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
      const numbers = (value.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number);
      return !(numbers.length === 3 && numbers.every((n) => n === 0 || n === 255));
    });
  const mixes = [...text.matchAll(/color-mix\(/g)].map((m) => m[0]);
  return [...new Set([...hexes, ...functional, ...mixes])];
}

function checkRoadmapState() {
  const roadmap = parseRoadmapRow(81);
  if (!roadmap) {
    fail('roadmap has no row 81');
  } else {
    if (roadmap.cls !== 'HarnessWorkflowCanvas')
      fail(`roadmap row 81 is ${roadmap.cls}, expected HarnessWorkflowCanvas`);
    if (roadmap.tag !== 'ngx-decaf-harness-workflow-canvas')
      fail(`roadmap row 81 is ${roadmap.tag}, expected ngx-decaf-harness-workflow-canvas`);
    if (roadmap.status !== STATUS)
      fail(`roadmap row 81 status is '${roadmap.status}', expected '${STATUS}'`);
    if (roadmap.spec !== SPEC) fail(`roadmap row 81 spec is '${roadmap.spec}', expected this spec`);
  }
  const inventory = parseInventoryRow(81);
  if (!inventory) {
    fail('inventory has no row 81');
  } else {
    if (inventory.status !== STATUS)
      fail(`inventory row 81 status is '${inventory.status}', expected '${STATUS}'`);
    if (inventory.tag !== 'ngx-decaf-harness-workflow-canvas')
      fail(`inventory row 81 tag is '${inventory.tag}', expected ngx-decaf-harness-workflow-canvas`);
    if (inventory.cls !== 'HarnessWorkflowCanvas')
      fail(`inventory row 81 cls is '${inventory.cls}', expected HarnessWorkflowCanvas`);
  }
  for (const neighbour of [80, 82]) {
    const row = parseRoadmapRow(neighbour);
    if (!row) {
      fail(`roadmap has no row ${neighbour} (it must stay outside this spec)`);
      continue;
    }
    if (row.status.includes(SPEC) || row.spec === SPEC)
      fail(`roadmap row ${neighbour} is assigned to this spec; it must stay outside it`);
    const inv = parseInventoryRow(neighbour);
    if (!inv) fail(`inventory has no row ${neighbour}`);
    else if (inv.status.includes(SPEC))
      fail(`inventory row ${neighbour} is assigned to this spec; it must stay outside it`);
  }
  // Row 80's palette move is owned by the palette spec: expect the moved folder and no flat file.
  if (exists(PALETTE_FLAT))
    fail(`contract: ${PALETTE_FLAT} still exists; the palette is moved by its own spec (row 80)`);
  if (!exists(PALETTE_FOLDER))
    fail(`contract: ${PALETTE_FOLDER} is missing; the palette is moved by its own spec (row 80)`);
  if (exists(OLD)) {
    const flatCanvas = read(OLD);
    if (!flatCanvas.includes(`from './harness-block-palette/harness-block-palette.component'`))
      fail('contract: the flat HarnessWorkflowCanvas does not import the moved palette from its folder path');
    if (flatCanvas.includes(`from './harness-block-palette.component'`))
      fail('contract: the flat HarnessWorkflowCanvas still imports the flat palette path');
  }
  const moved = `${FOLDER}/${BASE}.component.ts`;
  if (!exists(OLD) && !exists(moved))
    fail(`contract: HarnessWorkflowCanvas exists neither at ${OLD} nor at ${moved}`);
}

function checkContract() {
  const file = `${FOLDER}/${BASE}.component.ts`;
  if (exists(OLD)) fail(`contract: HarnessWorkflowCanvas still sits at the flat path ${OLD}`);
  if (!exists(file)) {
    fail(`contract: HarnessWorkflowCanvas has no ${file}`);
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
  for (const p of required) if (!exists(p)) fail(`contract: HarnessWorkflowCanvas lacks ${p}`);

  const readmePath = `${FOLDER}/README.md`;
  if (exists(readmePath)) {
    const text = read(readmePath);
    if (!/Consumer API/i.test(text))
      fail('contract: HarnessWorkflowCanvas README has no Consumer API section');
    if (!/Gotchas/i.test(text))
      fail('contract: HarnessWorkflowCanvas README has no Gotchas section');
    if (!/data-testid/i.test(text))
      fail('contract: HarnessWorkflowCanvas README does not document the data-testid contract');
  }

  const text = read(file);
  if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
    fail('contract: HarnessWorkflowCanvas keeps an inline template or styles');
  if (/host\s*:\s*\{/.test(text))
    fail('contract: HarnessWorkflowCanvas keeps host metadata; bind classes in the template');
  if (!text.includes('templateUrl')) fail('contract: HarnessWorkflowCanvas lacks templateUrl');
  if (!text.includes('styleUrl')) fail('contract: HarnessWorkflowCanvas lacks styleUrl');
  if (!text.includes('@Dynamic')) fail('contract: HarnessWorkflowCanvas lacks @Dynamic()');
  if (!text.includes('implements IDecafComponent'))
    fail('contract: HarnessWorkflowCanvas lacks IDecafComponent');
  if (!text.includes('ChangeDetectionStrategy.OnPush'))
    fail('contract: HarnessWorkflowCanvas lost its existing OnPush strategy');
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail('contract: HarnessWorkflowCanvas imports src/lib relatively');
  if (!text.includes('ngx-decaf-harness-workflow-canvas'))
    fail('contract: HarnessWorkflowCanvas lost its selector');
  for (const member of [
    'enableDarkMode', 'elementClass', 'generateRandomValue', 'NgxMediaService', 'untracked',
    'locale', 'refreshing', 'uid',
  ])
    if (!text.includes(member)) fail(`contract: HarnessWorkflowCanvas lacks '${member}'`);
  if (!text.includes(`from '../../api/`))
    fail(`contract: HarnessWorkflowCanvas does not import the entry api from '../../api/'`);
  if (text.includes(`from '../api/`)) fail('contract: HarnessWorkflowCanvas still imports the flat sibling api path');
  if (!text.includes(`from '../harness-block-palette/harness-block-palette.component'`))
    fail('contract: HarnessWorkflowCanvas does not import the moved palette from its folder path');
  if (text.includes(`from '../harness-block-palette.component'`))
    fail('contract: HarnessWorkflowCanvas still imports the flat palette path');
  if (text.includes(`from './harness-block-palette`))
    fail('contract: HarnessWorkflowCanvas imports the palette from the wrong sibling path after the move');
  if (text.includes(`from './harness-block-inspector`))
    fail('contract: HarnessWorkflowCanvas imports the inspector from the wrong sibling path after the move');
  if (
    !text.includes(`from '../harness-block-inspector.component'`) &&
    !text.includes(`from '../harness-block-inspector/harness-block-inspector.component'`)
  )
    fail('contract: HarnessWorkflowCanvas does not import the inspector from its parent-relative path');
  for (const member of MEMBERS)
    if (!text.includes(member)) fail(`contract: HarnessWorkflowCanvas lost the '${member}' member`);

  const publicApi = 'src/harness-ui/public-api.ts';
  if (!exists(publicApi)) fail(`contract: ${publicApi} is missing`);
  else {
    const api = read(publicApi);
    if (!api.includes(`from './workflow/harness-workflow-canvas/harness-workflow-canvas.component'`))
      fail(`contract: ${publicApi} does not export HarnessWorkflowCanvas from its folder path`);
    if (api.includes(`from './workflow/harness-workflow-canvas.component'`))
      fail(`contract: ${publicApi} still exports HarnessWorkflowCanvas from the flat path`);
  }

  const appPage = APP_PAGE_TS;
  if (!exists(appPage)) fail(`contract: ${appPage} is missing`);
  else {
    const page = read(appPage);
    if (!page.includes(`harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component`))
      fail(`contract: ${appPage} does not import the canvas from its folder path`);
    if (page.includes(`harness-ui/workflow/harness-workflow-canvas.component'`))
      fail(`contract: ${appPage} still imports the flat canvas path`);
  }

  const themePath = `${FOLDER}/theme.ts`;
  if (exists(themePath)) {
    const theme = read(themePath);
    if (!theme.includes('IHarnessWorkflowCanvasTheme'))
      fail('contract: theme.ts lacks IHarnessWorkflowCanvasTheme');
    if (!theme.includes('harnessWorkflowCanvasTheme'))
      fail('contract: theme.ts lacks harnessWorkflowCanvasTheme');
    for (const slot of SLOTS)
      if (!new RegExp(`\\b${slot}\\b`).test(theme)) fail(`contract: theme.ts lacks the '${slot}' slot`);
    for (const [record, keys] of Object.entries(RECORDS)) {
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
    fail(`contract: HarnessWorkflowCanvas carries off-palette colour ${literals.join(',')}`);
  if (ownText.includes('--dcf-alias-'))
    fail('contract: HarnessWorkflowCanvas keeps an alias-variable fallback');

  const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
  if (html) {
    if (!html.includes('elementClass()'))
      fail('contract: HarnessWorkflowCanvas template does not bind elementClass()');
    if (!html.includes('theme.'))
      fail('contract: HarnessWorkflowCanvas template does not bind theme slots');
    if (html.includes('class="harness-workflow__'))
      fail('contract: HarnessWorkflowCanvas template keeps old literal component classes');
    if (!html.includes('ngx-decaf-harness-block-palette'))
      fail('contract: HarnessWorkflowCanvas template no longer hosts the block palette');
    if (!html.includes('ngx-decaf-harness-block-inspector'))
      fail('contract: HarnessWorkflowCanvas template no longer hosts the block inspector');
    for (const id of TESTIDS) if (!html.includes(id)) fail(`contract: the canvas template lost the '${id}' data-testid`);
    for (const expression of DYNAMIC_TESTIDS)
      if (!html.includes(expression)) fail(`contract: the canvas template lost the ${expression} data-testid expression`);
    for (const attribute of ['aria-label', 'aria-busy', 'aria-pressed', 'aria-hidden', 'translate'])
      if (!html.includes(attribute)) fail(`contract: the canvas template lost its ${attribute} usage`);
    for (const role of ['role="region"', 'role="status"', 'role="group"', 'role="list"', 'role="alert"'])
      if (!html.includes(role)) fail(`contract: the canvas template lost '${role}'`);
    for (const key of I18N_KEYS)
      if (!html.includes(key)) fail(`contract: the canvas template lost the '${key}' translation key`);
  }

  const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
  if (scss) {
    if (!scss.includes(':host')) fail('contract: the canvas host stylesheet has no :host rule');
    if (scss.includes(`.${BASE}__`) || scss.includes('.harness-workflow__') || scss.includes('.dcf-harness-workflow__'))
      fail('contract: the canvas host stylesheet keeps component class rules');
    if (scss.includes('color-mix')) fail('contract: the canvas host stylesheet keeps a color-mix literal');
    if (scss.includes('@media') || scss.includes('@keyframes'))
      fail('contract: the canvas host stylesheet keeps a media or keyframes block');
  }

  const specPath = `${base}.component.spec.ts`;
  if (exists(specPath)) {
    const spec = read(specPath);
    for (const hook of [
      `from './theme'`,
      'harnessWorkflowCanvasTheme',
      'NgxMediaService',
      'mediaProvider',
      '../../testing/harness-ui-testing',
      'harness-workflow-canvas/harness-workflow-canvas.component',
    ])
      if (!spec.includes(hook)) fail(`contract: the moved canvas spec lacks '${hook}'`);
    if (spec.includes(`from '../testing/`))
      fail('contract: the moved canvas spec still imports the testing helpers from the flat path');
    if (spec.includes('.harness-workflow__'))
      fail('contract: the moved canvas spec still selects the old canvas classes');
    // Inspector selectors inside the canvas spec are owned by the rows 78-79 slice and are kept
    // exactly as the tree carries them (BEM before that slice, `inspector-*` testids after), so
    // this gate neither requires nor forbids them.
  }

  const stale = [
    specPath,
    STORY,
    APP_PAGE_SPEC,
  ];
  for (const p of stale) {
    if (!exists(p)) {
      fail(`contract: consumer file ${p} is missing`);
      continue;
    }
    if (read(p).includes('.harness-workflow__'))
      fail(`contract: ${p} still selects the old '.harness-workflow__' classes`);
  }

  if (exists(APP_PAGE_SPEC)) {
    const pageSpec = read(APP_PAGE_SPEC);
    for (const hook of [
      '[data-testid^="workflow-node-"',
      '[data-testid="workflow-stage-scroll"]',
      '[data-testid="workflow-status"]',
      '[data-testid="workflow-validation"]',
      '[data-testid="workflow-name-input"]',
      'workflow-chip-',
    ])
      if (!pageSpec.includes(hook)) fail(`contract: ${APP_PAGE_SPEC} does not select '${hook}'`);
  }
  if (exists(STORY)) {
    const story = read(STORY);
    for (const hook of [
      'workflow-node-',
      'workflow-stage-scroll',
      'workflow-status',
      'workflow-validation',
      'workflow-name-input',
    ])
      if (!story.includes(hook)) fail(`contract: ${STORY} does not select '${hook}'`);
  }

  const story = findStory();
  if (!story) fail('contract: HarnessWorkflowCanvas has no story');
  else {
    if (!dark(story.text)) fail('contract: HarnessWorkflowCanvas story has no dark-mode entry');
    if (!exists(`${story.path.replace(/\.stories\.ts$/, '')}.stories.spec.ts`))
      fail('contract: HarnessWorkflowCanvas story has no story spec');
  }

  const entryReadme = 'src/harness-ui/README.md';
  if (!exists(entryReadme)) {
    fail(`contract: ${entryReadme} is missing`);
  } else {
    const text = read(entryReadme);
    if (!text.includes('HarnessWorkflowCanvas'))
      fail(`contract: ${entryReadme} does not name HarnessWorkflowCanvas`);
    if (!/theme.ts/.test(text)) fail(`contract: ${entryReadme} no longer states the theme.ts conversion`);
    if (!/inline/i.test(text)) fail(`contract: ${entryReadme} no longer states the remaining inline-style parity`);
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-harness-workflow-canvas-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-workflow-canvas-contract: row 81 assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
