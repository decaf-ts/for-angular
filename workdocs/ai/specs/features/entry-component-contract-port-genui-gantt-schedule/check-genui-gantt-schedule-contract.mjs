#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract
 * @description Mechanical gate for the gen-ui schedule and gantt contract slice and its
 * shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 102 and 103 are assigned to this spec in both
 * the shared roadmap and its inventory, and that each component still exists somewhere. `--contract`
 * validates that `GenuiScheduleComponent` and `GenuiGanttComponent` satisfy the component contract;
 * it is expected to fail before the implementation and to pass at the reviewed HEAD. No screenshot is
 * produced or inspected (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry is the
 * visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-genui-gantt-schedule';
const STATUS = `in spec ${SPEC}`;
const RENDERERS = 'src/gen-ui/components/renderers';
const CHOSEN = [
  {
    row: 103,
    cls: 'GenuiScheduleComponent',
    tag: 'ngx-decaf-genui-schedule',
    base: 'genui-schedule',
    folder: 'src/gen-ui/components/genui-schedule',
    old: `${RENDERERS}/genui-schedule.component.ts`,
    uidPrefix: 'dcf-genui-schedule-',
    themeInterface: 'IGenuiScheduleTheme',
    themeConst: 'genuiScheduleTheme',
    slots: [
      'root',
      'title',
      'empty',
      'shell',
      'viewport',
      'board',
      'axis',
      'ruler',
      'tick',
      'guide',
      'row',
      'heading',
      'track',
      'event',
      'tooltip',
    ],
    dataHooks: ['data-genui-schedule', 'data-genui-schedule-track', 'data-genui-schedule-event'],
  },
  {
    row: 102,
    cls: 'GenuiGanttComponent',
    tag: 'ngx-decaf-genui-gantt',
    base: 'genui-gantt',
    folder: 'src/gen-ui/components/genui-gantt',
    old: `${RENDERERS}/genui-gantt.component.ts`,
    uidPrefix: 'dcf-genui-gantt-',
    themeInterface: 'IGenuiGanttTheme',
    themeConst: 'genuiGanttTheme',
    slots: [
      'root',
      'header',
      'title',
      'summary',
      'summaryNow',
      'empty',
      'shell',
      'viewport',
      'board',
      'ruler',
      'tick',
      'dayLabel',
      'group',
      'groupToggle',
      'groupCount',
      'taskRow',
      'taskTime',
      'track',
      'weekend',
      'guide',
      'nowLine',
      'nowDot',
      'bar',
      'barBody',
      'barProgress',
      'milestone',
      'diamond',
      'summaryBracket',
      'tooltip',
    ],
    dataHooks: ['data-genui-gantt', 'data-genui-schedule-track', 'data-genui-schedule-event'],
  },
];
const WIRING = [
  {
    path: 'src/gen-ui/index.ts',
    schedule: `from './components/genui-schedule/genui-schedule.component'`,
    gantt: `from './components/genui-gantt/genui-gantt.component'`,
    oldSchedule: `from './components/renderers/genui-schedule.component'`,
    oldGantt: `from './components/renderers/genui-gantt.component'`,
  },
  {
    path: 'src/gen-ui/genui.module.ts',
    schedule: `'./components/genui-schedule/genui-schedule.component'`,
    gantt: `'./components/genui-gantt/genui-gantt.component'`,
    oldSchedule: `'./components/renderers/genui-schedule.component'`,
    oldGantt: `'./components/renderers/genui-gantt.component'`,
  },
  {
    path: 'src/gen-ui/components/genui-node/genui-node.component.ts',
    schedule: `'../genui-schedule/genui-schedule.component'`,
    gantt: `'../genui-gantt/genui-gantt.component'`,
    oldSchedule: `'../renderers/genui-schedule.component'`,
    oldGantt: `'../renderers/genui-gantt.component'`,
  },
  {
    path: 'src/gen-ui/components/genui-palette.spec.ts',
    schedule: `'./genui-schedule/genui-schedule.component'`,
    gantt: `'./genui-gantt/genui-gantt.component'`,
    oldSchedule: `'./renderers/genui-schedule.component'`,
    oldGantt: `'./renderers/genui-gantt.component'`,
  },
];

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));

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
      if (roadmap.entry !== 'gen-ui')
        fail(`roadmap row ${chosen.row} is entry ${roadmap.entry}, expected gen-ui`);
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
  const excluded = parseRoadmapRow(101);
  if (!excluded || excluded.status !== 'excluded')
    fail('roadmap row 101 must stay excluded (graph editor)');
  const untouched = parseRoadmapRow(104);
  if (!untouched || !/^(pending|in spec [\w-]+|done [0-9a-f]{7,40}|excluded)$/.test(untouched.status))
    fail(`roadmap row 104 has invalid status '${untouched ? untouched.status : 'missing'}'`);
}

function checkContract() {
  for (const chosen of CHOSEN) {
    const file = `${chosen.folder}/${chosen.base}.component.ts`;
    if (exists(chosen.old)) fail(`contract: ${chosen.cls} still sits at the flat path ${chosen.old}`);
    for (const ext of ['html', 'scss', 'spec.ts']) {
      const old = `${RENDERERS}/${chosen.base}.component.${ext}`;
      if (exists(old)) fail(`contract: ${chosen.cls} keeps the flat file ${old}`);
    }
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
    if (!/templateUrl\s*:/.test(text) || !/styleUrl\s*:/.test(text))
      fail(`contract: ${chosen.cls} no longer renders through templateUrl/styleUrl`);
    if (!text.includes('@Dynamic')) fail(`contract: ${chosen.cls} lacks @Dynamic()`);
    if (!text.includes('implements IDecafComponent'))
      fail(`contract: ${chosen.cls} lacks IDecafComponent`);
    if (!text.includes('enableDarkMode'))
      fail(`contract: ${chosen.cls} lacks the enableDarkMode input`);
    if (!text.includes(chosen.uidPrefix))
      fail(`contract: ${chosen.cls} lacks the ${chosen.uidPrefix} uid default`);
    if (!text.includes(chosen.tag)) fail(`contract: ${chosen.cls} lost its selector`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${chosen.cls} imports src/lib relatively`);

    const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
    for (const hook of chosen.dataHooks)
      if (!html.includes(hook)) fail(`contract: ${chosen.cls} lost the '${hook}' data hook`);

    const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
    if (!/@use\s+['"]\.\.\/genui-palette['"]/.test(scss))
      fail(`contract: ${chosen.cls} does not @use ../genui-palette`);
    if (!/genui-palette\.dark-palette/.test(scss))
      fail(`contract: ${chosen.cls} does not compile genui-palette.dark-palette`);

    const theme = path.join(chosen.folder, 'theme.ts');
    if (exists(theme)) {
      const themeText = read(theme);
      if (!themeText.includes(chosen.themeInterface))
        fail(`contract: theme.ts lacks ${chosen.themeInterface}`);
      if (!themeText.includes(chosen.themeConst))
        fail(`contract: theme.ts lacks ${chosen.themeConst}`);
      for (const slot of chosen.slots) {
        if (!new RegExp(`\\b${slot}\\s*:`).test(themeText))
          fail(`contract: theme.ts lacks the '${slot}' slot`);
      }
    }

    const own = [text, html, scss];
    if (exists(theme)) own.push(read(theme));
    const literals = offPalette(own.join('\n'));
    if (literals.length)
      fail(`contract: ${chosen.cls} carries off-palette colour ${literals.join(',')}`);

    const spec = `${base}.component.spec.ts`;
    if (exists(spec)) {
      const specText = read(spec);
      if (!specText.includes(`${chosen.folder}/${chosen.base}.component.scss`))
        fail(`contract: ${spec} does not read the moved stylesheet path`);
      if (!specText.includes(chosen.themeConst))
        fail(`contract: ${spec} does not assert the ${chosen.themeConst} slots`);
    } else {
      fail(`contract: ${chosen.cls} has no ${spec}`);
    }

    const story = findStory(chosen);
    if (!story) fail(`contract: ${chosen.cls} has no story`);
    else if (!dark(story.text)) fail(`contract: ${chosen.cls} story has no dark-mode entry`);
    const storySpec = story ? story.path.replace(/\.stories\.ts$/, '.stories.spec.ts') : null;
    if (storySpec && !exists(storySpec))
      fail(`contract: ${chosen.cls} story has no ${storySpec}`);
  }

  for (const wire of WIRING) {
    if (!exists(wire.path)) {
      fail(`contract: wiring file ${wire.path} is missing`);
      continue;
    }
    const text = read(wire.path);
    if (!text.includes(wire.schedule))
      fail(`contract: ${wire.path} does not import the schedule from its folder`);
    if (!text.includes(wire.gantt)) fail(`contract: ${wire.path} does not import the gantt from its folder`);
    if (text.includes(wire.oldSchedule))
      fail(`contract: ${wire.path} still imports the schedule from renderers/`);
    if (text.includes(wire.oldGantt)) fail(`contract: ${wire.path} still imports the gantt from renderers/`);
  }

  const entryReadme = 'src/gen-ui/README.md';
  if (!exists(entryReadme)) {
    fail(`contract: ${entryReadme} is missing`);
  } else {
    const text = read(entryReadme);
    for (const chosen of CHOSEN) {
      if (!text.includes(chosen.cls))
        fail(`contract: ${entryReadme} does not name ${chosen.cls}`);
      if (!text.includes(`components/${chosen.base}/`))
        fail(`contract: ${entryReadme} does not name the components/${chosen.base}/ folder`);
    }
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-genui-gantt-schedule-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
