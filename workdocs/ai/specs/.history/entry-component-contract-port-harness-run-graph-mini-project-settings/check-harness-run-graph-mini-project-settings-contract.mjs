#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings/check-harness-run-graph-mini-project-settings-contract
 * @description Mechanical gate for the harness-ui run-graph-mini and project-settings contract
 * slice (roadmap rows 84-85) and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 84 (`RunGraphMini`) and 85
 * (`HarnessProjectSettings`) are assigned to this spec in both the shared roadmap and its
 * inventory, and that row 83 (`GraphCanvas`, the sibling canvas spec) and row 86
 * (`HarnessProjectsPage`) stay outside this spec. `--contract` validates that both components
 * satisfy the repository component contract, that their consumers import them from the folder
 * paths and select the stable testids/ids, and that the shared `graph-layout.ts` helper is
 * byte-identical; it is expected to fail before the implementation and to pass at the reviewed
 * HEAD. No screenshot is produced or inspected (`POLICY.md`, 2026-12-16); a story with its
 * closing dark-mode entry is the visual contract.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-run-graph-mini-project-settings';
const STATUS = `in spec ${SPEC}`;
const GRAPH = 'src/harness-ui/graph';
const PROJECTS = 'src/harness-ui/projects';
const PUBLIC_API = 'src/harness-ui/public-api.ts';
const ENTRY_README = 'src/harness-ui/README.md';
const LAYOUT = `${GRAPH}/graph-layout.ts`;
const LAYOUT_SHA256 = 'b0773b4f98260e98773c5ed0b0089f88a6a13c803efdb43684b93221675439b1';
const PAGE = 'src/harness-ui/workspaces/harness-workspace-session.page.ts';
const PAGE_SPEC = 'src/harness-ui/workspaces/harness-workspace-session.page.spec.ts';
const PROJECTS_PAGE = 'src/app/pages/harness/projects/projects.page.ts';
const APP_MINI_SPEC = 'src/app/pages/harness/workspace-session/workspace-session.page.spec.ts';
const APP_SETTINGS_SPEC = 'src/app/pages/harness/projects/projects.page.spec.ts';

const MINI_TESTIDS = [
  'run-graph-mini',
  'run-graph-mini-title',
  'run-graph-mini-state',
  'run-graph-mini-error',
  'run-graph-mini-viewport',
  'run-graph-mini-svg',
];
const MINI_SLOTS = [
  'root',
  'title',
  'state',
  'stateError',
  'viewport',
  'svg',
  'edge',
  'edgeDepends',
  'node',
  'nodeTitle',
  'nodeStatus',
];
const SETTINGS_TESTIDS = [
  'settings-project-select',
  'settings-edit',
  'settings-workspace-confirm',
  'settings-workspace-confirm-button',
  'settings-workspace-confirm-cancel',
  'settings-save',
  'project-settings',
  'settings-edit-panel',
  'settings-error',
  'settings-empty',
  'settings-saved',
  'settings-facts',
];
const SETTINGS_SLOTS = [
  'root',
  'title',
  'error',
  'empty',
  'summary',
  'facts',
  'fact',
  'factWide',
  'factTerm',
  'factValue',
  'pill',
  'form',
  'confirm',
  'confirmText',
  'actions',
  'actionsForm',
  'field',
  'fieldControl',
  'fieldTextarea',
  'button',
  'buttonGhost',
  'saved',
];
const STATUSES = ['backlog', 'todo', 'in_progress', 'in_review', 'done', 'blocked', 'cancelled'];

const COMPONENTS = [
  {
    index: 84,
    cls: 'RunGraphMini',
    tag: 'ngx-decaf-run-graph-mini',
    folder: `${GRAPH}/run-graph-mini`,
    base: 'run-graph-mini',
    old: `${GRAPH}/run-graph-mini.component.ts`,
    oldSpec: `${GRAPH}/run-graph-mini.component.spec.ts`,
    slots: MINI_SLOTS,
    records: {},
    testids: MINI_TESTIDS,
    dynamicTestids: [],
    ids: [],
    oldIds: [],
    aria: ['aria-busy', 'aria-label', 'role="status"', 'role="alert"', 'role="group"', 'role="img"'],
    members: [
      'projectId',
      'rootTaskId',
      'label',
      'summary',
      'effectiveView',
      'loading',
      'error',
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
    themeName: 'IHarnessRunGraphMiniTheme',
    themeConst: 'harnessRunGraphMiniTheme',
    i18n: [
      'harness.graph.miniTitle',
      'harness.graph.miniSummary',
      'harness.graph.loading',
      'harness.graph.empty',
      ...STATUSES.map((s) => `harness.graph.status.${s}`),
    ],
    story: 'src/stories/harness-ui/harness-run-graph-mini.stories.ts',
    storySpec: 'src/stories/harness-ui/harness-run-graph-mini.stories.spec.ts',
    storyExports: ['Default', 'DarkMode', 'CustomLabel', 'SuppliedGraph'],
    storyHooks: [],
    extra: ['stroke-dasharray'],
    apiImport: `from '../../api/types'`,
    layoutImport: `from '../graph-layout'`,
  },
  {
    index: 85,
    cls: 'HarnessProjectSettings',
    tag: 'ngx-decaf-harness-project-settings',
    folder: `${PROJECTS}/harness-project-settings`,
    base: 'harness-project-settings',
    old: `${PROJECTS}/harness-project-settings.component.ts`,
    oldSpec: `${PROJECTS}/harness-project-settings.component.spec.ts`,
    slots: SETTINGS_SLOTS,
    records: {},
    testids: SETTINGS_TESTIDS,
    dynamicTestids: [`'settings-fact-'`],
    ids: [
      'dcf-settings-project',
      'dcf-settings-edit-panel',
      'dcf-settings-description',
      'dcf-settings-branch',
      'dcf-settings-visibility',
    ],
    oldIds: [
      'id="settings-project"',
      'id="settings-edit-panel"',
      'id="settings-description"',
      'id="settings-branch"',
      'id="settings-visibility"',
    ],
    aria: [
      'aria-busy',
      'aria-label',
      'aria-expanded',
      'aria-controls',
      'aria-live',
      'role="status"',
      'role="alert"',
    ],
    members: [
      'projects',
      'workspaces',
      'loading',
      'saving',
      'saved',
      'editing',
      'selectedId',
      'pendingWorkspaceChange',
      'selectedProject',
      'loadWorkspaces',
      'selectProject',
      'toggleEdit',
      'confirmWorkspaceChange',
      'cancelWorkspaceChange',
      'commitWorkspace',
      'setWorkspaceLocked',
      'resetForm',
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
    themeName: 'IHarnessProjectSettingsTheme',
    themeConst: 'harnessProjectSettingsTheme',
    i18n: [
      'harness.projects.settingsTitle',
      'harness.projects.loading',
      'harness.projects.empty',
      'harness.projects.field.project',
      'harness.projects.field.workspace',
      'harness.projects.field.branch',
      'harness.projects.field.visibility',
      'harness.projects.field.description',
      'harness.projects.card.noWorkspace',
      'harness.projects.card.noBranch',
      'harness.projects.card.noDescription',
      'harness.projects.visibility.private',
      'harness.projects.visibility.team',
      'harness.projects.visibility.public',
      'harness.projects.workspace.confirm',
      'harness.projects.workspace.reassignConfirm',
      'harness.projects.workspace.unassignConfirm',
      'harness.common.cancel',
      'harness.common.edit',
      'harness.common.save',
      'harness.common.saved',
    ],
    story: 'src/stories/harness-ui/harness-project-settings.stories.ts',
    storySpec: 'src/stories/harness-ui/harness-project-settings.stories.spec.ts',
    storyExports: ['Default', 'EditPanel', 'Save', 'Loading', 'Error', 'Empty', 'DarkMode'],
    storyHooks: ['settings-saved'],
    extra: [],
    apiImport: `from '../../api/types'`,
    layoutImport: null,
  },
];
const HOSTED_CHILDREN = [
  'ngx-decaf-harness-workspace-picker',
  'ngx-decaf-harness-scoped-credentials',
  'ngx-decaf-harness-scoped-integrations',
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
  for (const component of COMPONENTS) {
    const roadmap = parseRoadmapRow(component.index);
    if (!roadmap) {
      fail(`roadmap has no row ${component.index}`);
    } else {
      if (roadmap.cls !== component.cls)
        fail(`roadmap row ${component.index} is ${roadmap.cls}, expected ${component.cls}`);
      if (roadmap.tag !== component.tag)
        fail(`roadmap row ${component.index} is ${roadmap.tag}, expected ${component.tag}`);
      if (roadmap.status !== STATUS)
        fail(`roadmap row ${component.index} status is '${roadmap.status}', expected '${STATUS}'`);
      if (roadmap.spec !== SPEC)
        fail(`roadmap row ${component.index} spec is '${roadmap.spec}', expected this spec`);
    }
    const inventory = parseInventoryRow(component.index);
    if (!inventory) {
      fail(`inventory has no row ${component.index}`);
    } else {
      if (inventory.status !== STATUS)
        fail(`inventory row ${component.index} status is '${inventory.status}', expected '${STATUS}'`);
      if (inventory.tag !== component.tag)
        fail(`inventory row ${component.index} tag is '${inventory.tag}', expected ${component.tag}`);
      if (inventory.cls !== component.cls)
        fail(`inventory row ${component.index} cls is '${inventory.cls}', expected ${component.cls}`);
    }
    const moved = `${component.folder}/${component.base}.component.ts`;
    if (!exists(component.old) && !exists(moved))
      fail(`contract: ${component.cls} exists neither at ${component.old} nor at ${moved}`);
  }
  for (const neighbour of [83, 86]) {
    const row = parseRoadmapRow(neighbour);
    if (!row) {
      fail(`roadmap has no row ${neighbour} (it must stay outside this spec)`);
      continue;
    }
    if (row.status.includes(SPEC) || row.spec === SPEC)
      fail(`roadmap row ${neighbour} is assigned to this spec; it must stay outside it`);
  }
}

function checkComponent(component) {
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
  if (component.layoutImport && !text.includes(component.layoutImport))
    fail(`contract: ${component.cls} does not import the expected layout helper path`);
  if (!text.includes(`from '@decaf-ts/for-angular'`))
    fail(`contract: ${component.cls} does not import DcfTranslatePipe from the primary library`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail(`contract: ${component.cls} imports src/lib relatively`);
  for (const member of component.members)
    if (!text.includes(member)) fail(`contract: ${component.cls} lost the '${member}' member`);

  if (!exists(PUBLIC_API)) fail(`contract: ${PUBLIC_API} is missing`);
  else {
    const api = read(PUBLIC_API);
    const folderExport = `from './${component.folder.replace('src/harness-ui/', '')}/${component.base}.component'`;
    const flatExport = `from './${component.folder.replace('src/harness-ui/', '')}.component'`;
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
  for (const keyword of ['Canvas', 'CanvasText', 'Highlight', 'ActiveText', 'GrayText', 'Mark'])
    if (new RegExp(`\\b${keyword}\\b`).test(ownText))
      fail(`contract: ${component.cls} keeps the '${keyword}' CSS keyword`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(ownText) || /from\s+['"]src\/lib\//.test(ownText))
    fail(`contract: ${component.cls} production files import src/lib relatively`);

  const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
  if (html) {
    if (!html.includes('elementClass()'))
      fail(`contract: ${component.cls} template does not bind elementClass()`);
    if (!html.includes('theme.')) fail(`contract: ${component.cls} template does not bind theme slots`);
    if (html.includes('class="harness-graph') || html.includes('class="harness-run-graph') || html.includes('class="harness-project-settings'))
      fail(`contract: ${component.cls} template keeps old literal component classes`);
    for (const testid of component.testids)
      if (!html.includes(`data-testid="${testid}"`))
        fail(`contract: ${component.cls} template lost the '${testid}' testid`);
    for (const expression of component.dynamicTestids)
      if (!html.includes(expression))
        fail(`contract: ${component.cls} template lost the '${expression}' dynamic testid`);
    for (const attribute of component.aria)
      if (!html.includes(attribute))
        fail(`contract: ${component.cls} template lost its ${attribute} usage`);
    for (const id of component.ids)
      if (!html.includes(`id="${id}"`)) fail(`contract: ${component.cls} template lost the '${id}' id`);
    // Match the id attribute at an attribute boundary, so a mandated
    // `data-testid="settings-edit-panel"` (whose tail reads `id="settings-edit-panel"`)
    // is not mistaken for the old id attribute.
    for (const oldId of component.oldIds)
      if (new RegExp(`(?:^|\\s)${oldId}`).test(html))
        fail(`contract: ${component.cls} template keeps the old id ${oldId}`);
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
    if (component.index === 85)
      for (const child of HOSTED_CHILDREN)
        if (!html.includes(child)) fail(`contract: ${component.cls} template lost the '${child}' host`);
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
    if (component.index === 84 && !spec.includes('nodeTitle'))
      fail(`contract: the moved ${component.cls} spec does not walk its theme slots`);
    if (component.index === 85 && (!spec.includes('factTerm') || !spec.includes('fieldTextarea')))
      fail(`contract: the moved ${component.cls} spec does not assert factTerm/fieldTextarea`);
    if (spec.includes(`from '../testing/`))
      fail(`contract: the moved ${component.cls} spec still imports the testing helpers from the flat path`);
    for (const old of ['.harness-run-graph__', '.harness-project-settings__'])
      if (spec.includes(old)) fail(`contract: the moved ${component.cls} spec still selects '${old}'`);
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
    if (story.includes('.harness-run-graph__') || story.includes('.harness-project-settings__'))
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
  for (const required of ['TASK_STATUSES', 'TaskGraphView', 'ProjectView', 'UpdateProjectRequest'])
    if (!types.includes(required)) fail(`contract: src/harness-ui/api/types.ts lost ${required}`);

  if (!exists(PAGE)) {
    fail(`contract: ${PAGE} is missing`);
  } else {
    const page = read(PAGE);
    if (!page.includes(`from '../graph/run-graph-mini/run-graph-mini.component'`))
      fail(`contract: ${PAGE} does not import RunGraphMini from its folder path`);
    if (page.includes(`from '../graph/run-graph-mini.component'`))
      fail(`contract: ${PAGE} still imports the flat RunGraphMini path`);
  }

  if (!exists(PROJECTS_PAGE)) {
    fail(`contract: ${PROJECTS_PAGE} is missing`);
  } else {
    const page = read(PROJECTS_PAGE);
    if (!page.includes(`from '../../../../harness-ui/projects/harness-project-settings/harness-project-settings.component'`))
      fail(`contract: ${PROJECTS_PAGE} does not import HarnessProjectSettings from its folder path`);
    if (page.includes(`from '../../../../harness-ui/projects/harness-project-settings.component'`))
      fail(`contract: ${PROJECTS_PAGE} still imports the flat HarnessProjectSettings path`);
  }

  if (!exists(PAGE_SPEC)) fail(`contract: ${PAGE_SPEC} is missing`);
  else if (read(PAGE_SPEC).includes('.harness-run-graph__'))
    fail(`contract: ${PAGE_SPEC} still selects the old mini classes`);

  if (!exists(APP_MINI_SPEC)) {
    fail(`contract: ${APP_MINI_SPEC} is missing`);
  } else {
    const spec = read(APP_MINI_SPEC);
    if (!spec.includes('run-graph-mini-svg'))
      fail(`contract: ${APP_MINI_SPEC} does not select the run-graph-mini-svg testid`);
    if (spec.includes('.harness-run-graph__'))
      fail(`contract: ${APP_MINI_SPEC} still selects the old mini classes`);
  }

  if (!exists(APP_SETTINGS_SPEC)) {
    fail(`contract: ${APP_SETTINGS_SPEC} is missing`);
  } else {
    const spec = read(APP_SETTINGS_SPEC);
    if (!spec.includes('settings-fact'))
      fail(`contract: ${APP_SETTINGS_SPEC} does not select the settings fact testids`);
    if (spec.includes('.harness-project-settings__') || spec.includes('#settings-description'))
      fail(`contract: ${APP_SETTINGS_SPEC} still selects the old settings classes or id`);
    if (!spec.includes('harness-project-settings/harness-project-settings.component'))
      fail(`contract: ${APP_SETTINGS_SPEC} does not import the settings from its folder path`);
  }

  if (!exists(ENTRY_README)) {
    fail(`contract: ${ENTRY_README} is missing`);
  } else {
    const entry = read(ENTRY_README);
    for (const name of ['RunGraphMini', 'HarnessProjectSettings'])
      if (!entry.includes(name)) fail(`contract: ${ENTRY_README} does not name ${name}`);
    if (!/theme.ts/.test(entry)) fail(`contract: ${ENTRY_README} no longer states the theme.ts conversion`);
    if (!/inline/i.test(entry)) fail(`contract: ${ENTRY_README} no longer states the remaining inline-style parity`);
  }

  const flatImports = [
    `'../graph/run-graph-mini.component'`,
    `graph/run-graph-mini.component'`,
    `projects/harness-project-settings.component'`,
  ];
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
    for (const component of COMPONENTS) checkComponent(component);
    checkShared();
  }
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-harness-run-graph-mini-project-settings-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
