#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/check-harness-provider-manager-contract
 * @description Mechanical gate for the harness-ui provider-manager contract slice and its
 * shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap row 4 is assigned to this spec in both the shared
 * roadmap and its inventory. `--contract` validates that `HarnessProviderManagerComponent`
 * satisfies the component contract; it is expected to fail before the implementation and to pass
 * at the reviewed HEAD.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const ROW = 4;
const SPEC = 'entry-component-contract-port-harness-provider-manager';
const STATUS = `in spec ${SPEC}`;
const CHOSEN = {
  cls: 'HarnessProviderManagerComponent',
  tag: 'ngx-decaf-harness-provider-manager',
  folder: 'src/harness-ui/providers/harness-provider-manager',
  base: 'harness-provider-manager',
};
const THEME_SLOTS = [
  'root',
  'header',
  'heading',
  'title',
  'hint',
  'formTitle',
  'form',
  'field',
  'label',
  'labelInline',
  'input',
  'inputInvalid',
  'inputInline',
  'textarea',
  'fieldHint',
  'fieldError',
  'error',
  'success',
  'button',
  'buttonPrimary',
  'buttonDanger',
  'buttonDisabled',
  'toggle',
  'actions',
  'empty',
  'list',
  'row',
  'rowHeader',
  'rowTitle',
  'badges',
  'badge',
  'rowMeta',
  'code',
  'rowActions',
  'defaultGroup',
  'test',
  'confirm',
  'pinned',
];
const BADGE_STATES = ['default', 'enabled', 'disabled', 'ok', 'missing'];
const TEST_STATES = ['ok', 'error'];
const HELPERS = [
  'PROVIDER_ID_PATTERN',
  'RESERVED_PROVIDER_IDS',
  'slugifyProviderId',
  'parseProviderModels',
  'normalizeCredentialReference',
  'isValidCredentialReference',
  'validateProviderDraft',
  'ProviderDraftValidationOptions',
];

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
        if (text.includes(CHOSEN.cls) || text.includes(CHOSEN.tag)) matches.push({ path: p, text });
      }
    }
  }
  return matches.find((m) => dark(m.text)) ?? matches[0] ?? null;
}

function dark(text) {
  return /name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(text) || text.includes('DarkMode');
}

function checkRoadmapState() {
  const roadmap = parseRoadmapRow(ROW);
  if (!roadmap) {
    fail(`roadmap has no row ${ROW}`);
  } else {
    if (roadmap.cls !== CHOSEN.cls)
      fail(`roadmap row ${ROW} is ${roadmap.cls}, expected ${CHOSEN.cls}`);
    if (roadmap.tag !== CHOSEN.tag)
      fail(`roadmap row ${ROW} is ${roadmap.tag}, expected ${CHOSEN.tag}`);
    if (roadmap.status !== STATUS)
      fail(`roadmap row ${ROW} status is '${roadmap.status}', expected '${STATUS}'`);
    if (roadmap.spec !== SPEC)
      fail(`roadmap row ${ROW} spec is '${roadmap.spec}', expected this spec`);
  }
  const inventory = parseInventoryRow(ROW);
  if (!inventory) {
    fail(`inventory has no row ${ROW}`);
  } else {
    if (inventory.status !== STATUS)
      fail(`inventory row ${ROW} status is '${inventory.status}', expected '${STATUS}'`);
    if (inventory.tag !== CHOSEN.tag)
      fail(`inventory row ${ROW} tag is '${inventory.tag}', expected ${CHOSEN.tag}`);
    if (inventory.cls !== CHOSEN.cls)
      fail(`inventory row ${ROW} cls is '${inventory.cls}', expected ${CHOSEN.cls}`);
  }
  const flat = 'src/harness-ui/providers/harness-provider-manager.component.ts';
  const moved = `${CHOSEN.folder}/${CHOSEN.base}.component.ts`;
  if (!exists(flat) && !exists(moved))
    fail(`contract: ${CHOSEN.cls} exists neither at ${flat} nor at ${moved}`);
}

function checkContract() {
  const file = `${CHOSEN.folder}/${CHOSEN.base}.component.ts`;
  if (!exists(file)) {
    fail(`contract: ${CHOSEN.cls} has no ${file}`);
    return;
  }
  const base = file.replace(/\.component\.ts$/, '');
  const required = [
    `${base}.component.html`,
    `${base}.component.scss`,
    path.join(CHOSEN.folder, 'theme.ts'),
    `${base}.component.spec.ts`,
    path.join(CHOSEN.folder, 'README.md'),
  ];
  for (const p of required) if (!exists(p)) fail(`contract: ${CHOSEN.cls} lacks ${p}`);

  const readme = path.join(CHOSEN.folder, 'README.md');
  if (exists(readme)) {
    const text = read(readme);
    if (!/Consumer API/i.test(text))
      fail(`contract: ${CHOSEN.cls} README has no Consumer API section`);
    if (!/Gotchas/i.test(text)) fail(`contract: ${CHOSEN.cls} README has no Gotchas section`);
  }

  const text = read(file);
  if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
    fail(`contract: ${CHOSEN.cls} keeps an inline template or styles`);
  if (!text.includes('@Dynamic')) fail(`contract: ${CHOSEN.cls} lacks @Dynamic()`);
  if (!text.includes('implements IDecafComponent') && !/extends Dcf\w*Directive/.test(text))
    fail(`contract: ${CHOSEN.cls} lacks IDecafComponent/base`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail(`contract: ${CHOSEN.cls} imports src/lib relatively`);
  if (!text.includes(CHOSEN.tag)) fail(`contract: ${CHOSEN.cls} lost its selector`);
  if (!text.includes('HarnessProviderManagerComponent as HarnessProviderManager'))
    fail(`contract: ${CHOSEN.cls} lost its HarnessProviderManager alias export`);
  for (const helper of HELPERS)
    if (!text.includes(helper)) fail(`contract: ${CHOSEN.cls} lost the '${helper}' export`);

  const api = 'src/harness-ui/public-api.ts';
  const apiPath = `from './providers/harness-provider-manager/harness-provider-manager.component'`;
  if (!exists(api) || !read(api).includes(apiPath))
    fail(`contract: ${api} no longer exports the component from its folder`);
  const page = 'src/harness-ui/providers/harness-providers.page.ts';
  if (
    !exists(page) ||
    !read(page).includes(`from './harness-provider-manager/harness-provider-manager.component'`)
  )
    fail(`contract: ${page} no longer imports the component from its folder`);

  const theme = path.join(CHOSEN.folder, 'theme.ts');
  if (exists(theme)) {
    const themeText = read(theme);
    if (!themeText.includes('IHarnessProviderManagerTheme'))
      fail(`contract: theme.ts lacks IHarnessProviderManagerTheme`);
    if (!themeText.includes('harnessProviderManagerTheme'))
      fail(`contract: theme.ts lacks harnessProviderManagerTheme`);
    for (const slot of THEME_SLOTS)
      if (!new RegExp(`\\b${slot}\\b`).test(themeText))
        fail(`contract: theme.ts lacks the '${slot}' slot`);
    for (const state of BADGE_STATES)
      if (!themeText.includes(state)) fail(`contract: theme.ts lacks the '${state}' badge state`);
    for (const state of TEST_STATES)
      if (!new RegExp(`\\b${state}\\b`).test(themeText))
        fail(`contract: theme.ts lacks the '${state}' test state`);
  }

  const own = [text];
  for (const p of [`${base}.component.html`, `${base}.component.scss`, theme])
    if (exists(p)) own.push(read(p));
  const hexes = [...own.join('\n').matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
    .map((m) => m[0])
    .filter((h) => !['#fff', '#ffffff', '#000', '#000000'].includes(h.toLowerCase()));
  if (hexes.length)
    fail(`contract: ${CHOSEN.cls} carries off-palette hex ${[...new Set(hexes)].join(',')}`);

  const story = findStory();
  if (!story) fail(`contract: ${CHOSEN.cls} has no story`);
  else if (!dark(story.text)) fail(`contract: ${CHOSEN.cls} story has no dark-mode entry`);
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-harness-provider-manager-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-provider-manager-contract: row ${ROW} assigned to this spec${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
