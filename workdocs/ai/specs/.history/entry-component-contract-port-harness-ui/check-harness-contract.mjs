#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-ui/check-harness-contract
 * @description Mechanical gate for the harness-ui session-activities contract slice and its
 * shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap row 3 is assigned to this spec in both the shared
 * roadmap and its inventory. `--contract` validates that `HarnessSessionActivitiesComponent`
 * satisfies the component contract; it is expected to fail before the implementation and to pass
 * at the reviewed HEAD.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const ROW = 3;
const STATUS = 'in spec entry-component-contract-port-harness-ui';
const CHOSEN = {
  cls: 'HarnessSessionActivitiesComponent',
  tag: 'ngx-decaf-harness-session-activities',
  folder: 'src/harness-ui/chat/session-activities',
  base: 'harness-session-activities',
};
const THEME_SLOTS = [
  'root',
  'header',
  'toggle',
  'chevron',
  'total',
  'sections',
  'section',
  'sectionHeader',
  'sectionTitle',
  'count',
  'items',
  'item',
  'dot',
  'text',
  'itemText',
  'itemDetail',
  'time',
  'status',
];
const ITEM_STATUSES = ['attention', 'running', 'waiting', 'done', 'failed', 'canceled', 'inactive'];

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
    if (roadmap.spec !== 'entry-component-contract-port-harness-ui')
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
  if (!exists(`${CHOSEN.folder}/${CHOSEN.base}.component.ts`))
    fail(`contract: ${CHOSEN.cls} has no ${CHOSEN.folder}/${CHOSEN.base}.component.ts`);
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
  if (!text.includes('OnPush')) fail(`contract: ${CHOSEN.cls} lacks OnPush`);
  if (!text.includes('implements IDecafComponent') && !/extends Dcf\w*Directive/.test(text))
    fail(`contract: ${CHOSEN.cls} lacks IDecafComponent/base`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail(`contract: ${CHOSEN.cls} imports src/lib relatively`);
  if (!text.includes('ngx-decaf-harness-session-activities'))
    fail(`contract: ${CHOSEN.cls} lost its selector`);

  const api = 'src/harness-ui/public-api.ts';
  if (
    !exists(api) ||
    !read(api).includes("from './chat/session-activities/harness-session-activities.component'")
  )
    fail(`contract: ${api} no longer exports the component from its folder`);

  const theme = path.join(CHOSEN.folder, 'theme.ts');
  if (exists(theme)) {
    const themeText = read(theme);
    for (const slot of THEME_SLOTS)
      if (!new RegExp(`\\b${slot}\\b`).test(themeText))
        fail(`contract: theme.ts lacks the '${slot}' slot`);
    for (const status of ITEM_STATUSES)
      if (!themeText.includes(status)) fail(`contract: theme.ts lacks the '${status}' status key`);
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
    console.error(`\ncheck-harness-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-contract: row ${ROW} assigned to this spec${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
