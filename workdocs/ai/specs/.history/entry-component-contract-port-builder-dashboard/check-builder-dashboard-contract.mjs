#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-builder-dashboard/check-builder-dashboard-contract
 * @description Mechanical gate for the builders dashboard contract slice and its shared-roadmap
 * state. Run from the repository root.
 * @summary Default mode validates that roadmap row 15 is assigned to this spec in both the shared
 * roadmap and its inventory, and that rows 14 and 16 stay outside the spec. `--contract` validates
 * that `DcfBuilderDashboardComponent` satisfies the component contract; it is expected to fail
 * before the implementation and to pass at the reviewed HEAD. No screenshot is produced or
 * inspected (`POLICY.md`, 2026-12-16); the spec's DOM assertions and the story with its dark-mode
 * entry are the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-builder-dashboard';
const STATUS = `in spec ${SPEC}`;
const ROW = 15;
const NEIGHBOURS = [14, 16];
const CLS = 'DcfBuilderDashboardComponent';
const TAG = 'ngx-decaf-builder-dashboard';
const FOLDER = 'src/builders/dashboard';
const BASE = `${FOLDER}/builder-dashboard`;
const THEME = `${FOLDER}/theme.ts`;
const STALE_THEME = 'builder-dashboard.theme';
const SLOTS = [
  'root',
  'editor',
  'palette',
  'paletteHeading',
  'paletteIcon',
  'paletteItems',
  'paletteItem',
  'paletteDrag',
  'paletteEmpty',
  'paletteToggle',
  'settingsGroup',
  'settingsLabel',
  'settingsHelp',
  'configSummary',
  'configSummaryItem',
  'workspace',
  'canvasWrap',
  'canvas',
  'tile',
  'tileIcon',
  'tileLabel',
  'tileDelete',
  'actions',
  'closeButton',
  'editButton',
  'editButtonLabel',
  'editButtonPositions',
  'confirmCard',
  'confirmTitle',
  'confirmText',
  'confirmActions',
  'read',
  'delete',
];
const TYPES = [
  'DashboardGap',
  'DashboardDensity',
  'DashboardLayout',
  'BuilderDashboardMode',
  'BuilderDashboardEditButtonPosition',
];
const CONSTANTS = [
  'BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS',
  'DASHBOARD_GAP_MARGINS',
  'DASHBOARD_CELL_HEIGHTS',
  'PALETTE_DRAG_CLASS',
  'PALETTE_DRAG_SELECTOR',
];
const POSITIONS = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-right'];
const KEPT_MEMBERS = [
  'cols',
  'rows',
  'density',
  'layout',
  'showGrid',
  'allowDuplicates',
  'mode',
  'buttonEditPosition',
  'document',
  'saveEvent',
  'deletedEvent',
  'gap',
  'palette',
  'placements',
  'settingsSummary',
  'viewModel',
  'isEditing',
  'isDelete',
  'handleAddFromPalette',
  'handleSave',
  'handleDelete',
  'handleRequestDelete',
  'handleConfirmDelete',
  'handleGapChange',
  'handleColsChange',
  'handleDensityChange',
  'handleLayoutChange',
  'handleShowGridChange',
  'handleDuplicatesChange',
  'handleEnterEditMode',
  'handleExitEditMode',
  'restoreDocument',
  'togglePanel',
];
const IMAGE_RE = /\.(?:png|jpe?g|webp|gif)$/i;

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const slotReference = (slot) => new RegExp(`\\b(?:theme|builderDashboardTheme)\\.${slot}\\b`);
const word = (token) => new RegExp(`\\b${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);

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

function findStory() {
  const stack = ['src/stories'];
  const matches = [];
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) stack.push(p);
      else if (name.endsWith('.stories.ts')) {
        const text = read(p);
        if (text.includes(CLS) || text.includes(TAG)) matches.push({ path: p, text });
      }
    }
  }
  return matches.find((m) => dark(m.text)) ?? matches[0] ?? null;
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
      // White/black alpha overlays are palette-safe; any other functional colour is a literal.
      const numbers = (value.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number);
      return !(numbers.length === 3 && numbers.every((n) => n === 0 || n === 255));
    });
  const mixes = [...text.matchAll(/color-mix\(/g)].map((m) => m[0]);
  return [...new Set([...hexes, ...functional, ...mixes])];
}

function walkFiles(dir, out) {
  for (const name of fs.readdirSync(path.join(ROOT, dir))) {
    const p = path.join(dir, name);
    const stat = fs.statSync(path.join(ROOT, p));
    if (stat.isDirectory()) walkFiles(p, out);
    else out.push(p);
  }
  return out;
}

function checkRoadmapState() {
  const roadmap = parseRoadmapRow(ROW);
  if (!roadmap) {
    fail(`roadmap has no row ${ROW}`);
  } else {
    if (roadmap.cls !== CLS) fail(`roadmap row ${ROW} is ${roadmap.cls}, expected ${CLS}`);
    if (roadmap.tag !== TAG) fail(`roadmap row ${ROW} is ${roadmap.tag}, expected ${TAG}`);
    if (roadmap.status !== STATUS)
      fail(`roadmap row ${ROW} status is '${roadmap.status}', expected '${STATUS}'`);
    if (roadmap.spec !== SPEC) fail(`roadmap row ${ROW} spec is '${roadmap.spec}', expected this spec`);
  }
  const inventory = parseInventoryRow(ROW);
  if (!inventory) {
    fail(`inventory has no row ${ROW}`);
  } else {
    if (inventory.status !== STATUS)
      fail(`inventory row ${ROW} status is '${inventory.status}', expected '${STATUS}'`);
    if (inventory.tag !== TAG) fail(`inventory row ${ROW} tag is '${inventory.tag}', expected ${TAG}`);
    if (inventory.cls !== CLS) fail(`inventory row ${ROW} cls is '${inventory.cls}', expected ${CLS}`);
  }
  for (const index of NEIGHBOURS) {
    const neighbour = parseRoadmapRow(index);
    if (!neighbour) {
      fail(`roadmap has no row ${index} (the neighbour must stay outside this spec)`);
    } else if (neighbour.status.includes(SPEC) || neighbour.spec === SPEC) {
      fail(`roadmap row ${index} is assigned to this spec; it must stay outside it`);
    }
  }
  if (!exists(`${BASE}.component.ts`))
    fail(`contract: ${CLS} is missing ${BASE}.component.ts`);
}

function checkContract() {
  if (exists(`${FOLDER}/${STALE_THEME}.ts`))
    fail(`contract: the stale theme module ${FOLDER}/${STALE_THEME}.ts still exists`);
  if (!exists(THEME)) fail(`contract: ${THEME} is missing`);

  const required = [
    `${BASE}.component.ts`,
    `${BASE}.component.html`,
    `${BASE}.component.scss`,
    `${BASE}.component.spec.ts`,
    THEME,
    `${FOLDER}/README.md`,
  ];
  for (const p of required) if (!exists(p)) fail(`contract: ${CLS} lacks ${p}`);
  if (!exists(THEME) || !exists(`${BASE}.component.ts`)) return;

  const component = read(`${BASE}.component.ts`);
  const html = read(`${BASE}.component.html`);
  const scss = read(`${BASE}.component.scss`);
  const theme = read(THEME);
  const spec = read(`${BASE}.component.spec.ts`);
  const publicApi = read('src/builders/public-api.ts');
  const readme = exists(`${FOLDER}/README.md`) ? read(`${FOLDER}/README.md`) : '';

  if (!component.includes(`from './theme'`))
    fail(`contract: ${CLS} does not import its theme from './theme'`);
  if (!spec.includes(`from './theme'`))
    fail(`contract: ${CLS} spec does not import the theme from './theme'`);
  if (!publicApi.includes(`from './dashboard/theme'`))
    fail(`contract: src/builders/public-api.ts does not export the theme from './dashboard/theme'`);
  for (const file of walkFiles('src/builders', [])) {
    if (read(file).includes(STALE_THEME))
      fail(`contract: ${file} still references the stale module ${STALE_THEME}`);
  }
  if (scss.includes(STALE_THEME)) fail(`contract: ${BASE}.component.scss still names ${STALE_THEME}`);

  if (!/Consumer API/i.test(readme))
    fail(`contract: ${CLS} README has no Consumer API section`);
  if (!/Gotchas/i.test(readme)) fail(`contract: ${CLS} README has no Gotchas section`);
  if (!/npm run test:fast/.test(readme))
    fail(`contract: ${CLS} README does not document the scoped test command (npm run test:fast)`);

  if (/template\s*:\s*`/.test(component) || /styles\s*:\s*\[/.test(component))
    fail(`contract: ${CLS} keeps an inline template or styles`);
  if (/host\s*:\s*\{/.test(component))
    fail(`contract: ${CLS} keeps host class metadata; bind classes in the template`);
  if (!component.includes('templateUrl')) fail(`contract: ${CLS} lacks templateUrl`);
  if (!component.includes('styleUrl')) fail(`contract: ${CLS} lacks styleUrl`);
  if (!component.includes('@Dynamic')) fail(`contract: ${CLS} lacks @Dynamic()`);
  if (!component.includes('implements IDecafComponent') && !/extends Dcf\w*Directive/.test(component))
    fail(`contract: ${CLS} lacks IDecafComponent/base`);
  if (!component.includes('ChangeDetectionStrategy.OnPush'))
    fail(`contract: ${CLS} lost its existing OnPush strategy`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(component) || /from\s+['"]src\/lib\//.test(component))
    fail(`contract: ${CLS} imports src/lib relatively`);
  if (!component.includes(TAG)) fail(`contract: ${CLS} lost its selector`);
  if (!component.includes('elementClass')) fail(`contract: ${CLS} lacks the elementClass member`);
  if (component.includes('dcf-builder-dashboard-palette-drag'))
    fail(`contract: ${CLS} hardcodes the palette drag hook; read it from the theme slot`);
  if (html.includes('dcf-builder-dashboard-palette-drag'))
    fail(`contract: ${BASE}.component.html hardcodes the palette drag hook; bind theme.paletteDrag`);
  for (const member of KEPT_MEMBERS)
    if (!word(member).test(component)) fail(`contract: ${CLS} lost the '${member}' member`);

  if (!theme.includes('IBuilderDashboardTheme'))
    fail(`contract: theme.ts lacks IBuilderDashboardTheme`);
  if (!theme.includes('builderDashboardTheme')) fail(`contract: theme.ts lacks builderDashboardTheme`);
  if (!theme.includes('as const satisfies IBuilderDashboardTheme'))
    fail(`contract: theme.ts does not declare the theme with 'as const satisfies'`);
  if (/\bconfirmOverlay\b/.test(theme))
    fail(`contract: theme.ts keeps the dead 'confirmOverlay' slot; no template or class renders it`);
  for (const slot of SLOTS) {
    if (!word(slot).test(theme)) fail(`contract: theme.ts lacks the '${slot}' slot`);
    if (!slotReference(slot).test(html) && !slotReference(slot).test(component))
      fail(`contract: the '${slot}' slot is declared but rendered by no template or class reference`);
    if (!word(slot).test(spec))
      fail(`contract: the spec never names the '${slot}' slot; the theme contract is not proven`);
  }
  for (const type of TYPES) if (!word(type).test(theme)) fail(`contract: theme.ts lacks the type ${type}`);
  for (const constant of CONSTANTS)
    if (!word(constant).test(theme)) fail(`contract: theme.ts lacks the constant ${constant}`);
  for (const selector of ['PALETTE_DRAG_SELECTOR'])
    if (!component.includes(selector))
      fail(`contract: ${CLS} does not read ${selector} from the theme`);

  if (!spec.includes('expectSlotRendered'))
    fail(`contract: the spec has no expectSlotRendered helper (theme slots proven through the DOM)`);
  for (const constant of ['BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS', 'DASHBOARD_GAP_MARGINS', 'DASHBOARD_CELL_HEIGHTS'])
    if (!spec.includes(constant))
      fail(`contract: the spec does not walk the ${constant} map keys`);
  for (const position of POSITIONS)
    if (!spec.includes(position))
      fail(`contract: the spec does not cover the '${position}' edit-button position`);
  if (!spec.includes('bottom-right'))
    fail(`contract: the spec does not prove the invalid-position fallback`);

  const literals = offPalette([component, html, scss, theme].join('\n'));
  if (literals.length) fail(`contract: ${CLS} carries off-palette colour ${literals.join(',')}`);

  if (!html.includes('elementClass'))
    fail(`contract: ${BASE}.component.html does not bind elementClass`);
  for (const key of [
    'component.dashboard.settings',
    'component.dashboard.palette',
    'component.dashboard.close',
    'component.dashboard.deleteConfirm',
  ])
    if (!html.includes(key)) fail(`contract: ${BASE}.component.html lost the '${key}' translation key`);

  const story = findStory();
  if (!story) fail(`contract: ${CLS} has no story`);
  else {
    if (!story.path.startsWith('src/stories/builders/'))
      fail(`contract: the story lives at ${story.path}, not under src/stories/builders/`);
    if (!dark(story.text)) fail(`contract: ${CLS} story has no dark-mode entry`);
  }

  const shots = walkFiles(`workdocs/ai/specs/features/${SPEC}`, []).filter((p) => IMAGE_RE.test(p));
  if (shots.length)
    fail(`contract: the spec folder stores screenshots (${shots.join(', ')}); POLICY.md forbids them`);
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-builder-dashboard-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-builder-dashboard-contract: row ${ROW} assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
