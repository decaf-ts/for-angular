#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/check-harness-projects-page-contract
 * @description Mechanical gate for the harness-ui projects page contract slice (roadmap row 86)
 * and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap row 86 is assigned to this spec in both the shared
 * roadmap and its inventory, and that row 85 (`HarnessProjectSettings`, the sibling spec) and row
 * 87 (`HarnessWorkspaceFilesTab`, the next pending row) stay outside this spec. `--contract`
 * validates that `HarnessProjectsPage` satisfies the repository component contract, that its
 * consumers import it from the folder path and select the stable testids, and that the shared API
 * and testing layers are unchanged; it is expected to fail before the implementation and to pass
 * at the reviewed HEAD. No screenshot is produced or inspected (`POLICY.md`, 2026-12-16); a story
 * with its closing dark-mode entry is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-projects-page';
const STATUS = `in spec ${SPEC}`;
const PROJECTS = 'src/harness-ui/projects';
const PUBLIC_API = 'src/harness-ui/public-api.ts';
const ENTRY_README = 'src/harness-ui/README.md';
const PROJECTS_PAGE = 'src/app/pages/harness/projects/projects.page.ts';
const PROJECTS_SPEC = 'src/app/pages/harness/projects/projects.page.spec.ts';
const PICKER_THEME = `${PROJECTS}/harness-workspace-picker/theme.ts`;
const TONES = ['success', 'warning', 'danger'];

const TESTIDS = [
  'harness-projects-page',
  'projects-new',
  'projects-header',
  'projects-state',
  'projects-error',
  'projects-search',
  'projects-summary',
  'projects-metric',
  'projects-metric-label',
  'projects-metric-value',
  'projects-list',
  'projects-sidebar',
  'projects-inspector',
  'projects-activity',
  'projects-table',
  'project-dialog',
  'project-form',
  'project-form-name',
  'project-form-key',
  'project-form-description',
  'project-form-branch',
  'project-form-visibility',
  'project-form-error',
  'project-form-save',
  'project-form-cancel',
  'project-card-name',
  'project-card-key',
  'project-card-visibility',
  'project-fact',
  'project-workspace-confirm',
  'project-workspace-confirm-button',
  'project-workspace-confirm-cancel',
];
const SLOTS = [
  'root',
  'header',
  'title',
  'button',
  'buttonGhost',
  'state',
  'stateError',
  'summary',
  'metric',
  'metricLabel',
  'metricValue',
  'statSub',
  'list',
  'card',
  'cardActive',
  'cardHit',
  'itemName',
  'itemKey',
  'itemDescription',
  'cardFacts',
  'fact',
  'factTerm',
  'factValue',
  'pill',
  'link',
  'layout',
  'sidebar',
  'sidebarHead',
  'sidebarTitle',
  'search',
  'navSection',
  'nav',
  'navItem',
  'navItemStatic',
  'navItemActive',
  'navName',
  'navTrail',
  'dot',
  'sidebarFoot',
  'main',
  'projHead',
  'mark',
  'projIdentity',
  'projRepo',
  'kpis',
  'mini',
  'miniValue',
  'miniLabel',
  'health',
  'projFoot',
  'cardTitle',
  'activity',
  'activityHead',
  'tableWrap',
  'table',
  'tableHead',
  'tableCell',
  'tableStrong',
  'mono',
  'inspector',
  'inspectorHead',
  'inspectorSub',
  'inspectorBody',
  'chipRow',
  'fieldBlock',
  'fieldLabel',
  'member',
  'avatar',
  'memberName',
  'memberRole',
  'seg',
  'segItem',
  'segItemActive',
  'muted',
  'rowline',
  'rowlineLabel',
  'rowlineDesc',
  'inspectorAction',
  'overlay',
  'dialog',
  'form',
  'formTitle',
  'formError',
  'formWide',
  'formActions',
  'confirm',
  'confirmText',
  'field',
  'fieldControl',
  'fieldTextarea',
];
const COMPONENT = {
  index: 86,
  cls: 'HarnessProjectsPage',
  tag: 'ngx-decaf-harness-projects-page',
  folder: `${PROJECTS}/harness-projects-page`,
  base: 'harness-projects-page',
  old: `${PROJECTS}/harness-projects-page.component.ts`,
  oldSpec: `${PROJECTS}/harness-projects-page.component.spec.ts`,
  slots: SLOTS,
  records: { healthDot: TONES, pillTone: TONES },
  markTones: 5,
  testids: TESTIDS,
  ids: [
    'dcf-project-dialog-title',
    'dcf-project-name',
    'dcf-project-key',
    'dcf-project-description',
    'dcf-project-branch',
    'dcf-project-visibility',
  ],
  oldIds: [
    'id="project-dialog-title"',
    'id="project-name"',
    'id="project-key"',
    'id="project-description"',
    'id="project-branch"',
    'id="project-visibility"',
    'controlId="project-workspace"',
    `'project-card-name-'`,
  ],
  extra: ['[ngClass]', 'controlId="dcf-project-workspace"', 'dcf-project-card-name-'],
  extraNot: ['[style.background]', 'projectMarkStyle'],
  aria: [
    'aria-busy',
    'aria-label',
    'aria-modal',
    'aria-labelledby',
    'aria-live',
    'aria-current',
    'role="dialog"',
    'role="alert"',
    'role="status"',
    'role="list"',
    'role="group"',
    'role="presentation"',
    'tabindex="0"',
    'scope="col"',
  ],
  members: [
    'projects',
    'tasks',
    'workspaces',
    'costRows',
    'search',
    'selectedProjectId',
    'loading',
    'error',
    'saving',
    'formError',
    'editingId',
    'pendingReassign',
    'summary',
    'filteredProjects',
    'selectedProject',
    'totalSpend',
    'runningByProject',
    'blockedByProject',
    'openByProject',
    'onSearch',
    'selectProject',
    'workspaceLabel',
    'spendFor',
    'agentsFor',
    'topAgent',
    'healthTone',
    'healthLabel',
    'initials',
    'projectMarkTone',
    'loadWorkspaces',
    'loadTasks',
    'startCreate',
    'startEdit',
    'confirmReassign',
    'cancelReassign',
    'onOverlayClick',
    'onDialogKey',
    'className',
    'uid',
    'locale',
    'refreshing',
    'enableDarkMode',
    'elementClass',
    'NgxMediaService',
    'generateRandomValue',
    'untracked',
    'CommonModule',
  ],
  themeName: 'IHarnessProjectsPageTheme',
  themeConst: 'harnessProjectsPageTheme',
  themeTypes: ['EditorMode', 'ProjectHealthTone'],
  i18n: [
    'harness.common.cancel',
    'harness.common.edit',
    'harness.common.retry',
    'harness.common.save',
    'harness.projects.activity.title',
    'harness.projects.card.current',
    'harness.projects.card.noBranch',
    'harness.projects.card.noWorkspace',
    'harness.projects.card.openTasks',
    'harness.projects.card.running',
    'harness.projects.card.spend',
    'harness.projects.card.workspace',
    'harness.projects.createTitle',
    'harness.projects.editNamed',
    'harness.projects.editTitle',
    'harness.projects.empty',
    'harness.projects.emptyFiltered',
    'harness.projects.field.branch',
    'harness.projects.field.description',
    'harness.projects.field.key',
    'harness.projects.field.name',
    'harness.projects.field.visibility',
    'harness.projects.field.workspace',
    'harness.projects.health.attention',
    'harness.projects.health.blocked',
    'harness.projects.health.healthy',
    'harness.projects.inspector.agent',
    'harness.projects.inspector.agents',
    'harness.projects.inspector.branch',
    'harness.projects.inspector.credentials',
    'harness.projects.inspector.credentialsHint',
    'harness.projects.inspector.label',
    'harness.projects.inspector.members',
    'harness.projects.inspector.open',
    'harness.projects.inspector.scopeProject',
    'harness.projects.inspector.scopeUser',
    'harness.projects.inspector.spend',
    'harness.projects.inspector.spendHint',
    'harness.projects.inspector.subtitle',
    'harness.projects.inspector.unassigned',
    'harness.projects.inspector.workspace',
    'harness.projects.loading',
    'harness.projects.new',
    'harness.projects.search',
    'harness.projects.sidebar.active',
    'harness.projects.sidebar.all',
    'harness.projects.sidebar.attention',
    'harness.projects.sidebar.label',
    'harness.projects.sidebar.openTasks',
    'harness.projects.sidebar.spend',
    'harness.projects.sidebar.views',
    'harness.projects.stat.budgeted',
    'harness.projects.stat.monthToDate',
    'harness.projects.stat.running',
    'harness.projects.stat.withWorkspace',
    'harness.projects.summary.blocked',
    'harness.projects.summary.done',
    'harness.projects.summary.open',
    'harness.projects.summary.projects',
    'harness.projects.summary.title',
    'harness.projects.table.health',
    'harness.projects.table.none',
    'harness.projects.table.project',
    'harness.projects.table.spend',
    'harness.projects.table.topAgent',
    'harness.projects.title',
    'harness.projects.visibility.private',
    'harness.projects.visibility.public',
    'harness.projects.visibility.team',
    'harness.projects.workspace.confirm',
    'harness.projects.workspace.reassignConfirm',
  ],
  story: 'src/stories/harness-ui/harness-projects-page.stories.ts',
  storySpec: 'src/stories/harness-ui/harness-projects-page.stories.spec.ts',
  storyExports: ['Default', 'Selection', 'CreateDialog', 'EditDialog', 'Loading', 'Error', 'Empty', 'DarkMode'],
  storyHooks: [
    'project-nav-project-hr',
    'projects-new',
    'project-form',
    'project-edit-project-ops',
    'project-form-name',
    'aria-current',
  ],
  apiImport: `from '../../api/types'`,
  pickerImport: `from '../harness-workspace-picker/harness-workspace-picker.component'`,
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
  for (const neighbour of [85, 87]) {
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
  if (!text.includes(component.pickerImport))
    fail(`contract: ${component.cls} does not import the picker from ../harness-workspace-picker/`);
  if (text.includes(`from '../api/`))
    fail(`contract: ${component.cls} keeps the flat sibling api path`);
  if (!text.includes(`from '@decaf-ts/for-angular'`))
    fail(`contract: ${component.cls} does not import DcfTranslatePipe from the primary library`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail(`contract: ${component.cls} imports src/lib relatively`);
  for (const member of component.members)
    if (!text.includes(member)) fail(`contract: ${component.cls} lost the '${member}' member`);
  if (text.includes('projectMarkStyle'))
    fail(`contract: ${component.cls} keeps the old projectMarkStyle helper; projectMarkTone replaces it`);

  if (!exists(PUBLIC_API)) fail(`contract: ${PUBLIC_API} is missing`);
  else {
    const api = read(PUBLIC_API);
    const folderExport = `from './projects/${component.base}/${component.base}.component'`;
    const flatExport = `from './projects/${component.base}.component'`;
    if (!api.includes(folderExport))
      fail(`contract: ${PUBLIC_API} does not export ${component.cls} from its folder path`);
    if (api.includes(flatExport))
      fail(`contract: ${PUBLIC_API} still exports ${component.cls} from the flat path`);
  }

  const themePath = `${component.folder}/theme.ts`;
  if (exists(themePath)) {
    const theme = read(themePath);
    if (!theme.includes(component.themeName)) fail(`contract: theme.ts lacks ${component.themeName}`);
    if (!theme.includes(component.themeConst)) fail(`contract: theme.ts lacks ${component.themeConst}`);
    for (const type of component.themeTypes)
      if (!new RegExp(`\\b${type}\\b`).test(theme))
        fail(`contract: theme.ts lacks the '${type}' type alias`);
    for (const slot of component.slots)
      if (!new RegExp(`\\b${slot}\\b`).test(theme)) fail(`contract: theme.ts lacks the '${slot}' slot`);
    for (const [record, keys] of Object.entries(component.records)) {
      if (!new RegExp(`\\b${record}\\b`).test(theme))
        fail(`contract: theme.ts lacks the '${record}' record slot`);
      for (const key of keys)
        if (!new RegExp(`\\b${key}\\b`).test(theme))
          fail(`contract: theme.ts lacks the '${record}.${key}' entry`);
    }
    const tones = /markTones:\s*\[([\s\S]*?)\]/.exec(theme);
    if (!tones) fail(`contract: theme.ts lacks the 'markTones' array`);
    else {
      const count = (tones[1].match(/['"]/g) ?? []).length / 2;
      if (count !== component.markTones)
        fail(`contract: theme.ts markTones holds ${count} entries, expected ${component.markTones}`);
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
  for (const keyword of ['Canvas', 'CanvasText', 'Highlight', 'ActiveText', 'GrayText', 'Mark', 'LinkText'])
    if (new RegExp(`\\b${keyword}\\b`).test(ownText))
      fail(`contract: ${component.cls} keeps the '${keyword}' CSS keyword`);

  const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
  if (html) {
    if (!html.includes('elementClass()'))
      fail(`contract: ${component.cls} template does not bind elementClass()`);
    if (!html.includes('theme.')) fail(`contract: ${component.cls} template does not bind theme slots`);
    if (html.includes('class="harness-projects'))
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
    for (const extra of component.extraNot)
      if (html.includes(extra)) fail(`contract: ${component.cls} template keeps ${extra}`);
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
    if (!scss.includes('height: 100%'))
      fail(`contract: ${component.cls} host stylesheet lost the full height`);
    if (!scss.includes('overflow-y: auto'))
      fail(`contract: ${component.cls} host stylesheet lost the vertical scroll`);
    if ((scss.match(/\{/g) ?? []).length !== 1)
      fail(`contract: ${component.cls} host stylesheet keeps more than the :host rule`);
    for (const bad of ['@media', '@keyframes', 'color-mix', '.harness-', '.dcf-harness-', 'color:'])
      if (scss.includes(bad)) fail(`contract: ${component.cls} host stylesheet keeps '${bad}'`);
  }

  const specPath = `${base}.component.spec.ts`;
  if (exists(specPath)) {
    const spec = read(specPath);
    for (const hook of [
      `from './theme'`,
      component.themeConst,
      'markTones',
      'healthDot',
      'pillTone',
      'NgxMediaService',
      '../../testing/harness-ui-testing',
      'data-testid',
      'aria-current',
    ])
      if (!spec.includes(hook)) fail(`contract: the moved ${component.cls} spec lacks '${hook}'`);
    if (spec.includes(`from '../testing/`))
      fail(`contract: the moved ${component.cls} spec still imports the testing helpers from the flat path`);
    if (spec.includes('.harness-projects__'))
      fail(`contract: the moved ${component.cls} spec still selects '.harness-projects__'`);
    if (spec.includes('componentStyles'))
      fail(`contract: the moved ${component.cls} spec still reads inline styles`);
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
    if (story.includes('.harness-projects__'))
      fail(`contract: the ${component.cls} story still selects the old component classes`);
  }
  if (!exists(component.storySpec)) fail(`contract: the ${component.cls} story spec is missing`);

  if (!exists(PROJECTS_PAGE)) fail(`contract: ${PROJECTS_PAGE} is missing`);
  else {
    const page = read(PROJECTS_PAGE);
    const folderImport = `from '../../../../harness-ui/projects/${component.base}/${component.base}.component'`;
    if (!page.includes(folderImport))
      fail(`contract: ${PROJECTS_PAGE} does not import ${component.cls} from the folder path`);
    if (page.includes(`harness-ui/projects/${component.base}.component'`))
      fail(`contract: ${PROJECTS_PAGE} still imports ${component.cls} from the flat path`);
  }
  if (!exists(PROJECTS_SPEC)) fail(`contract: ${PROJECTS_SPEC} is missing`);
  else {
    const appSpec = read(PROJECTS_SPEC);
    const folderImport = `from '../../../../harness-ui/projects/${component.base}/${component.base}.component'`;
    if (!appSpec.includes(folderImport))
      fail(`contract: ${PROJECTS_SPEC} does not import ${component.cls} from the folder path`);
    if (appSpec.includes(`harness-ui/projects/${component.base}.component'`))
      fail(`contract: ${PROJECTS_SPEC} still imports ${component.cls} from the flat path`);
    if (!appSpec.includes('aria-current'))
      fail(`contract: ${PROJECTS_SPEC} does not assert the active nav through aria-current`);
    if (appSpec.includes('.harness-projects__'))
      fail(`contract: ${PROJECTS_SPEC} still selects the old component classes`);
  }
}

function checkShared() {
  const types = read('src/harness-ui/api/types.ts');
  for (const required of [
    'ProjectView',
    'TaskView',
    'WorkspaceView',
    'CreateProjectRequest',
    'UpdateProjectRequest',
    'ProjectVisibility',
  ])
    if (!types.includes(required)) fail(`contract: src/harness-ui/api/types.ts lost ${required}`);

  const testing = read('src/harness-ui/testing/harness-ui-testing.ts');
  for (const required of [
    'createFakeHarnessApi',
    'harnessTestProviders',
    'mountHarness',
    'harnessRoot',
    'expectNoAxeViolations',
  ])
    if (!testing.includes(required))
      fail(`contract: src/harness-ui/testing/harness-ui-testing.ts lost ${required}`);

  const fixtures = read('src/harness-ui/testing/harness-fixtures.ts');
  for (const required of ['projectView', 'taskView', 'workspaceView'])
    if (!fixtures.includes(required))
      fail(`contract: src/harness-ui/testing/harness-fixtures.ts lost ${required}`);

  if (!exists(PICKER_THEME)) fail(`contract: ${PICKER_THEME} is missing`);

  if (!exists(ENTRY_README)) {
    fail(`contract: ${ENTRY_README} is missing`);
  } else {
    const entry = read(ENTRY_README);
    if (!entry.includes('HarnessProjectsPage'))
      fail(`contract: ${ENTRY_README} does not name HarnessProjectsPage`);
    if (!/theme.ts/.test(entry)) fail(`contract: ${ENTRY_README} no longer states the theme.ts conversion`);
    if (!/inline/i.test(entry)) fail(`contract: ${ENTRY_README} no longer states the remaining inline-style parity`);
  }

  const flatImports = [
    `projects/harness-projects-page.component'`,
    `./harness-projects-page.component'`,
    `../harness-projects-page.component'`,
  ];
  const stack = ['src'];
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) {
        if (!['node_modules', 'dist', 'www', '.angular', 'harness-projects-page'].includes(name)) stack.push(p);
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
    console.error(`\ncheck-harness-projects-page-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-projects-page-contract: row 86 assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
