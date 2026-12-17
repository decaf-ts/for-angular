#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-primitive-stack-surface/check-primitive-stack-surface-contract
 * @description Mechanical gate for the primitives stack/surface contract slice and its
 * shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 97 and 98 are assigned to this spec in both the
 * shared roadmap and its inventory, and that rows 96 and 99 stay outside the spec. `--contract`
 * validates that `PrimitiveStackComponent` and `PrimitiveSurfaceComponent` satisfy the component
 * contract, that `PrimitiveModelComponent` keeps its behaviour (only its two import lines may
 * differ from `abba34bc`, its spec and template are byte-identical), that the story and the
 * untouched sibling files are byte-identical to the base, and that the entry barrel exports the
 * new paths. It is expected to fail before the implementation and to pass at the reviewed HEAD.
 * No screenshot is produced or inspected (`POLICY.md`, 2026-12-16); the spec's DOM assertions and
 * the story with its dark-mode entry are the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-primitive-stack-surface';
const STATUS = `in spec ${SPEC}`;
const BASE = 'abba34bc';
const ROWS = [97, 98];
const NEIGHBOURS = [96, 99];
const TONES = ['neutral', 'accent', 'success', 'warning', 'danger', 'muted'];

const COMPONENTS = [
  {
    row: 97,
    cls: 'PrimitiveStackComponent',
    tag: 'ngx-decaf-primitive-stack',
    folder: 'src/primitives/primitive-stack',
    base: 'primitive-stack',
    flat: ['src/primitives/primitive-stack.component.ts'],
    interface: 'IPrimitiveStackTheme',
    constant: 'primitiveStackTheme',
    slots: ['root'],
    members: ['direction', 'gap', 'align', 'justify', 'wrap', 'className', 'elementClass', 'uid', 'locale', 'refreshing', 'enableDarkMode'],
    hook: 'dcf-primitive-stack',
  },
  {
    row: 98,
    cls: 'PrimitiveSurfaceComponent',
    tag: 'ngx-decaf-primitive-surface',
    folder: 'src/primitives/primitive-surface',
    base: 'primitive-surface',
    flat: ['src/primitives/primitive-surface.component.ts'],
    interface: 'IPrimitiveSurfaceTheme',
    constant: 'primitiveSurfaceTheme',
    slots: ['root', 'tone', 'header', 'title', 'subtitle'],
    members: ['title', 'subtitle', 'tone', 'className', 'elementClass', 'uid', 'locale', 'refreshing', 'enableDarkMode'],
    hook: 'dcf-primitive-surface',
  },
];

const MODEL = 'src/primitives/primitive-model/primitive-model.component.ts';
const MODEL_HTML = 'src/primitives/primitive-model/primitive-model.component.html';
const MODEL_SPEC = 'src/primitives/primitive-model/primitive-model.component.spec.ts';
const STORY = 'src/stories/primitives/primitives.stories.ts';
const UNTOUCHED = [
  'src/primitives/types.ts',
  'src/primitives/field-projection.ts',
  'src/primitives/primitive-text.component.ts',
  'src/primitives/README.md',
];
const IMAGE_RE = /\.(?:png|jpe?g|webp|gif)$/i;

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const word = (token) => new RegExp(`\\b${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);

function baseFile(p) {
  try {
    return execFileSync('git', ['show', `${BASE}:${p}`], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
}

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
  const { cls, tag, folder, base, interface: iface, constant, slots, members, hook } = component;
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
  if (!theme.includes(hook)) fail(`contract: ${folder}/theme.ts lost the '${hook}' hook class`);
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
  if (!new RegExp(`\\*\\*/${base}\\.component\\.spec\\.ts`).test(readme))
    fail(`contract: ${cls} README does not document the scoped include glob (${base}.component.spec.ts)`);

  const literals = offPalette([componentText, html, scss, theme].join('\n'));
  if (literals.length) fail(`contract: ${cls} carries off-palette colour ${literals.join(',')}`);

  if (!dark(read(STORY))) fail(`contract: ${cls} story has no dark-mode entry`);
}

function checkContract() {
  for (const component of COMPONENTS) checkComponent(component);

  const stack = COMPONENTS[0];
  if (exists(`${stack.folder}/${stack.base}.component.html`)) {
    const html = read(`${stack.folder}/${stack.base}.component.html`);
    for (const binding of ['[style.flex-direction]', '[style.gap]', '[style.align-items]', '[style.justify-content]', '[style.flex-wrap]'])
      if (!html.includes(binding))
        fail(`contract: the stack lost its '${binding}' layout binding; the rendered API must stay`);
  }

  const surface = COMPONENTS[1];
  const surfaceThemePath = `${surface.folder}/theme.ts`;
  const surfaceSpecPath = `${surface.folder}/${surface.base}.component.spec.ts`;
  if (exists(surfaceThemePath) && exists(surfaceSpecPath)) {
    const theme = read(surfaceThemePath);
    const spec = read(surfaceSpecPath);
    if (!/Readonly<\s*Record<\s*PrimitiveTone\s*,\s*string\s*>/.test(theme))
      fail(`contract: the surface tone slot is not Readonly<Record<PrimitiveTone, string>>`);
    for (const tone of TONES) {
      if (!word(tone).test(theme)) fail(`contract: the surface theme lacks the '${tone}' tone entry`);
      if (!word(tone).test(spec)) fail(`contract: the surface spec does not cover the '${tone}' tone`);
    }
    for (const hook of ['dcf-primitive-surface__header', 'dcf-primitive-surface__title', 'dcf-primitive-surface__subtitle'])
      if (!theme.includes(hook))
        fail(`contract: the surface theme lost the '${hook}' hook class; the model spec queries it`);
  }
  const surfaceHtmlPath = `${surface.folder}/${surface.base}.component.html`;
  if (exists(surfaceHtmlPath) && !read(surfaceHtmlPath).includes('data-tone'))
    fail(`contract: the surface lost the data-tone attribute`);

  const baseModel = baseFile(MODEL);
  if (baseModel === null) {
    fail(`contract: cannot read ${MODEL} at the base commit ${BASE}`);
  } else if (!exists(MODEL)) {
    fail(`contract: ${MODEL} is missing`);
  } else {
    const before = baseModel.split('\n');
    const after = read(MODEL).split('\n');
    if (before.length !== after.length) {
      fail(`contract: ${MODEL} changed shape against ${BASE} (${before.length} -> ${after.length} lines); only the two imports may change`);
    } else {
      before.forEach((line, i) => {
        if (line !== after[i] && !/primitive-stack|primitive-surface/.test(after[i]))
          fail(`contract: ${MODEL} line ${i + 1} differs from ${BASE} outside the moved imports: ${after[i].trim().slice(0, 60)}`);
      });
    }
    const text = read(MODEL);
    for (const expected of ['./../primitive-stack/primitive-stack.component', './../primitive-surface/primitive-surface.component'])
      if (!text.includes(expected)) fail(`contract: ${MODEL} does not import '${expected}'`);
    for (const gone of ["from './../primitive-stack.component'", "from './../primitive-surface.component'"])
      if (text.includes(gone)) fail(`contract: ${MODEL} still imports the flat '${gone}'`);
  }

  const baseModelHtml = baseFile(MODEL_HTML);
  if (baseModelHtml === null) fail(`contract: cannot read ${MODEL_HTML} at ${BASE}`);
  else if (!exists(MODEL_HTML) || read(MODEL_HTML) !== baseModelHtml)
    fail(`contract: ${MODEL_HTML} differs from ${BASE}; the model template must stay identical`);

  const baseModelSpec = baseFile(MODEL_SPEC);
  if (baseModelSpec === null) fail(`contract: cannot read ${MODEL_SPEC} at ${BASE}`);
  else if (!exists(MODEL_SPEC) || read(MODEL_SPEC) !== baseModelSpec)
    fail(`contract: ${MODEL_SPEC} differs from ${BASE}; the model spec is the pin and must stay identical`);
  if (exists(MODEL_SPEC)) {
    const spec = read(MODEL_SPEC);
    for (const kept of ['passes the title, subtitle and tone through to the surface', '.dcf-primitive-surface__title', '.dcf-primitive-stack'])
      if (!spec.includes(kept)) fail(`contract: the model spec lost its claim '${kept}'`);
  }

  const baseStory = baseFile(STORY);
  if (baseStory === null) fail(`contract: cannot read ${STORY} at ${BASE}`);
  else if (!exists(STORY) || read(STORY) !== baseStory)
    fail(`contract: ${STORY} differs from ${BASE}; the story must stay untouched`);
  if (exists(STORY)) {
    const story = read(STORY);
    if (!story.includes('ngx-decaf-primitive-surface') || !story.includes('PrimitiveStackComponent'))
      fail(`contract: the story no longer resolves both components`);
    if (!story.includes("name: 'Surface and stack'")) fail(`contract: the story lost its 'Surface and stack' entry`);
  }

  for (const p of UNTOUCHED) {
    const before = baseFile(p);
    if (before === null) fail(`contract: cannot read ${p} at ${BASE}`);
    else if (!exists(p) || read(p) !== before) fail(`contract: ${p} differs from ${BASE}; it must stay untouched`);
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
    console.error(`\ncheck-primitive-stack-surface-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-primitive-stack-surface-contract: rows ${ROWS.join('-')} assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
