#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-at-file-composer-dock/check-at-file-composer-dock-contract
 * @description Mechanical gate for the files entry contract slice (at-file dock + at-file composer)
 * and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 123 and 124 are reserved for this spec - the
 * status is either the assignment `in spec entry-component-contract-port-at-file-composer-dock`
 * (the orchestrator records it in the checkout) or `pending` (a clean worktree born from the base
 * commit, where the orchestrator folds the assignment at close) - that neither row names another
 * spec, and that row 125 stays outside this spec. `--contract` validates that
 * `AtFileComposerComponent` and `AtFileDockComponent` satisfy the component contract; it is
 * expected to fail before the implementation and to pass at the reviewed HEAD. No screenshot is
 * produced or inspected (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry is the
 * visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-at-file-composer-dock';
const STATUS = `in spec ${SPEC}`;
const CHOSEN = [
  {
    row: 123,
    cls: 'AtFileComposerComponent',
    tag: 'ngx-decaf-at-file-composer',
    folder: 'src/files/components/at-file-composer',
    base: 'at-file-composer',
    themeInterface: 'IAtFileComposerTheme',
    themeConst: 'atFileComposerTheme',
    slots: ['root', 'surface', 'picker', 'error'],
    hooks: [
      'at-file-composer',
      'at-file-composer__surface',
      'at-file-composer__picker',
      'at-file-composer__error',
    ],
    inputs: ['value', 'sessionId', 'disabled', 'running', 'placeholder'],
    outputs: ['valueChange', 'send', 'stop', 'slashQuery', 'openPath'],
    htmlNeeds: [
      'role="alert"',
      'ngx-decaf-chat-composer',
      'ngx-decaf-at-file-picker',
      'ngx-decaf-at-file-dock',
      '(paste)',
    ],
    storyNeeds: ['enterDarkMode', 'fn()', 'valueChange', 'send', 'stop', 'slashQuery', 'openPath'],
    storySpec: 'src/stories/files/at-file-composer.stories.spec.ts',
    storySpecNeeds: ['Libraries/Files/At File Composer', 'DarkMode'],
    entry: './components/at-file-composer/at-file-composer.component.js',
  },
  {
    row: 124,
    cls: 'AtFileDockComponent',
    tag: 'ngx-decaf-at-file-dock',
    folder: 'src/files/components/at-file-dock',
    base: 'at-file-dock',
    themeInterface: 'IAtFileDockTheme',
    themeConst: 'atFileDockTheme',
    slots: ['root', 'row', 'path', 'remove'],
    hooks: ['at-file-dock', 'at-file-dock__row', 'at-file-dock__path', 'at-file-dock__remove'],
    inputs: ['draft', 'indexed', 'enabled'],
    outputs: ['remove', 'open'],
    htmlNeeds: ['role="group"', 'aria-label', 'data-at-file-dock', 'data-at-file-row'],
    storyNeeds: ['enterDarkMode'],
    storySpec: 'src/stories/files/at-file-dock.stories.spec.ts',
    storySpecNeeds: ['Libraries/Files/At File Dock'],
    entry: './components/at-file-dock/at-file-dock.component.js',
  },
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

function findStory(chosen) {
  const stack = ['src/stories'];
  const matches = [];
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) stack.push(p);
      else if (name.endsWith('.stories.ts')) {
        const text = read(p);
        if (text.includes(chosen.cls) || text.includes(chosen.tag)) matches.push({ path: p, text });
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
  const hooks = [...text.matchAll(/--gx-[a-z-]+/g)].map((m) => m[0]);
  return [...new Set([...hexes, ...functional, ...mixes, ...hooks])];
}

function checkRoadmapState() {
  for (const chosen of CHOSEN) {
    const roadmap = parseRoadmapRow(chosen.row);
    if (!roadmap) {
      fail(`roadmap has no row ${chosen.row}`);
    } else {
      if (roadmap.cls !== chosen.cls)
        fail(`roadmap row ${chosen.row} is ${roadmap.cls}, expected ${chosen.cls}`);
      if (roadmap.tag !== chosen.tag)
        fail(`roadmap row ${chosen.row} is ${roadmap.tag}, expected ${chosen.tag}`);
      if (roadmap.status !== STATUS && roadmap.status !== 'pending')
        fail(
          `roadmap row ${chosen.row} status is '${roadmap.status}', expected '${STATUS}' or 'pending'`
        );
      if (roadmap.spec && roadmap.spec !== SPEC)
        fail(`roadmap row ${chosen.row} spec is '${roadmap.spec}', expected this spec or empty`);
    }
    const inventory = parseInventoryRow(chosen.row);
    if (!inventory) {
      fail(`inventory has no row ${chosen.row}`);
    } else {
      if (inventory.status !== STATUS && inventory.status !== 'pending')
        fail(
          `inventory row ${chosen.row} status is '${inventory.status}', expected '${STATUS}' or 'pending'`
        );
      if (inventory.tag !== chosen.tag)
        fail(`inventory row ${chosen.row} tag is '${inventory.tag}', expected ${chosen.tag}`);
      if (inventory.cls !== chosen.cls)
        fail(`inventory row ${chosen.row} cls is '${inventory.cls}', expected ${chosen.cls}`);
    }
  }
  const neighbour = parseRoadmapRow(125);
  if (!neighbour) {
    fail('roadmap has no row 125 (the next pending files row must stay outside this spec)');
  } else if (neighbour.status.includes(SPEC) || neighbour.spec === SPEC) {
    fail('roadmap row 125 is assigned to this spec; it must stay outside it');
  }
}

function checkContract() {
  for (const chosen of CHOSEN) {
    const file = `${chosen.folder}/${chosen.base}.component.ts`;
    if (!exists(file)) {
      fail(`contract: ${chosen.cls} has no ${file}`);
      continue;
    }
    const base = file.replace(/\.component\.ts$/, '');
    const required = [
      `${base}.component.html`,
      `${base}.component.scss`,
      path.join(chosen.folder, 'theme.ts'),
      `${base}.component.spec.ts`,
      path.join(chosen.folder, 'README.md'),
    ];
    for (const p of required) if (!exists(p)) fail(`contract: ${chosen.cls} lacks ${p}`);

    const readme = path.join(chosen.folder, 'README.md');
    if (exists(readme)) {
      const text = read(readme);
      for (const section of ['Consumer API', 'Gotchas', 'Testing'])
        if (!new RegExp(section, 'i').test(text))
          fail(`contract: ${chosen.cls} README has no ${section} section`);
      if (!text.includes(`**/${chosen.base}.component.spec.ts`))
        fail(`contract: ${chosen.cls} README Testing section lacks the scoped spec include`);
    }

    const text = read(file);
    if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
      fail(`contract: ${chosen.cls} keeps an inline template or styles`);
    if (/host\s*:\s*\{/.test(text))
      fail(`contract: ${chosen.cls} keeps host class metadata; bind classes in the template`);
    if (!text.includes('@Dynamic')) fail(`contract: ${chosen.cls} lacks @Dynamic()`);
    if (!text.includes('implements IDecafComponent'))
      fail(`contract: ${chosen.cls} lacks IDecafComponent`);
    if (text.includes('ChangeDetectionStrategy'))
      fail(`contract: ${chosen.cls} declares ChangeDetectionStrategy; POLICY 2026-12-16 keeps an existing one and adds none`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${chosen.cls} imports src/lib relatively`);
    if (!text.includes(chosen.tag)) fail(`contract: ${chosen.cls} lost its selector`);
    if (!text.includes('styleUrl:')) fail(`contract: ${chosen.cls} does not declare styleUrl`);
    if (!text.includes('theme:')) fail(`contract: ${chosen.cls} lacks the theme property`);
    for (const member of [
      'className = input',
      'uid = input',
      'locale = model',
      'refreshing = model',
      'enableDarkMode = input',
      'elementClass = computed',
    ])
      if (!text.includes(member)) fail(`contract: ${chosen.cls} lacks the '${member}' member`);
    for (const input of chosen.inputs)
      if (!text.includes(`${input} = input`)) fail(`contract: ${chosen.cls} lost the '${input}' input`);
    for (const output of chosen.outputs)
      if (!text.includes(`${output} = output`))
        fail(`contract: ${chosen.cls} lost the '${output}' output`);
    if (!text.includes('AngularEngineKeys.DARK_PALETTE_CLASS'))
      fail(`contract: ${chosen.cls} lacks the dark palette toggle`);
    if (!text.includes('untracked')) fail(`contract: ${chosen.cls} toggles the palette outside untracked`);
    if (!text.includes('theme.root'))
      fail(`contract: ${chosen.cls} elementClass does not join the root slot`);

    const theme = path.join(chosen.folder, 'theme.ts');
    if (exists(theme)) {
      const themeText = read(theme);
      if (!themeText.includes(chosen.themeInterface))
        fail(`contract: theme.ts lacks ${chosen.themeInterface}`);
      if (!themeText.includes(chosen.themeConst))
        fail(`contract: theme.ts lacks ${chosen.themeConst}`);
      if (!themeText.includes('as const satisfies'))
        fail(`contract: theme.ts lacks 'as const satisfies'`);
      for (const doc of ['@interface', '@const', '@memberOf'])
        if (!themeText.includes(doc)) fail(`contract: theme.ts lacks the '${doc}' JSDoc tag`);
      for (const slot of chosen.slots)
        if (!new RegExp(`\\b${slot}\\b`).test(themeText))
          fail(`contract: theme.ts lacks the '${slot}' slot`);
      for (const hook of chosen.hooks)
        if (!themeText.includes(hook)) fail(`contract: theme.ts lost the '${hook}' hook class`);
      for (const slot of chosen.slots)
        if (slot !== 'root' && !read(`${base}.component.html`).includes(`theme.${slot}`))
          fail(`contract: ${chosen.cls} template does not bind theme.${slot}`);
    }

    const own = [text];
    for (const p of [`${base}.component.html`, `${base}.component.scss`, theme])
      if (exists(p)) own.push(read(p));
    const literals = offPalette(own.join('\n'));
    if (literals.length)
      fail(`contract: ${chosen.cls} carries off-palette colour ${literals.join(',')}`);

    const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
    if (!html.includes('elementClass()'))
      fail(`contract: ${chosen.cls} template does not bind elementClass()`);
    for (const needle of chosen.htmlNeeds)
      if (!html.includes(needle)) fail(`contract: ${chosen.cls} lost '${needle}' in its template`);

    const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
    if (!scss.includes(':host')) fail(`contract: ${chosen.cls} host stylesheet has no :host rule`);

    const spec = `${base}.component.spec.ts`;
    if (exists(spec)) {
      const specText = read(spec);
      for (const needle of ['./theme', 'expectSlotRendered', 'NgxMediaService', 'dcf-palette-dark'])
        if (!specText.includes(needle))
          fail(`contract: ${chosen.cls} spec lacks '${needle}'`);
    }

    const story = findStory(chosen);
    if (!story) fail(`contract: ${chosen.cls} has no story`);
    else {
      if (!dark(story.text)) fail(`contract: ${chosen.cls} story has no dark-mode entry`);
      for (const needle of chosen.storyNeeds)
        if (!story.text.includes(needle))
          fail(`contract: ${chosen.cls} story lacks '${needle}'`);
    }

    if (!exists(chosen.storySpec)) {
      fail(`contract: ${chosen.storySpec} is missing`);
    } else {
      const specText = read(chosen.storySpec);
      for (const needle of chosen.storySpecNeeds)
        if (!specText.includes(needle))
          fail(`contract: ${chosen.storySpec} lacks '${needle}'`);
    }
  }

  const barrel = 'src/files/index.ts';
  if (!exists(barrel)) {
    fail(`contract: ${barrel} is missing`);
  } else {
    const text = read(barrel);
    for (const chosen of CHOSEN)
      if (!text.includes(chosen.entry))
        fail(`contract: ${barrel} does not export ${chosen.cls} from its folder path`);
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-at-file-composer-dock-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-at-file-composer-dock-contract: rows 123,124 reserved for this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
