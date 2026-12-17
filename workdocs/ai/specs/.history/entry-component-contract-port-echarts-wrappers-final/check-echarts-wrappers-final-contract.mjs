#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-echarts-wrappers-final/check-echarts-wrappers-final-contract
 * @description Mechanical gate for the final ECharts charts slice (line/pie/scatter wrappers +
 * curve editor) and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 26, 27, 28 and 135 are assigned to this spec in
 * both the shared roadmap and its inventory, that their neighbours stay outside it, and that no
 * capture image sits in the spec folder. `--contract` validates that the three wrappers, their
 * specs, the curve editor theme token chains and the shared colour resolver satisfy the contract;
 * it is expected to fail before the implementation and to pass at the reviewed HEAD. No screenshot
 * is produced or inspected (`POLICY.md`, 2026-12-16).
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-echarts-wrappers-final';
const STATUS = `in spec ${SPEC}`;
const ROWS = [
  { index: 26, cls: 'DcfLineChartComponent', tag: 'ngx-decaf-line-chart' },
  { index: 27, cls: 'DcfPieChartComponent', tag: 'ngx-decaf-pie-chart' },
  { index: 28, cls: 'DcfScatterChartComponent', tag: 'ngx-decaf-scatter-chart' },
  { index: 135, cls: 'DcfCurveEditorComponent', tag: 'ngx-decaf-curve-editor' },
];
const NEIGHBOURS = [24, 25, 29, 136];
const SLOTS = ['root', 'form', 'canvas', 'tableWrapper', 'table', 'caption', 'emptyText'];
const WRAPPERS = [
  { folder: 'line', file: 'line-chart.component.ts', spec: 'line-chart.component.spec.ts', cls: 'DcfLineChartComponent', tag: 'ngx-decaf-line-chart', family: 'line' },
  { folder: 'pie', file: 'pie-chart.component.ts', spec: 'pie-chart.component.spec.ts', cls: 'DcfPieChartComponent', tag: 'ngx-decaf-pie-chart', family: 'pie' },
  { folder: 'scatter', file: 'scatter-chart.component.ts', spec: 'scatter-chart.component.spec.ts', cls: 'DcfScatterChartComponent', tag: 'ngx-decaf-scatter-chart', family: 'scatter' },
  { folder: 'bar', file: 'bar-chart.component.ts', spec: 'bar-chart.component.spec.ts', cls: 'DcfBarChartComponent', tag: 'ngx-decaf-bar-chart', family: 'bar' },
];
const CURVE_FOLDER = 'src/charts/components/echarts/curve-editor';
const CURVE = `${CURVE_FOLDER}/curve-editor.component`;
const CURVE_THEME = `${CURVE_FOLDER}/theme.ts`;
const CURVE_README = `${CURVE_FOLDER}/README.md`;
const FAMILY_README = 'src/charts/components/echarts/chart/README.md';
const THEME_HELPER = 'src/charts/components/echarts/echarts-theme.ts';
const THEME_HELPER_SPEC = 'src/charts/components/echarts/echarts-theme.spec.ts';
const CHART_BASE = 'src/charts/components/echarts/chart/chart.component.ts';
const CURVE_CLASS_CHAINS = [
  { channel: 'curveColor', light: '--dcf-color-primary', dark: '--dcf-color-primary-shade' },
  { channel: 'handleFill', light: '--dcf-color-gray-1', dark: '--dcf-color-gray-9' },
  { channel: 'handleStroke', light: '--dcf-color-primary', dark: '--dcf-color-primary-shade' },
];
const CURVE_CLASS_SLOTS = {
  root: 'dcf-curve-editor block relative w-full min-h-[200px]',
  chart: 'dcf-curve-editor__chart h-full w-full',
};
const IMAGE_RE = /\.(?:png|jpe?g|webp|gif)$/i;

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const hexes = (text) =>
  [...text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
    .map((m) => m[0])
    .filter((h) => !['#fff', '#ffffff', '#000', '#000000'].includes(h.toLowerCase()));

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

function assertWrapperClasses() {
  for (const wrapper of WRAPPERS) {
    const file = `src/charts/components/echarts/${wrapper.folder}/${wrapper.file}`;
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
}

function assertWrapperSpecs() {
  for (const wrapper of WRAPPERS) {
    const spec = `src/charts/components/echarts/${wrapper.folder}/${wrapper.spec}`;
    if (!exists(spec)) {
      fail(`contract: the ${wrapper.family} wrapper lacks ${spec}`);
      continue;
    }
    const text = read(spec);
    if (!text.includes(wrapper.cls)) fail(`contract: ${spec} does not render ${wrapper.cls}`);
    if (!text.includes('chartTheme')) fail(`contract: ${spec} does not read chartTheme`);
    if (!new RegExp(`['"]${wrapper.family}['"]`).test(text))
      fail(`contract: ${spec} does not assert the ${wrapper.family} family`);
    for (const slot of SLOTS) if (!text.includes(slot)) fail(`contract: ${spec} does not prove the ${slot} slot`);
    for (const member of ['handlers', 'events', 'data', 'config'])
      if (!text.includes(member)) fail(`contract: ${spec} does not prove ${member}`);
  }
}

function assertFamilyDocs() {
  if (!exists(FAMILY_README)) {
    fail(`contract: ${FAMILY_README} is missing`);
  } else {
    const readme = read(FAMILY_README);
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
    if (!/inherit/i.test(readme)) fail('contract: README does not state the wrapper inheritance');
    if (!readme.includes("npm run test:fast -- --include='**/charts/**/*.spec.ts'"))
      fail('contract: README Tests command is not the scoped test:fast call');
    for (const wrapper of WRAPPERS.slice(0, 3))
      if (!readme.includes(`../${wrapper.folder}/${wrapper.spec}`))
        fail(`contract: README Tests does not name ${wrapper.spec}`);
  }
  const entryReadme = 'src/charts/README.md';
  if (!exists(entryReadme) || !read(entryReadme).includes('components/echarts/chart/README.md'))
    fail(`contract: ${entryReadme} does not point at the family README path`);
}

function assertCurveTheme() {
  if (!exists(CURVE_THEME)) {
    fail(`contract: ${CURVE_THEME} is missing`);
    return;
  }
  const theme = read(CURVE_THEME);
  if (!theme.includes('ICurveEditorTheme')) fail('contract: theme.ts does not declare ICurveEditorTheme');
  if (!/satisfies\s+ICurveEditorTheme/.test(theme)) fail('contract: theme.ts does not satisfy ICurveEditorTheme');
  if (!theme.includes('CurveEditorColorChain')) fail('contract: theme.ts does not declare the colour chain type');
  for (const [slot, value] of Object.entries(CURVE_CLASS_SLOTS))
    if (!theme.includes(`${slot}: '${value}'`)) fail(`contract: theme.ts lost the ${slot} class string`);
  for (const channel of CURVE_CLASS_CHAINS) {
    const block = new RegExp(`${channel.channel}:\\s*\\{([\\s\\S]*?)\\}`).exec(theme);
    if (!block) {
      fail(`contract: theme.ts does not declare the ${channel.channel} channel`);
      continue;
    }
    for (const palette of ['light', 'dark']) {
      const chain = new RegExp(`${palette}:\\s*\\[([^\\]]*)\\]`).exec(block[1]);
      if (!chain) {
        fail(`contract: the ${channel.channel}.${palette} value is not a token chain`);
        continue;
      }
      const members = chain[1].split(',').map((m) => m.trim().replace(/['"]/g, ''));
      if (!members.every((member) => member.startsWith('--')))
        fail(`contract: the ${channel.channel}.${palette} chain carries a non-token member`);
      if (members[members.length - 1] !== channel[palette])
        fail(`contract: the ${channel.channel}.${palette} chain does not end in ${channel[palette]}`);
    }
  }
  const found = hexes(theme);
  if (found.length) fail(`contract: curve theme.ts carries off-palette hex ${[...new Set(found)].join(',')}`);
  if (/#[0-9a-fA-F]{3,8}\b/.test(theme)) fail('contract: curve theme.ts carries a hex literal');
  if (/color-mix\(/.test(theme)) fail('contract: curve theme.ts carries a color-mix literal');
}

function assertCurveComponent() {
  for (const p of [`${CURVE}.ts`, `${CURVE}.html`, `${CURVE}.scss`, CURVE_THEME, `${CURVE}.spec.ts`, CURVE_README])
    if (!exists(p)) fail(`contract: ${p} is missing`);
  if (!exists(`${CURVE}.ts`)) return;
  const text = read(`${CURVE}.ts`);
  if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
    fail('contract: the curve editor keeps an inline template or styles');
  if (!text.includes("selector: 'ngx-decaf-curve-editor'")) fail('contract: the curve editor lost its selector');
  if (!text.includes('@Dynamic')) fail('contract: the curve editor lacks @Dynamic()');
  if (!text.includes('ChangeDetectionStrategy.OnPush')) fail('contract: the curve editor lost OnPush');
  if (!text.includes('implements IDecafComponent')) fail('contract: the curve editor lacks IDecafComponent');
  if (!text.includes("templateUrl: './curve-editor.component.html'"))
    fail('contract: the curve editor does not declare its template');
  if (!text.includes("styleUrl: './curve-editor.component.scss'"))
    fail('contract: the curve editor does not declare its stylesheet');
  if (!text.includes("from '../echarts-theme'")) fail('contract: the curve editor does not import the shared resolver');
  if (!text.includes('resolveEChartColorToken')) fail('contract: the curve editor does not use resolveEChartColorToken');
  if (!text.includes('curveEditorTheme.curveColor')) fail('contract: the curve editor does not read the curve chain');
  if (!text.includes('curveEditorTheme.handleFill')) fail('contract: the curve editor does not read the handle fill chain');
  if (!text.includes('curveEditorTheme.handleStroke')) fail('contract: the curve editor does not read the handle stroke chain');
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail('contract: the curve editor imports src/lib relatively');
  const sources = [text];
  for (const p of [`${CURVE}.html`, `${CURVE}.scss`, CURVE_THEME]) if (exists(p)) sources.push(read(p));
  const found = hexes(sources.join('\n'));
  if (found.length) fail(`contract: the curve editor carries off-palette hex ${[...new Set(found)].join(',')}`);
  if (/#[0-9a-fA-F]{3,8}\b/.test(sources.join('\n')))
    fail('contract: the curve editor carries a hex literal outside the allowed whites/blacks');
}

function assertCurveSpecAndDocs() {
  const spec = `${CURVE}.spec.ts`;
  if (exists(spec)) {
    const text = read(spec);
    if (!text.includes('curveEditorTheme') && !text.includes('resolveEChartColorToken'))
      fail(`contract: ${spec} does not prove the token-chain palette`);
    if (!text.includes('--dcf-color-primary-shade') && !text.includes('var(--dcf-color-'))
      fail(`contract: ${spec} does not prove the terminal token expression`);
    if (!text.includes('WindowColorSchemes.dark')) fail(`contract: ${spec} lost the dark-scheme re-colour test`);
  }
  if (exists(CURVE_README)) {
    const readme = read(CURVE_README);
    for (const section of ['What it is', 'Consumer API', 'Behavior contracts', 'Gotchas', 'Tests and story'])
      if (!new RegExp(section, 'i').test(readme)) fail(`contract: curve README has no ${section} section`);
    if (!/token chain/i.test(readme)) fail('contract: curve README does not describe the token chains');
    if (!readme.includes('var(--dcf-color-')) fail('contract: curve README does not state the terminal token fallback');
    if (!readme.includes("npm run test:fast -- --include='**/charts/**/*.spec.ts'"))
      fail('contract: curve README Tests command is not the scoped test:fast call');
  }
}

function assertSharedResolver() {
  if (!exists(THEME_HELPER)) {
    fail(`contract: ${THEME_HELPER} is missing`);
    return;
  }
  if (!read(THEME_HELPER).includes('resolveEChartColorToken'))
    fail(`contract: ${THEME_HELPER} does not export resolveEChartColorToken`);
  if (!exists(CHART_BASE) || !read(CHART_BASE).includes('resolveEChartColorToken'))
    fail(`contract: ${CHART_BASE} does not use the shared resolver`);
  if (!exists(THEME_HELPER_SPEC) || !read(THEME_HELPER_SPEC).includes('resolveEChartColorToken'))
    fail(`contract: ${THEME_HELPER_SPEC} does not test the shared resolver`);
  const api = 'src/charts/public-api.ts';
  if (!exists(api) || !read(api).includes("export * from './components/echarts/curve-editor/theme';"))
    fail(`contract: ${api} no longer exports the curve-editor theme module`);
}

function assertStories() {
  for (const row of ROWS) {
    const story = findStory(row.cls, row.tag);
    if (!story) fail(`contract: ${row.tag} has no story`);
    else if (!/name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(story.text) && !story.text.includes('DarkMode'))
      fail(`contract: ${row.tag} story has no dark-mode entry`);
  }
  const chartStory = 'src/stories/charts/chart.stories.ts';
  if (!exists(chartStory)) fail(`contract: ${chartStory} is missing`);
  else {
    const text = read(chartStory);
    for (const id of ['Pie', 'Scatter', 'Default', 'Editing', 'DarkMode'])
      if (!new RegExp(`export const ${id}\\b`).test(text)) fail(`contract: ${chartStory} lost the ${id} story`);
  }
  const curveStory = 'src/stories/charts/curve-editor.stories.ts';
  if (!exists(curveStory)) fail(`contract: ${curveStory} is missing`);
  else {
    const text = read(curveStory);
    for (const id of ['Default', 'Linear', 'FormulaDriven', 'UnlockedEndpoints', 'CustomRanges', 'Empty', 'DarkMode'])
      if (!new RegExp(`export const ${id}\\b`).test(text)) fail(`contract: ${curveStory} lost the ${id} story`);
  }
}

function assertNoScreenshots() {
  const stack = [`workdocs/ai/specs/features/${SPEC}`];
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) stack.push(p);
      else if (IMAGE_RE.test(name))
        fail(`contract: a capture image sits in the spec folder (${p}); POLICY 2026-12-16 forbids it`);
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
    assertWrapperClasses();
    assertWrapperSpecs();
    assertFamilyDocs();
    assertCurveTheme();
    assertCurveComponent();
    assertCurveSpecAndDocs();
    assertSharedResolver();
    assertStories();
    assertNoScreenshots();
  }
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-echarts-wrappers-final-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-echarts-wrappers-final-contract: rows 26, 27, 28, 135 assigned to ${SPEC}` +
      `${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
