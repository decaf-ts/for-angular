#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/check-recovery-genui-contract
 * @description Mechanical gate for the harness-ui recovery-card and gen-ui visual contract slice and
 * its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 7 and 8 are assigned to this spec in both the
 * shared roadmap and its inventory. `--contract` validates that `HarnessRecoveryCardComponent` and
 * `GenuiVisualComponent` satisfy the component contract; it is expected to fail before the
 * implementation and to pass at the reviewed HEAD. No screenshot is produced or inspected
 * (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-recovery-card-genui-visual';
const STATUS = `in spec ${SPEC}`;
const CHOSEN = [
  {
    row: 7,
    cls: 'HarnessRecoveryCardComponent',
    alias: 'HarnessRecoveryDecision',
    tag: 'ngx-decaf-harness-recovery-card',
    old: 'src/harness-ui/recovery/harness-recovery-card.component.ts',
    folder: 'src/harness-ui/recovery/harness-recovery-card',
    base: 'harness-recovery-card',
    api: 'src/harness-ui/public-api.ts',
    apiPath: `from './recovery/harness-recovery-card/harness-recovery-card.component'`,
    apiOld: `from './recovery/harness-recovery-card.component'`,
    themeInterface: 'IHarnessRecoveryCardTheme',
    themeConst: 'harnessRecoveryCardTheme',
    slots: [
      'root',
      'header',
      'icon',
      'heading',
      'title',
      'subtitle',
      'policy',
      'crash',
      'error',
      'list',
      'row',
      'rowMain',
      'rowTitle',
      'rowMeta',
      'rowError',
      'rowNote',
      'rowActions',
      'button',
      'buttonPrimary',
      'actions',
      'more',
      'earlier',
      'earlierTitle',
      'earlierRun',
      'earlierMeta',
    ],
    testids: [
      'recovery-card',
      'recovery-policy-chip',
      'recovery-crash-loop',
      'recovery-error',
      'recovery-row-',
      'recovery-row-meta',
      'recovery-row-crash-note',
      'recovery-resume-',
      'recovery-dismiss-',
      'recovery-clear-',
      'recovery-more',
      'recovery-resume-all',
      'recovery-dismiss-all',
      'recovery-earlier',
      'recovery-ack-',
      'recovery-title',
      'recovery-row-list',
      'recovery-row-title',
      'recovery-row-error',
    ],
    typesImport: `from '../harness-recovery.types'`,
    readmeName: 'HarnessRecoveryCard',
    entryReadme: 'src/harness-ui/README.md',
  },
  {
    row: 8,
    cls: 'GenuiVisualComponent',
    alias: null,
    tag: 'ngx-decaf-genui-visual',
    old: 'src/gen-ui/components/engines/genui-visual.component.ts',
    folder: 'src/gen-ui/components/genui-visual',
    base: 'genui-visual',
    api: 'src/gen-ui/index.ts',
    apiPath: `from './components/genui-visual/genui-visual.component'`,
    apiOld: `from './components/engines/genui-visual.component'`,
    themeInterface: 'IGenuiVisualTheme',
    themeConst: 'genuiVisualTheme',
    slots: ['root', 'title', 'frame', 'error', 'invalid'],
    hooks: [
      'genui-visual',
      'genui-visual__title',
      'genui-visual__frame',
      'genui-visual__error',
      'genui-visual__invalid',
    ],
    consumers: [
      {
        path: 'src/gen-ui/genui.module.ts',
        importPath: `./components/genui-visual/genui-visual.component`,
      },
      {
        path: 'src/gen-ui/components/genui-node/genui-node.component.ts',
        importPath: `../genui-visual/genui-visual.component`,
      },
    ],
    paletteSpec: 'src/gen-ui/components/genui-palette.spec.ts',
    entryReadme: 'src/gen-ui/README.md',
    readmeName: 'GenuiVisual',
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
  return [...new Set([...hexes, ...functional])];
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
      if (roadmap.status !== STATUS)
        fail(`roadmap row ${chosen.row} status is '${roadmap.status}', expected '${STATUS}'`);
      if (roadmap.spec !== SPEC)
        fail(`roadmap row ${chosen.row} spec is '${roadmap.spec}', expected this spec`);
    }
    const inventory = parseInventoryRow(chosen.row);
    if (!inventory) {
      fail(`inventory has no row ${chosen.row}`);
    } else {
      if (inventory.status !== STATUS)
        fail(`inventory row ${chosen.row} status is '${inventory.status}', expected '${STATUS}'`);
      if (inventory.tag !== chosen.tag)
        fail(`inventory row ${chosen.row} tag is '${inventory.tag}', expected ${chosen.tag}`);
      if (inventory.cls !== chosen.cls)
        fail(`inventory row ${chosen.row} cls is '${inventory.cls}', expected ${chosen.cls}`);
    }
    const moved = `${chosen.folder}/${chosen.base}.component.ts`;
    if (!exists(chosen.old) && !exists(moved))
      fail(`contract: ${chosen.cls} exists neither at ${chosen.old} nor at ${moved}`);
  }
}

function checkContract() {
  for (const chosen of CHOSEN) {
    const file = `${chosen.folder}/${chosen.base}.component.ts`;
    if (exists(chosen.old)) fail(`contract: ${chosen.cls} still sits at the flat path ${chosen.old}`);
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
      if (!/Consumer API/i.test(text))
        fail(`contract: ${chosen.cls} README has no Consumer API section`);
      if (!/Gotchas/i.test(text)) fail(`contract: ${chosen.cls} README has no Gotchas section`);
    }

    const text = read(file);
    if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
      fail(`contract: ${chosen.cls} keeps an inline template or styles`);
    if (!text.includes('@Dynamic')) fail(`contract: ${chosen.cls} lacks @Dynamic()`);
    if (!text.includes('implements IDecafComponent') && !/extends Dcf\w*Directive/.test(text))
      fail(`contract: ${chosen.cls} lacks IDecafComponent/base`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${chosen.cls} imports src/lib relatively`);
    if (!text.includes(chosen.tag)) fail(`contract: ${chosen.cls} lost its selector`);
    if (!text.includes('enableDarkMode'))
      fail(`contract: ${chosen.cls} lacks the enableDarkMode input`);
    if (chosen.alias && !text.includes(chosen.alias))
      fail(`contract: ${chosen.cls} lost its ${chosen.alias} alias export`);
    if (chosen.typesImport && !text.includes(chosen.typesImport))
      fail(`contract: ${chosen.cls} no longer imports from ../harness-recovery.types`);

    const api = chosen.api;
    if (!exists(api) || !read(api).includes(chosen.apiPath))
      fail(`contract: ${api} no longer exports ${chosen.cls} from its folder`);
    if (chosen.apiOld && exists(api) && read(api).includes(chosen.apiOld))
      fail(`contract: ${api} still exports ${chosen.cls} from the flat path`);

    const theme = path.join(chosen.folder, 'theme.ts');
    if (exists(theme)) {
      const themeText = read(theme);
      if (!themeText.includes(chosen.themeInterface))
        fail(`contract: theme.ts lacks ${chosen.themeInterface}`);
      if (!themeText.includes(chosen.themeConst))
        fail(`contract: theme.ts lacks ${chosen.themeConst}`);
      for (const slot of chosen.slots)
        if (!new RegExp(`\\b${slot}\\b`).test(themeText))
          fail(`contract: theme.ts lacks the '${slot}' slot`);
      if (chosen.hooks)
        for (const hook of chosen.hooks)
          if (!themeText.includes(hook)) fail(`contract: theme.ts lacks the '${hook}' class hook`);
    }

    const own = [text];
    for (const p of [`${base}.component.html`, `${base}.component.scss`, theme])
      if (exists(p)) own.push(read(p));
    const literals = offPalette(own.join('\n'));
    if (literals.length)
      fail(`contract: ${chosen.cls} carries off-palette colour ${literals.join(',')}`);

    if (chosen.testids) {
      const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
      for (const id of chosen.testids)
        if (!html.includes(id)) fail(`contract: ${chosen.cls} lost the '${id}' data-testid hook`);
    }

    if (chosen.row === 8) {
      if (exists(`${base}.component.scss`)) {
        const scss = read(`${base}.component.scss`);
        if (!/genui-palette\.dark-palette/.test(scss))
          fail(`contract: ${chosen.cls} does not compile genui-palette.dark-palette`);
        if (!/@use\s+['"]\.\.\/genui-palette['"]/.test(scss))
          fail(`contract: ${chosen.cls} does not @use ../genui-palette`);
      }
      if (!exists(chosen.paletteSpec) || !read(chosen.paletteSpec).includes(chosen.cls))
        fail(`contract: ${chosen.paletteSpec} does not cover ${chosen.cls}`);
      for (const consumer of chosen.consumers) {
        if (!exists(consumer.path)) fail(`contract: consumer ${consumer.path} is missing`);
        else if (!read(consumer.path).includes(consumer.importPath))
          fail(`contract: ${consumer.path} does not import ${chosen.cls} from its folder`);
      }
      if (!exists(chosen.entryReadme) || !read(chosen.entryReadme).includes(chosen.cls))
        fail(`contract: ${chosen.entryReadme} does not name ${chosen.cls}`);
    }

    if (chosen.row === 7) {
      if (!exists(chosen.entryReadme)) fail(`contract: ${chosen.entryReadme} is missing`);
      else {
        const entry = read(chosen.entryReadme);
        if (!entry.includes(chosen.readmeName))
          fail(`contract: ${chosen.entryReadme} does not name the recovery card`);
        if (!/inline/i.test(entry))
          fail(`contract: ${chosen.entryReadme} no longer states the remaining inline-style parity`);
      }
    }

    const story = findStory(chosen);
    if (!story) fail(`contract: ${chosen.cls} has no story`);
    else if (!dark(story.text)) fail(`contract: ${chosen.cls} story has no dark-mode entry`);
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-recovery-genui-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-recovery-genui-contract: rows 7 and 8 assigned to this spec${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
