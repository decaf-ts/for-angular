#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-board-page/check-harness-board-page-contract
 * @description Mechanical gate for the harness-ui board page contract slice (roadmap row 82)
 * and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap row 82 is assigned to this spec in both the shared
 * roadmap and its inventory, and that rows 81 (`HarnessWorkflowCanvas`) and 83 (`GraphCanvas`)
 * stay outside the spec. `--contract` validates that `HarnessBoardPage` satisfies the repository
 * component contract, that its consumers select the stable testids, and that its story keeps a
 * dark-mode entry; it is expected to fail before the implementation and to pass at the reviewed
 * HEAD. No screenshot is produced or inspected (`POLICY.md`, 2026-12-16); a story with its closing
 * dark-mode entry is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-board-page';
const STATUS = `in spec ${SPEC}`;
const BOARD = 'src/harness-ui/board';
const OLD = `${BOARD}/harness-board-page.component.ts`;
const FOLDER = `${BOARD}/harness-board-page`;
const BASE = 'harness-board-page';
const APP_PAGE = 'src/app/pages/harness/board/board.page.ts';
const APP_PAGE_SPEC = 'src/app/pages/harness/board/board.page.spec.ts';
const STORY = 'src/stories/harness-ui/harness-board-page.stories.ts';
const STORY_SPEC = 'src/stories/harness-ui/harness-board-page.stories.spec.ts';

// Scalar theme slots: one per template element / visual role of the current stylesheet.
const SLOTS = [
  'root', 'header', 'title', 'toolbar', 'chip', 'chipAction', 'sources', 'newTask',
  'alert', 'alertClose', 'state', 'stateError', 'workarea', 'board', 'card', 'cardBusy',
  'cardSelected', 'cardTop', 'cardId', 'priority', 'spacer', 'source', 'cardTitle', 'cardMeta',
  'subs', 'bar', 'barFill', 'cardFoot', 'avatarSm', 'cardAssignee', 'pill', 'pillRun',
  'pillCost', 'drawer', 'drawerHead', 'drawerClose', 'drawerTitle', 'drawerMeta', 'dotSep',
  'drawerSection', 'fieldLabel', 'assignee', 'avatar', 'assigneeName', 'routeChip',
  'graphNode', 'graphIcon', 'graphTitle', 'timeline', 'tl', 'tlTime', 'cost', 'costRow',
  'costValue', 'select', 'routeActions', 'routeStatus', 'routeError', 'drawerText',
  'budgetRow', 'mono', 'drawerActions', 'action', 'actionPrimary', 'actionGhost',
];

// Keyed theme records: slot name, then every key the template selects.
const RECORDS = {
  priorityTone: ['high', 'critical'],
  sourceTone: ['jira', 'github'],
  pillTone: ['success', 'brand', 'danger', 'violet'],
  routeTone: ['agent', 'workflow', 'chat'],
  nodeTone: ['done', 'in_progress'],
  nodeIcon: ['done', 'in_progress'],
  tlTone: ['done', 'run'],
};

// Public members whose loss changes the component contract.
const MEMBERS = [
  'projectId', 'loading', 'error', 'actionError', 'busy', 'view', 'selectedId', 'costRows',
  'agentProfiles', 'workflows', 'routingAgentId', 'routingWorkflowId', 'routeBusy',
  'routeStatus', 'routeError', 'sources', 'columns', 'tasks', 'kanbanConfig', 'selectedTask',
  'nextActions', 'columnTitle', 'columnTitleFor', 'shortId', 'initials', 'priorityCode',
  'childTasks', 'subtaskProgress', 'cardMeta', 'relativeTime', 'formatTime', 'isRunning',
  'statusLabel', 'statusTone', 'statusGlyph', 'drawerChildren', 'costForTask', 'tokenSummary',
  'activityFor', 'reload', 'load', 'routeLabel', 'routeKind', 'onAgentPick', 'onWorkflowPick',
  'routeWithAgent', 'routeWithWorkflow', 'chatAboutTask', 'openSession', 'clearRoute',
  'newTask', 'intake', 'transition', 'onMoved', 'onMoveRejected',
];

// Static data-testids the template carries today (kept) plus the additive board hooks.
const TESTIDS = [
  'board-page', 'board-project-chip', 'board-new-task', 'board-alert-dismiss', 'board-retry',
  'board-columns', 'board-card-progress', 'board-drawer', 'board-drawer-close',
  'board-drawer-assignee', 'board-drawer-route-kind', 'board-drawer-graph',
  'board-drawer-activity', 'board-drawer-cost', 'board-drawer-agent-select',
  'board-route-agent', 'board-drawer-workflow-select', 'board-route-workflow',
  'board-route-chat', 'board-open-session', 'board-route-clear', 'board-route-status',
  'board-route-error', 'board-drawer-dismiss',
  'board-alert', 'board-error',
];

// Dynamic testid expressions the template builds today (kept).
const DYNAMIC_TESTIDS = ["'board-intake-'", "'board-card-'", "'board-action-'"];

// Translation keys rendered by the template plus the label keys the class resolves.
const I18N_KEYS = [
  'harness.board.action.done', 'harness.board.action.resume', 'harness.board.action.review',
  'harness.board.action.run', 'harness.board.action.start', 'harness.board.activity.created',
  'harness.board.activity.routed', 'harness.board.activity.status', 'harness.board.card.running',
  'harness.board.card.subtasks', 'harness.board.card.updated', 'harness.board.column.',
  'harness.board.drawer.activity', 'harness.board.drawer.agent', 'harness.board.drawer.assignee',
  'harness.board.drawer.budget', 'harness.board.drawer.budgetCap', 'harness.board.drawer.chat',
  'harness.board.drawer.chooseAgent', 'harness.board.drawer.chooseWorkflow',
  'harness.board.drawer.clearRoute', 'harness.board.drawer.conversation',
  'harness.board.drawer.costSoFar', 'harness.board.drawer.description',
  'harness.board.drawer.graph', 'harness.board.drawer.noBudget',
  'harness.board.drawer.noDescription', 'harness.board.drawer.openSession',
  'harness.board.drawer.parent', 'harness.board.drawer.route.', 'harness.board.drawer.runAgent',
  'harness.board.drawer.runWorkflow', 'harness.board.drawer.tokensInOut',
  'harness.board.drawer.unassigned', 'harness.board.drawer.workflow',
  'harness.board.empty', 'harness.board.intake', 'harness.board.loading',
  'harness.board.moveRejected', 'harness.board.route.agentDone', 'harness.board.route.chatDone',
  'harness.board.route.cleared', 'harness.board.route.noSession',
  'harness.board.route.workflowDone', 'harness.board.selection', 'harness.board.source.',
  'harness.board.sources', 'harness.board.status.', 'harness.board.status.in_progress',
  'harness.board.time.days', 'harness.board.time.hours', 'harness.board.time.minutes',
  'harness.board.time.now', 'harness.board.title', 'harness.board.toolbar.newTask',
  'harness.board.toolbar.project', 'harness.common.close', 'harness.common.dismiss',
  'harness.common.retry',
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
  const keywords = [...text.matchAll(/\b(CanvasText|Canvas|Highlight|GrayText|ActiveText|LinkText|Mark)\b/g)].map(
    (m) => m[0]
  );
  return [...new Set([...hexes, ...functional, ...mixes, ...keywords])];
}

function checkRoadmapState() {
  const roadmap = parseRoadmapRow(82);
  if (!roadmap) {
    fail('roadmap has no row 82');
  } else {
    if (roadmap.cls !== 'HarnessBoardPage')
      fail(`roadmap row 82 is ${roadmap.cls}, expected HarnessBoardPage`);
    if (roadmap.tag !== 'ngx-decaf-harness-board-page')
      fail(`roadmap row 82 is ${roadmap.tag}, expected ngx-decaf-harness-board-page`);
    if (roadmap.status !== STATUS)
      fail(`roadmap row 82 status is '${roadmap.status}', expected '${STATUS}'`);
    if (roadmap.spec !== SPEC) fail(`roadmap row 82 spec is '${roadmap.spec}', expected this spec`);
  }
  const inventory = parseInventoryRow(82);
  if (!inventory) {
    fail('inventory has no row 82');
  } else {
    if (inventory.status !== STATUS)
      fail(`inventory row 82 status is '${inventory.status}', expected '${STATUS}'`);
    if (inventory.tag !== 'ngx-decaf-harness-board-page')
      fail(`inventory row 82 tag is '${inventory.tag}', expected ngx-decaf-harness-board-page`);
    if (inventory.cls !== 'HarnessBoardPage')
      fail(`inventory row 82 cls is '${inventory.cls}', expected HarnessBoardPage`);
  }
  for (const neighbour of [81, 83]) {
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
  // Row 83 (`GraphCanvas`) belongs to another spec once the port program reaches it; the board
  // only requires that it is not assigned to this board spec (checked above). Accept `pending`,
  // `in spec <other>`, `done <sha>` and `excluded`; the graph-canvas planner assigned it on
  // 2026-12-16 (cross-spec gate relaxation, coordinator-approved).
  const next = parseRoadmapRow(83);
  if (next && !/^(pending|in spec [\w-]+|done [0-9a-f]{7,40}|excluded)$/.test(next.status))
    fail(`roadmap row 83 has an unexpected status '${next.status}' (it must stay outside this spec)`);
  const moved = `${FOLDER}/${BASE}.component.ts`;
  if (!exists(OLD) && !exists(moved))
    fail(`contract: HarnessBoardPage exists neither at ${OLD} nor at ${moved}`);
  for (const p of [APP_PAGE, APP_PAGE_SPEC, STORY, STORY_SPEC]) {
    if (!exists(p)) fail(`contract: consumer file ${p} is missing`);
  }
}

function checkContract() {
  const file = `${FOLDER}/${BASE}.component.ts`;
  if (exists(OLD)) fail(`contract: HarnessBoardPage still sits at the flat path ${OLD}`);
  if (!exists(file)) {
    fail(`contract: HarnessBoardPage has no ${file}`);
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
  for (const p of required) if (!exists(p)) fail(`contract: HarnessBoardPage lacks ${p}`);

  const readmePath = `${FOLDER}/README.md`;
  if (exists(readmePath)) {
    const text = read(readmePath);
    if (!/Consumer API/i.test(text))
      fail('contract: HarnessBoardPage README has no Consumer API section');
    if (!/Gotchas/i.test(text)) fail('contract: HarnessBoardPage README has no Gotchas section');
    if (!/data-testid/i.test(text))
      fail('contract: HarnessBoardPage README does not document the data-testid contract');
  }

  const text = read(file);
  if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
    fail('contract: HarnessBoardPage keeps an inline template or styles');
  if (/host\s*:\s*\{/.test(text))
    fail('contract: HarnessBoardPage keeps host metadata; bind classes in the template');
  if (!text.includes('templateUrl')) fail('contract: HarnessBoardPage lacks templateUrl');
  if (!text.includes('styleUrl')) fail('contract: HarnessBoardPage lacks styleUrl');
  if (!text.includes('@Dynamic')) fail('contract: HarnessBoardPage lacks @Dynamic()');
  if (!text.includes('implements IDecafComponent'))
    fail('contract: HarnessBoardPage lacks IDecafComponent');
  if (!text.includes('ChangeDetectionStrategy.OnPush'))
    fail('contract: HarnessBoardPage lost its existing OnPush strategy');
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail('contract: HarnessBoardPage imports src/lib relatively');
  if (!text.includes('ngx-decaf-harness-board-page'))
    fail('contract: HarnessBoardPage lost its selector');
  for (const member of [
    'enableDarkMode', 'elementClass', 'generateRandomValue', 'NgxMediaService', 'untracked',
    'locale', 'refreshing', 'uid', 'harnessBoardPageTheme',
  ])
    if (!text.includes(member)) fail(`contract: HarnessBoardPage lacks '${member}'`);
  if (!text.includes(`from '../../api/`))
    fail(`contract: HarnessBoardPage does not import the entry api from '../../api/'`);
  if (text.includes(`from '../api/`)) fail('contract: HarnessBoardPage still imports the flat sibling api path');
  if (!text.includes(`from '../../ai/types'`))
    fail(`contract: HarnessBoardPage does not import the ai types from '../../ai/types'`);
  for (const member of MEMBERS)
    if (!text.includes(member)) fail(`contract: HarnessBoardPage lost the '${member}' member`);

  const publicApi = 'src/harness-ui/public-api.ts';
  if (!exists(publicApi)) fail(`contract: ${publicApi} is missing`);
  else {
    const api = read(publicApi);
    if (!api.includes(`from './board/harness-board-page/harness-board-page.component'`))
      fail(`contract: ${publicApi} does not export HarnessBoardPage from its folder path`);
    if (api.includes(`from './board/harness-board-page.component'`))
      fail(`contract: ${publicApi} still exports HarnessBoardPage from the flat path`);
  }

  if (!exists(APP_PAGE)) fail(`contract: ${APP_PAGE} is missing`);
  else {
    const page = read(APP_PAGE);
    if (!page.includes(`harness-ui/board/harness-board-page/harness-board-page.component`))
      fail(`contract: ${APP_PAGE} does not import the board page from its folder path`);
    if (page.includes(`harness-ui/board/harness-board-page.component'`))
      fail(`contract: ${APP_PAGE} still imports the flat board page path`);
  }

  const themePath = `${FOLDER}/theme.ts`;
  if (exists(themePath)) {
    const theme = read(themePath);
    if (!theme.includes('IHarnessBoardPageTheme'))
      fail('contract: theme.ts lacks IHarnessBoardPageTheme');
    if (!theme.includes('harnessBoardPageTheme'))
      fail('contract: theme.ts lacks harnessBoardPageTheme');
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
    fail(`contract: HarnessBoardPage carries off-palette colour ${literals.join(',')}`);
  if (ownText.includes('--dcf-alias-'))
    fail('contract: HarnessBoardPage keeps an alias-variable fallback');

  const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
  if (html) {
    if (!html.includes('elementClass()'))
      fail('contract: HarnessBoardPage template does not bind elementClass()');
    if (!html.includes('theme.'))
      fail('contract: HarnessBoardPage template does not bind theme slots');
    if (html.includes('class="harness-board__'))
      fail('contract: HarnessBoardPage template keeps old literal component classes');
    if (!html.includes('ngx-decaf-kanban-board'))
      fail('contract: HarnessBoardPage template no longer hosts the kanban board');
    if (!html.includes('ngx-decaf-kanban-card'))
      fail('contract: HarnessBoardPage template no longer hosts the kanban card');
    for (const id of TESTIDS)
      if (!html.includes(id)) fail(`contract: the board template lost the '${id}' data-testid`);
    for (const expression of DYNAMIC_TESTIDS)
      if (!html.includes(expression))
        fail(`contract: the board template lost the ${expression} data-testid expression`);
    for (const attribute of ['aria-label', 'aria-busy', 'aria-hidden'])
      if (!html.includes(attribute)) fail(`contract: the board template lost its ${attribute} usage`);
    for (const role of [
      'role="toolbar"',
      'role="group"',
      'role="alert"',
      'role="status"',
      'role="region"',
    ])
      if (!html.includes(role)) fail(`contract: the board template lost '${role}'`);
  }
  const keyText = `${text}\n${html}`;
  for (const key of I18N_KEYS)
    if (!keyText.includes(key)) fail(`contract: the board slice lost the '${key}' translation key`);

  const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
  if (scss) {
    if (!scss.includes(':host')) fail('contract: the board host stylesheet has no :host rule');
    if (scss.includes(`.${BASE}__`) || scss.includes('.harness-board__') || scss.includes('.dcf-harness-board-page__'))
      fail('contract: the board host stylesheet keeps component class rules');
    if (scss.includes('color-mix')) fail('contract: the board host stylesheet keeps a color-mix literal');
    if (scss.includes('@media') || scss.includes('@keyframes'))
      fail('contract: the board host stylesheet keeps a media or keyframes block');
  }

  const specPath = `${base}.component.spec.ts`;
  if (exists(specPath)) {
    const spec = read(specPath);
    for (const hook of [
      `from './theme'`,
      'harnessBoardPageTheme',
      'NgxMediaService',
      'mediaProvider',
      '../../testing/harness-ui-testing',
    ])
      if (!spec.includes(hook)) fail(`contract: the moved board spec lacks '${hook}'`);
    if (spec.includes(`from '../testing/`))
      fail('contract: the moved board spec still imports the testing helpers from the flat path');
    if (spec.includes('.harness-board__'))
      fail('contract: the moved board spec still selects the old board classes');
  }

  for (const p of [specPath, STORY, STORY_SPEC, APP_PAGE_SPEC]) {
    if (!exists(p)) continue;
    if (read(p).includes('.harness-board__'))
      fail(`contract: ${p} still selects the old '.harness-board__' classes`);
  }

  if (exists(APP_PAGE_SPEC) && !read(APP_PAGE_SPEC).includes('[data-testid="board-alert"]'))
    fail(`contract: ${APP_PAGE_SPEC} does not select the '[data-testid="board-alert"]' hook`);
  if (exists(STORY) && !read(STORY).includes('[data-testid="board-alert"]'))
    fail(`contract: ${STORY} plays do not select the '[data-testid="board-alert"]' hook`);

  if (!exists(STORY)) fail('contract: HarnessBoardPage has no story');
  else {
    const story = read(STORY);
    if (!dark(story)) fail('contract: HarnessBoardPage story has no dark-mode entry');
    for (const name of [
      'Default', 'ProjectScoped', 'TaskDrawer', 'Intake', 'IntakeError', 'Loading', 'Error',
      'Empty', 'DarkMode',
    ])
      if (!new RegExp(`export const ${name}\\b`).test(story))
        fail(`contract: HarnessBoardPage story lost the '${name}' export`);
    if (!exists(STORY_SPEC)) fail('contract: HarnessBoardPage story has no story spec');
  }

  const entryReadme = 'src/harness-ui/README.md';
  if (!exists(entryReadme)) {
    fail(`contract: ${entryReadme} is missing`);
  } else {
    const text = read(entryReadme);
    if (!text.includes('HarnessBoardPage'))
      fail(`contract: ${entryReadme} does not name HarnessBoardPage`);
    if (!/theme.ts/.test(text)) fail(`contract: ${entryReadme} no longer states the theme.ts conversion`);
    if (!/inline/i.test(text)) fail(`contract: ${entryReadme} no longer states the remaining inline-style parity`);
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-harness-board-page-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-board-page-contract: row 82 assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
