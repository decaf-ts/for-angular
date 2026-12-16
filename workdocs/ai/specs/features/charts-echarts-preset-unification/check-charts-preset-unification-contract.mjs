#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/charts-echarts-preset-unification/check-charts-preset-unification-contract
 * @description Mechanical gate for the charts ECharts preset unification spec. Run from the
 * repository root.
 * @summary Default (state) mode validates what holds before and after the change: the spec folder
 * artifacts, the charts entry and its ECharts folder, the gen-ui echart folder with its theme, the
 * 14 preset names somewhere in the schema/presets pair, and BUG-16-12-2026-02 tracked at the open
 * or the resolved path. `--contract` validates the delivered contract: the four new option modules
 * and their specs, the 14 names exported by the charts entry, the preset shapes for the eight new
 * series types (heatmap with axes and visualMap, wordCloud without axes), the gen-ui component
 * consuming `@decaf-ts/for-angular/charts` with no local copy of the moved layer, the sanitizer
 * re-export, the derived `ECHART_PRESETS`, the four READMEs and the BUG moved to `.history`; it is
 * expected to fail before the implementation and to pass at the reviewed HEAD. No screenshot is
 * produced or inspected (POLICY.md of the entry-component-contract-port program, 2026-12-16).
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SPEC_DIR = 'workdocs/ai/specs/features/charts-echarts-preset-unification';
const CHARTS = 'src/charts';
const ECHARTS = `${CHARTS}/components/echarts`;
const GENUI_ECHART = 'src/gen-ui/components/genui-echart';
const BUG = 'BUG-16-12-2026-02-genui-echart-heatmap-and-wordcloud-prese.md';
const BUG_OPEN = `workdocs/ai/artifacts/${BUG}`;
const BUG_DONE = `workdocs/ai/artifacts/.history/${BUG}`;

const PRESETS = [
  'bar',
  'line',
  'area',
  'bigline',
  'pie',
  'scatter',
  'funnel',
  'gauge',
  'radar',
  'sankey',
  'graph',
  'heatmap',
  'treemap',
  'wordCloud',
];
const NEW_TYPES = ['funnel', 'gauge', 'radar', 'sankey', 'graph', 'heatmap', 'treemap', 'wordCloud'];
const MODULES = ['echarts-presets', 'echarts-sanitize', 'echarts-theme', 'echarts-runtime'];
const EXPORTS = [
  'EChartPreset',
  'ECHART_PRESET_NAMES',
  'EChartPresetInput',
  'isEChartPreset',
  'buildEChartPresetOption',
  'sanitizeEChartOption',
  'ECHART_COLOR_CHAINS',
  'EChartThemeColors',
  'resolveEChartThemeColors',
  'buildEChartThemeDefaults',
  'withEChartThemeDefaults',
  'EChartsApi',
  'EChartsInstance',
  'resolveEChartRuntime',
];
const SPEC_ARTIFACTS = ['plan.md', 'checks.md', 'REPORT.md', 'check-charts-preset-unification-contract.mjs'];

const contractMode = process.argv.includes('--contract');
const errors = [];
const fail = (message) => errors.push(message);
const abs = (p) => path.join(ROOT, p);
const exists = (p) => fs.existsSync(abs(p));
const read = (p) => fs.readFileSync(abs(p), 'utf8');

function requireFile(p, label) {
  if (!exists(p)) fail(`${label}: missing ${p}`);
}

function requireText(p, label, needles) {
  if (!exists(p)) {
    fail(`${label}: missing ${p}`);
    return '';
  }
  const text = read(p);
  for (const needle of needles) {
    if (!text.includes(needle)) fail(`${label}: ${p} does not contain '${needle}'`);
  }
  return text;
}

function requireAbsentText(p, label, needles) {
  if (!exists(p)) {
    fail(`${label}: missing ${p}`);
    return '';
  }
  const text = read(p);
  for (const needle of needles) {
    if (text.includes(needle)) fail(`${label}: ${p} still contains '${needle}'`);
  }
  return text;
}

// --- state: what holds before and after -----------------------------------------------------

function checkState() {
  for (const file of SPEC_ARTIFACTS) requireFile(`${SPEC_DIR}/${file}`, 'state');
  requireFile(`${CHARTS}/public-api.ts`, 'state');
  requireFile(`${CHARTS}/ng-package.json`, 'state');
  requireFile(`${ECHARTS}/chart-options.ts`, 'state');
  for (const file of ['genui-echart.component.ts', 'genui-echart.component.spec.ts', 'theme.ts', 'README.md']) {
    requireFile(`${GENUI_ECHART}/${file}`, 'state');
  }
  requireFile('src/gen-ui/sanitize.ts', 'state');
  requireFile('src/gen-ui/schema.ts', 'state');

  const corpus = ['src/gen-ui/schema.ts', `${ECHARTS}/echarts-presets.ts`]
    .filter(exists)
    .map(read)
    .join('\n');
  for (const preset of PRESETS) {
    if (!new RegExp(`['"]${preset}['"]`).test(corpus)) fail(`state: preset '${preset}' is named nowhere`);
  }

  if (!exists(BUG_OPEN) && !exists(BUG_DONE)) fail(`state: BUG artifact is neither open nor resolved`);

  const pngs = fs
    .readdirSync(abs(SPEC_DIR), { recursive: true })
    .filter((name) => typeof name === 'string' && /\.(png|jpe?g|webp|gif)$/i.test(name));
  if (pngs.length > 0) fail(`state: policy forbids screenshots, found ${pngs.join(', ')}`);
}

// --- contract: what the change must deliver -------------------------------------------------

function checkContract() {
  const publicApi = requireText(`${CHARTS}/public-api.ts`, 'contract', MODULES.map((m) => `./components/echarts/${m}`));
  for (const name of EXPORTS) {
    if (!publicApi.includes(name)) fail(`contract: public-api.ts does not export '${name}'`);
  }

  for (const module of MODULES) {
    requireText(`${ECHARTS}/${module}.ts`, 'contract', []);
    requireText(`${ECHARTS}/${module}.spec.ts`, 'contract', []);
  }

  const presets = requireText(`${ECHARTS}/echarts-presets.ts`, 'contract', [
    'buildEChartPresetOption',
    'ECHART_PRESET_NAMES',
    'isEChartPreset',
  ]);
  const listMatch = /ECHART_PRESET_NAMES[^=]*=\s*\[([\s\S]*?)\]/.exec(presets);
  if (!listMatch) {
    fail('contract: ECHART_PRESET_NAMES has no literal list');
  } else {
    const names = [...listMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
    if (names.length !== PRESETS.length || PRESETS.some((preset, index) => names[index] !== preset)) {
      fail(`contract: ECHART_PRESET_NAMES is [${names.join(', ')}], expected ${PRESETS.join(', ')}`);
    }
  }
  for (const type of NEW_TYPES) {
    if (!presets.includes(`'${type}'`)) fail(`contract: echarts-presets.ts has no '${type}' branch`);
  }
  for (const needle of ['visualMap', "type: 'heatmap'", "type: 'wordCloud'"]) {
    if (!presets.includes(needle)) fail(`contract: echarts-presets.ts lacks '${needle}'`);
  }

  const sanitize = requireText(`${ECHARTS}/echarts-sanitize.ts`, 'contract', ['export function sanitizeEChartOption']);
  if (!/maxDepth\s*=\s*10/.test(sanitize) || !/maxArray\s*=\s*500/.test(sanitize)) {
    fail('contract: sanitizeEChartOption lost its maxDepth=10 / maxArray=500 defaults');
  }

  const theme = requireText(`${ECHARTS}/echarts-theme.ts`, 'contract', [
    'ECHART_COLOR_CHAINS',
    'resolveEChartThemeColors',
    'buildEChartThemeDefaults',
    'withEChartThemeDefaults',
    '--dcf-color-',
  ]);
  if (!/patchOnly/.test(theme)) fail('contract: withEChartThemeDefaults lost its patchOnly parameter');

  requireText(`${ECHARTS}/echarts-runtime.ts`, 'contract', [
    'EChartsApi',
    'EChartsInstance',
    'resolveEChartRuntime',
    'init',
  ]);

  const component = requireText(`${GENUI_ECHART}/genui-echart.component.ts`, 'contract', [
    "@decaf-ts/for-angular/charts",
    'buildEChartPresetOption',
    'resolveEChartThemeColors',
    'withEChartThemeDefaults',
    'resolveEChartRuntime',
    '@Dynamic()',
    'implements IDecafComponent',
    'ngx-decaf-genui-echart',
    'chart.failed',
    'genuiEchartTheme',
  ]);
  requireAbsentText(`${GENUI_ECHART}/genui-echart.component.ts`, 'contract', [
    'COLOR_CHAINS',
    'interface EChartsApi',
    'interface EChartsInstance',
    'private themeColors',
    'private withThemeDefaults',
    "type: preset === 'treemap' ? 'treemap' : 'bar'",
    "from '../../sanitize'",
    "from '../lib/",
    "from '../../lib/",
  ]);
  if (/function buildOption\(/.test(component) && !/buildEChartPresetOption/.test(component)) {
    fail('contract: the component kept a local buildOption');
  }

  const genuiSanitize = requireText('src/gen-ui/sanitize.ts', 'contract', [
    "export { sanitizeEChartOption } from '@decaf-ts/for-angular/charts'",
  ]);
  if (/export function sanitizeEChartOption/.test(genuiSanitize)) {
    fail('contract: src/gen-ui/sanitize.ts still defines sanitizeEChartOption locally');
  }
  requireText(`${GENUI_ECHART}/genui-echart.component.spec.ts`, 'contract', ['heatmap', 'wordCloud']);

  requireText('src/gen-ui/schema.ts', 'contract', ['ECHART_PRESETS', 'ECHART_PRESET_NAMES', '@decaf-ts/for-angular/charts']);
  if (exists(`${ECHARTS}/echarts-presets.ts`)) {
    const source = read(`${ECHARTS}/echarts-presets.ts`);
    for (const preset of PRESETS) {
      if (!new RegExp(`['"]${preset}['"]`).test(source)) {
        fail(`contract: preset '${preset}' missing from echarts-presets.ts`);
      }
    }
  }

  requireText(`${ECHARTS}/README.md`, 'contract', ['buildEChartPresetOption', 'sanitizeEChartOption', 'wordCloud']);
  requireText(`${CHARTS}/README.md`, 'contract', ['preset']);
  requireText(`${GENUI_ECHART}/README.md`, 'contract', ['@decaf-ts/for-angular/charts']);
  requireText('src/gen-ui/README.md', 'contract', ['charts']);

  if (!exists(BUG_DONE)) fail(`contract: BUG artifact not moved to ${BUG_DONE}`);
  if (exists(BUG_OPEN)) fail(`contract: BUG artifact still open at ${BUG_OPEN}`);
}

checkState();
if (contractMode) checkContract();

if (errors.length > 0) {
  for (const error of errors) console.error(`check-charts-preset-unification-contract: ${error}`);
  process.exit(1);
}

const label = contractMode ? 'contract green' : 'state green';
console.log(`check-charts-preset-unification-contract: ${label} (${PRESETS.length} presets, ${EXPORTS.length} exports)`);
