#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-terminal-surface-slot-outlet/check-terminal-surface-slot-outlet-contract
 * @description Mechanical gate for the terminal surface and slot outlet entry contract slice and
 * its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 100 (slots) and 129 (terminal) are reserved
 * for this spec - the status is either the assignment
 * `in spec entry-component-contract-port-terminal-surface-slot-outlet` (the orchestrator records it
 * in the checkout) or `pending` (a clean worktree born from the base commit, where the
 * orchestrator folds the assignment at close) - that no other row names this spec, and that no
 * neighbour row was pulled into it. `--contract` validates that `TerminalSurfaceComponent` and
 * `SlotOutletComponent` satisfy the component contract; it is expected to fail before the
 * implementation and to pass at the reviewed HEAD. No screenshot is produced or inspected
 * (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry is the visual contract.
 * The outlet keeps `ChangeDetectionStrategy.OnPush` (POLICY 2026-12-16: an existing one is never
 * removed); the surface must not gain one.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-terminal-surface-slot-outlet';
const STATUS = `in spec ${SPEC}`;
const SURFACE_SLOTS = [
  'root',
  'header',
  'heading',
  'title',
  'count',
  'countValue',
  'body',
  'rail',
  'list',
  'listItem',
  'item',
  'itemActive',
  'itemKind',
  'itemLabel',
  'empty',
  'emptyTitle',
  'emptyHint',
  'detail',
  'selectPrompt',
];
const SURFACE_HOOKS = [
  'terminal-surface',
  'terminal-surface__header',
  'terminal-surface__heading',
  'terminal-surface__title',
  'terminal-surface__count',
  'terminal-surface__count-value',
  'terminal-surface__body',
  'terminal-surface__rail',
  'terminal-surface__list',
  'terminal-surface__list-item',
  'terminal-surface__item',
  'terminal-surface__item--active',
  'terminal-surface__item-kind',
  'terminal-surface__item-label',
  'terminal-surface__empty',
  'terminal-surface__empty-title',
  'terminal-surface__empty-hint',
  'terminal-surface__detail',
  'terminal-surface__select-prompt',
];
const CHOSEN = [
  {
    row: 129,
    cls: 'TerminalSurfaceComponent',
    tag: 'ngx-decaf-terminal-surface',
    folder: 'src/terminal/components/terminal-surface',
    base: 'terminal-surface',
    themeInterface: 'ITerminalSurfaceTheme',
    themeConst: 'terminalSurfaceTheme',
    themeMember: 'theme:',
    rootRef: 'theme.root',
    slots: SURFACE_SLOTS,
    hooks: SURFACE_HOOKS,
    inputs: ['interactions', 'activeId', 'title', 'disabled'],
    outputs: ['select', 'answer', 'cancel'],
    dataAttributes: ['data-terminal-surface', 'data-terminal-surface-item', 'data-terminal-surface-detail'],
    htmlNeeds: [
      'role="status"',
      'agent.terminal.surface.title',
      'ngx-decaf-terminal-question',
      'ngx-decaf-terminal-approval',
    ],
    forbidden: ['[class.terminal-surface__item--active]', 'styleUrls'],
    onPush: 'forbid',
    scss: 'host-only',
    entryFile: 'src/terminal/index.ts',
    entry: './components/terminal-surface/terminal-surface.component',
    storyNeeds: ['enterDarkMode', 'fn()', 'select', 'answer'],
    storySpec: 'src/stories/terminal/terminal.stories.spec.ts',
    storySpecNeeds: ['Libraries/Terminal/Surface', 'DarkMode'],
    oldPath: null,
  },
  {
    row: 100,
    cls: 'SlotOutletComponent',
    tag: 'ngx-decaf-slot-outlet',
    folder: 'src/slots/slot-outlet',
    base: 'slot-outlet',
    themeInterface: 'ISlotOutletTheme',
    themeConst: 'slotOutletTheme',
    themeMember: 'classes:',
    rootRef: 'classes.root',
    slots: ['root'],
    hooks: ['dcf-slot-outlet'],
    inputs: [],
    outputs: [],
    dataAttributes: ['data-slot-outlet'],
    htmlNeeds: ['ng-content', 'hasEntries'],
    forbidden: ['@Input(', 'ngOnChanges', 'ChangeDetectionStrategy.Default'],
    onPush: 'require',
    scss: 'outlet',
    entryFile: 'src/slots/public-api.ts',
    entry: './slot-outlet/slot-outlet.component',
    storyNeeds: ['enterDarkMode', 'getStoryMeta'],
    storySpec: 'src/stories/slots/slot-outlet.stories.spec.ts',
    storySpecNeeds: ['Libraries/Slots/Outlet', 'DarkMode'],
    oldPath: 'src/slots/slot-outlet.component.ts',
  },
];

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));

function parseRoadmap() {
  const rows = [];
  for (const line of read(`${PARENT}/roadmap.md`).split('\n')) {
    const m = /^\|\s*(\d+)\s*\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|(.*)\|$/.exec(line);
    if (!m) continue;
    rows.push({
      index: Number(m[1]),
      entry: m[2].trim(),
      cls: m[3].trim().replace(/`/g, ''),
      tag: m[4].trim().replace(/`/g, ''),
      status: m[6].trim(),
      spec: m[7].trim(),
    });
  }
  return rows;
}

function parseInventory() {
  const lines = read(`${PARENT}/evidence/inventory.tsv`).trim().split('\n');
  const header = lines.shift().split('\t');
  return lines.map((line) => {
    const cells = line.split('\t');
    const row = {};
    header.forEach((key, i) => (row[key] = cells[i] ?? ''));
    return row;
  });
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
      const numbers = (value.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number);
      return !(numbers.length === 3 && numbers.every((n) => n === 0 || n === 255));
    });
  const legacyTokens = [...text.matchAll(/--(?:dsw|ds|dcf-alias|gx)-[a-z0-9-]+/g)].map((m) => m[0]);
  const mixes = [...text.matchAll(/color-mix\(/g)].map((m) => m[0]);
  return [...new Set([...hexes, ...functional, ...mixes, ...legacyTokens])];
}

function scssHostOnly(text) {
  const withoutComments = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  const withoutHost = withoutComments.replace(/:host\s*\{[^}]*\}/g, '');
  return withoutHost.trim() === '';
}

function checkRoadmapState() {
  const roadmap = parseRoadmap();
  const shown = [];
  for (const chosen of CHOSEN) {
    const row = roadmap.find((r) => r.index === chosen.row);
    if (!row) {
      fail(`roadmap has no row ${chosen.row}`);
    } else {
      shown.push(`${chosen.row}${chosen.row === CHOSEN[CHOSEN.length - 1].row ? '' : ','}`);
      if (row.cls !== chosen.cls)
        fail(`roadmap row ${chosen.row} is ${row.cls}, expected ${chosen.cls}`);
      if (row.tag !== chosen.tag)
        fail(`roadmap row ${chosen.row} is ${row.tag}, expected ${chosen.tag}`);
      if (row.status !== STATUS && row.status !== 'pending')
        fail(`roadmap row ${chosen.row} status is '${row.status}', expected '${STATUS}' or 'pending'`);
      if (row.spec && row.spec !== SPEC)
        fail(`roadmap row ${chosen.row} spec is '${row.spec}', expected this spec or empty`);
    }
    const inventory = parseInventory().find((r) => Number(r.idx) === chosen.row);
    if (!inventory) {
      fail(`inventory has no row ${chosen.row}`);
    } else {
      if (inventory.status !== STATUS && inventory.status !== 'pending')
        fail(`inventory row ${chosen.row} status is '${inventory.status}', expected '${STATUS}' or 'pending'`);
      if (inventory.tag !== chosen.tag)
        fail(`inventory row ${chosen.row} tag is '${inventory.tag}', expected ${chosen.tag}`);
      if (inventory.cls !== chosen.cls)
        fail(`inventory row ${chosen.row} cls is '${inventory.cls}', expected ${chosen.cls}`);
    }
  }
  const assigned = roadmap.filter((r) => r.spec === SPEC && !CHOSEN.some((c) => c.row === r.index));
  for (const row of assigned)
    fail(`roadmap row ${row.index} is assigned to this spec but is outside its two rows`);
}

function checkContract() {
  for (const chosen of CHOSEN) {
    const file = `${chosen.folder}/${chosen.base}.component.ts`;
    if (chosen.oldPath && exists(chosen.oldPath))
      fail(`contract: ${chosen.cls} still sits at the flat path ${chosen.oldPath}`);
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
    if (text.includes('styleUrls')) fail(`contract: ${chosen.cls} keeps styleUrls instead of styleUrl`);
    if (!text.includes('@Dynamic')) fail(`contract: ${chosen.cls} lacks @Dynamic()`);
    if (!text.includes('implements IDecafComponent')) fail(`contract: ${chosen.cls} lacks IDecafComponent`);
    if (chosen.onPush === 'forbid' && text.includes('ChangeDetectionStrategy'))
      fail(`contract: ${chosen.cls} declares ChangeDetectionStrategy; POLICY 2026-12-16 adds none`);
    if (chosen.onPush === 'require' && !text.includes('ChangeDetectionStrategy.OnPush'))
      fail(`contract: ${chosen.cls} lost its existing ChangeDetectionStrategy.OnPush`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${chosen.cls} imports src/lib relatively`);
    if (!text.includes(chosen.tag)) fail(`contract: ${chosen.cls} lost its selector`);
    if (!text.includes('styleUrl:')) fail(`contract: ${chosen.cls} does not declare styleUrl`);
    if (!text.includes('templateUrl:')) fail(`contract: ${chosen.cls} does not declare templateUrl`);
    if (!text.includes(chosen.themeMember)) fail(`contract: ${chosen.cls} lacks its theme class map`);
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
      if (!text.includes(`${output} = output`)) fail(`contract: ${chosen.cls} lost the '${output}' output`);
    if (!text.includes('AngularEngineKeys.DARK_PALETTE_CLASS'))
      fail(`contract: ${chosen.cls} lacks the dark palette toggle`);
    if (!text.includes('untracked')) fail(`contract: ${chosen.cls} toggles the palette outside untracked`);
    if (!text.includes(chosen.rootRef))
      fail(`contract: ${chosen.cls} elementClass does not join the root slot (${chosen.rootRef})`);
    if (chosen.row === 100) {
      for (const input of ['name = input', 'theme = input', 'scope = input'])
        if (!text.includes(input)) fail(`contract: ${chosen.cls} lacks the '${input}' signal input`);
      for (const needle of ['entriesOfSlot', 'slotThemeAttributes', 'createComponent'])
        if (!text.includes(needle)) fail(`contract: ${chosen.cls} lost '${needle}'`);
    }

    const theme = path.join(chosen.folder, 'theme.ts');
    if (exists(theme)) {
      const themeText = read(theme);
      if (!themeText.includes(chosen.themeInterface)) fail(`contract: theme.ts lacks ${chosen.themeInterface}`);
      if (!themeText.includes(chosen.themeConst)) fail(`contract: theme.ts lacks ${chosen.themeConst}`);
      if (!themeText.includes('as const satisfies')) fail(`contract: theme.ts lacks 'as const satisfies'`);
      for (const doc of ['@interface', '@const', '@memberOf'])
        if (!themeText.includes(doc)) fail(`contract: theme.ts lacks the '${doc}' JSDoc tag`);
      for (const slot of chosen.slots)
        if (!new RegExp(`\\b${slot}\\b`).test(themeText)) fail(`contract: theme.ts lacks the '${slot}' slot`);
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
    if (literals.length) fail(`contract: ${chosen.cls} carries off-palette colour ${literals.join(',')}`);

    const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
    if (!html.includes('elementClass()')) fail(`contract: ${chosen.cls} template does not bind elementClass()`);
    for (const needle of chosen.htmlNeeds)
      if (!html.includes(needle)) fail(`contract: ${chosen.cls} lost '${needle}' in its template`);
    for (const attribute of chosen.dataAttributes)
      if (!html.includes(attribute)) fail(`contract: ${chosen.cls} template lacks '${attribute}'`);
    for (const needle of chosen.forbidden)
      if (html.includes(needle)) fail(`contract: ${chosen.cls} template still carries '${needle}'`);

    const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
    if (!scss.includes(':host')) fail(`contract: ${chosen.cls} host stylesheet has no :host rule`);
    else if (chosen.scss === 'host-only' && !scssHostOnly(scss))
      fail(`contract: ${chosen.cls} stylesheet carries rules beyond :host`);
    else if (chosen.scss === 'outlet') {
      const withoutComments = scss.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
      const withoutKnown = withoutComments
        .replace(/:host\s*\{[^}]*\}/g, '')
        .replace(/\.dcf-slot-outlet\[hidden\]\s*\{[^}]*\}/g, '');
      if (withoutKnown.trim() !== '')
        fail(`contract: ${chosen.cls} stylesheet carries rules beyond :host and the [hidden] guard`);
      for (const needle of ['display: contents', '.dcf-slot-outlet[hidden]'])
        if (!scss.includes(needle)) fail(`contract: ${chosen.cls} stylesheet lost '${needle}'`);
    }

    const spec = `${base}.component.spec.ts`;
    if (exists(spec)) {
      const specText = read(spec);
      for (const needle of ['./theme', 'expectSlotRendered', 'NgxMediaService', 'dcf-palette-dark'])
        if (!specText.includes(needle)) fail(`contract: ${chosen.cls} spec lacks '${needle}'`);
    }

    const story = findStory(chosen);
    if (!story) fail(`contract: ${chosen.cls} has no story`);
    else {
      if (!dark(story.text)) fail(`contract: ${chosen.cls} story has no dark-mode entry`);
      for (const needle of chosen.storyNeeds)
        if (!story.text.includes(needle)) fail(`contract: ${chosen.cls} story lacks '${needle}'`);
    }

    if (!exists(chosen.storySpec)) {
      fail(`contract: ${chosen.storySpec} is missing`);
    } else {
      const specText = read(chosen.storySpec);
      for (const needle of chosen.storySpecNeeds)
        if (!specText.includes(needle)) fail(`contract: ${chosen.storySpec} lacks '${needle}'`);
    }

    if (!exists(chosen.entryFile)) {
      fail(`contract: ${chosen.entryFile} is missing`);
    } else if (!read(chosen.entryFile).includes(chosen.entry)) {
      fail(`contract: ${chosen.entryFile} does not export ${chosen.cls} from ${chosen.entry}`);
    }
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-terminal-surface-slot-outlet-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec${
      process.argv.includes('--contract') ? ', contract green' : ''
    }`
  );
}

main();
