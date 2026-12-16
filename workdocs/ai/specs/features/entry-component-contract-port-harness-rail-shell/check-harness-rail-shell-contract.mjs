#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/check-harness-rail-shell-contract
 * @description Mechanical gate for the harness-ui rail and shell contract slice (roadmap rows 91
 * and 92) and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 91 and 92 are assigned to this spec in both
 * the shared roadmap and its inventory, and that row 90 (`HarnessBreadcrumbComponent`, the
 * command-palette/breadcrumb slice) and row 93 (`DcfChatReferenceTextComponent`, the next pending
 * row) stay outside this spec. `--contract` validates that both components satisfy the repository
 * component contract: six artifacts in their own folder, no inline template/styles and no host
 * metadata, `@Dynamic()` + `IDecafComponent` + the dark toggle, palette-only theme slots with the
 * `dcf-` hook prefix, the stable testids and state attributes, the preserved responsive
 * breakpoints as theme utilities, the migrated specs/stories and the folder-path exports. It is
 * expected to fail before the implementation and to pass at the reviewed HEAD. No screenshot is
 * produced or inspected (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry is the
 * visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-rail-shell';
const STATUS = `in spec ${SPEC}`;
const PUBLIC_API = 'src/harness-ui/public-api.ts';
const ENTRY_README = 'src/harness-ui/README.md';

const RAIL = {
  index: 91,
  cls: 'HarnessRailComponent',
  tag: 'ngx-decaf-harness-rail',
  folder: 'src/harness-ui/shell/harness-rail',
  base: 'harness-rail',
  old: 'src/harness-ui/shell/harness-rail.component.ts',
  oldSpec: 'src/harness-ui/shell/harness-rail.component.spec.ts',
  hook: 'dcf-harness-rail',
  oldClass: '.harness-rail__',
  hostRule: 'display: block',
  typesImport: `from '../../types'`,
  themeName: 'IHarnessRailTheme',
  themeConst: 'harnessRailTheme',
  slots: ['root', 'list', 'item', 'button', 'buttonActive', 'glyph', 'badge'],
  testids: [
    'harness-rail',
    'harness-rail-list',
    'harness-rail-item',
    'harness-rail-button',
    'harness-rail-glyph',
    'harness-rail-badge',
  ],
  members: [
    'items',
    'label',
    'itemActivated',
    'activate',
    'className',
    'uid',
    'locale',
    'refreshing',
    'enableDarkMode',
    'elementClass',
    'NgxMediaService',
    'generateRandomValue',
    'untracked',
    'AngularEngineKeys',
  ],
  aria: ['aria-label', '[attr.aria-current]', 'aria-hidden', '[disabled]'],
  specHooks: ['buttonActive'],
  specForbidden: ['is-active'],
  story: 'src/stories/harness-ui/harness-rail.stories.ts',
  storySpec: 'src/stories/harness-ui/harness-rail.stories.spec.ts',
  storyExports: ['Default', 'States', 'Empty', 'DarkMode'],
  storyHooks: [],
  extraContract: (_comp, text, html, theme) => {
    const problems = [];
    if (!html.includes('[disabled]')) problems.push('the rail button lost its disabled binding');
    if (!html.includes('charAt(0)')) problems.push('the rail glyph lost its first-letter fallback');
    if (!html.includes('item.badge !== null')) problems.push('the rail badge lost its null guard');
    if (!theme.includes('hover:bg-primary-50'))
      problems.push('the rail buttonActive slot does not keep the active surface on hover');
    return problems;
  },
};

const SHELL = {
  index: 92,
  cls: 'HarnessShellComponent',
  tag: 'ngx-decaf-harness-shell',
  folder: 'src/harness-ui/shell/harness-shell',
  base: 'harness-shell',
  old: 'src/harness-ui/shell/harness-shell.component.ts',
  oldSpec: 'src/harness-ui/shell/harness-shell.component.spec.ts',
  hook: 'dcf-harness-shell',
  oldClass: '.harness-shell__',
  hostRule: 'display: block',
  typesImport: null,
  themeName: 'IHarnessShellTheme',
  themeConst: 'harnessShellTheme',
  slots: [
    'root',
    'sidebarTrackHidden',
    'inspectorTrackHidden',
    'rail',
    'topbar',
    'sidebar',
    'main',
    'inspector',
    'inspectorDrawer',
    'dock',
    'toggle',
    'close',
    'backdrop',
  ],
  testids: [
    'harness-shell',
    'harness-shell-rail',
    'harness-shell-topbar',
    'harness-shell-sidebar',
    'harness-shell-main',
    'harness-shell-inspector',
    'harness-shell-dock',
    'inspector-toggle',
    'harness-shell-inspector-close',
    'harness-shell-inspector-backdrop',
  ],
  members: [
    'showSidebar',
    'showInspector',
    'showDock',
    'sidebarLabel',
    'inspectorLabel',
    'inspectorCloseLabel',
    'mobileInspectorOpen',
    'toggleMobileInspector',
    'closeMobileInspector',
    'className',
    'uid',
    'locale',
    'refreshing',
    'enableDarkMode',
    'elementClass',
    'NgxMediaService',
    'generateRandomValue',
    'untracked',
    'AngularEngineKeys',
  ],
  aria: ['aria-label', 'aria-controls', 'aria-expanded', 'aria-hidden'],
  specHooks: ['data-drawer'],
  specForbidden: ['harness-shell--'],
  story: 'src/stories/harness-ui/harness-shell.stories.ts',
  storySpec: 'src/stories/harness-ui/harness-shell.stories.spec.ts',
  storyExports: [
    'Default',
    'SidebarHidden',
    'InspectorHidden',
    'DockHidden',
    'CustomLabels',
    'MobileDrawer',
    'DarkMode',
  ],
  storyHooks: ['inspector-toggle', 'harness-shell-inspector-close', 'data-drawer'],
  extraContract: (_comp, _text, html, theme) => {
    const problems = [];
    for (const state of ['data-sidebar', 'data-inspector', 'data-dock', 'data-drawer'])
      if (!html.includes(state)) problems.push(`the shell root lost its ${state} state attribute`);
    if (!html.includes('aria-controls="harness-shell-inspector"'))
      problems.push('the shell toggle lost its aria-controls target');
    if (!html.includes('id="harness-shell-inspector"'))
      problems.push('the shell inspector lost its id');
    for (const variant of ['max-[1280px]:', 'max-[1024px]:', 'max-[768px]:'])
      if (!theme.includes(variant)) problems.push(`the shell theme lost the ${variant} breakpoint variant`);
    for (const prop of [
      '--dcf-harness-shell-sidebar-width',
      '--dcf-harness-shell-inspector-width',
      '--dcf-harness-shell-rail-width',
      '--dcf-harness-shell-topbar-height',
    ])
      if (!theme.includes(prop)) problems.push(`the shell theme lost the ${prop} geometry property`);
    return problems;
  },
};

const COMPS = [RAIL, SHELL];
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

function leafKeys(tree, prefix = '') {
  const keys = [];
  for (const [key, value] of Object.entries(tree)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object') keys.push(...leafKeys(value, full));
    else keys.push(full);
  }
  return keys;
}

function checkRoadmapState() {
  for (const comp of COMPS) {
    const roadmap = parseRoadmapRow(comp.index);
    if (!roadmap) {
      fail(`roadmap has no row ${comp.index}`);
    } else {
      if (roadmap.cls !== comp.cls)
        fail(`roadmap row ${comp.index} is ${roadmap.cls}, expected ${comp.cls}`);
      if (roadmap.tag !== comp.tag)
        fail(`roadmap row ${comp.index} is ${roadmap.tag}, expected ${comp.tag}`);
      if (roadmap.status !== STATUS)
        fail(`roadmap row ${comp.index} status is '${roadmap.status}', expected '${STATUS}'`);
      if (roadmap.spec !== SPEC)
        fail(`roadmap row ${comp.index} spec is '${roadmap.spec}', expected this spec`);
    }
    const inventory = parseInventoryRow(comp.index);
    if (!inventory) {
      fail(`inventory has no row ${comp.index}`);
    } else {
      if (inventory.status !== STATUS)
        fail(`inventory row ${comp.index} status is '${inventory.status}', expected '${STATUS}'`);
      if (inventory.tag !== comp.tag)
        fail(`inventory row ${comp.index} tag is '${inventory.tag}', expected ${comp.tag}`);
      if (inventory.cls !== comp.cls)
        fail(`inventory row ${comp.index} cls is '${inventory.cls}', expected ${comp.cls}`);
    }
    const moved = `${comp.folder}/${comp.base}.component.ts`;
    if (!exists(comp.old) && !exists(moved))
      fail(`contract: ${comp.cls} exists neither at ${comp.old} nor at ${moved}`);
  }
  for (const neighbour of [90, 93]) {
    const row = parseRoadmapRow(neighbour);
    if (!row) {
      fail(`roadmap has no row ${neighbour} (it must stay outside this spec)`);
      continue;
    }
    if (row.status.includes(SPEC) || row.spec === SPEC)
      fail(`roadmap row ${neighbour} is assigned to this spec; it must stay outside it`);
  }
}

function checkComponent(comp) {
  const file = `${comp.folder}/${comp.base}.component.ts`;
  if (exists(comp.old)) fail(`contract: ${comp.cls} still sits at the flat path ${comp.old}`);
  if (exists(comp.oldSpec))
    fail(`contract: the flat ${comp.cls} spec still exists at ${comp.oldSpec}`);
  if (!exists(file)) {
    fail(`contract: ${comp.cls} has no ${file}`);
    return;
  }
  const base = `${comp.folder}/${comp.base}`;
  const required = [
    `${base}.component.html`,
    `${base}.component.scss`,
    `${comp.folder}/theme.ts`,
    `${base}.component.spec.ts`,
    `${comp.folder}/README.md`,
  ];
  for (const p of required) if (!exists(p)) fail(`contract: ${comp.cls} lacks ${p}`);

  const readmePath = `${comp.folder}/README.md`;
  if (exists(readmePath)) {
    const text = read(readmePath);
    if (!/Consumer API/i.test(text))
      fail(`contract: the ${comp.cls} README has no Consumer API section`);
    if (!/Gotchas/i.test(text)) fail(`contract: the ${comp.cls} README has no Gotchas section`);
    if (!/data-testid/i.test(text))
      fail(`contract: the ${comp.cls} README does not document the data-testid contract`);
    if (!new RegExp(`${comp.cls}|${comp.tag}`).test(text))
      fail(`contract: the ${comp.cls} README does not name the component`);
  }

  const text = read(file);
  if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
    fail(`contract: ${comp.cls} keeps an inline template or styles`);
  if (/host\s*:\s*\{/.test(text)) fail(`contract: ${comp.cls} keeps host metadata; bind state in the template`);
  if (!text.includes('templateUrl')) fail(`contract: ${comp.cls} lacks templateUrl`);
  if (!text.includes('styleUrl')) fail(`contract: ${comp.cls} lacks styleUrl`);
  if (!text.includes('@Dynamic')) fail(`contract: ${comp.cls} lacks @Dynamic()`);
  if (!text.includes('implements IDecafComponent')) fail(`contract: ${comp.cls} lacks IDecafComponent`);
  if (!text.includes('ChangeDetectionStrategy.OnPush'))
    fail(`contract: ${comp.cls} lost its existing OnPush strategy`);
  if (!text.includes(comp.tag)) fail(`contract: ${comp.cls} lost its selector`);
  if (comp.typesImport && !text.includes(comp.typesImport))
    fail(`contract: ${comp.cls} does not import its entry types from ${comp.typesImport}`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail(`contract: ${comp.cls} imports src/lib relatively`);
  if (!text.includes(`from '@decaf-ts/for-angular'`))
    fail(`contract: ${comp.cls} does not import the primary library`);
  for (const member of comp.members)
    if (!new RegExp(`\\b${member}\\b`).test(text))
      fail(`contract: ${comp.cls} lost its '${member}' member`);

  const themePath = `${comp.folder}/theme.ts`;
  if (!exists(themePath)) return;
  const theme = read(themePath);
  if (!theme.includes(comp.themeName)) fail(`contract: theme.ts lacks ${comp.themeName}`);
  if (!theme.includes(comp.themeConst)) fail(`contract: theme.ts lacks ${comp.themeConst}`);
  if (!theme.includes('as const satisfies'))
    fail(`contract: theme.ts does not write the theme const as 'as const satisfies'`);
  for (const slot of comp.slots)
    if (!new RegExp(`\\b${slot}\\b`).test(theme)) fail(`contract: theme.ts lacks the '${slot}' slot`);
  if (!theme.includes(comp.hook)) fail(`contract: theme.ts does not carry the ${comp.hook} hook prefix`);

  const htmlPath = `${base}.component.html`;
  const html = exists(htmlPath) ? read(htmlPath) : '';
  if (!html) return;
  if (!html.includes('elementClass()')) fail(`contract: ${comp.cls} template does not bind elementClass()`);
  if (!html.includes('theme.')) fail(`contract: ${comp.cls} template does not bind theme slots`);
  if (html.includes(`class="${comp.oldClass.slice(1)}`))
    fail(`contract: ${comp.cls} template keeps a literal old component class`);
  for (const testid of comp.testids)
    if (!html.includes(`data-testid="${testid}"`))
      fail(`contract: ${comp.cls} template lost the '${testid}' testid`);
  for (const attribute of comp.aria)
    if (!html.includes(attribute)) fail(`contract: ${comp.cls} template lost its ${attribute} usage`);

  const scssPath = `${base}.component.scss`;
  const scss = exists(scssPath) ? read(scssPath) : '';
  if (!scss) return;
  if (!scss.includes(':host')) fail(`contract: ${comp.cls} host stylesheet has no :host rule`);
  if (!scss.includes(comp.hostRule))
    fail(`contract: ${comp.cls} host stylesheet lost the '${comp.hostRule}' declaration`);
  if ((scss.match(/\{/g) ?? []).length !== 1)
    fail(`contract: ${comp.cls} host stylesheet keeps more than the :host rule`);
  for (const bad of ['@media', '@keyframes', 'color-mix', '.harness-', '.dcf-', 'color:'])
    if (scss.includes(bad)) fail(`contract: ${comp.cls} host stylesheet keeps '${bad}'`);

  const specPath = `${base}.component.spec.ts`;
  if (exists(specPath)) {
    const spec = read(specPath);
    for (const hook of [`from './theme'`, comp.themeConst, 'NgxMediaService', 'data-testid', ...comp.specHooks])
      if (!spec.includes(hook)) fail(`contract: the moved ${comp.cls} spec lacks '${hook}'`);
    if (spec.includes(comp.oldClass))
      fail(`contract: the moved ${comp.cls} spec still selects '${comp.oldClass}'`);
    if (spec.includes('componentStyles'))
      fail(`contract: the moved ${comp.cls} spec still reads the component source`);
    for (const bad of comp.specForbidden)
      if (spec.includes(bad)) fail(`contract: the moved ${comp.cls} spec still uses '${bad}'`);
  }

  for (const p of [text, html, scss, theme]) {
    const literals = offPalette(p);
    if (literals.length) fail(`contract: ${comp.cls} carries off-palette colour ${literals.join(',')}`);
    if (p.includes('--dcf-alias-')) fail(`contract: ${comp.cls} keeps an alias-variable fallback`);
    for (const keyword of ['Canvas', 'CanvasText', 'Highlight', 'ActiveText', 'GrayText', 'Mark', 'LinkText'])
      if (new RegExp(`\\b${keyword}\\b`).test(p)) fail(`contract: ${comp.cls} keeps the '${keyword}' CSS keyword`);
    if (p.includes(comp.oldClass)) fail(`contract: ${comp.cls} keeps the old '${comp.oldClass}' class`);
  }
  if (comp === RAIL && [text, html, scss, theme].some((p) => p.includes('is-active')))
    fail(`contract: ${comp.cls} keeps the old is-active state class`);
  if (comp === SHELL && [text, html].some((p) => p.includes('harness-shell--')))
    fail(`contract: ${comp.cls} keeps the old harness-shell-- state classes`);

  for (const problem of comp.extraContract(comp, text, html, theme)) fail(`contract: ${problem}`);

  if (!exists(comp.story)) {
    fail(`contract: the ${comp.cls} story ${comp.story} is missing`);
  } else {
    const story = read(comp.story);
    if (!dark(story)) fail(`contract: the ${comp.cls} story has no dark-mode entry`);
    for (const name of comp.storyExports)
      if (!new RegExp(`export const ${name}\\b`).test(story))
        fail(`contract: the ${comp.cls} story lost the '${name}' export`);
    for (const hook of comp.storyHooks)
      if (!story.includes(hook)) fail(`contract: the ${comp.cls} story play lost '${hook}'`);
    if (story.includes(comp.oldClass))
      fail(`contract: the ${comp.cls} story still selects the old component classes`);
  }
  if (!exists(comp.storySpec)) fail(`contract: the ${comp.cls} story spec is missing`);
}

function checkPublicApi() {
  if (!exists(PUBLIC_API)) {
    fail(`contract: ${PUBLIC_API} is missing`);
    return;
  }
  const api = read(PUBLIC_API);
  for (const comp of COMPS) {
    const folderExport = `from './${comp.folder.replace('src/harness-ui/', '')}/${comp.base}.component'`;
    if (!api.includes(folderExport))
      fail(`contract: ${PUBLIC_API} does not export ${comp.cls} from its folder path`);
    const flatExport = `from './${comp.old.replace('src/harness-ui/', '').replace('.ts', '')}'`;
    if (api.includes(flatExport))
      fail(`contract: ${PUBLIC_API} still exports ${comp.cls} from the flat path`);
  }
  if (!api.includes('HarnessBreadcrumbComponent'))
    fail(`contract: ${PUBLIC_API} lost the HarnessBreadcrumbComponent export (sibling rows 89-90)`);
}

function checkShared() {
  const types = read('src/harness-ui/types.ts');
  for (const required of ['HarnessRailItem', 'HarnessRailItemId'])
    if (!types.includes(required)) fail(`contract: src/harness-ui/types.ts lost ${required}`);

  const testing = read('src/harness-ui/testing/harness-ui-testing.ts');
  for (const required of ['createTranslateStub', 'mountHarness', 'harnessRoot'])
    if (!testing.includes(required)) fail(`contract: src/harness-ui/testing/harness-ui-testing.ts lost ${required}`);

  if (!exists(ENTRY_README)) {
    fail(`contract: ${ENTRY_README} is missing`);
  } else {
    const entry = read(ENTRY_README);
    for (const name of ['HarnessRailComponent', 'HarnessShellComponent'])
      if (!entry.includes(name)) fail(`contract: ${ENTRY_README} does not name ${name}`);
    if (!/theme.ts/.test(entry)) fail(`contract: ${ENTRY_README} no longer states the theme.ts conversion`);
    if (!/inline/i.test(entry)) fail(`contract: ${ENTRY_README} no longer states the remaining inline-style parity`);
  }

  const en = leafKeys(JSON.parse(read('src/lib/i18n/data/en.json'))).sort();
  const pt = leafKeys(JSON.parse(read('src/lib/i18n/data/pt.json'))).sort();
  if (en.join('\n') !== pt.join('\n'))
    fail('contract: src/lib/i18n/data/en.json and pt.json no longer share the same key set');

  const flatImports = [
    `from './shell/harness-rail.component'`,
    `from '../shell/harness-rail.component'`,
    `from 'shell/harness-rail.component'`,
    `from './shell/harness-shell.component'`,
    `from '../shell/harness-shell.component'`,
    `from 'shell/harness-shell.component'`,
  ];
  const stack = ['src'];
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) {
        if (!['node_modules', 'dist', 'www', '.angular', 'harness-rail', 'harness-shell'].includes(name))
          stack.push(p);
      } else if (name.endsWith('.ts') || name.endsWith('.html')) {
        const content = read(p);
        for (const flat of flatImports)
          if (content.includes(flat)) fail(`contract: ${p} still imports a flat rail/shell path ${flat}`);
      }
    }
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) {
    for (const comp of COMPS) checkComponent(comp);
    checkPublicApi();
    checkShared();
  }
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-harness-rail-shell-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-rail-shell-contract: rows 91-92 assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
