#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-echarts-bar-chart/check-echarts-bar-chart-contract
 * @description Mechanical gate for the ECharts bar + chart contract slice and its shared-roadmap state.
 * Run from the repository root.
 * @summary Default mode validates that roadmap rows 24 and 25 are assigned to this spec in both the
 * shared roadmap and its inventory, that rows 23 and 26-28 stay outside it, and that no capture image
 * sits in the spec folder. `--contract` validates that `DcfChartComponent` and `DcfBarChartComponent`
 * satisfy the component contract; it is expected to fail before the implementation and to pass at the
 * reviewed HEAD. The template and stylesheet are compared byte for byte against the base commit
 * (`c7868d45`) through `git show`. No screenshot is produced or inspected (`POLICY.md`, 2026-12-16).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-echarts-bar-chart';
const STATUS = `in spec ${SPEC}`;
const BASE_SHA = 'c7868d45';
const ROWS = [
  { index: 24, cls: 'DcfBarChartComponent', tag: 'ngx-decaf-bar-chart' },
  { index: 25, cls: 'DcfChartComponent', tag: 'ngx-decaf-chart' },
];
const NEIGHBOURS = [23, 26, 27, 28];
const FOLDER = 'src/charts/components/echarts/chart';
const BASE = `${FOLDER}/chart.component`;
const THEME = `${FOLDER}/theme.ts`;
const README = `${FOLDER}/README.md`;
const OLD_FILES = [
  'src/charts/components/echarts/chart.component.ts',
  'src/charts/components/echarts/chart.component.html',
  'src/charts/components/echarts/chart.component.scss',
  'src/charts/components/echarts/chart.component.spec.ts',
  'src/charts/components/echarts/theme.ts',
  'src/charts/components/echarts/README.md',
];
const OLD_ECHARTS_TEMPLATE = 'src/charts/components/echarts/chart.component.html';
const OLD_ECHARTS_STYLES = 'src/charts/components/echarts/chart.component.scss';
const SLOTS = ['root', 'form', 'canvas', 'tableWrapper', 'table', 'caption', 'emptyText'];
const CHAINS = [
  { name: 'CHART_TEXT_TOKEN_CHAIN', terminal: '--dcf-color-gray-9' },
  { name: 'CHART_BACKGROUND_TOKEN_CHAIN', terminal: '--dcf-color-gray-1' },
  { name: 'CHART_GRID_TOKEN_CHAIN', terminal: '--dcf-color-gray-2' },
];
const WRAPPERS = [
  { folder: 'bar', cls: 'DcfBarChartComponent', tag: 'ngx-decaf-bar-chart', family: 'bar' },
  { folder: 'line', cls: 'DcfLineChartComponent', tag: 'ngx-decaf-line-chart', family: 'line' },
  { folder: 'pie', cls: 'DcfPieChartComponent', tag: 'ngx-decaf-pie-chart', family: 'pie' },
  { folder: 'scatter', cls: 'DcfScatterChartComponent', tag: 'ngx-decaf-scatter-chart', family: 'scatter' },
];
const BAR_SPEC = 'src/charts/components/echarts/bar/bar-chart.component.spec.ts';
const PUBLIC_MEMBERS = [
  'config = model',
  'dataset = input',
  'datasetQuery = input',
  'data = input',
  'height = input',
  'configChanged = output',
  'chartError = output',
  'elementClass',
  'isEditing',
  'resolvedConfig',
  'configModel',
  'rendererGlobals',
  'ariaLabel',
  'tableId',
  'tableFields',
  'tableRows',
  'tableIsTruncated',
  'tableRowLimit',
  'chartHeight',
  'showEmptyState',
  'emptyStateTitle',
  'statusKey',
  'handleEvent',
  'formatCellValue',
];
const IMAGE_RE = /\.(?:png|jpe?g|webp|gif)$/i;

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const hexes = (text) =>
  [...text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
    .map((m) => m[0])
    .filter((h) => !['#fff', '#ffffff', '#000', '#000000'].includes(h.toLowerCase()));

function baseFile(p) {
  return execFileSync('git', ['show', `${BASE_SHA}:${p}`], { cwd: ROOT, encoding: 'utf8' });
}

function parseRoadmapRow(index) {
  for (const line of read(`${PARENT}/roadmap.md`).split('\n')) {
    const m = /^\|\s*(\d+)\s*\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|(.*)\|$/.exec(line);
    if (!m || Number(m[1]) !== index) continue;
    return {
      cls: m[3].trim().replace(/`/g, ''),
      tag: m[4].trim().replace(/`/g, ''),
      status: m[6].trim(),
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

function findStory(cls, tag) {
  const stack = ['src/stories'];
  const matches = [];
  const dark = (text) => /name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(text) || text.includes('DarkMode');
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) stack.push(p);
      else if (name.endsWith('.stories.ts')) {
        const text = read(p);
        if (text.includes(cls) || text.includes(tag)) matches.push({ path: p, text });
      }
    }
  }
  return matches.find((m) => dark(m.text)) ?? matches[0] ?? null;
}

/** Tailwind class strings of `chartTheme`, read from the object literal, for a byte-for-byte compare. */
function themeClasses(text) {
  const block = /export const chartTheme = \{([\s\S]*?)\} as const satisfies IChartTheme;/.exec(text);
  if (!block) return null;
  const classes = {};
  for (const slot of SLOTS) {
    const m = new RegExp(`\\b${slot}:\\s*'([^']*)'`).exec(block[1]);
    if (m) classes[slot] = m[1];
  }
  return Object.keys(classes).length === SLOTS.length ? classes : null;
}

function assertBase() {
  for (const p of [
    `${BASE}.ts`,
    `${BASE}.html`,
    `${BASE}.scss`,
    THEME,
    `${BASE}.spec.ts`,
    README,
  ])
    if (!exists(p)) fail(`contract: ${p} is missing`);
  for (const p of OLD_FILES) if (exists(p)) fail(`contract: the flat ${p} still exists`);
  if (!exists(`${BASE}.ts`)) return;
  const text = read(`${BASE}.ts`);
  if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
    fail('contract: the ECharts base keeps an inline template or styles');
  if (!text.includes("templateUrl: './chart.component.html'"))
    fail('contract: the ECharts base does not declare the folder template');
  if (!text.includes("styleUrl: './chart.component.scss'"))
    fail('contract: the ECharts base does not declare the folder stylesheet');
  if (!text.includes("selector: 'ngx-decaf-chart'")) fail('contract: the ECharts base lost its selector');
  if (!text.includes('@Dynamic')) fail('contract: the ECharts base lacks @Dynamic()');
  if (!text.includes('ChangeDetectionStrategy.OnPush')) fail('contract: the ECharts base lost OnPush');
  if (!/extends Dcf\w*Directive/.test(text)) fail('contract: the ECharts base lacks IDecafComponent/base');
  for (const member of PUBLIC_MEMBERS)
    if (!text.includes(member)) fail(`contract: the ECharts base lacks ${member}`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail('contract: the ECharts base imports src/lib relatively');
  if (exists(OLD_ECHARTS_TEMPLATE) && exists(`${BASE}.html`)) {
    if (read(OLD_ECHARTS_TEMPLATE) !== read(`${BASE}.html`))
      fail('contract: the template is not the byte-identical base-commit file');
  } else if (exists(`${BASE}.html`) && baseFile(OLD_ECHARTS_TEMPLATE) !== read(`${BASE}.html`)) {
    fail('contract: the template is not the byte-identical base-commit file');
  }
  if (exists(`${BASE}.scss`) && baseFile(OLD_ECHARTS_STYLES) !== read(`${BASE}.scss`))
    fail('contract: the stylesheet is not the byte-identical base-commit file');
  if (exists(`${BASE}.scss`)) {
    const scss = read(`${BASE}.scss`);
    if (!/^:host\s*\{/.test(scss.trim())) fail('contract: the stylesheet is not :host-only');
    if (/color-mix\(/.test(scss)) fail('contract: the stylesheet carries a color-mix literal');
  }
  if (exists(THEME)) {
    const theme = read(THEME);
    if (!theme.includes('IChartTheme')) fail('contract: theme.ts does not declare IChartTheme');
    if (!/satisfies\s+IChartTheme/.test(theme)) fail('contract: theme.ts does not satisfy IChartTheme');
    const current = themeClasses(theme);
    if (!current) fail('contract: theme.ts does not declare the seven chartTheme slots');
    else {
      const expected = themeClasses(baseFile('src/charts/components/echarts/theme.ts'));
      if (!expected) fail('contract: the base-commit chartTheme is unreadable');
      else
        for (const slot of SLOTS)
          if (current[slot] !== expected[slot])
            fail(`contract: the ${slot} slot class string is not the base-commit value`);
    }
    for (const table of ['CHART_LIGHT_SERIES_TOKENS', 'CHART_DARK_SERIES_TOKENS']) {
      const block = new RegExp(`export const ${table} = \\[([\\s\\S]*?)\\] as const;`).exec(theme);
      if (!block) {
        fail(`contract: theme.ts does not export ${table} as a const table`);
        continue;
      }
      if (!/--dcf-color-/.test(block[1])) fail(`contract: ${table} carries no palette token chain`);
      for (const hex of hexes(block[1])) fail(`contract: ${table} carries off-palette hex ${hex}`);
    }
    for (const chain of CHAINS) {
      const m = new RegExp(`export const ${chain.name} = \\[([^\\]]*)\\]`).exec(theme);
      if (!m) {
        fail(`contract: theme.ts does not export ${chain.name}`);
        continue;
      }
      if (!m[1].includes(chain.terminal)) fail(`contract: ${chain.name} does not end in ${chain.terminal}`);
    }
    const sources = [text, read(`${BASE}.html`), read(`${BASE}.scss`), theme].join('\n');
    for (const slot of SLOTS)
      if (!new RegExp(`\\b(?:theme|chartTheme)\\.${slot}\\b`).test(sources))
        fail(`contract: no reference renders the ${slot} slot`);
    for (const chain of CHAINS)
      if (!text.includes(chain.name)) fail(`contract: the component does not read ${chain.name}`);
    const found = hexes(sources);
    if (found.length) fail(`contract: the ECharts base carries off-palette hex ${[...new Set(found)].join(',')}`);
    if (/color-mix\(/.test(sources)) fail('contract: the ECharts base carries a color-mix literal');
    if (/from\s+['"](?:\.\.\/)+lib\//.test(sources) || /from\s+['"]src\/lib\//.test(sources))
      fail('contract: the ECharts base imports src/lib relatively');
  }
  const api = 'src/charts/public-api.ts';
  if (!exists(api) || !read(api).includes("export { DcfChartComponent } from './components/echarts/chart/chart.component';"))
    fail(`contract: ${api} does not export the ECharts base from its new path`);
  if (exists(api)) {
    const apiText = read(api);
    for (const exportLine of [
      "export { CHART_TYPES, chartTheme } from './components/echarts/chart/theme';",
      "} from './components/echarts/chart/theme';",
    ])
      if (!apiText.includes(exportLine)) fail(`contract: ${api} lacks '${exportLine}'`);
    if (/components\/echarts\/theme/.test(apiText)) fail(`contract: ${api} still points at the old theme path`);
    for (const wrapper of WRAPPERS)
      if (!apiText.includes(`./components/echarts/${wrapper.folder}/${wrapper.family}-chart.component`))
        fail(`contract: ${api} lost the ${wrapper.tag} export`);
  }
  const apexImporters = [
    'src/charts/components/apex/apex-chart/apex-chart.component.ts',
    'src/charts/components/apex/apex-chart/theme.ts',
    'src/charts/components/apex/apex-config.ts',
    'src/charts/components/apex/apex-options.ts',
    'src/charts/components/apex/apex-config.spec.ts',
  ];
  for (const p of apexImporters) {
    if (!exists(p)) {
      fail(`contract: ${p} is missing`);
      continue;
    }
    if (!read(p).includes('echarts/chart/theme')) fail(`contract: ${p} does not resolve the theme from its new path`);
  }
  for (const [p, specifier] of [
    ['src/charts/components/echarts/chart-config.models.ts', './chart/theme'],
    ['src/charts/components/echarts/chart-options.ts', './chart/theme'],
    ['src/charts/components/echarts/virtual-dataset.ts', './chart/theme'],
    ['src/charts/components/echarts/chart-wrappers.spec.ts', './chart/theme'],
    ['src/charts/components/echarts/chart-wrappers.spec.ts', './chart/chart.component'],
  ]) {
    if (!exists(p)) {
      fail(`contract: ${p} is missing`);
      continue;
    }
    if (!read(p).includes(`from '${specifier}'`)) fail(`contract: ${p} does not import from '${specifier}'`);
  }
  for (const [p, specifier] of [
    ['src/app/components/chart-controls/chart-controls.component.ts', '../../../charts/components/echarts/chart/theme'],
    ['src/app/components/chart-family/chart-family.component.ts', '../../../charts/components/echarts/chart/theme'],
  ]) {
    if (!exists(p)) {
      fail(`contract: ${p} is missing`);
      continue;
    }
    if (!read(p).includes(`from '${specifier}'`)) fail(`contract: ${p} does not import from '${specifier}'`);
  }
}

function assertWrappers() {
  for (const wrapper of WRAPPERS) {
    const file = `src/charts/components/echarts/${wrapper.folder}/${wrapper.family}-chart.component.ts`;
    if (!exists(file)) {
      fail(`contract: ${wrapper.tag} lacks ${file}`);
      continue;
    }
    const text = read(file);
    if (!text.includes(`selector: '${wrapper.tag}'`)) fail(`contract: ${wrapper.tag} lost its selector`);
    if (!text.includes('@Dynamic')) fail(`contract: ${wrapper.tag} lacks @Dynamic()`);
    if (!text.includes('ChangeDetectionStrategy.OnPush')) fail(`contract: ${wrapper.tag} lost OnPush`);
    if (!text.includes('extends DcfChartComponent')) fail(`contract: ${wrapper.tag} lacks the ECharts base`);
    if (!text.includes(`return '${wrapper.family}';`)) fail(`contract: ${wrapper.tag} lost the ${wrapper.family} family`);
    if (!text.includes("templateUrl: '../chart/chart.component.html'"))
      fail(`contract: ${wrapper.tag} does not declare the family template`);
    if (!text.includes("styleUrl: '../chart/chart.component.scss'"))
      fail(`contract: ${wrapper.tag} does not declare the family stylesheet`);
    if (!text.includes("from '../chart/chart.component'"))
      fail(`contract: ${wrapper.tag} does not import the base from its folder`);
    if (!text.includes("from '../chart/theme'")) fail(`contract: ${wrapper.tag} does not import the family theme`);
    if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
      fail(`contract: ${wrapper.tag} keeps an inline template or styles`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${wrapper.tag} imports src/lib relatively`);
    const found = hexes(text);
    if (found.length) fail(`contract: ${wrapper.tag} carries off-palette hex ${[...new Set(found)].join(',')}`);
  }
  if (!exists(BAR_SPEC)) fail(`contract: the bar wrapper lacks ${BAR_SPEC}`);
  else {
    const spec = read(BAR_SPEC);
    if (!spec.includes('DcfBarChartComponent')) fail(`contract: ${BAR_SPEC} does not render the bar wrapper`);
    if (!spec.includes('chartTheme')) fail(`contract: ${BAR_SPEC} does not read chartTheme`);
    if (!spec.includes("'bar'")) fail(`contract: ${BAR_SPEC} does not assert the bar family`);
    for (const slot of SLOTS) if (!spec.includes(slot)) fail(`contract: ${BAR_SPEC} does not prove the ${slot} slot`);
    for (const member of ['handlers', 'events', 'data', 'config'])
      if (!spec.includes(member)) fail(`contract: ${BAR_SPEC} does not prove ${member}`);
  }
}

function assertDocsAndStory() {
  if (exists(README)) {
    const readme = read(README);
    for (const section of [
      'Usage',
      'Components',
      'Inputs and outputs',
      'Data and query behavior',
      'Accessible data and palette',
      'Canvas layout',
      'Theme',
      'Do not regress',
      'Preset option layer',
      'Tests',
    ])
      if (!new RegExp(section, 'i').test(readme)) fail(`contract: README has no ${section} section`);
    for (const cls of ['DcfChartComponent', ...WRAPPERS.map((w) => w.cls)])
      if (!readme.includes(cls)) fail(`contract: README does not document ${cls}`);
    if (!readme.includes("npm run test:fast -- --include='**/charts/**/*.spec.ts'"))
      fail('contract: README Tests command is not the scoped test:fast call');
    if (!/inherit/i.test(readme)) fail('contract: README does not state the wrapper inheritance');
  }
  const entryReadme = 'src/charts/README.md';
  if (!exists(entryReadme) || !read(entryReadme).includes('components/echarts/chart/README.md'))
    fail(`contract: ${entryReadme} does not point at the new README path`);
  if (exists(entryReadme) && read(entryReadme).includes('components/echarts/chart.component.ts'))
    fail(`contract: ${entryReadme} still points at the flat component path`);
  for (const row of ROWS) {
    const story = findStory(row.cls, row.tag);
    if (!story) fail(`contract: ${row.tag} has no story`);
    else if (!/name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(story.text) && !story.text.includes('DarkMode'))
      fail(`contract: ${row.tag} story has no dark-mode entry`);
  }
}

function assertNoScreenshots() {
  const stack = [`workdocs/ai/specs/features/${SPEC}`];
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) stack.push(p);
      else if (IMAGE_RE.test(name)) fail(`contract: a capture image sits in the spec folder (${p}); POLICY 2026-12-16 forbids it`);
    }
  }
}

function main() {
  for (const row of ROWS) {
    const roadmapRow = parseRoadmapRow(row.index);
    const inventoryRow = parseInventoryRow(row.index);
    if (!roadmapRow) fail(`roadmap has no row ${row.index}`);
    else {
      if (roadmapRow.cls !== row.cls) fail(`roadmap row ${row.index} is ${roadmapRow.cls}, expected ${row.cls}`);
      if (roadmapRow.tag !== row.tag) fail(`roadmap row ${row.index} is ${roadmapRow.tag}, expected ${row.tag}`);
      if (roadmapRow.status !== STATUS)
        fail(`roadmap row ${row.index} status is '${roadmapRow.status}', expected '${STATUS}'`);
    }
    if (!inventoryRow) fail(`inventory has no row ${row.index}`);
    else {
      if (inventoryRow.cls !== row.cls) fail(`inventory row ${row.index} is ${inventoryRow.cls}, expected ${row.cls}`);
      if (inventoryRow.tag !== row.tag) fail(`inventory row ${row.index} is ${inventoryRow.tag}, expected ${row.tag}`);
      if (inventoryRow.status !== STATUS)
        fail(`inventory row ${row.index} status is '${inventoryRow.status}', expected '${STATUS}'`);
    }
  }
  for (const index of NEIGHBOURS) {
    const roadmapRow = parseRoadmapRow(index);
    if (roadmapRow && roadmapRow.status === STATUS) fail(`roadmap row ${index} must stay outside this spec`);
  }
  if (process.argv.includes('--contract')) {
    assertBase();
    assertWrappers();
    assertDocsAndStory();
    assertNoScreenshots();
  }
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-echarts-bar-chart-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-echarts-bar-chart-contract: rows 24, 25 assigned to ${SPEC}` +
      `${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
