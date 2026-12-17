#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/check-harness-command-palette-breadcrumb-contract
 * @description Mechanical gate for the harness-ui command palette and breadcrumb contract slice
 * (roadmap rows 89 and 90) and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 89 and 90 are assigned to this spec in both
 * the shared roadmap and its inventory, and that row 88 (`HarnessWorkspacesPage`, the sibling
 * spec) and row 91 (`HarnessRailComponent`, the next pending row) stay outside this spec.
 * `--contract` validates that both components satisfy the repository component contract, that
 * their consumers import the breadcrumb from the folder path and select the stable testids, and
 * that the shared types and testing layers are unchanged; it is expected to fail before the
 * implementation and to pass at the reviewed HEAD. No screenshot is produced or inspected
 * (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-command-palette-breadcrumb';
const STATUS = `in spec ${SPEC}`;
const PUBLIC_API = 'src/harness-ui/public-api.ts';
const ENTRY_README = 'src/harness-ui/README.md';
const APP_SPEC = 'src/app/pages/harness/command-palette/command-palette.page.spec.ts';

const PALETTE = {
  index: 89,
  cls: 'HarnessCommandPaletteComponent',
  tag: 'ngx-decaf-harness-command-palette',
  folder: 'src/harness-ui/command-palette',
  base: 'harness-command-palette',
  old: null,
  oldSpec: null,
  hook: 'dcf-harness-command-palette',
  oldClass: '.harness-palette__',
  hostRule: 'display: contents',
  typesImport: `from '../types'`,
  themeName: 'IHarnessCommandPaletteTheme',
  themeConst: 'harnessCommandPaletteTheme',
  slots: [
    'root',
    'backdrop',
    'search',
    'input',
    'list',
    'empty',
    'option',
    'optionActive',
    'label',
    'category',
    'shortcut',
  ],
  testids: [
    'command-palette',
    'command-palette-backdrop',
    'command-palette-input',
    'command-palette-list',
    'command-palette-empty',
    'command-palette-option',
    'command-palette-option-label',
    'command-palette-option-category',
    'command-palette-option-shortcut',
  ],
  members: [
    'commands',
    'label',
    'placeholder',
    'emptyLabel',
    'open',
    'commandSelected',
    'dismissed',
    'query',
    'activeIndex',
    'listId',
    'filtered',
    'activeDescendant',
    'optionId',
    'setActive',
    'onQuery',
    'onInputKeydown',
    'move',
    'select',
    'close',
    'toggle',
    'onDocumentKeydown',
    'matches',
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
  aria: [
    'role="dialog"',
    'aria-modal',
    'role="combobox"',
    'aria-autocomplete',
    'aria-expanded',
    'aria-controls',
    'aria-activedescendant',
    'role="listbox"',
    'role="option"',
    'aria-selected',
    'aria-disabled',
    'aria-hidden',
  ],
  specHooks: ['optionActive'],
  specForbidden: ['is-active'],
  story: 'src/stories/harness-ui/harness-command-palette.stories.ts',
  storySpec: 'src/stories/harness-ui/harness-command-palette.stories.spec.ts',
  storyExports: ['Default', 'Closed', 'Hr', 'Empty', 'Disabled', 'Filter', 'Keyboard', 'Dismiss', 'DarkMode'],
  storyHooks: ['command-palette-input', 'command-palette-option', 'command-palette-option-label'],
  extraContract: (comp, text, html) => {
    if (!text.includes('this.uid()')) return ['the palette ids do not derive from uid()'];
    if (!/listId\s*=\s*computed/.test(text)) return ['listId is not a computed over uid()'];
    if (text.includes('nextPaletteInstance')) return ['the palette still keeps the module id counter'];
    if (!html.includes('aria-selected')) return ['the palette option lost aria-selected'];
    return [];
  },
};

const BREADCRUMB = {
  index: 90,
  cls: 'HarnessBreadcrumbComponent',
  tag: 'ngx-decaf-harness-breadcrumb',
  folder: 'src/harness-ui/shell/harness-breadcrumb',
  base: 'harness-breadcrumb',
  old: 'src/harness-ui/shell/harness-breadcrumb.component.ts',
  oldSpec: 'src/harness-ui/shell/harness-breadcrumb.component.spec.ts',
  hook: 'dcf-harness-breadcrumb',
  oldClass: '.harness-breadcrumb__',
  hostRule: 'display: block',
  typesImport: `from '../../types'`,
  themeName: 'IHarnessBreadcrumbTheme',
  themeConst: 'harnessBreadcrumbTheme',
  slots: ['root', 'list', 'item', 'link', 'current', 'separator'],
  testids: [
    'breadcrumb',
    'breadcrumb-list',
    'breadcrumb-item',
    'breadcrumb-link',
    'breadcrumb-current',
    'breadcrumb-separator',
  ],
  members: [
    'items',
    'label',
    'navigate',
    'select',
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
  aria: ['aria-label', 'aria-current="page"', 'aria-hidden'],
  specHooks: ['aria-current'],
  specForbidden: [],
  story: 'src/stories/harness-ui/harness-breadcrumb.stories.ts',
  storySpec: 'src/stories/harness-ui/harness-breadcrumb.stories.spec.ts',
  storyExports: ['Default', 'Buttons', 'SingleItem', 'Empty', 'LongContent', 'DarkMode'],
  storyHooks: [],
  extraContract: (_comp, _text, html) => {
    if (!html.includes('<button') || !html.includes('<a ')) return ['the breadcrumb lost its anchor/button branches'];
    return [];
  },
};

const COMPS = [PALETTE, BREADCRUMB];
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
    if (comp.old && !exists(comp.old) && !exists(moved))
      fail(`contract: ${comp.cls} exists neither at ${comp.old} nor at ${moved}`);
    if (!comp.old && !exists(moved)) fail(`contract: ${comp.cls} has no ${moved}`);
  }
  for (const neighbour of [88, 91]) {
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
  if (comp.old && exists(comp.old)) fail(`contract: ${comp.cls} still sits at the flat path ${comp.old}`);
  if (comp.oldSpec && exists(comp.oldSpec))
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
  if (/template\s*:\s*/.test(text) || /styles\s*:\s*\[/.test(text))
    fail(`contract: ${comp.cls} keeps an inline template or styles`);
  if (/host\s*:\s*\{/.test(text)) fail(`contract: ${comp.cls} keeps host metadata; bind classes in the template`);
  if (!text.includes('templateUrl')) fail(`contract: ${comp.cls} lacks templateUrl`);
  if (!text.includes('styleUrl')) fail(`contract: ${comp.cls} lacks styleUrl`);
  if (!text.includes('@Dynamic')) fail(`contract: ${comp.cls} lacks @Dynamic()`);
  if (!text.includes('implements IDecafComponent')) fail(`contract: ${comp.cls} lacks IDecafComponent`);
  if (!text.includes('ChangeDetectionStrategy.OnPush'))
    fail(`contract: ${comp.cls} lost its existing OnPush strategy`);
  if (!text.includes(comp.tag)) fail(`contract: ${comp.cls} lost its selector`);
  if (!text.includes(comp.typesImport))
    fail(`contract: ${comp.cls} does not import its entry types from ${comp.typesImport}`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail(`contract: ${comp.cls} imports src/lib relatively`);
  if (!text.includes(`from '@decaf-ts/for-angular'`))
    fail(`contract: ${comp.cls} does not import the primary library`);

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
      fail(`contract: the moved ${comp.cls} spec still reads inline styles`);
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
    if (p.includes('is-active') && comp === PALETTE) fail(`contract: ${comp.cls} keeps the old is-active state class`);
  }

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

  for (const problem of comp.extraContract(comp, text, html)) fail(`contract: ${problem}`);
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
    if (comp.old) {
      const flatExport = `from './${comp.old.replace('src/harness-ui/', '').replace('.ts', '')}'`;
      if (api.includes(flatExport))
        fail(`contract: ${PUBLIC_API} still exports ${comp.cls} from the flat path`);
    }
  }
}

function checkAppConsumer() {
  if (!exists(APP_SPEC)) {
    fail(`contract: the palette demo page spec ${APP_SPEC} is missing`);
    return;
  }
  const spec = read(APP_SPEC);
  if (spec.includes('.harness-palette'))
    fail('contract: the palette demo page spec still selects the old .harness-palette classes');
  for (const hook of ['command-palette-input', 'command-palette-option'])
    if (!spec.includes(hook)) fail(`contract: the palette demo page spec does not select '${hook}'`);
}

function checkShared() {
  const types = read('src/harness-ui/types.ts');
  for (const required of ['HarnessCommand', 'HarnessCommandCategory', 'HarnessBreadcrumbItem'])
    if (!types.includes(required)) fail(`contract: src/harness-ui/types.ts lost ${required}`);

  const testing = read('src/harness-ui/testing/harness-ui-testing.ts');
  for (const required of ['createTranslateStub', 'mountHarness', 'harnessRoot'])
    if (!testing.includes(required)) fail(`contract: src/harness-ui/testing/harness-ui-testing.ts lost ${required}`);

  if (!exists(ENTRY_README)) {
    fail(`contract: ${ENTRY_README} is missing`);
  } else {
    const entry = read(ENTRY_README);
    for (const name of ['HarnessCommandPaletteComponent', 'HarnessBreadcrumbComponent'])
      if (!entry.includes(name)) fail(`contract: ${ENTRY_README} does not name ${name}`);
    if (!/theme.ts/.test(entry)) fail(`contract: ${ENTRY_README} no longer states the theme.ts conversion`);
    if (!/inline/i.test(entry)) fail(`contract: ${ENTRY_README} no longer states the remaining inline-style parity`);
  }

  const en = leafKeys(JSON.parse(read('src/lib/i18n/data/en.json'))).sort();
  const pt = leafKeys(JSON.parse(read('src/lib/i18n/data/pt.json'))).sort();
  if (en.join('\n') !== pt.join('\n'))
    fail('contract: src/lib/i18n/data/en.json and pt.json no longer share the same key set');

  const flatImports = [
    `./shell/harness-breadcrumb.component'`,
    `../shell/harness-breadcrumb.component'`,
    `shell/harness-breadcrumb.component'`,
  ];
  const stack = ['src'];
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) {
        if (!['node_modules', 'dist', 'www', '.angular', 'harness-breadcrumb', 'command-palette'].includes(name))
          stack.push(p);
      } else if (name.endsWith('.ts') || name.endsWith('.html')) {
        const content = read(p);
        for (const flat of flatImports)
          if (content.includes(flat)) fail(`contract: ${p} still imports the flat breadcrumb path ${flat}`);
      }
    }
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) {
    for (const comp of COMPS) checkComponent(comp);
    checkPublicApi();
    checkAppConsumer();
    checkShared();
  }
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-harness-command-palette-breadcrumb-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
