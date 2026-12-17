#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-primitive-badge-model/check-primitive-badge-model-contract
 * @description Mechanical gate for the primitives badge/model contract slice and its shared-roadmap
 * state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 95 and 96 are assigned to this spec in both the
 * shared roadmap and its inventory, and that rows 94 and 97 stay outside the spec. `--contract`
 * validates that `PrimitiveBadgeComponent` and `PrimitiveModelComponent` satisfy the component
 * contract; it is expected to fail before the implementation and to pass at the reviewed HEAD. No
 * screenshot is produced or inspected (`POLICY.md`, 2026-12-16); the spec's DOM assertions and the
 * story with its dark-mode entry are the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-primitive-badge-model';
const STATUS = `in spec ${SPEC}`;
const ROWS = [95, 96];
const NEIGHBOURS = [94, 97];
const TONES = ['neutral', 'accent', 'success', 'warning', 'danger', 'muted'];

const COMPONENTS = [
  {
    row: 95,
    cls: 'PrimitiveBadgeComponent',
    tag: 'ngx-decaf-primitive-badge',
    folder: 'src/primitives/primitive-badge',
    base: 'primitive-badge',
    flat: ['src/primitives/primitive-badge.component.ts'],
    interface: 'IPrimitiveBadgeTheme',
    constant: 'primitiveBadgeTheme',
    slots: ['root', 'label', 'tone'],
    members: ['label', 'value', 'tone', 'className', 'elementClass', 'uid', 'locale', 'refreshing', 'enableDarkMode'],
  },
  {
    row: 96,
    cls: 'PrimitiveModelComponent',
    tag: 'ngx-decaf-primitive-model',
    folder: 'src/primitives/primitive-model',
    base: 'primitive-model',
    flat: [
      'src/primitives/primitive-model.component.ts',
      'src/primitives/primitive-model.component.spec.ts',
    ],
    interface: 'IPrimitiveModelTheme',
    constant: 'primitiveModelTheme',
    slots: ['root', 'divider'],
    members: [
      'model',
      'title',
      'subtitle',
      'tone',
      'fields',
      'heading',
      'emptyLabel',
      'className',
      'elementClass',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ],
  },
];
const IMAGE_RE = /\.(?:png|jpe?g|webp|gif)$/i;

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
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

function walkFiles(dir, out) {
  for (const name of fs.readdirSync(path.join(ROOT, dir))) {
    const p = path.join(dir, name);
    const stat = fs.statSync(path.join(ROOT, p));
    if (stat.isDirectory()) walkFiles(p, out);
    else out.push(p);
  }
  return out;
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
      const numbers = (value.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number);
      return !(numbers.length === 3 && numbers.every((n) => n === 0 || n === 255));
    });
  const mixes = [...text.matchAll(/color-mix\(/g)].map((m) => m[0]);
  return [...new Set([...hexes, ...functional, ...mixes])];
}

function checkRoadmapState() {
  for (const component of COMPONENTS) {
    const roadmap = parseRoadmapRow(component.row);
    if (!roadmap) {
      fail(`roadmap has no row ${component.row}`);
    } else {
      if (roadmap.cls !== component.cls)
        fail(`roadmap row ${component.row} is ${roadmap.cls}, expected ${component.cls}`);
      if (roadmap.tag !== component.tag)
        fail(`roadmap row ${component.row} is ${roadmap.tag}, expected ${component.tag}`);
      if (roadmap.status !== STATUS)
        fail(`roadmap row ${component.row} status is '${roadmap.status}', expected '${STATUS}'`);
      if (roadmap.spec !== SPEC)
        fail(`roadmap row ${component.row} spec is '${roadmap.spec}', expected this spec`);
    }
    const inventory = parseInventoryRow(component.row);
    if (!inventory) {
      fail(`inventory has no row ${component.row}`);
    } else {
      if (inventory.status !== STATUS)
        fail(`inventory row ${component.row} status is '${inventory.status}', expected '${STATUS}'`);
      if (inventory.tag !== component.tag)
        fail(`inventory row ${component.row} tag is '${inventory.tag}', expected ${component.tag}`);
      if (inventory.cls !== component.cls)
        fail(`inventory row ${component.row} cls is '${inventory.cls}', expected ${component.cls}`);
    }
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

function checkComponent(component) {
  const { cls, tag, folder, base, interface: iface, constant, slots, members } = component;
  for (const flat of component.flat) {
    if (exists(flat)) fail(`contract: ${cls} still sits at the flat path ${flat}`);
  }
  const required = [
    `${folder}/${base}.component.ts`,
    `${folder}/${base}.component.html`,
    `${folder}/${base}.component.scss`,
    `${folder}/${base}.component.spec.ts`,
    `${folder}/theme.ts`,
    `${folder}/README.md`,
  ];
  for (const p of required) if (!exists(p)) fail(`contract: ${cls} lacks ${p}`);
  if (!exists(`${folder}/${base}.component.ts`) || !exists(`${folder}/theme.ts`)) return;

  const componentText = read(`${folder}/${base}.component.ts`);
  const html = read(`${folder}/${base}.component.html`);
  const scss = read(`${folder}/${base}.component.scss`);
  const theme = read(`${folder}/theme.ts`);
  const spec = read(`${folder}/${base}.component.spec.ts`);
  const readme = read(`${folder}/README.md`);

  if (/template\s*:\s*`/.test(componentText) || /styles\s*:\s*\[/.test(componentText))
    fail(`contract: ${cls} keeps an inline template or styles`);
  if (/host\s*:\s*\{/.test(componentText))
    fail(`contract: ${cls} keeps host class metadata; bind classes in the template`);
  if (!componentText.includes('templateUrl')) fail(`contract: ${cls} lacks templateUrl`);
  if (!componentText.includes('styleUrl')) fail(`contract: ${cls} lacks styleUrl`);
  if (!componentText.includes('@Dynamic')) fail(`contract: ${cls} lacks @Dynamic()`);
  if (!componentText.includes('implements IDecafComponent') && !/extends Dcf\w*Directive/.test(componentText))
    fail(`contract: ${cls} lacks IDecafComponent/base`);
  if (!componentText.includes('ChangeDetectionStrategy.OnPush'))
    fail(`contract: ${cls} lost its existing OnPush strategy`);
  if (!componentText.includes(tag)) fail(`contract: ${cls} lost its selector`);
  if (!componentText.includes('elementClass')) fail(`contract: ${cls} lacks the elementClass member`);
  if (!componentText.includes('NgxMediaService') || !componentText.includes('toggleClass'))
    fail(`contract: ${cls} does not wire the NgxMediaService dark-palette toggle`);
  if (componentText.includes('@Input(') || componentText.includes('@Input()'))
    fail(`contract: ${cls} still uses @Input; the signals API is the component contract`);
  if (componentText.includes('ngOnChanges'))
    fail(`contract: ${cls} still uses ngOnChanges; derive state with computed()`);
  if (!componentText.includes('input(')) fail(`contract: ${cls} declares no signal input`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(componentText) || /from\s+['"]src\/lib\//.test(componentText))
    fail(`contract: ${cls} imports src/lib relatively`);
  for (const member of members)
    if (!word(member).test(componentText)) fail(`contract: ${cls} lost the '${member}' member`);

  if (!theme.includes(iface)) fail(`contract: ${folder}/theme.ts lacks ${iface}`);
  if (!theme.includes(constant)) fail(`contract: ${folder}/theme.ts lacks ${constant}`);
  if (!theme.includes(`as const satisfies ${iface}`))
    fail(`contract: ${folder}/theme.ts does not declare the theme with 'as const satisfies'`);
  for (const slot of slots) {
    if (!word(slot).test(theme)) fail(`contract: ${folder}/theme.ts lacks the '${slot}' slot`);
    const referenced = new RegExp(`\\b(?:theme|${constant})\\.${slot}\\b`);
    if (!referenced.test(html) && !referenced.test(componentText))
      fail(`contract: the '${slot}' slot is declared but rendered by no template or class reference`);
    if (!word(slot).test(spec))
      fail(`contract: the spec never names the '${slot}' slot; the theme contract is not proven`);
  }

  if (!spec.includes('expectSlotRendered'))
    fail(`contract: ${base}.component.spec.ts has no expectSlotRendered helper (theme slots proven through the DOM)`);

  if (!/Consumer API/i.test(readme)) fail(`contract: ${cls} README has no Consumer API section`);
  if (!/Gotchas/i.test(readme)) fail(`contract: ${cls} README has no Gotchas section`);
  if (!/npm run test:fast/.test(readme))
    fail(`contract: ${cls} README does not document the scoped test command (npm run test:fast)`);

  const literals = offPalette([componentText, html, scss, theme].join('\n'));
  if (literals.length) fail(`contract: ${cls} carries off-palette colour ${literals.join(',')}`);

  const story = findStory(cls, tag);
  if (!story) {
    fail(`contract: ${cls} has no story`);
  } else {
    if (!story.path.startsWith('src/stories/primitives/'))
      fail(`contract: the story lives at ${story.path}, not under src/stories/primitives/`);
    if (!dark(story.text)) fail(`contract: ${cls} story has no dark-mode entry`);
  }
}

function checkContract() {
  for (const component of COMPONENTS) checkComponent(component);

  const badge = COMPONENTS[0];
  const badgeSpecPath = `${badge.folder}/${badge.base}.component.spec.ts`;
  if (exists(`${badge.folder}/theme.ts`) && exists(badgeSpecPath)) {
    const badgeTheme = read(`${badge.folder}/theme.ts`);
    const badgeSpec = read(badgeSpecPath);
    if (!/Readonly<\s*Record<\s*PrimitiveTone\s*,\s*string\s*>/.test(badgeTheme))
      fail(`contract: the badge tone slot is not Readonly<Record<PrimitiveTone, string>>`);
    for (const tone of TONES) {
      if (!word(tone).test(badgeTheme)) fail(`contract: the badge theme lacks the '${tone}' tone entry`);
      if (!word(tone).test(badgeSpec)) fail(`contract: the badge spec does not cover the '${tone}' tone`);
    }
  }

  const model = COMPONENTS[1];
  const modelSpecPath = `${model.folder}/${model.base}.component.spec.ts`;
  if (exists(modelSpecPath)) {
    const modelSpec = read(modelSpecPath);
    for (const kept of ['No UI properties', 'primitives.noUiProperties'])
      if (!modelSpec.includes(kept))
        fail(`contract: the model spec lost its empty-state claim '${kept}'`);
  }

  const publicApi = read('src/primitives/public-api.ts');
  for (const component of COMPONENTS) {
    const expected = `./${component.base}/${component.base}.component`;
    if (!publicApi.includes(expected))
      fail(`contract: src/primitives/public-api.ts does not export from '${expected}'`);
    if (publicApi.includes(`'./${component.base}.component'`))
      fail(`contract: src/primitives/public-api.ts still exports the flat '${component.base}.component'`);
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
    console.error(`\ncheck-primitive-badge-model-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-primitive-badge-model-contract: rows ${ROWS.join('-')} assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
