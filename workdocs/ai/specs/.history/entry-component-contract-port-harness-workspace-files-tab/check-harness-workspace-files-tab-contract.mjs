#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab/check-harness-workspace-files-tab-contract
 * @description Mechanical gate for the harness-ui workspace files tab contract slice (roadmap
 * row 87) and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap row 87 is assigned to this spec in both the
 * shared roadmap and its inventory, and that row 86 (`HarnessProjectsPage`, the sibling spec)
 * and row 88 (`HarnessWorkspacesPage`, the next pending row) stay outside this spec.
 * `--contract` validates that `HarnessWorkspaceFilesTab` satisfies the repository component
 * contract, that its consumers import it from the folder path and select the stable testids,
 * and that the shared API and testing layers are unchanged; it is expected to fail before the
 * implementation and to pass at the reviewed HEAD. No screenshot is produced or inspected
 * (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-workspace-files-tab';
const STATUS = `in spec ${SPEC}`;
const WORKSPACES = 'src/harness-ui/workspaces';
const PUBLIC_API = 'src/harness-ui/public-api.ts';
const ENTRY_README = 'src/harness-ui/README.md';

const TESTIDS = [
  'workspace-files',
  'workspace-files-path',
  'workspace-files-up',
  'workspace-files-state',
  'workspace-files-error',
  'workspace-files-retry',
  'workspace-files-list',
  'workspace-files-entry',
  'workspace-files-preview',
  'workspace-files-preview-path',
  'workspace-files-preview-close',
  'workspace-files-preview-state',
  'workspace-files-preview-error',
  'workspace-files-preview-retry',
];
const SLOTS = [
  'root',
  'header',
  'path',
  'up',
  'list',
  'entry',
  'entryDirectory',
  'state',
  'stateError',
  'retry',
  'preview',
  'previewHeader',
  'previewPath',
];
const COMPONENT = {
  index: 87,
  cls: 'HarnessWorkspaceFilesTab',
  tag: 'ngx-decaf-harness-workspace-files-tab',
  folder: `${WORKSPACES}/harness-workspace-files-tab`,
  base: 'harness-workspace-files-tab',
  old: `${WORKSPACES}/harness-workspace-files-tab.component.ts`,
  oldSpec: `${WORKSPACES}/harness-workspace-files-tab.component.spec.ts`,
  slots: SLOTS,
  testids: TESTIDS,
  members: [
    'workspaceId',
    'fileSelected',
    'entries',
    'loading',
    'error',
    'currentPath',
    'history',
    'previewPath',
    'previewKind',
    'previewText',
    'previewImageUrl',
    'previewLoading',
    'previewError',
    'reload',
    'load',
    'activate',
    'openPreview',
    'reloadPreview',
    'closePreview',
    'goUp',
    'revokeImageUrl',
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
  themeName: 'IHarnessWorkspaceFilesTabTheme',
  themeConst: 'harnessWorkspaceFilesTabTheme',
  i18n: [
    'harness.common.retry',
    'harness.workspaces.fileLoading',
    'harness.workspaces.filesEmpty',
    'harness.workspaces.filesLoading',
    'harness.workspaces.goUp',
    'harness.workspaces.pick',
    'harness.workspaces.preview.close',
  ],
  aria: ['aria-busy', 'aria-label', 'aria-hidden', 'role="status"', 'role="alert"', 'role="list"'],
  story: 'src/stories/harness-ui/harness-workspace-files-tab.stories.ts',
  storySpec: 'src/stories/harness-ui/harness-workspace-files-tab.stories.spec.ts',
  storyExports: [
    'Default',
    'DirectoryNavigation',
    'FileSelected',
    'PreviewError',
    'NoWorkspace',
    'Loading',
    'Error',
    'Empty',
    'DarkMode',
  ],
  storyHooks: ['workspace-files-entry', 'workspace-files-path', 'workspace-files-up'],
  apiImport: `from '../../api/types'`,
  apiServiceImport: `from '../../api/harness-api.service'`,
  errorsImport: `from '../../api/errors'`,
  previewImport: `from '../harness-file-preview/harness-file-preview.component'`,
  previewThemeImport: `from '../harness-file-preview/theme'`,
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
  for (const neighbour of [86, 88]) {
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
  if (!text.includes(component.previewImport))
    fail(`contract: ${component.cls} does not import the file preview from ../harness-file-preview/`);
  if (!text.includes(component.previewThemeImport))
    fail(`contract: ${component.cls} does not import its preview kind type from ../harness-file-preview/theme`);
  if (text.includes(`from '../api/`))
    fail(`contract: ${component.cls} keeps the flat sibling api path`);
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
    for (const slot of component.slots)
      if (!new RegExp(`\\b${slot}\\b`).test(theme)) fail(`contract: theme.ts lacks the '${slot}' slot`);
    if (!theme.includes('dcf-harness-workspace-files'))
      fail(`contract: theme.ts does not carry the dcf- hook prefix`);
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
  if (ownText.includes('is-directory'))
    fail(`contract: ${component.cls} keeps the old is-directory state class`);

  const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
  if (html) {
    if (!html.includes('elementClass()'))
      fail(`contract: ${component.cls} template does not bind elementClass()`);
    if (!html.includes('theme.')) fail(`contract: ${component.cls} template does not bind theme slots`);
    if (html.includes('class="harness-workspace-files'))
      fail(`contract: ${component.cls} template keeps old literal component classes`);
    for (const testid of component.testids)
      if (!html.includes(`data-testid="${testid}"`))
        fail(`contract: ${component.cls} template lost the '${testid}' testid`);
    for (const attribute of component.aria)
      if (!html.includes(attribute))
        fail(`contract: ${component.cls} template lost its ${attribute} usage`);
    if (!html.includes('harness.workspaces.preview'))
      fail(`contract: ${component.cls} template lost the consumer-owned harness.workspaces.preview key`);
    if (!html.includes('ngx-decaf-harness-file-preview'))
      fail(`contract: ${component.cls} template stopped hosting ngx-decaf-harness-file-preview`);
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
    for (const bad of ['@media', '@keyframes', 'color-mix', '.harness-', '.dcf-harness-', 'color:'])
      if (scss.includes(bad)) fail(`contract: ${component.cls} host stylesheet keeps '${bad}'`);
  }

  const specPath = `${base}.component.spec.ts`;
  if (exists(specPath)) {
    const spec = read(specPath);
    for (const hook of [
      `from './theme'`,
      component.themeConst,
      'entryDirectory',
      'NgxMediaService',
      '../../testing/harness-ui-testing',
      'data-testid',
    ])
      if (!spec.includes(hook)) fail(`contract: the moved ${component.cls} spec lacks '${hook}'`);
    if (spec.includes(`from '../testing/`))
      fail(`contract: the moved ${component.cls} spec still imports the testing helpers from the flat path`);
    if (spec.includes('.harness-workspace-files__'))
      fail(`contract: the moved ${component.cls} spec still selects '.harness-workspace-files__'`);
    if (spec.includes('componentStyles'))
      fail(`contract: the moved ${component.cls} spec still reads inline styles`);
    if (spec.includes('is-directory'))
      fail(`contract: the moved ${component.cls} spec still asserts the is-directory class`);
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
    if (story.includes('.harness-workspace-files__'))
      fail(`contract: the ${component.cls} story still selects the old component classes`);
  }
  if (!exists(component.storySpec)) fail(`contract: the ${component.cls} story spec is missing`);
}

function checkShared() {
  const types = read('src/harness-ui/api/types.ts');
  for (const required of ['WorkspaceDirectoryEntry', 'WorkspaceDirectoryResult'])
    if (!types.includes(required)) fail(`contract: src/harness-ui/api/types.ts lost ${required}`);

  const service = read('src/harness-ui/api/harness-api.service.ts');
  for (const required of ['workspaceFiles', 'workspaceFile', 'workspaceFileBlob'])
    if (!service.includes(required)) fail(`contract: src/harness-ui/api/harness-api.service.ts lost ${required}`);

  const testing = read('src/harness-ui/testing/harness-ui-testing.ts');
  for (const required of [
    'createFakeHarnessApi',
    'harnessTestProviders',
    'mountHarness',
    'harnessRoot',
    'normalizeText',
    'expectNoAxeViolations',
  ])
    if (!testing.includes(required))
      fail(`contract: src/harness-ui/testing/harness-ui-testing.ts lost ${required}`);

  const fixtures = read('src/harness-ui/testing/harness-fixtures.ts');
  if (!fixtures.includes('directoryResult'))
    fail('contract: src/harness-ui/testing/harness-fixtures.ts lost directoryResult');

  for (const p of [
    'src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.ts',
    'src/harness-ui/workspaces/harness-file-preview/theme.ts',
  ])
    if (!exists(p)) fail(`contract: the ported file preview artifact ${p} is missing`);

  if (!exists(ENTRY_README)) {
    fail(`contract: ${ENTRY_README} is missing`);
  } else {
    const entry = read(ENTRY_README);
    if (!entry.includes('HarnessWorkspaceFilesTab'))
      fail(`contract: ${ENTRY_README} does not name HarnessWorkspaceFilesTab`);
    if (!entry.includes('harness.workspaces.preview'))
      fail(`contract: ${ENTRY_README} no longer lists the consumer-owned harness.workspaces.preview key`);
    if (!/theme.ts/.test(entry)) fail(`contract: ${ENTRY_README} no longer states the theme.ts conversion`);
    if (!/inline/i.test(entry)) fail(`contract: ${ENTRY_README} no longer states the remaining inline-style parity`);
  }

  const flatImports = [
    `workspaces/harness-workspace-files-tab.component'`,
    `./harness-workspace-files-tab.component'`,
    `../harness-workspace-files-tab.component'`,
  ];
  const stack = ['src'];
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) {
        if (!['node_modules', 'dist', 'www', '.angular', 'harness-workspace-files-tab'].includes(name)) stack.push(p);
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
    console.error(`\ncheck-harness-workspace-files-tab-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-workspace-files-tab-contract: row 87 assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
