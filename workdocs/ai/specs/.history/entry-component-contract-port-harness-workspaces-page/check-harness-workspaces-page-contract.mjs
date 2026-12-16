#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/check-harness-workspaces-page-contract
 * @description Mechanical gate for the harness-ui workspaces page contract slice (roadmap row 88)
 * and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap row 88 is assigned to this spec in both the shared
 * roadmap and its inventory, and that row 87 (`HarnessWorkspaceFilesTab`, the predecessor) and row
 * 89 (`HarnessCommandPaletteComponent`, the next pending row) stay outside this spec. `--contract`
 * validates that `HarnessWorkspacesPage` satisfies the repository component contract, that its
 * consumers import it from the folder path and select the stable testids, that the relaxed
 * scoped-credentials gate pins the folder path (resolved from `specs/features/<spec>/` first and
 * `specs/.history/<spec>/` second, because that sibling is archived), and that the shared API,
 * testing and helper layers
 * are unchanged; it is expected to fail before the implementation and to pass at the reviewed
 * HEAD. No screenshot is produced or inspected (`POLICY.md`, 2026-12-16); a story with its closing
 * dark-mode entry is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-workspaces-page';
const STATUS = `in spec ${SPEC}`;
const WORKSPACES = 'src/harness-ui/workspaces';
const PUBLIC_API = 'src/harness-ui/public-api.ts';
const ENTRY_README = 'src/harness-ui/README.md';
const APP_PAGE = 'src/app/pages/harness/workspaces/workspaces.page.ts';
const APP_SPEC = 'src/app/pages/harness/workspaces/workspaces.page.spec.ts';
const SCOPED_SPEC = 'entry-component-contract-port-scoped-credentials-integrations';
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
  ].find((candidate) => fs.existsSync(path.join(ROOT, candidate))) ?? null;
const SCOPED_GATE = specArtifact(
  SCOPED_SPEC,
  'check-scoped-credentials-integrations-contract.mjs',
);

const TESTIDS = [
  'workspaces-page',
  'new-workspace-success',
  'new-workspace-open',
  'new-workspace-form',
  'new-workspace-error',
  'new-workspace-path',
  'new-workspace-browse',
  'new-workspace-title',
  'new-workspace-project',
  'new-workspace-browser',
  'new-workspace-browser-up',
  'new-workspace-browser-path',
  'new-workspace-browser-use',
  'new-workspace-browser-folder-name',
  'new-workspace-browser-create',
  'new-workspace-submit',
  'new-workspace-cancel',
  'workspaces-retry',
  'workspace-resources',
  'workspace-projects-retry',
  'workspace-projects-empty',
  'workspace-activity',
  'workspace-index-tag',
  'workspace-archive-selected',
  'workspace-activity-error',
  'workspace-archive-force',
  'workspace-activity-empty',
  'workspace-archived',
  'workspace-new-session',
  'workspaces-header',
  'workspaces-list',
  'workspaces-list-state',
  'workspaces-error',
  'workspaces-files',
  'workspaces-files-path',
  'workspaces-files-state',
  'workspaces-files-error',
  'workspaces-entry',
  'workspaces-editor',
  'workspaces-editor-path',
  'workspaces-editor-surface',
  'workspaces-editor-state',
  'workspaces-editor-error',
  'workspaces-editor-empty',
  'workspaces-archive-notice',
  'workspaces-session-check',
];
const SLOTS = [
  'root',
  'header',
  'title',
  'headerActions',
  'notice',
  'button',
  'buttonPrimary',
  'buttonQuiet',
  'overlay',
  'dialog',
  'sectionTitle',
  'hint',
  'field',
  'fieldControl',
  'pathRow',
  'fieldText',
  'browser',
  'browserHeader',
  'browserPath',
  'browserList',
  'browserEntry',
  'browserCreate',
  'dialogActions',
  'state',
  'stateError',
  'empty',
  'resources',
  'projects',
  'projectList',
  'project',
  'projectName',
  'projectKey',
  'activity',
  'activityHeader',
  'indexTag',
  'indexDot',
  'indexDotRunning',
  'sessionList',
  'session',
  'sessionArchived',
  'sessionCheck',
  'sessionTitle',
  'sessionMeta',
  'sessionActions',
  'archived',
  'archivedSummary',
  'filesHeader',
  'path',
  'entries',
  'entry',
  'entryDirectory',
  'entryIcon',
  'workspaceItem',
  'workspaceActive',
  'workspaceTitle',
  'layout',
  'listPane',
  'filesPane',
  'editor',
  'editorSurface',
  'editorSurfaceEmpty',
  'terminal',
];
const STATE_TONES = ['running', 'waiting', 'idle', 'archived'];
const COMPONENT = {
  index: 88,
  cls: 'HarnessWorkspacesPage',
  tag: 'ngx-decaf-harness-workspaces-page',
  folder: `${WORKSPACES}/harness-workspaces-page`,
  base: 'harness-workspaces-page',
  old: `${WORKSPACES}/harness-workspaces-page.component.ts`,
  oldSpec: `${WORKSPACES}/harness-workspaces-page.component.spec.ts`,
  slots: SLOTS,
  tones: STATE_TONES,
  testids: TESTIDS,
  ids: [
    'dcf-new-workspace-title',
    'dcf-new-workspace-path',
    'dcf-new-workspace-title-input',
    'dcf-new-workspace-project',
  ],
  oldIds: [
    'id="new-workspace-title"',
    'id="new-workspace-path"',
    'id="new-workspace-title-input"',
    'id="new-workspace-project"',
  ],
  members: [
    'terminalInteractions',
    'sessionOpen',
    'workspaces',
    'loading',
    'error',
    'activeId',
    'projects',
    'projectsLoading',
    'projectsError',
    'files',
    'filesLoading',
    'filesError',
    'currentPath',
    'fileLoading',
    'fileError',
    'fileContent',
    'activeFilePath',
    'previewKind',
    'fileImageUrl',
    'projectsCatalog',
    'createOpen',
    'newTitle',
    'newPath',
    'newProjectId',
    'creating',
    'createError',
    'createNotice',
    'browseOpen',
    'browsePath',
    'browseEntries',
    'browseLoading',
    'browseBusy',
    'browseError',
    'newFolderName',
    'allSessions',
    'archivedSessionIds',
    'selectedSessionIds',
    'archiveBusy',
    'archiveError',
    'archiveNotice',
    'archiveForceAvailable',
    'activeWorkspace',
    'sessionRows',
    'activeSessions',
    'archivedSessions',
    'indexSummary',
    'hasActivity',
    'startCreate',
    'cancelCreate',
    'onOverlayClick',
    'onDialogKeydown',
    'createWorkspace',
    'openBrowser',
    'loadBrowser',
    'browseInto',
    'browseUp',
    'useFolder',
    'createFolder',
    'openNewSession',
    'loadWorkspaces',
    'selectWorkspace',
    'toggleSession',
    'formatActivityTime',
    'activityKinds',
    'openSession',
    'archiveSelected',
    'archiveSession',
    'restoreSession',
    'loadProjects',
    'reloadFiles',
    'reloadActiveFile',
    'loadFiles',
    'openEntry',
    'openFile',
    'loadProjectCatalog',
    'finishCreate',
    'seedArchivedFromDescriptors',
    'loadSessions',
    'beginArchive',
    'runArchive',
    'revokeFileImage',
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
  themeName: 'IHarnessWorkspacesPageTheme',
  themeConst: 'harnessWorkspacesPageTheme',
  themeType: 'WorkspaceSessionStateTone',
  i18n: [
    'harness.common.cancel',
    'harness.common.retry',
    'harness.workspaces.activity.archive',
    'harness.workspaces.activity.archived',
    'harness.workspaces.activity.archivedNotice',
    'harness.workspaces.activity.archiveSelected',
    'harness.workspaces.activity.archiveStop',
    'harness.workspaces.activity.empty',
    'harness.workspaces.activity.indexComplete',
    'harness.workspaces.activity.indexing',
    'harness.workspaces.activity.open',
    'harness.workspaces.activity.restore',
    'harness.workspaces.activity.state.archived',
    'harness.workspaces.activity.title',
    'harness.workspaces.created',
    'harness.workspaces.createHint',
    'harness.workspaces.createTitle',
    'harness.workspaces.editor',
    'harness.workspaces.editorPlaceholder',
    'harness.workspaces.empty',
    'harness.workspaces.field.browse',
    'harness.workspaces.field.create',
    'harness.workspaces.field.createFolder',
    'harness.workspaces.field.newFolder',
    'harness.workspaces.field.noProject',
    'harness.workspaces.field.path',
    'harness.workspaces.field.pathPlaceholder',
    'harness.workspaces.field.project',
    'harness.workspaces.field.title',
    'harness.workspaces.field.useFolder',
    'harness.workspaces.fileLoading',
    'harness.workspaces.files',
    'harness.workspaces.filesEmpty',
    'harness.workspaces.filesLoading',
    'harness.workspaces.list',
    'harness.workspaces.loading',
    'harness.workspaces.new',
    'harness.workspaces.pick',
    'harness.workspaces.projects.empty',
    'harness.workspaces.projects.loading',
    'harness.workspaces.projects.title',
    'harness.workspaces.resources',
    'harness.workspaces.session.new',
    'harness.workspaces.terminal',
    'harness.workspaces.title',
  ],
  aria: [
    'role="presentation"',
    'role="dialog"',
    'role="alert"',
    'role="status"',
    'role="list"',
    'aria-modal',
    'aria-labelledby',
    'aria-current',
    'aria-label',
    'aria-hidden',
  ],
  dataAttrs: ['data-state', 'data-indexing'],
  story: 'src/stories/harness-ui/harness-workspaces-page.stories.ts',
  storySpec: 'src/stories/harness-ui/harness-workspaces-page.stories.spec.ts',
  storyExports: [
    'Default',
    'WorkspaceSwitch',
    'FilePreview',
    'DirectoryNavigation',
    'PreviewError',
    'SessionOpen',
    'ArchiveSession',
    'TerminalInteractions',
    'NewWorkspaceDialog',
    'CreateWorkspace',
    'Loading',
    'Error',
    'Empty',
    'EmptyFiles',
    'DarkMode',
  ],
  storyHooks: [
    'workspaces-entry',
    'workspaces-editor-surface',
    'workspaces-editor-error',
    'workspace-session-open-',
    'workspace-session-archive-',
    'new-workspace-browser-entry-',
    'workspace-ws-hr',
  ],
  apiImport: `from '../../api/types'`,
  apiServiceImport: `from '../../api/harness-api.service'`,
  errorsImport: `from '../../api/errors'`,
  scopedCredentialsImport: `from '../../projects/harness-scoped-credentials/harness-scoped-credentials.component'`,
  scopedIntegrationsImport: `from '../../projects/harness-scoped-integrations/harness-scoped-integrations.component'`,
  previewImport: `from '../harness-file-preview/harness-file-preview.component'`,
  previewThemeImport: `from '../harness-file-preview/theme'`,
  modelImport: `from '../workspace-activity-model'`,
  terminalImport: `from '@decaf-ts/for-angular/terminal'`,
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
  for (const neighbour of [87, 89]) {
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
    fail(`contract: ${component.cls} does not import its entry api types from ../../api/types`);
  if (!text.includes(component.apiServiceImport))
    fail(`contract: ${component.cls} does not import HarnessUiApi from ../../api/harness-api.service`);
  if (!text.includes(component.errorsImport))
    fail(`contract: ${component.cls} does not import harnessErrorMessage from ../../api/errors`);
  if (!text.includes(component.scopedCredentialsImport))
    fail(`contract: ${component.cls} does not import the scoped credentials from ../../projects/`);
  if (!text.includes(component.scopedIntegrationsImport))
    fail(`contract: ${component.cls} does not import the scoped integrations from ../../projects/`);
  if (!text.includes(component.previewImport))
    fail(`contract: ${component.cls} does not import the file preview from ../harness-file-preview/`);
  if (!text.includes(component.previewThemeImport))
    fail(`contract: ${component.cls} does not import its preview kind type from ../harness-file-preview/theme`);
  if (!text.includes(component.modelImport))
    fail(`contract: ${component.cls} does not import the session projection from ../workspace-activity-model`);
  if (!text.includes(component.terminalImport))
    fail(`contract: ${component.cls} does not import TerminalSurfaceComponent from the terminal entry`);
  if (text.includes(`from '../api/`)) fail(`contract: ${component.cls} keeps the flat sibling api path`);
  if (!text.includes(`from '@decaf-ts/for-angular'`))
    fail(`contract: ${component.cls} does not import DcfTranslatePipe from the primary library`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail(`contract: ${component.cls} imports src/lib relatively`);
  for (const member of component.members)
    if (!text.includes(member)) fail(`contract: ${component.cls} lost the '${member}' member`);

  if (!exists(PUBLIC_API)) fail(`contract: ${PUBLIC_API} is missing`);
  else {
    const api = read(PUBLIC_API);
    const folderExport = `from './workspaces/${component.base}/${component.base}.component'`;
    const flatExport = `from './workspaces/${component.base}.component'`;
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
    if (!theme.includes('as const satisfies'))
      fail(`contract: theme.ts does not write the theme const as 'as const satisfies'`);
    if (!theme.includes(component.themeType))
      fail(`contract: theme.ts lacks the '${component.themeType}' type alias`);
    for (const slot of component.slots)
      if (!new RegExp(`\\b${slot}\\b`).test(theme))
        fail(`contract: theme.ts lacks the '${slot}' slot`);
    if (!new RegExp(`\\bsessionStateTone\\b`).test(theme))
      fail(`contract: theme.ts lacks the 'sessionStateTone' record`);
    const record = /sessionStateTone:\s*\{([\s\S]*?)\}/.exec(theme);
    if (!record) fail(`contract: theme.ts lacks the sessionStateTone record body`);
    else
      for (const key of component.tones)
        if (!new RegExp(`\\b${key}\\b`).test(record[1]))
          fail(`contract: theme.ts lacks the sessionStateTone.${key} entry`);
    if (!theme.includes('dcf-harness-workspaces'))
      fail(`contract: theme.ts does not carry the dcf- hook prefix`);
  }

  const own = [text];
  for (const p of [`${base}.component.html`, `${base}.component.scss`, themePath])
    if (exists(p)) own.push(read(p));
  const ownText = own.join('\n');
  const literals = offPalette(ownText);
  if (literals.length) fail(`contract: ${component.cls} carries off-palette colour ${literals.join(',')}`);
  for (const white of ['#ffffff', '#fff'])
    if (ownText.toLowerCase().includes(white))
      fail(`contract: ${component.cls} carries the off-palette white ${white}`);
  if (ownText.includes('--dcf-alias-')) fail(`contract: ${component.cls} keeps an alias-variable fallback`);
  for (const keyword of ['Canvas', 'CanvasText', 'Highlight', 'ActiveText', 'GrayText', 'Mark', 'LinkText'])
    if (new RegExp(`\\b${keyword}\\b`).test(ownText))
      fail(`contract: ${component.cls} keeps the '${keyword}' CSS keyword`);
  for (const keyword of ['green', 'DarkOrange'])
    if (new RegExp(`\\b${keyword}\\b`).test(ownText))
      fail(`contract: ${component.cls} keeps the '${keyword}' colour fallback`);
  for (const state of ['is-active', 'is-directory', 'is-running'])
    if (ownText.includes(state)) fail(`contract: ${component.cls} keeps the old '${state}' state class`);

  const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
  if (html) {
    if (!html.includes('elementClass()'))
      fail(`contract: ${component.cls} template does not bind elementClass()`);
    if (!html.includes('theme.')) fail(`contract: ${component.cls} template does not bind theme slots`);
    if (html.includes('class="harness-workspaces'))
      fail(`contract: ${component.cls} template keeps old literal component classes`);
    for (const testid of component.testids)
      if (!html.includes(`data-testid="${testid}"`))
        fail(`contract: ${component.cls} template lost the '${testid}' testid`);
    for (const attribute of component.aria)
      if (!html.includes(attribute))
        fail(`contract: ${component.cls} template lost its ${attribute} usage`);
    for (const attribute of component.dataAttrs)
      if (!html.includes(attribute)) fail(`contract: ${component.cls} template lost its ${attribute} attribute`);
    for (const id of component.ids)
      if (!html.includes(`id="${id}"`)) fail(`contract: ${component.cls} template lost the '${id}' id`);
    // Match the id attribute at an attribute boundary, so a mandated
    // `data-testid="new-workspace-title"` (whose tail reads `id="new-workspace-title"`)
    // is not mistaken for the old id attribute.
    for (const oldId of component.oldIds)
      if (new RegExp(`(?:^|\\s)${oldId}`).test(html))
        fail(`contract: ${component.cls} template keeps the old id ${oldId}`);
    if (!html.includes('harness.workspaces.activity.state.'))
      fail(`contract: ${component.cls} template lost the consumer-owned harness.workspaces.activity.state. prefix`);
    for (const host of [
      'ngx-decaf-harness-scoped-credentials',
      'ngx-decaf-harness-scoped-integrations',
      'ngx-decaf-harness-file-preview',
      'ngx-decaf-terminal-surface',
    ])
      if (!html.includes(host)) fail(`contract: ${component.cls} template stopped hosting ${host}`);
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
      'sessionStateTone',
      'NgxMediaService',
      '../../testing/harness-ui-testing',
      'data-testid',
      'aria-current',
      'expectNoAxeViolations',
    ])
      if (!spec.includes(hook)) fail(`contract: the moved ${component.cls} spec lacks '${hook}'`);
    if (spec.includes(`from '../testing/`))
      fail(`contract: the moved ${component.cls} spec still imports the testing helpers from the flat path`);
    if (spec.includes('.harness-workspaces__'))
      fail(`contract: the moved ${component.cls} spec still selects '.harness-workspaces__'`);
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
    if (story.includes('.harness-workspaces__'))
      fail(`contract: the ${component.cls} story still selects the old component classes`);
  }
  if (!exists(component.storySpec)) fail(`contract: the ${component.cls} story spec is missing`);

  if (!exists(APP_PAGE)) fail(`contract: ${APP_PAGE} is missing`);
  else {
    const page = read(APP_PAGE);
    const folderImport = `from '../../../../harness-ui/workspaces/${component.base}/${component.base}.component'`;
    if (!page.includes(folderImport))
      fail(`contract: ${APP_PAGE} does not import ${component.cls} from the folder path`);
    if (page.includes(`harness-ui/workspaces/${component.base}.component'`))
      fail(`contract: ${APP_PAGE} still imports ${component.cls} from the flat path`);
  }
  if (!exists(APP_SPEC)) fail(`contract: ${APP_SPEC} is missing`);
  else {
    const appSpec = read(APP_SPEC);
    const folderImport = `from '../../../../harness-ui/workspaces/${component.base}/${component.base}.component'`;
    if (!appSpec.includes(folderImport))
      fail(`contract: ${APP_SPEC} does not import ${component.cls} from the folder path`);
    if (appSpec.includes(`harness-ui/workspaces/${component.base}.component'`))
      fail(`contract: ${APP_SPEC} still imports ${component.cls} from the flat path`);
    for (const testid of ['workspaces-entry', 'workspaces-editor-surface'])
      if (!appSpec.includes(testid))
        fail(`contract: ${APP_SPEC} does not select the '${testid}' testid`);
    if (appSpec.includes('.harness-workspaces__'))
      fail(`contract: ${APP_SPEC} still selects the old component classes`);
  }
}

function checkShared() {
  const types = read('src/harness-ui/api/types.ts');
  for (const required of [
    'WorkspaceView',
    'ProjectView',
    'SessionSummary',
    'WorkspaceDirectoryEntry',
    'WorkspaceDirectoryResult',
    'WorkspacePickerEntry',
    'WorkspaceActiveSessionView',
    'WorkspaceIndexStatus',
  ])
    if (!types.includes(required)) fail(`contract: src/harness-ui/api/types.ts lost ${required}`);

  const service = read('src/harness-ui/api/harness-api.service.ts');
  for (const required of [
    'workspaces',
    'createWorkspace',
    'workspacePickerList',
    'workspacePickerCreate',
    'assignProjectWorkspace',
    'workspaceProjects',
    'workspaceFiles',
    'workspaceFile',
    'workspaceFileBlob',
    'sessions',
    'archiveWorkspaceSession',
    'unarchiveWorkspaceSession',
  ])
    if (!service.includes(required)) fail(`contract: src/harness-ui/api/harness-api.service.ts lost ${required}`);

  const testing = read('src/harness-ui/testing/harness-ui-testing.ts');
  for (const required of [
    'createFakeHarnessApi',
    'harnessTestProviders',
    'mountHarness',
    'harnessRoot',
    'normalizeText',
    'expectNoAxeViolations',
    'StubTerminalSurfaceComponent',
  ])
    if (!testing.includes(required))
      fail(`contract: src/harness-ui/testing/harness-ui-testing.ts lost ${required}`);

  const fixtures = read('src/harness-ui/testing/harness-fixtures.ts');
  for (const required of [
    'workspaceView',
    'sessionSummary',
    'workspaceActivity',
    'workspaceIndexStatus',
    'directoryResult',
    'fileText',
    'projectView',
  ])
    if (!fixtures.includes(required))
      fail(`contract: src/harness-ui/testing/harness-fixtures.ts lost ${required}`);

  const modelPath = 'src/harness-ui/workspaces/workspace-activity-model.ts';
  if (!exists(modelPath)) fail(`contract: ${modelPath} is missing`);
  else {
    const model = read(modelPath);
    for (const required of [
      'buildWorkspaceSessionRows',
      'isActiveArchiveConflict',
      'mergeArchivedSessionIds',
      'summarizeWorkspaceIndex',
      'withoutArchivedSessionId',
    ])
      if (!model.includes(required)) fail(`contract: ${modelPath} lost ${required}`);
  }

  for (const p of [
    'src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.ts',
    'src/harness-ui/workspaces/harness-file-preview/theme.ts',
    'src/harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component.ts',
    'src/harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component.ts',
    'src/harness-ui/workspaces/harness-workspace-session.page.ts',
  ])
    if (!exists(p)) fail(`contract: the shared artifact ${p} is missing`);

  if (!SCOPED_GATE) {
    fail(
      `contract: ${SCOPED_SPEC} gate is missing from both specs/features and specs/.history`,
    );
  } else {
    const gate = read(SCOPED_GATE);
    if (!gate.includes('src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.ts'))
      fail(`contract: ${SCOPED_GATE} does not pin the moved workspaces page folder path`);
    if (!gate.includes(`from '../../projects/harness-scoped-credentials/harness-scoped-credentials.component'`))
      fail(`contract: ${SCOPED_GATE} does not expect the folder-level scoped-credentials import`);
    if (!gate.includes(`from '../../projects/harness-scoped-integrations/harness-scoped-integrations.component'`))
      fail(`contract: ${SCOPED_GATE} does not expect the folder-level scoped-integrations import`);
  }

  if (!exists(ENTRY_README)) {
    fail(`contract: ${ENTRY_README} is missing`);
  } else {
    const entry = read(ENTRY_README);
    if (!entry.includes('HarnessWorkspacesPage'))
      fail(`contract: ${ENTRY_README} does not name HarnessWorkspacesPage`);
    if (!/theme.ts/.test(entry)) fail(`contract: ${ENTRY_README} no longer states the theme.ts conversion`);
    if (!/inline/i.test(entry)) fail(`contract: ${ENTRY_README} no longer states the remaining inline-style parity`);
  }

  const flatImports = [
    `workspaces/harness-workspaces-page.component'`,
    `./harness-workspaces-page.component'`,
    `../harness-workspaces-page.component'`,
  ];
  const stack = ['src'];
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) {
        if (!['node_modules', 'dist', 'www', '.angular', 'harness-workspaces-page'].includes(name)) stack.push(p);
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
    console.error(`\ncheck-harness-workspaces-page-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-workspaces-page-contract: row 88 assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
