#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-chat-structured-object-reference-text/check-chat-structured-object-reference-text-contract
 * @description Mechanical gate for the agent chat-structured-object/chat-reference-text contract
 * slices and their shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 62 (`DcfChatStructuredObjectComponent`) and 93
 * (`DcfChatReferenceTextComponent`) are assigned to this spec in both the shared roadmap and its
 * inventory, and that rows 61 and 94 stay outside the spec. `--contract` validates that both
 * components satisfy the component contract; it is expected to fail before the implementation and
 * to pass at the reviewed HEAD. No screenshot is produced or inspected (`POLICY.md`, 2026-12-16);
 * the specs' DOM assertions and the stories with their dark-mode entries are the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-chat-structured-object-reference-text';
const STATUS = `in spec ${SPEC}`;
const ROWS = [62, 93];
const NEIGHBOURS = [61, 94];
const IMAGE_RE = /\.(?:png|jpe?g|webp|gif)$/i;

const STRUCTURED = {
  row: 62,
  cls: 'DcfChatStructuredObjectComponent',
  tag: 'ngx-decaf-chat-structured-object',
  folder: 'src/agent/components/chat-structured-object',
  base: 'chat-structured-object',
  themeInterface: 'IChatStructuredObjectTheme',
  themeConst: 'chatStructuredObjectTheme',
  slots: [
    'root',
    'header',
    'title',
    'stateLabel',
    'empty',
    'emptyIcon',
    'emptyTitle',
    'emptyMessage',
    'emptyLine',
    'raw',
    'rows',
    'row',
    'key',
    'value',
    'waiting',
    'history',
    'historyTitle',
    'historyList',
    'historyItem',
    'historyButton',
    'historyRun',
    'historySummary',
    'historyTime',
  ],
  variants: { map: 'state', keys: ['ghost', 'stateLabelGhost', 'rowsGhost', 'committed', 'container'] },
};

const REFERENCE = {
  row: 93,
  cls: 'DcfChatReferenceTextComponent',
  tag: 'ngx-decaf-chat-reference-text',
  folder: 'src/agent/components/chat-reference-text',
  base: 'chat-reference-text',
  themeInterface: 'IChatReferenceTextTheme',
  themeConst: 'chatReferenceTextTheme',
  slots: ['root', 'run', 'chip', 'label'],
  variants: { map: 'chips', keys: ['file', 'folder', 'skill'] },
};

const CHOSEN = [STRUCTURED, REFERENCE];
const I18N_KEYS = {
  'component.agent.structuredObject': [
    'title',
    'ghost',
    'committed',
    'fields',
    'waiting',
    'history',
    'historyUntitled',
    'raw',
  ],
};

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const word = (token) => new RegExp(`\\b${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
const slotReference = (constant, slot) => new RegExp(`\\b(?:theme|${constant})\\.${slot}\\b`);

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

function dark(text) {
  return /name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(text) || text.includes('DarkMode');
}

function findStory(cls, tag) {
  const stack = ['src/stories'];
  const matches = [];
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
  for (const config of CHOSEN) {
    const roadmap = parseRoadmapRow(config.row);
    if (!roadmap) {
      fail(`roadmap has no row ${config.row}`);
    } else {
      if (roadmap.cls !== config.cls) fail(`roadmap row ${config.row} is ${roadmap.cls}, expected ${config.cls}`);
      if (roadmap.tag !== config.tag) fail(`roadmap row ${config.row} is ${roadmap.tag}, expected ${config.tag}`);
      if (roadmap.status !== STATUS)
        fail(`roadmap row ${config.row} status is '${roadmap.status}', expected '${STATUS}'`);
      if (roadmap.spec !== SPEC) fail(`roadmap row ${config.row} spec is '${roadmap.spec}', expected this spec`);
    }
    const inventory = parseInventoryRow(config.row);
    if (!inventory) {
      fail(`inventory has no row ${config.row}`);
    } else {
      if (inventory.status !== STATUS)
        fail(`inventory row ${config.row} status is '${inventory.status}', expected '${STATUS}'`);
      if (inventory.tag !== config.tag) fail(`inventory row ${config.row} tag is '${inventory.tag}', expected ${config.tag}`);
      if (inventory.cls !== config.cls) fail(`inventory row ${config.row} cls is '${inventory.cls}', expected ${config.cls}`);
    }
    if (!exists(`${config.folder}/${config.base}.component.ts`))
      fail(`contract: ${config.cls} is missing ${config.folder}/${config.base}.component.ts`);
  }
  for (const index of NEIGHBOURS) {
    const neighbour = parseRoadmapRow(index);
    if (!neighbour) {
      fail(`roadmap has no row ${index} (the neighbour must stay outside this spec)`);
    } else if (neighbour.status.includes(SPEC) || neighbour.spec === SPEC) {
      fail(`roadmap row ${index} is assigned to this spec; it must stay outside it`);
    }
  }
}

function checkI18n() {
  for (const locale of ['en', 'pt']) {
    const catalog = JSON.parse(read(`src/lib/i18n/data/${locale}.json`));
    for (const [prefix, keys] of Object.entries(I18N_KEYS)) {
      const node = prefix.split('.').reduce((value, key) => (value && value[key]) || undefined, catalog);
      if (!node) {
        fail(`contract: ${locale}.json lacks the ${prefix} namespace`);
        continue;
      }
      for (const key of keys) if (!node[key]) fail(`contract: ${locale}.json lacks the ${prefix}.${key} key`);
    }
  }
}

function checkComponent(config) {
  const { cls, tag, folder, base, themeInterface, themeConst, slots, variants } = config;
  const themePath = `${folder}/theme.ts`;
  const required = [
    `${folder}/${base}.component.ts`,
    `${folder}/${base}.component.html`,
    `${folder}/${base}.component.scss`,
    `${folder}/${base}.component.spec.ts`,
    themePath,
    `${folder}/README.md`,
  ];
  let complete = true;
  for (const p of required) {
    if (exists(p)) continue;
    fail(`contract: ${cls} lacks ${p}`);
    complete = false;
  }
  if (!complete) return;

  const component = read(`${folder}/${base}.component.ts`);
  const html = read(`${folder}/${base}.component.html`);
  const scss = read(`${folder}/${base}.component.scss`);
  const theme = read(themePath);
  const spec = read(`${folder}/${base}.component.spec.ts`);
  const readme = read(`${folder}/README.md`);

  if (!component.includes(`from './theme'`)) fail(`contract: ${cls} does not import its theme from './theme'`);
  if (!spec.includes(`from './theme'`)) fail(`contract: ${cls} spec does not import the theme from './theme'`);
  if (/template\s*:\s*`/.test(component) || /styles\s*:\s*\[/.test(component))
    fail(`contract: ${cls} keeps an inline template or styles`);
  if (/host\s*:\s*\{/.test(component)) fail(`contract: ${cls} keeps host class metadata; bind classes in the template`);
  if (!component.includes('templateUrl')) fail(`contract: ${cls} lacks templateUrl`);
  if (!component.includes('styleUrl')) fail(`contract: ${cls} lacks styleUrl`);
  if (!component.includes('@Dynamic')) fail(`contract: ${cls} lacks @Dynamic()`);
  if (!component.includes('implements IDecafComponent'))
    fail(`contract: ${cls} lacks the literal 'implements IDecafComponent' (the mechanical contract string)`);
  if (!component.includes('ChangeDetectionStrategy.OnPush')) fail(`contract: ${cls} lost its existing OnPush strategy`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(component) || /from\s+['"]src\/lib\//.test(component))
    fail(`contract: ${cls} imports src/lib relatively`);
  if (!component.includes(tag)) fail(`contract: ${cls} lost its selector`);
  if (!component.includes('elementClass')) fail(`contract: ${cls} lacks the elementClass member`);

  for (const token of ['@module ', '@interface ', '@const ', '@memberOf module:'])
    if (!theme.includes(token)) fail(`contract: ${cls} theme.ts lacks the '${token.trim()}' JSDoc tag`);
  if (!theme.includes(themeInterface)) fail(`contract: ${cls} theme.ts lacks ${themeInterface}`);
  if (!theme.includes(themeConst)) fail(`contract: ${cls} theme.ts lacks ${themeConst}`);
  if (!theme.includes(`as const satisfies ${themeInterface}`))
    fail(`contract: ${cls} theme.ts does not declare the theme with 'as const satisfies ${themeInterface}'`);

  for (const slot of slots) {
    if (!word(slot).test(theme)) fail(`contract: ${cls} theme.ts lacks the '${slot}' slot`);
    if (!slotReference(themeConst, slot).test(html) && !slotReference(themeConst, slot).test(component))
      fail(`contract: the '${slot}' slot of ${cls} is declared but rendered by no template or class reference`);
    if (!word(slot).test(spec)) fail(`contract: the ${cls} spec never names the '${slot}' slot; the theme contract is not proven`);
  }
  if (variants) {
    if (!word(variants.map).test(theme))
      fail(`contract: ${cls} theme.ts lacks the '${variants.map}' variant map`);
    for (const key of variants.keys) {
      const reference = new RegExp(`\\b(?:theme|${themeConst})\\.${variants.map}\\.${key}\\b`);
      if (!word(key).test(theme)) fail(`contract: ${cls} theme.ts lacks the '${key}' ${variants.map} key`);
      if (!reference.test(html) && !reference.test(component))
        fail(`contract: the ${cls} template never renders theme.${variants.map}.${key}`);
      if (!word(key).test(spec))
        fail(`contract: the ${cls} spec never proves the '${key}' ${variants.map} key through the DOM`);
    }
    if (variants.map === 'chips' && !html.includes('theme.chips['))
      fail(`contract: the ${cls} template does not bind the chips map through theme.chips[...]`);
  }
  if (!spec.includes('expectSlotRendered'))
    fail(`contract: the ${cls} spec has no expectSlotRendered helper (theme slots proven through the DOM)`);

  const literals = offPalette([component, html, scss, theme].join('\n'));
  if (literals.length) fail(`contract: ${cls} carries off-palette colour ${literals.join(',')}`);
  const joint = [component, html, scss, theme].join('\n');
  if (joint.includes('--gx-')) fail(`contract: ${cls} keeps undocumented --gx-* hooks`);
  if (!scss.includes(':host')) fail(`contract: ${cls} scss lost its :host rule`);
  if (scss.includes(`${base}__`))
    fail(`contract: ${cls} scss keeps presentation rules outside :host; move them into theme.ts`);
  if (variants && variants.map === 'chips' && !theme.includes('ReferenceTokenKind'))
    fail(`contract: ${cls} theme.ts does not key the chips map by ReferenceTokenKind`);

  for (const section of ['What it is', 'Consumer API', 'Gotchas', 'Testing'])
    if (!new RegExp(section, 'i').test(readme)) fail(`contract: ${cls} README has no ${section} section`);
  if (!readme.includes('npm run test:fast'))
    fail(`contract: ${cls} README does not document the scoped test command (npm run test:fast)`);

  const story = findStory(cls, tag);
  if (!story) fail(`contract: ${cls} has no story`);
  else {
    if (!story.path.startsWith('src/stories/agent/'))
      fail(`contract: the ${cls} story lives at ${story.path}, not under src/stories/agent/`);
    if (!dark(story.text)) fail(`contract: ${cls} story has no dark-mode entry`);
  }

  return { component, html, scss, theme, spec, readme };
}

function checkContract() {
  checkComponent(STRUCTURED);
  checkComponent(REFERENCE);
  checkI18n();

  const shots = walkFiles(`workdocs/ai/specs/features/${SPEC}`, []).filter((p) => IMAGE_RE.test(p));
  if (shots.length)
    fail(`contract: the spec folder stores screenshots (${shots.join(', ')}); POLICY.md forbids them`);
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-chat-structured-object-reference-text-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-chat-structured-object-reference-text-contract: rows ${ROWS.join(',')} assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
