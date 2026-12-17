#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-apex-radar-radial/check-apex-radar-radial-contract
 * @description Mechanical gate for the Apex radar/radial wrapper contract slice and its shared-roadmap state.
 * Run from the repository root.
 * @summary Default mode validates that roadmap rows 22 and 23 are assigned to this spec in both the
 * shared roadmap and its inventory, and that rows 21 and 24 stay outside the spec. `--contract`
 * validates that `DcfApexRadarChartComponent` and `DcfApexRadialChartComponent` satisfy the wrapper
 * contract: the family selector, the inherited base, template, stylesheet and theme of
 * `src/charts/components/apex/apex-chart/`, the per-wrapper contract specs and the documentation
 * lines this spec delivers. It is expected to fail before the implementation and to pass at the
 * reviewed HEAD. No screenshot is produced or inspected (`POLICY.md`, 2026-12-16); the specs' DOM
 * assertions and the story with its dark-mode entry are the contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-apex-radar-radial';
const STATUS = `in spec ${SPEC}`;
const ROWS = [
  { index: 22, cls: 'DcfApexRadarChartComponent', tag: 'ngx-decaf-apex-radar-chart' },
  { index: 23, cls: 'DcfApexRadialChartComponent', tag: 'ngx-decaf-apex-radial-chart' },
];
const NEIGHBOURS = [21, 24];
const WRAPPERS = [
  {
    folder: 'radar',
    cls: 'DcfApexRadarChartComponent',
    tag: 'ngx-decaf-apex-radar-chart',
    family: 'radar',
    apexType: 'radar',
  },
  {
    folder: 'radial',
    cls: 'DcfApexRadialChartComponent',
    tag: 'ngx-decaf-apex-radial-chart',
    family: 'radial',
    apexType: 'radialBar',
  },
];
const APEX = 'src/charts/components/apex';
const FAMILY_FOLDER = `${APEX}/apex-chart`;
const FAMILY_ARTIFACTS = [
  `${FAMILY_FOLDER}/apex-chart.component.html`,
  `${FAMILY_FOLDER}/apex-chart.component.scss`,
  `${FAMILY_FOLDER}/theme.ts`,
  `${FAMILY_FOLDER}/README.md`,
];
const FAMILY_README = `${FAMILY_FOLDER}/README.md`;
const ENTRY_README = 'src/charts/README.md';
const PUBLIC_API = 'src/charts/public-api.ts';
const SLOTS = ['root', 'form', 'canvas', 'tableWrapper', 'table', 'caption', 'emptyText'];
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

function wrapperBase(wrapper) {
  return `${APEX}/${wrapper.folder}/apex-${wrapper.folder}-chart.component`;
}

function assertWrapper(wrapper) {
  const file = `${wrapperBase(wrapper)}.ts`;
  if (!exists(file)) {
    fail(`contract: ${wrapper.tag} lacks ${file}`);
    return;
  }
  const text = read(file);
  if (!text.includes(`selector: '${wrapper.tag}'`)) fail(`contract: ${wrapper.tag} lost its selector`);
  if (!text.includes('@Dynamic')) fail(`contract: ${wrapper.tag} lacks @Dynamic()`);
  if (!text.includes('ChangeDetectionStrategy.OnPush')) fail(`contract: ${wrapper.tag} lacks its OnPush strategy`);
  if (!text.includes('extends DcfApexChartComponent')) fail(`contract: ${wrapper.tag} lacks the Apex base`);
  if (!new RegExp(`return '${wrapper.family}'`).test(text))
    fail(`contract: ${wrapper.tag} does not select the ${wrapper.family} family`);
  if (!text.includes("from '../apex-chart/apex-chart.component'"))
    fail(`contract: ${wrapper.tag} does not import the base from its folder`);
  if (!text.includes("templateUrl: '../apex-chart/apex-chart.component.html'"))
    fail(`contract: ${wrapper.tag} does not declare the family template`);
  if (!text.includes("styleUrl: '../apex-chart/apex-chart.component.scss'"))
    fail(`contract: ${wrapper.tag} does not declare the family stylesheet`);
  if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
    fail(`contract: ${wrapper.tag} keeps an inline template or styles`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail(`contract: ${wrapper.tag} imports src/lib relatively`);
  const found = hexes(text);
  if (found.length) fail(`contract: ${wrapper.tag} carries off-palette hex ${[...new Set(found)].join(',')}`);
  for (const artifact of [
    'theme.ts',
    `apex-${wrapper.folder}-chart.component.html`,
    `apex-${wrapper.folder}-chart.component.scss`,
  ])
    if (exists(`${APEX}/${wrapper.folder}/${artifact}`))
      fail(`contract: ${wrapper.tag} duplicates the inherited ${artifact} in its wrapper folder`);
}

function assertWrapperSpec(wrapper) {
  const spec = `${wrapperBase(wrapper)}.spec.ts`;
  if (!exists(spec)) {
    fail(`contract: ${wrapper.tag} lacks ${spec}`);
    return;
  }
  const text = read(spec);
  if (!text.includes(wrapper.cls)) fail(`contract: ${spec} does not render ${wrapper.cls}`);
  if (!text.includes("from '@decaf-ts/for-angular/charts'"))
    fail(`contract: ${spec} does not load the wrapper through the charts barrel`);
  if (!text.includes(`'${wrapper.apexType}'`)) fail(`contract: ${spec} does not assert the ${wrapper.apexType} family`);
  if (!text.includes('apexChartTheme')) fail(`contract: ${spec} does not read apexChartTheme`);
  for (const slot of SLOTS) if (!text.includes(slot)) fail(`contract: ${spec} does not prove the ${slot} slot`);
  if (!text.includes('handlers') || !text.includes('events'))
    fail(`contract: ${spec} does not prove the inherited registries`);
  if (!text.includes('data') || !text.includes('config'))
    fail(`contract: ${spec} does not prove the inherited writable models`);
  if (!text.includes('labels')) fail(`contract: ${spec} does not prove the live labels of a data write`);
  if (!text.includes('vi.unstubAllGlobals')) fail(`contract: ${spec} does not tear the stubbed globals down`);
  if (!text.includes('fixture.destroy')) fail(`contract: ${spec} does not destroy the fixture`);
  if (/vi\.mock\(\s*['"]apexcharts['"]/.test(text)) fail(`contract: ${spec} mocks ApexCharts instead of rendering it`);
}

function assertDocsAndStory() {
  for (const p of FAMILY_ARTIFACTS) if (!exists(p)) fail(`contract: the inherited family artifact ${p} is missing`);
  if (exists(FAMILY_README)) {
    const readme = read(FAMILY_README);
    for (const wrapper of WRAPPERS) {
      if (!readme.includes(wrapper.cls)) fail(`contract: the family README does not document ${wrapper.cls}`);
      const spec = `apex-${wrapper.folder}-chart.component.spec.ts`;
      if (!readme.includes(spec)) fail(`contract: the family README Tests section does not name ${spec}`);
    }
    if (!readme.includes('npm run test:fast')) fail('contract: the family README Tests command is not the scoped test:fast call');
  }
  if (!exists(ENTRY_README)) fail(`contract: ${ENTRY_README} is missing`);
  else {
    const entry = read(ENTRY_README);
    if (/restricted to bars/i.test(entry))
      fail(`contract: ${ENTRY_README} still states the family is restricted to bars`);
    if (!entry.includes('apex-chart/README.md')) fail(`contract: ${ENTRY_README} does not point at the family README`);
  }
  const api = exists(PUBLIC_API) ? read(PUBLIC_API) : '';
  for (const wrapper of WRAPPERS) {
    const exportLine = `export { ${wrapper.cls} } from './components/apex/${wrapper.folder}/apex-${wrapper.folder}-chart.component';`;
    if (!api.includes(exportLine)) fail(`contract: ${PUBLIC_API} does not export ${wrapper.cls} from its folder`);
    const story = findStory(wrapper.cls, wrapper.tag);
    if (!story) fail(`contract: ${wrapper.tag} has no story`);
    else if (!/name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(story.text) && !story.text.includes('DarkMode'))
      fail(`contract: ${wrapper.tag} story has no dark-mode entry`);
  }
}

function assertNoScreenshots() {
  const folder = `workdocs/ai/specs/features/${SPEC}`;
  const stack = [folder];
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
    for (const wrapper of WRAPPERS) {
      assertWrapper(wrapper);
      assertWrapperSpec(wrapper);
    }
    assertDocsAndStory();
    assertNoScreenshots();
  }
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-apex-radar-radial-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-apex-radar-radial-contract: rows 22, 23 assigned to ${SPEC}` +
      `${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
