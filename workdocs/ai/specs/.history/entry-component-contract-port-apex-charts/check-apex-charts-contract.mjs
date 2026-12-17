#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-apex-charts/check-apex-charts-contract
 * @description Mechanical gate for the apex charts contract slice and its shared-roadmap state.
 * Run from the repository root.
 * @summary Default mode validates that roadmap rows 18 and 19 are assigned to this spec in both
 * the shared roadmap and its inventory, and that rows 17 and 20 stay outside the spec. `--contract`
 * validates that `DcfApexChartComponent` and `DcfApexBarChartComponent` satisfy the component
 * contract; it is expected to fail before the implementation and to pass at the reviewed HEAD.
 * No screenshot is produced or inspected (`POLICY.md`, 2026-12-16); the spec's DOM assertions and
 * the story with its dark-mode entry are the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-apex-charts';
const STATUS = `in spec ${SPEC}`;
const ROWS = [
  { index: 18, cls: 'DcfApexChartComponent', tag: 'ngx-decaf-apex-chart' },
  { index: 19, cls: 'DcfApexBarChartComponent', tag: 'ngx-decaf-apex-bar-chart' },
];
const NEIGHBOURS = [17, 20];
const OLD_BASE = 'src/charts/components/apex/apex-chart.component.ts';
const FOLDER = 'src/charts/components/apex/apex-chart';
const BASE = `${FOLDER}/apex-chart`;
const THEME = `${FOLDER}/theme.ts`;
const README = `${FOLDER}/README.md`;
const ECHARTS_TEMPLATE = 'src/charts/components/echarts/chart.component.html';
const ECHARTS_STYLES = 'src/charts/components/echarts/chart.component.scss';
const SLOTS = ['root', 'form', 'canvas', 'tableWrapper', 'table', 'caption', 'emptyText'];
const FALLBACKS = [
  { name: 'APEX_TEXT_FALLBACK_LIGHT', value: 'CanvasText' },
  { name: 'APEX_TEXT_FALLBACK_DARK', value: '#ffffff' },
  { name: 'APEX_GRID_FALLBACK', value: 'GrayText' },
];
const WRAPPERS = [
  { folder: 'bar', cls: 'DcfApexBarChartComponent', tag: 'ngx-decaf-apex-bar-chart' },
  { folder: 'line', cls: 'DcfApexLineChartComponent', tag: 'ngx-decaf-apex-line-chart' },
  { folder: 'pie', cls: 'DcfApexPieChartComponent', tag: 'ngx-decaf-apex-pie-chart' },
  { folder: 'radar', cls: 'DcfApexRadarChartComponent', tag: 'ngx-decaf-apex-radar-chart' },
  { folder: 'radial', cls: 'DcfApexRadialChartComponent', tag: 'ngx-decaf-apex-radial-chart' },
];
const BAR_SPEC = 'src/charts/components/apex/bar/apex-bar-chart.component.spec.ts';
const IMAGE_RE = /\.(?:png|jpe?g|webp|gif)$/i;

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const slotReference = (slot) => new RegExp(`\\b(?:theme|apexChartTheme)\\.${slot}\\b`);
const hexes = (text) =>
  [...text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
    .map((m) => m[0])
    .filter((h) => !['#fff', '#ffffff', '#000', '#000000'].includes(h.toLowerCase()));

function parseRoadmapRow(index) {
  for (const line of read(`${PARENT}/roadmap.md`).split('\n')) {
    const m = /^\|\s*(\d+)\s*\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|(.*)\|$/.exec(line);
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

function assertDocsAndStory() {
  for (const p of [README]) if (!exists(p)) fail(`contract: ${p} is missing`);
  if (exists(README)) {
    const readme = read(README);
    for (const section of ['What it is', 'Consumer API', 'Families and configuration', 'Behavior contracts', 'Gotchas', 'Tests'])
      if (!new RegExp(section, 'i').test(readme)) fail(`contract: README has no ${section} section`);
    for (const cls of ['DcfApexChartComponent', ...WRAPPERS.map((w) => w.cls)])
      if (!readme.includes(cls)) fail(`contract: README does not document ${cls}`);
    if (!readme.includes('npm run test:fast')) fail('contract: README Testing command is not the scoped test:fast call');
  }
  const entryReadme = 'src/charts/README.md';
  if (!exists(entryReadme) || !read(entryReadme).includes('apex-chart/README.md'))
    fail(`contract: ${entryReadme} does not point at the apex README`);
  if (exists(OLD_BASE)) fail(`contract: the Apex base still sits at the flat path ${OLD_BASE}`);
  for (const row of ROWS) {
    const story = findStory(row.cls, row.tag);
    if (!story) fail(`contract: ${row.tag} has no story`);
    else if (/name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(story.text) === false && !story.text.includes('DarkMode'))
      fail(`contract: ${row.tag} story has no dark-mode entry`);
  }
}

function assertBase() {
  for (const p of [
    `${BASE}.component.ts`,
    `${BASE}.component.html`,
    `${BASE}.component.scss`,
    THEME,
    `${BASE}.component.spec.ts`,
    README,
  ])
    if (!exists(p)) fail(`contract: ${p} is missing`);
  if (!exists(`${BASE}.component.ts`)) return;
  if (exists('src/charts/components/apex/apex-chart.component.spec.ts'))
    fail('contract: the flat apex spec still sits at src/charts/components/apex/apex-chart.component.spec.ts');
  const text = read(`${BASE}.component.ts`);
  if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
    fail('contract: the Apex base keeps an inline template or styles');
  if (!text.includes('templateUrl: \'./apex-chart.component.html\''))
    fail('contract: the Apex base does not declare the folder template');
  if (!text.includes('styleUrl: \'./apex-chart.component.scss\''))
    fail('contract: the Apex base does not declare the folder stylesheet');
  if (!text.includes('@Dynamic')) fail('contract: the Apex base lacks @Dynamic()');
  if (!/extends Dcf\w*Directive/.test(text)) fail('contract: the Apex base lacks IDecafComponent/base');
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail('contract: the Apex base imports src/lib relatively');
  if (!text.includes('apexChartTheme')) fail('contract: the Apex base does not read apexChartTheme');
  for (const fallback of FALLBACKS)
    if (!text.includes(fallback.name)) fail(`contract: the Apex base does not read ${fallback.name}`);
  if (exists(ECHARTS_TEMPLATE) && exists(`${BASE}.component.html`)) {
    if (read(ECHARTS_TEMPLATE) !== read(`${BASE}.component.html`))
      fail('contract: the Apex template is not the byte-identical ECharts copy');
  }
  if (exists(ECHARTS_STYLES) && exists(`${BASE}.component.scss`)) {
    if (read(ECHARTS_STYLES) !== read(`${BASE}.component.scss`))
      fail('contract: the Apex stylesheet is not the byte-identical ECharts copy');
  }
  if (exists(THEME)) {
    const theme = read(THEME);
    if (!theme.includes('apexChartTheme')) fail('contract: theme.ts does not export apexChartTheme');
    if (!/satisfies\s+IChartTheme/.test(theme)) fail('contract: theme.ts does not satisfy IChartTheme');
    for (const slot of SLOTS) if (!new RegExp(`\\b${slot}\\s*:`).test(theme)) fail(`contract: theme.ts lacks the ${slot} slot`);
    for (const fallback of FALLBACKS)
      if (!new RegExp(`${fallback.name}\\s*=\\s*'${fallback.value.replace(/[#$]/g, '\\$&')}'`).test(theme))
        fail(`contract: theme.ts lacks ${fallback.name} = '${fallback.value}'`);
  }
  if (exists(`${BASE}.component.ts`)) {
    const sources = [read(`${BASE}.component.ts`)];
    for (const p of [`${BASE}.component.html`, `${BASE}.component.scss`, THEME]) if (exists(p)) sources.push(read(p));
    const joined = sources.join('\n');
    for (const slot of SLOTS) if (!slotReference(slot).test(joined)) fail(`contract: no reference renders the ${slot} slot`);
    const found = hexes(joined);
    if (found.length) fail(`contract: the Apex base carries off-palette hex ${[...new Set(found)].join(',')}`);
    if (/color-mix\(/.test(joined)) fail('contract: the Apex base carries a color-mix literal');
    if (/from\s+['"](?:\.\.\/)+lib\//.test(joined) || /from\s+['"]src\/lib\//.test(joined))
      fail('contract: the Apex base imports src/lib relatively');
  }
  const api = 'src/charts/public-api.ts';
  if (!exists(api) || !read(api).includes(`export { DcfApexChartComponent } from './components/apex/apex-chart/apex-chart.component';`))
    fail(`contract: ${api} does not export the Apex base from its new path`);
}

function assertWrappers() {
  for (const wrapper of WRAPPERS) {
    const file = `src/charts/components/apex/${wrapper.folder}/apex-${wrapper.folder}-chart.component.ts`;
    if (!exists(file)) {
      fail(`contract: ${wrapper.tag} lacks ${file}`);
      continue;
    }
    const text = read(file);
    const base = file.replace(/\.component\.ts$/, '');
    if (!text.includes(`selector: '${wrapper.tag}'`)) fail(`contract: ${wrapper.tag} lost its selector`);
    if (!text.includes('@Dynamic')) fail(`contract: ${wrapper.tag} lacks @Dynamic()`);
    if (!text.includes('extends DcfApexChartComponent')) fail(`contract: ${wrapper.tag} lacks the Apex base`);
    if (!text.includes('templateUrl: \'../apex-chart/apex-chart.component.html\''))
      fail(`contract: ${wrapper.tag} does not declare the family template`);
    if (!text.includes('styleUrl: \'../apex-chart/apex-chart.component.scss\''))
      fail(`contract: ${wrapper.tag} does not declare the family stylesheet`);
    if (!text.includes('from \'../apex-chart/apex-chart.component\''))
      fail(`contract: ${wrapper.tag} does not import the base from its new folder`);
    if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
      fail(`contract: ${wrapper.tag} keeps an inline template or styles`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${wrapper.tag} imports src/lib relatively`);
    const found = hexes(text);
    if (found.length) fail(`contract: ${wrapper.tag} carries off-palette hex ${[...new Set(found)].join(',')}`);
    const spec = `${base}.component.spec.ts`;
    if (wrapper.folder === 'bar') {
      if (!exists(spec)) fail(`contract: ${wrapper.tag} lacks ${spec}`);
      else {
        const specText = read(spec);
        if (!specText.includes('apexChartTheme')) fail(`contract: ${spec} does not read apexChartTheme`);
        if (!specText.includes('DcfApexBarChartComponent')) fail(`contract: ${spec} does not render the bar wrapper`);
        if (!specText.includes("'bar'")) fail(`contract: ${spec} does not assert the bar family`);
        for (const slot of SLOTS) if (!specText.includes(slot)) fail(`contract: ${spec} does not prove the ${slot} slot`);
        if (!specText.includes('handlers') || !specText.includes('events'))
          fail(`contract: ${spec} does not prove the inherited registries`);
      }
    }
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
    console.error(`\ncheck-apex-charts-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-apex-charts-contract: rows 18, 19 assigned to ${SPEC}` +
      `${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
