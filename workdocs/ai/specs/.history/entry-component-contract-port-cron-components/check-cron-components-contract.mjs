#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-cron-components/check-cron-components-contract
 * @description Mechanical gate for the cron builder and cron selector field entry contract slice
 * and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 154 (builder) and 159 (selector field) are
 * reserved for this spec - the status is either the assignment
 * `in spec entry-component-contract-port-cron-components` (the orchestrator records it in the
 * checkout) or `pending` (a clean worktree born from the base commit, where the orchestrator folds
 * the assignment at close) - that no other row names this spec, and that the inventory rows agree.
 * `--contract` validates that `DcfCronBuilderComponent` and `DcfCronSelectorFieldComponent` satisfy
 * the component contract; it is expected to fail before the implementation and to pass at the
 * reviewed HEAD. No screenshot is produced or inspected (`POLICY.md`, 2026-12-16); a story with its
 * closing dark-mode entry is the visual contract. Both components keep their existing
 * `ChangeDetectionStrategy.OnPush` (POLICY 2026-12-16: an existing one is never removed, none is
 * added). The `cronstrue` optional-peer contract of the `./cron` entry is audited here and must
 * stay intact.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-cron-components';
const STATUS = `in spec ${SPEC}`;

const BUILDER_SLOTS = [
  'root',
  'rootDisabled',
  'readonlyGroup',
  'readonlyLabel',
  'readonlyCode',
  'readonlyDescription',
  'presetsTitle',
  'presetsGrid',
  'presetCard',
  'presetCardCompact',
  'everyToggle',
  'everyToggleActive',
  'presetInput',
  'stepper',
  'stepperButton',
  'presetHint',
  'fieldsGrid',
  'fieldLabel',
  'fieldInput',
  'resultBlock',
  'expressionRow',
  'expressionCode',
  'description',
  'accumulatedList',
  'accumulatedRow',
  'accumulatedIconWrap',
  'accumulatedReadable',
  'accumulatedControls',
];
const BUILDER_MEMBERS = [
  'className',
  'uid',
  'enableDarkMode',
  'cron',
  'label',
  'isReadOnlyOperation',
  'fields',
  'formControl',
  'describeCron',
  'disabled',
  'hideDaily',
  'hideInterval',
  'hideWeekly',
  'multiple',
  'hideFields',
  'compact',
];
const BUILDER_OUTPUTS = ['changeEvent'];
const SELECTOR_SLOTS = ['field', 'header', 'label', 'labelFixed', 'body', 'requiredMark'];
const SELECTOR_MEMBERS = [
  'allowEmpty',
  'collapsable',
  'hideDaily',
  'hideInterval',
  'hideWeekly',
  'hideFields',
  'compact',
  'describeCron',
  'multiple',
];

const CHOSEN = [
  {
    row: 154,
    cls: 'DcfCronBuilderComponent',
    tag: 'ngx-decaf-cron-builder',
    folder: 'src/cron/components/cron-builder',
    base: 'cron-builder',
    themeInterface: 'ICronBuilderTheme',
    themeConst: 'cronBuilderTheme',
    themeMember: 'theme',
    rootRef: 'cronBuilderTheme.root',
    rootRefIn: 'ts',
    darkInClass: true,
    slots: BUILDER_SLOTS,
    inputs: BUILDER_MEMBERS,
    outputs: BUILDER_OUTPUTS,
    htmlNeeds: [
      'role="group"',
      'aria-live="polite"',
      'component.cron_builder.',
      'ngx-decaf-select',
      'ngx-decaf-multi-select',
    ],
    forbidden: ['styleUrls', 'template:'],
    onPush: 'require',
    specNeeds: ['./theme', 'expectSlotRendered', 'NgxMediaService', 'dcf-palette-dark', 'isSignal'],
    storyPath: 'src/stories/cron/cron-builder.stories.ts',
    storyNeeds: ['enterDarkMode', 'getStoryMeta', 'fn()', 'darkModeTemplate', 'Libraries/Cron/Cron Builder'],
    storySpec: 'src/stories/cron/cron-builder.stories.spec.ts',
    storySpecNeeds: ['Libraries/Cron/Cron Builder', 'DarkMode'],
    entry: './components/cron-builder/cron-builder.component',
    extraText: ['handlers', 'events', 'DARK_PALETTE_CLASS'],
  },
  {
    row: 159,
    cls: 'DcfCronSelectorFieldComponent',
    tag: 'ngx-decaf-cron-selector-field',
    folder: 'src/cron/components/cron-selector-field',
    base: 'cron-selector-field',
    themeInterface: 'ICronSelectorFieldTheme',
    themeConst: 'cronSelectorFieldTheme',
    themeMember: 'theme',
    rootRef: 'theme.field',
    rootRefIn: 'html',
    darkInClass: false,
    slots: SELECTOR_SLOTS,
    inputs: SELECTOR_MEMBERS,
    outputs: [],
    htmlNeeds: ['ngx-decaf-cron-builder', 'ngx-decaf-field-error', 'component.cron_selector.', 'elementClass'],
    forbidden: ['styleUrls', 'template:'],
    onPush: 'require',
    specNeeds: ['./theme', 'expectSlotRendered', 'isSignal'],
    storyPath: 'src/stories/cron/cron-selector-field.stories.ts',
    storyNeeds: ['enterDarkMode', 'getStoryMeta', 'darkModeTemplate', 'Libraries/Cron/Cron Selector Field'],
    storySpec: 'src/stories/cron/cron-selector-field.stories.spec.ts',
    storySpecNeeds: ['Libraries/Cron/Cron Selector Field', 'DarkMode', 'AlwaysOpen'],
    storyForbidden: ['export const alwaysOpen'],
    entry: './components/cron-selector-field/cron-selector-field.component',
    extraText: ['extends DcfCrudFieldComponent'],
    forbiddenText: ['locale = model', 'refreshing = model', 'className = input', 'uid = input'],
  },
];

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));

function parseRoadmap() {
  const rows = [];
  for (const line of read(`${PARENT}/roadmap.md`).split('\n')) {
    const m = /^\|\s*(\d+)\s*\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|(.*)\|$/.exec(line);
    if (!m) continue;
    rows.push({
      index: Number(m[1]),
      cls: m[3].trim().replace(/`/g, ''),
      tag: m[4].trim().replace(/`/g, ''),
      status: m[6].trim(),
      spec: m[7].trim(),
    });
  }
  return rows;
}

function parseInventory() {
  const lines = read(`${PARENT}/evidence/inventory.tsv`).trim().split('\n');
  const header = lines.shift().split('\t');
  return lines.map((line) => {
    const cells = line.split('\t');
    const row = {};
    header.forEach((key, i) => (row[key] = cells[i] ?? ''));
    return row;
  });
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
  const legacyTokens = [...text.matchAll(/--(?:dsw|ds|dcf-alias|gx)-[a-z0-9-]+/g)].map((m) => m[0]);
  const mixes = [...text.matchAll(/color-mix\(/g)].map((m) => m[0]);
  return [...new Set([...hexes, ...functional, ...mixes, ...legacyTokens])];
}

function scssHostOnly(text) {
  const withoutComments = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  const withoutHost = withoutComments.replace(/:host\s*\{[^}]*\}/g, '');
  return withoutHost.trim() === '';
}

function checkRoadmapState() {
  const roadmap = parseRoadmap();
  const inventory = parseInventory();
  for (const chosen of CHOSEN) {
    const row = roadmap.find((r) => r.index === chosen.row);
    if (!row) {
      fail(`roadmap has no row ${chosen.row}`);
    } else {
      if (row.cls !== chosen.cls) fail(`roadmap row ${chosen.row} is ${row.cls}, expected ${chosen.cls}`);
      if (row.tag !== chosen.tag) fail(`roadmap row ${chosen.row} is ${row.tag}, expected ${chosen.tag}`);
      if (row.status !== STATUS && row.status !== 'pending')
        fail(`roadmap row ${chosen.row} status is '${row.status}', expected '${STATUS}' or 'pending'`);
      if (row.spec && row.spec !== SPEC)
        fail(`roadmap row ${chosen.row} spec is '${row.spec}', expected this spec or empty`);
    }
    const inv = inventory.find((r) => Number(r.idx) === chosen.row);
    if (!inv) {
      fail(`inventory has no row ${chosen.row}`);
    } else {
      if (inv.status !== STATUS && inv.status !== 'pending')
        fail(`inventory row ${chosen.row} status is '${inv.status}', expected '${STATUS}' or 'pending'`);
      if (inv.tag !== chosen.tag) fail(`inventory row ${chosen.row} tag is '${inv.tag}', expected ${chosen.tag}`);
      if (inv.cls !== chosen.cls) fail(`inventory row ${chosen.row} cls is '${inv.cls}', expected ${chosen.cls}`);
    }
  }
  const assigned = roadmap.filter((r) => r.spec === SPEC && !CHOSEN.some((c) => c.row === r.index));
  for (const row of assigned)
    fail(`roadmap row ${row.index} is assigned to this spec but is outside its two rows`);
}

function checkEntryAndDependency() {
  const publicApi = 'src/cron/public-api.ts';
  if (!exists(publicApi)) {
    fail(`contract: ${publicApi} is missing`);
  } else {
    const text = read(publicApi);
    for (const chosen of CHOSEN)
      if (!text.includes(chosen.entry)) fail(`contract: ${publicApi} does not export ${chosen.cls} from ${chosen.entry}`);
  }
  const entryReadme = 'src/cron/README.md';
  if (!exists(entryReadme)) {
    fail(`contract: ${entryReadme} is missing`);
  } else {
    const text = read(entryReadme);
    for (const chosen of CHOSEN)
      if (!text.includes(chosen.cls) && !text.includes(chosen.tag))
        fail(`contract: ${entryReadme} does not name ${chosen.cls}`);
  }
  for (const file of ['src/lib/i18n/data/en.json', 'src/lib/i18n/data/pt.json']) {
    if (!exists(file)) {
      fail(`contract: ${file} is missing`);
      continue;
    }
    const text = read(file);
    for (const key of ['cron_builder', 'cron_selector'])
      if (!text.includes(`"${key}"`)) fail(`contract: ${file} lost the '${key}' locale keys`);
  }
  const isolation = 'tests/package/bundle-isolation.spec.ts';
  if (!exists(isolation)) {
    fail(`contract: ${isolation} is missing`);
  } else {
    const text = read(isolation);
    if (!text.includes(`'./cron': ['cronstrue', 'cronstrue/i18n']`))
      fail(`contract: ${isolation} lost the ./cron cronstrue specifier map`);
    if (!text.includes('keeps cronstrue as an optional peer of ./cron only'))
      fail(`contract: ${isolation} lost the cronstrue optional-peer test`);
  }
  const pkg = JSON.parse(read('package.json'));
  if (!pkg.peerDependencies || pkg.peerDependencies.cronstrue !== '^3.24.0')
    fail('contract: package.json no longer declares cronstrue ^3.24.0 as a peer');
  if (!pkg.peerDependenciesMeta || !pkg.peerDependenciesMeta.cronstrue || pkg.peerDependenciesMeta.cronstrue.optional !== true)
    fail('contract: package.json no longer marks cronstrue optional');
  if (pkg.dependencies && pkg.dependencies.cronstrue !== undefined)
    fail('contract: package.json now carries cronstrue as a hard dependency');
  const ngPackage = 'src/ng-package.json';
  if (!exists(ngPackage) || !read(ngPackage).includes('"cronstrue"'))
    fail(`contract: ${ngPackage} lost the cronstrue allowed-non-peer entry`);
}

function checkContract() {
  checkEntryAndDependency();
  for (const chosen of CHOSEN) {
    const file = `${chosen.folder}/${chosen.base}.component.ts`;
    if (!exists(file)) {
      fail(`contract: ${chosen.cls} has no ${file}`);
      continue;
    }
    const base = file.replace(/\.component\.ts$/, '');
    const required = [
      `${base}.component.html`,
      `${base}.component.scss`,
      path.join(chosen.folder, 'theme.ts'),
      `${base}.component.spec.ts`,
      path.join(chosen.folder, 'README.md'),
    ];
    for (const p of required) if (!exists(p)) fail(`contract: ${chosen.cls} lacks ${p}`);

    const readme = path.join(chosen.folder, 'README.md');
    if (exists(readme)) {
      const text = read(readme);
      for (const section of ['Consumer API', 'Gotchas', 'Testing'])
        if (!new RegExp(section, 'i').test(text)) fail(`contract: ${chosen.cls} README has no ${section} section`);
      if (!text.includes(`**/${chosen.base}.component.spec.ts`))
        fail(`contract: ${chosen.cls} README Testing section lacks the scoped spec include`);
    }

    const text = read(file);
    if (/styles\s*:\s*\[/.test(text)) fail(`contract: ${chosen.cls} keeps inline styles`);
    if (/host\s*:\s*\{/.test(text)) fail(`contract: ${chosen.cls} keeps host class metadata; bind classes in the template`);
    if (text.includes('styleUrls')) fail(`contract: ${chosen.cls} keeps styleUrls instead of styleUrl`);
    if (!text.includes('@Dynamic')) fail(`contract: ${chosen.cls} lacks @Dynamic()`);
    if (!text.includes('implements IDecafComponent')) fail(`contract: ${chosen.cls} lacks IDecafComponent`);
    if (chosen.onPush === 'require' && !text.includes('ChangeDetectionStrategy.OnPush'))
      fail(`contract: ${chosen.cls} lost its existing ChangeDetectionStrategy.OnPush`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${chosen.cls} imports src/lib relatively`);
    if (!text.includes(chosen.tag)) fail(`contract: ${chosen.cls} lost its selector`);
    if (!text.includes('styleUrl:')) fail(`contract: ${chosen.cls} does not declare styleUrl`);
    if (!text.includes('templateUrl:')) fail(`contract: ${chosen.cls} does not declare templateUrl`);
    if (!text.includes(chosen.themeMember)) fail(`contract: ${chosen.cls} lacks its theme class map`);
    if (chosen.darkInClass) {
      if (!text.includes('elementClass')) fail(`contract: ${chosen.cls} lacks elementClass`);
      if (!text.includes('AngularEngineKeys.DARK_PALETTE_CLASS'))
        fail(`contract: ${chosen.cls} lacks the dark palette toggle`);
      if (!text.includes('untracked')) fail(`contract: ${chosen.cls} toggles the palette outside untracked`);
    }
    // The selector's dark effect and elementClass come from DcfBaseDirective; the root join is a
    // template contract there and a class contract on the standalone builder.
    if (chosen.rootRefIn === 'ts' && !text.includes(chosen.rootRef))
      fail(`contract: ${chosen.cls} elementClass does not join the root slot (${chosen.rootRef})`);
    for (const member of chosen.inputs)
      if (!text.includes(`${member} = input`)) fail(`contract: ${chosen.cls} lost the '${member}' input`);
    for (const output of chosen.outputs)
      if (!text.includes(`${output} = output`)) fail(`contract: ${chosen.cls} lost the '${output}' output`);
    for (const needle of chosen.extraText || [])
      if (!text.includes(needle)) fail(`contract: ${chosen.cls} lost '${needle}'`);
    for (const needle of chosen.forbiddenText || [])
      if (text.includes(needle)) fail(`contract: ${chosen.cls} still carries '${needle}'`);
    if (chosen.row === 154) {
      for (const model of ['locale = model', 'refreshing = model'])
        if (!text.includes(model)) fail(`contract: ${chosen.cls} lacks the '${model}' member`);
      for (const needle of ['value = model', 'displayedSchedule = model', 'currentCron = computed'])
        if (!text.includes(needle)) fail(`contract: ${chosen.cls} lost '${needle}'`);
    }

    const theme = path.join(chosen.folder, 'theme.ts');
    if (exists(theme)) {
      const themeText = read(theme);
      if (!themeText.includes(chosen.themeInterface)) fail(`contract: theme.ts lacks ${chosen.themeInterface}`);
      if (!themeText.includes(chosen.themeConst)) fail(`contract: theme.ts lacks ${chosen.themeConst}`);
      if (!themeText.includes('as const satisfies')) fail(`contract: theme.ts lacks 'as const satisfies'`);
      for (const doc of ['@interface', '@const', '@memberOf'])
        if (!themeText.includes(doc)) fail(`contract: theme.ts lacks the '${doc}' JSDoc tag`);
      const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
      for (const slot of chosen.slots) {
        if (!new RegExp(`\\b${slot}\\b`).test(themeText)) fail(`contract: theme.ts lacks the '${slot}' slot`);
        if (slot === 'root' || slot === 'rootDisabled') {
          // The root slots join the class string through elementClass, not through a template slot.
          if (!text.includes(`${chosen.themeConst}.${slot}`))
            fail(`contract: ${chosen.cls} elementClass does not use ${chosen.themeConst}.${slot}`);
          continue;
        }
        if (!html.includes(`theme.${slot}`)) fail(`contract: ${chosen.cls} template does not bind theme.${slot}`);
      }
    }

    const own = [text];
    for (const p of [`${base}.component.html`, `${base}.component.scss`, theme])
      if (exists(p)) own.push(read(p));
    const literals = offPalette(own.join('\n'));
    if (literals.length) fail(`contract: ${chosen.cls} carries off-palette colour ${literals.join(',')}`);

    const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
    if (!html.includes('elementClass')) fail(`contract: ${chosen.cls} template does not bind elementClass`);
    if (chosen.rootRefIn === 'html' && !html.includes(chosen.rootRef))
      fail(`contract: ${chosen.cls} template does not join the root slot (${chosen.rootRef})`);
    for (const needle of chosen.htmlNeeds)
      if (!html.includes(needle)) fail(`contract: ${chosen.cls} lost '${needle}' in its template`);
    for (const needle of chosen.forbidden)
      if (html.includes(needle)) fail(`contract: ${chosen.cls} template still carries '${needle}'`);

    const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
    if (!scss.includes(':host')) fail(`contract: ${chosen.cls} host stylesheet has no :host rule`);
    else if (!scssHostOnly(scss)) fail(`contract: ${chosen.cls} stylesheet carries rules beyond :host`);

    const spec = `${base}.component.spec.ts`;
    if (exists(spec)) {
      const specText = read(spec);
      for (const needle of chosen.specNeeds)
        if (!specText.includes(needle)) fail(`contract: ${chosen.cls} spec lacks '${needle}'`);
    }

    if (!exists(chosen.storyPath)) {
      fail(`contract: ${chosen.storyPath} is missing`);
    } else {
      const storyText = read(chosen.storyPath);
      if (!/name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(storyText) && !storyText.includes('DarkMode'))
        fail(`contract: ${chosen.cls} story has no dark-mode entry`);
      for (const needle of chosen.storyNeeds)
        if (!storyText.includes(needle)) fail(`contract: ${chosen.cls} story lacks '${needle}'`);
      for (const needle of chosen.storyForbidden || [])
        if (storyText.includes(needle)) fail(`contract: ${chosen.cls} story still carries '${needle}'`);
    }

    if (!exists(chosen.storySpec)) {
      fail(`contract: ${chosen.storySpec} is missing`);
    } else {
      const specText = read(chosen.storySpec);
      for (const needle of chosen.storySpecNeeds)
        if (!specText.includes(needle)) fail(`contract: ${chosen.storySpec} lacks '${needle}'`);
    }
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-cron-components-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-cron-components-contract: rows 154,159 reserved for this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
