#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-dsw-agent-final/check-dsw-agent-final-contract
 * @description Mechanical gate for the final agent lane (DSW shells + `agent-chat`) and its
 * shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 106 (`DcfDswComposerShellComponent`), 107
 * (`DcfDswSessionHeaderComponent`), 108 (`DcfDswSettingsDrawerComponent`) and 133
 * (`DcfAgentChatComponent`) are assigned to this spec in both the shared roadmap and its
 * inventory, and that rows 105 and 109 stay outside the spec. `--contract` validates that the
 * four components satisfy the component contract; it is expected to fail before the
 * implementation and to pass at the reviewed HEAD. The DSW shells keep their stylesheet
 * presentation on host-supplied `--dsw-*` design tokens (the documented theming API of the
 * entry, `src/agent/README.md`); the gate requires `:host` in their stylesheet and the token
 * mention in their README instead of moving the rules into `theme.ts`. No screenshot is
 * produced or inspected (`POLICY.md`, 2026-12-16); the specs' DOM assertions and the stories
 * with their dark-mode entries are the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-dsw-agent-final';
const STATUS = `in spec ${SPEC}`;
const ROWS = [106, 107, 108, 133];
const NEIGHBOURS = [105, 109];
const IMAGE_RE = /\.(?:png|jpe?g|webp|gif)$/i;

const COMPONENTS = [
  {
    row: 106,
    cls: 'DcfDswComposerShellComponent',
    tag: 'ngx-decaf-dsw-composer-shell',
    folder: 'src/agent/components/dsw-composer-shell',
    base: 'dsw-composer-shell',
    themeInterface: 'IDswComposerShellTheme',
    themeConst: 'dswComposerShellTheme',
    slots: ['root'],
    stylesheet: 'token',
  },
  {
    row: 107,
    cls: 'DcfDswSessionHeaderComponent',
    tag: 'ngx-decaf-dsw-session-header',
    folder: 'src/agent/components/dsw-session-header',
    base: 'dsw-session-header',
    themeInterface: 'IDswSessionHeaderTheme',
    themeConst: 'dswSessionHeaderTheme',
    slots: ['root'],
    stylesheet: 'token',
  },
  {
    row: 108,
    cls: 'DcfDswSettingsDrawerComponent',
    tag: 'ngx-decaf-dsw-settings-drawer',
    folder: 'src/agent/components/dsw-settings-drawer',
    base: 'dsw-settings-drawer',
    themeInterface: 'IDswSettingsDrawerTheme',
    themeConst: 'dswSettingsDrawerTheme',
    slots: ['root'],
    stylesheet: 'token',
  },
  {
    row: 133,
    cls: 'DcfAgentChatComponent',
    tag: 'ngx-decaf-agent-chat',
    folder: 'src/agent/components/agent-chat',
    base: 'agent-chat',
    themeInterface: 'IAgentChatTheme',
    themeConst: 'agentChatTheme',
    slots: [
      'root',
      'banner',
      'body',
      'history',
      'main',
      'empty',
      'message',
      'userMessage',
      'assistantMessage',
      'errorMessage',
      'systemMessage',
      'messageContent',
      'typing',
      'telemetry',
      'structured',
      'composer',
      'composerSelectors',
    ],
    stylesheet: 'host-only',
    themeJSDoc: true,
    themeWalk: true,
  },
];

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
  for (const config of COMPONENTS) {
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

function checkComponent(config) {
  const { cls, tag, folder, base, themeInterface, themeConst, slots, stylesheet, themeJSDoc, themeWalk } = config;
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
  if (/host\s*:\s*\{/.test(component) && /class/.test(/host\s*:\s*\{[\s\S]*?\}/.exec(component)?.[0] ?? ''))
    fail(`contract: ${cls} keeps host class metadata; bind classes in the template`);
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

  if (!theme.includes(themeInterface)) fail(`contract: ${cls} theme.ts lacks ${themeInterface}`);
  if (!theme.includes(themeConst)) fail(`contract: ${cls} theme.ts lacks ${themeConst}`);
  if (!theme.includes(`as const satisfies ${themeInterface}`))
    fail(`contract: ${cls} theme.ts does not declare the theme with 'as const satisfies ${themeInterface}'`);
  if (themeJSDoc) {
    for (const token of ['@module ', '@interface ', '@const ', '@memberOf module:'])
      if (!theme.includes(token)) fail(`contract: ${cls} theme.ts lacks the '${token.trim()}' JSDoc tag`);
  }

  for (const slot of slots) {
    if (!word(slot).test(theme)) fail(`contract: ${cls} theme.ts lacks the '${slot}' slot`);
    if (!slotReference(themeConst, slot).test(html) && !slotReference(themeConst, slot).test(component))
      fail(`contract: the '${slot}' slot of ${cls} is declared but rendered by no template or class reference`);
    if (themeWalk) {
      if (!spec.includes(`Object.entries(${themeConst})`) || !word(slot).test(theme))
        fail(`contract: the ${cls} spec has no theme walk over all slots`);
    } else if (!word(slot).test(spec)) {
      fail(`contract: the ${cls} spec never names the '${slot}' slot; the theme contract is not proven`);
    }
  }
  if (!spec.includes(themeConst)) fail(`contract: the ${cls} spec never reads ${themeConst}`);
  if (!spec.includes('elementClass')) fail(`contract: the ${cls} spec never proves the elementClass join`);
  if (!spec.includes('NgxMediaService') || !spec.includes('AngularEngineKeys.DARK_PALETTE_CLASS'))
    fail(`contract: the ${cls} spec never proves the dark palette toggle`);

  const literals = offPalette([component, html, scss, theme].join('\n'));
  if (literals.length) fail(`contract: ${cls} carries off-palette colour ${literals.join(',')}`);
  if (!scss.includes(':host')) fail(`contract: ${cls} scss lost its :host rule`);
  if (stylesheet === 'host-only' && (scss.includes(`${base}__`) || scss.includes(`${base}--`)))
    fail(`contract: ${cls} scss keeps presentation rules outside :host; move them into theme.ts`);
  if (stylesheet === 'token' && !scss.includes('--dsw-'))
    fail(`contract: ${cls} scss no longer reads the host-supplied --dsw-* tokens`);

  for (const section of ['What it is', 'Consumer API', 'Behavior contracts', 'Gotchas', 'Testing'])
    if (!new RegExp(section, 'i').test(readme)) fail(`contract: ${cls} README has no ${section} section`);
  if (!readme.includes('npm run test:fast'))
    fail(`contract: ${cls} README does not document the scoped test command (npm run test:fast)`);
  if (stylesheet === 'token' && !readme.includes('--dsw-'))
    fail(`contract: ${cls} README does not document the host-supplied --dsw-* token contract`);

  const story = findStory(cls, tag);
  if (!story) fail(`contract: ${cls} has no story`);
  else {
    if (!story.path.startsWith('src/stories/agent/'))
      fail(`contract: the ${cls} story lives at ${story.path}, not under src/stories/agent/`);
    if (!dark(story.text)) fail(`contract: ${cls} story has no dark-mode entry`);
  }
}

function checkContract() {
  for (const config of COMPONENTS) checkComponent(config);

  const shots = walkFiles(`workdocs/ai/specs/features/${SPEC}`, []).filter((p) => IMAGE_RE.test(p));
  if (shots.length)
    fail(`contract: the spec folder stores screenshots (${shots.join(', ')}); POLICY.md forbids them`);
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-dsw-agent-final-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-dsw-agent-final-contract: rows ${ROWS.join(',')} assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
