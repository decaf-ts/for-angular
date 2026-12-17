#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-primitive-text-storyboard/check-primitive-text-storyboard-contract
 * @description Mechanical gate for the primitive text/storyboard contract slice and its
 * shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 99 and 137 are assigned to this spec in both
 * the shared roadmap and its inventory, and that rows 98 and 138 stay outside the spec.
 * `--contract` validates that `PrimitiveTextComponent` satisfies the component contract, that
 * `PrimitiveModelComponent` keeps its behaviour (only its text-primitive import line may differ
 * from `89c017af`, its template and spec are byte-identical), that the primitives story and the
 * untouched sibling files are byte-identical to the base, that the storyboard tutorial keeps the
 * `#5b2ecc` primary fallback with no other off-palette hex, and that its story gained the closing
 * `Dark mode` entry while the 19 existing stories and the component sources stay unchanged. It is
 * expected to fail before the implementation and to pass at the reviewed HEAD. No screenshot is
 * produced or inspected (`POLICY.md`, 2026-12-16).
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-primitive-text-storyboard';
const STATUS = `in spec ${SPEC}`;
const BASE = '89c017af';
const ROWS = [99, 137];
const NEIGHBOURS = [98, 138];
const TONES = ['neutral', 'accent', 'success', 'warning', 'danger', 'muted'];

const TEXT = {
  cls: 'PrimitiveTextComponent',
  tag: 'ngx-decaf-primitive-text',
  folder: 'src/primitives/primitive-text',
  base: 'primitive-text',
  flat: 'src/primitives/primitive-text.component.ts',
  interface: 'IPrimitiveTextTheme',
  constant: 'primitiveTextTheme',
  slots: ['root', 'label', 'value', 'strong', 'tone'],
  members: ['label', 'value', 'tone', 'variant', 'className', 'elementClass', 'uid', 'locale', 'refreshing', 'enableDarkMode'],
  hook: 'dcf-primitive-text',
};

const MODEL = 'src/primitives/primitive-model/primitive-model.component.ts';
const MODEL_HTML = 'src/primitives/primitive-model/primitive-model.component.html';
const MODEL_SPEC = 'src/primitives/primitive-model/primitive-model.component.spec.ts';
const PRIMITIVES_STORY = 'src/stories/primitives/primitives.stories.ts';
const UNTOUCHED = [
  'src/primitives/types.ts',
  'src/primitives/field-projection.ts',
  'src/primitives/README.md',
];

const STORYBOARD_DIR = 'src/storyboard/components/storyboard-tutorial';
const STORYBOARD_SCSS = `${STORYBOARD_DIR}/storyboard-tutorial.component.scss`;
const STORYBOARD_STORY = 'src/stories/storyboard/storyboard-tutorial.stories.ts';
const STORYBOARD_README = `${STORYBOARD_DIR}/README.md`;
const STORYBOARD_UNTOUCHED = [
  `${STORYBOARD_DIR}/storyboard-tutorial.component.ts`,
  `${STORYBOARD_DIR}/storyboard-tutorial.service.ts`,
  `${STORYBOARD_DIR}/storyboard-tutorial.engine.ts`,
  `${STORYBOARD_DIR}/storyboard-tutorial.completion.ts`,
  `${STORYBOARD_DIR}/storyboard-tutorial.focus.ts`,
  `${STORYBOARD_DIR}/storyboard-tutorial.message.ts`,
  `${STORYBOARD_DIR}/storyboard-tutorial.types.ts`,
  `${STORYBOARD_DIR}/storyboard-tutorial.component.spec.ts`,
  `${STORYBOARD_DIR}/storyboard-tutorial.engine.spec.ts`,
  `${STORYBOARD_DIR}/storyboard-tutorial.completion.spec.ts`,
  `${STORYBOARD_DIR}/storyboard-tutorial.focus.spec.ts`,
  `${STORYBOARD_DIR}/storyboard-tutorial.message.spec.ts`,
];
const REMOVED_HEX = ['#111827', '#030712', '#f3f4f6'];
const STORYBOARD_EXPORTS = [
  'Placements',
  'TimeoutCompletion',
  'ClickAction',
  'InputAction',
  'KeysAction',
  'DragAction',
  'MinTimeFloor',
  'CombinedCompletion',
  'AutoStart',
  'ManualStart',
  'PersistEnabled',
  'PersistDisabled',
  'CustomFocusStrategy',
  'CustomMessageStrategy',
  'CustomLabels',
  'OutputsLifecycle',
  'ComplexWalkthrough',
  'AbortFlow',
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
  const expected = [
    { row: 99, cls: 'PrimitiveTextComponent', tag: 'ngx-decaf-primitive-text' },
    { row: 137, cls: 'DcfStoryboardTutorialComponent', tag: 'ngx-decaf-storyboard-tutorial' },
  ];
  for (const component of expected) {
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

function checkTextContract() {
  const { cls, tag, folder, base, interface: iface, constant, slots, members, hook } = TEXT;
  if (exists(TEXT.flat)) fail(`contract: ${cls} still sits at the flat path ${TEXT.flat}`);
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
  if (!componentText.includes('PrimitiveTextVariant'))
    fail(`contract: ${cls} does not use the PrimitiveTextVariant type`);

  if (!theme.includes(iface)) fail(`contract: ${folder}/theme.ts lacks ${iface}`);
  if (!theme.includes(constant)) fail(`contract: ${folder}/theme.ts lacks ${constant}`);
  if (!theme.includes(`as const satisfies ${iface}`))
    fail(`contract: ${folder}/theme.ts does not declare the theme with 'as const satisfies'`);
  if (!theme.includes(hook)) fail(`contract: ${folder}/theme.ts lost the '${hook}' hook class`);
  if (!theme.includes('PrimitiveTextVariant'))
    fail(`contract: ${folder}/theme.ts does not export the PrimitiveTextVariant type`);
  if (!/Readonly<\s*Record<\s*PrimitiveTone\s*,\s*string\s*>/.test(theme))
    fail(`contract: the text tone slot is not Readonly<Record<PrimitiveTone, string>>`);
  for (const tone of TONES) {
    if (!word(tone).test(theme)) fail(`contract: the text theme lacks the '${tone}' tone entry`);
    if (!word(tone).test(spec)) fail(`contract: the text spec does not cover the '${tone}' tone`);
  }
  for (const slot of slots) {
    if (!word(slot).test(theme)) fail(`contract: ${folder}/theme.ts lacks the '${slot}' slot`);
    const referenced = new RegExp(`\\b(?:theme|${constant})\\.${slot}\\b`);
    if (!referenced.test(html) && !referenced.test(componentText))
      fail(`contract: the '${slot}' slot is declared but rendered by no template or class reference`);
    if (!word(slot).test(spec))
      fail(`contract: the spec never names the '${slot}' slot; the theme contract is not proven`);
  }
  for (const kept of ['dcf-primitive-text__label', 'dcf-primitive-text__value', 'dcf-primitive-text__value--strong'])
    if (!theme.includes(kept))
      fail(`contract: the text theme lost the '${kept}' hook class; the model spec queries it`);

  if (!spec.includes('expectSlotRendered'))
    fail(`contract: ${base}.component.spec.ts has no expectSlotRendered helper (theme slots proven through the DOM)`);
  if (!html.includes('data-tone')) fail(`contract: ${cls} lost the data-tone attribute`);

  if (!/Consumer API/i.test(readme)) fail(`contract: ${cls} README has no Consumer API section`);
  if (!/Gotchas/i.test(readme)) fail(`contract: ${cls} README has no Gotchas section`);
  if (!new RegExp(`\\*\\*/${base}\\.component\\.spec\\.ts`).test(readme))
    fail(`contract: ${cls} README does not document the scoped include glob (${base}.component.spec.ts)`);

  const literals = offPalette([componentText, html, scss, theme].join('\n'));
  if (literals.length) fail(`contract: ${cls} carries off-palette colour ${literals.join(',')}`);

  if (!dark(read(PRIMITIVES_STORY))) fail(`contract: ${cls} story has no dark-mode entry`);

  const publicApi = read('src/primitives/public-api.ts');
  if (!publicApi.includes(`./${base}/${base}.component`))
    fail(`contract: src/primitives/public-api.ts does not export from './${base}/${base}.component'`);
  if (publicApi.includes(`'./${base}.component'`))
    fail(`contract: src/primitives/public-api.ts still exports the flat '${base}.component'`);
}

function checkPreservation() {
  const baseModel = baseFile(MODEL);
  if (baseModel === null) {
    fail(`contract: cannot read ${MODEL} at the base commit ${BASE}`);
  } else if (!exists(MODEL)) {
    fail(`contract: ${MODEL} is missing`);
  } else {
    const before = baseModel.split('\n');
    const after = read(MODEL).split('\n');
    if (before.length !== after.length) {
      fail(`contract: ${MODEL} changed shape against ${BASE} (${before.length} -> ${after.length} lines); only the import line may change`);
    } else {
      before.forEach((line, i) => {
        if (line !== after[i] && !/primitive-text/.test(after[i]))
          fail(`contract: ${MODEL} line ${i + 1} differs from ${BASE} outside the moved import: ${after[i].trim().slice(0, 60)}`);
      });
    }
    const text = read(MODEL);
    const expected = './../primitive-text/primitive-text.component';
    if (!text.includes(expected)) fail(`contract: ${MODEL} does not import '${expected}'`);
    if (text.includes("from './../primitive-text.component'"))
      fail(`contract: ${MODEL} still imports the flat text module`);
  }

  const baseModelHtml = baseFile(MODEL_HTML);
  if (baseModelHtml === null) fail(`contract: cannot read ${MODEL_HTML} at ${BASE}`);
  else if (!exists(MODEL_HTML) || read(MODEL_HTML) !== baseModelHtml)
    fail(`contract: ${MODEL_HTML} differs from ${BASE}; the model template must stay identical`);

  const baseModelSpec = baseFile(MODEL_SPEC);
  if (baseModelSpec === null) fail(`contract: cannot read ${MODEL_SPEC} at ${BASE}`);
  else if (!exists(MODEL_SPEC) || read(MODEL_SPEC) !== baseModelSpec)
    fail(`contract: ${MODEL_SPEC} differs from ${BASE}; the model spec is the pin and must stay identical`);
  if (exists(MODEL_SPEC) && !read(MODEL_SPEC).includes('.dcf-primitive-text__value'))
    fail(`contract: the model spec lost its '.dcf-primitive-text__value' selector`);

  const baseStory = baseFile(PRIMITIVES_STORY);
  if (baseStory === null) fail(`contract: cannot read ${PRIMITIVES_STORY} at ${BASE}`);
  else if (!exists(PRIMITIVES_STORY) || read(PRIMITIVES_STORY) !== baseStory)
    fail(`contract: ${PRIMITIVES_STORY} differs from ${BASE}; the primitives story must stay untouched`);
  if (exists(PRIMITIVES_STORY) && !read(PRIMITIVES_STORY).includes('ngx-decaf-primitive-text'))
    fail(`contract: the primitives story no longer renders the text primitive`);

  for (const p of UNTOUCHED) {
    const before = baseFile(p);
    if (before === null) fail(`contract: cannot read ${p} at ${BASE}`);
    else if (!exists(p) || read(p) !== before) fail(`contract: ${p} differs from ${BASE}; it must stay untouched`);
  }
}

function checkStoryboard() {
  if (!exists(STORYBOARD_SCSS) || !exists(STORYBOARD_STORY) || !exists(STORYBOARD_README))
    fail('contract: the storyboard tutorial SCSS, story or README is missing');

  if (exists(STORYBOARD_SCSS)) {
    const scss = read(STORYBOARD_SCSS);
    for (const hex of REMOVED_HEX)
      if (scss.toLowerCase().includes(hex))
        fail(`contract: the storyboard SCSS still carries the off-palette fallback ${hex}`);
    const withoutAllowed = scss
      .replaceAll('var(--dcf-color-primary, #5b2ecc)', 'var(--dcf-color-primary)')
      .replace(/#[0-9a-fA-F]{3,8}\b/g, (hit) => (['#fff', '#ffffff', '#000', '#000000'].includes(hit.toLowerCase()) ? hit : 'HEX'));
    const leftovers = [...withoutAllowed.matchAll(/HEX/g)];
    if (leftovers.length)
      fail(`contract: the storyboard SCSS carries ${leftovers.length} colour value(s) outside the palette token fallbacks`);
    const baseScss = baseFile(STORYBOARD_SCSS);
    if (baseScss === null) fail(`contract: cannot read ${STORYBOARD_SCSS} at ${BASE}`);
    else if (scss === baseScss) fail(`contract: ${STORYBOARD_SCSS} is unchanged; the palette fallbacks must be removed`);
  }

  if (exists(STORYBOARD_STORY)) {
    const story = read(STORYBOARD_STORY);
    if (!story.includes('export const DarkMode')) fail('contract: the storyboard story has no DarkMode export');
    if (!/name:\s*'Dark mode'/.test(story)) fail("contract: the storyboard story has no 'Dark mode' name");
    if (!story.includes('enterDarkMode')) fail('contract: the storyboard story does not enter dark mode through enterDarkMode()');
    if (!story.includes('darkModeTemplate')) fail('contract: the storyboard story does not use darkModeTemplate');
    if (!/frame:\s*false/.test(story)) fail('contract: the dark story does not use the full-bleed layout (frame: false)');
    if (!story.includes('placementScenario()')) fail('contract: the dark story does not render a placement scenario');
    if (!story.includes('autoStart')) fail('contract: the dark story does not start the tutorial');
    if (!story.includes('DcfThemeToggleButtonComponent')) fail('contract: the story meta does not import the theme toggle');
    if (!/\|\s*DarkMode\s*\|/.test(story)) fail('contract: the story docs matrix has no DarkMode row');
    for (const name of STORYBOARD_EXPORTS)
      if (!new RegExp(`export const ${name}\\b`).test(story))
        fail(`contract: the storyboard story lost its '${name}' story`);
    const baseStory = baseFile(STORYBOARD_STORY);
    if (baseStory === null) fail(`contract: cannot read ${STORYBOARD_STORY} at ${BASE}`);
  }

  if (exists(STORYBOARD_README)) {
    const readme = read(STORYBOARD_README);
    if (!readme.includes('Dark mode')) fail('contract: the storyboard README does not name the dark story');
    if (!readme.includes('#5b2ecc')) fail('contract: the storyboard README does not record the palette fallback rule');
  }

  for (const p of STORYBOARD_UNTOUCHED) {
    const before = baseFile(p);
    if (before === null) fail(`contract: cannot read ${p} at ${BASE}`);
    else if (!exists(p) || read(p) !== before) fail(`contract: ${p} differs from ${BASE}; the storyboard behavior must stay identical`);
  }
}

function checkContract() {
  checkTextContract();
  checkPreservation();
  checkStoryboard();

  const shots = walkFiles(`workdocs/ai/specs/features/${SPEC}`, []).filter((p) => IMAGE_RE.test(p));
  if (shots.length)
    fail(`contract: the spec folder stores screenshots (${shots.join(', ')}); POLICY.md forbids them`);
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-primitive-text-storyboard-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-primitive-text-storyboard-contract: rows ${ROWS.join(',')} assigned to this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
