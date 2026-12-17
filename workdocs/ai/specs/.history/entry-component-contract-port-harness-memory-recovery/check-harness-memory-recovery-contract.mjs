#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/check-harness-memory-recovery-contract
 * @description Mechanical gate for the harness-ui memory-skills and recoverable-group contract
 * slice and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 5 and 6 are assigned to this spec in both the
 * shared roadmap and its inventory. `--contract` validates that `HarnessMemorySkillsComponent` and
 * `HarnessRecoverableGroupComponent` satisfy the component contract; it is expected to fail before
 * the implementation and to pass at the reviewed HEAD. No screenshot is produced or inspected
 * (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-memory-recovery';
const STATUS = `in spec ${SPEC}`;
const CHOSEN = [
  {
    row: 5,
    cls: 'HarnessMemorySkillsComponent',
    alias: 'HarnessMemorySkills',
    tag: 'ngx-decaf-harness-memory-skills',
    folder: 'src/harness-ui/memory/harness-memory-skills',
    base: 'harness-memory-skills',
    apiPath: `from './memory/harness-memory-skills/harness-memory-skills.component'`,
  },
  {
    row: 6,
    cls: 'HarnessRecoverableGroupComponent',
    alias: null,
    tag: 'ngx-decaf-harness-recoverable-group',
    folder: 'src/harness-ui/recovery/harness-recoverable-group',
    base: 'harness-recoverable-group',
    apiPath: `from './recovery/harness-recoverable-group/harness-recoverable-group.component'`,
  },
];
const MEMORY_SLOTS = [
  'root',
  'header',
  'heading',
  'title',
  'hint',
  'actions',
  'button',
  'buttonPrimary',
  'buttonDanger',
  'error',
  'panel',
  'panelTitle',
  'field',
  'fieldset',
  'label',
  'input',
  'inputInvalid',
  'fieldHint',
  'fieldError',
  'toggle',
  'dedupe',
  'listInline',
  'code',
  'codeAfter',
  'preview',
  'previewHeader',
  'blockers',
  'facts',
  'ledger',
  'ledgerRow',
  'ledgerName',
  'badge',
  'badgeState',
  'table',
  'tableCompact',
  'skillName',
  'muted',
  'empty',
  'visuallyHidden',
];
const MEMORY_BADGE_STATES = ['changed', 'unchanged', 'readOnly', 'optOut'];
const RECOVERY_SLOTS = ['root', 'label', 'list', 'item', 'itemTitle', 'badge'];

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
    const flat = `src/harness-ui/${path.basename(path.dirname(chosen.folder))}/${chosen.base}.component.ts`;
    const moved = `${chosen.folder}/${chosen.base}.component.ts`;
    if (!exists(flat) && !exists(moved))
      fail(`contract: ${chosen.cls} exists neither at ${flat} nor at ${moved}`);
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
    if (chosen.alias && !text.includes(`${chosen.cls} as ${chosen.alias}`))
      fail(`contract: ${chosen.cls} lost its ${chosen.alias} alias export`);
    if (!text.includes('enableDarkMode'))
      fail(`contract: ${chosen.cls} lacks the enableDarkMode input`);

    const api = 'src/harness-ui/public-api.ts';
    if (!exists(api) || !read(api).includes(chosen.apiPath))
      fail(`contract: ${api} no longer exports ${chosen.cls} from its folder`);

    const theme = path.join(chosen.folder, 'theme.ts');
    if (exists(theme)) {
      const themeText = read(theme);
      if (chosen.row === 5) {
        if (!themeText.includes('IHarnessMemorySkillsTheme'))
          fail(`contract: theme.ts lacks IHarnessMemorySkillsTheme`);
        if (!themeText.includes('harnessMemorySkillsTheme'))
          fail(`contract: theme.ts lacks harnessMemorySkillsTheme`);
        for (const slot of MEMORY_SLOTS)
          if (!new RegExp(`\\b${slot}\\b`).test(themeText))
            fail(`contract: theme.ts lacks the '${slot}' slot`);
        for (const state of MEMORY_BADGE_STATES)
          if (!themeText.includes(state))
            fail(`contract: theme.ts lacks the '${state}' badge state`);
      } else {
        if (!themeText.includes('IHarnessRecoverableGroupTheme'))
          fail(`contract: theme.ts lacks IHarnessRecoverableGroupTheme`);
        if (!themeText.includes('harnessRecoverableGroupTheme'))
          fail(`contract: theme.ts lacks harnessRecoverableGroupTheme`);
        for (const slot of RECOVERY_SLOTS)
          if (!new RegExp(`\\b${slot}\\b`).test(themeText))
            fail(`contract: theme.ts lacks the '${slot}' slot`);
      }
    }

    const own = [text];
    for (const p of [`${base}.component.html`, `${base}.component.scss`, theme])
      if (exists(p)) own.push(read(p));
    const hexes = [...own.join('\n').matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
      .map((m) => m[0])
      .filter((h) => !['#fff', '#ffffff', '#000', '#000000'].includes(h.toLowerCase()));
    if (hexes.length)
      fail(`contract: ${chosen.cls} carries off-palette hex ${[...new Set(hexes)].join(',')}`);

    const story = findStory(chosen);
    if (!story) fail(`contract: ${chosen.cls} has no story`);
    else if (!dark(story.text)) fail(`contract: ${chosen.cls} story has no dark-mode entry`);
  }

  const page = 'src/app/pages/harness/memory-skills/memory-skills.page.ts';
  if (
    !exists(page) ||
    !read(page).includes(
      `from '../../../../harness-ui/memory/harness-memory-skills/harness-memory-skills.component'`
    )
  )
    fail(`contract: ${page} no longer imports the memory skills component from its folder`);
  const pageSpec = 'src/app/pages/harness/memory-skills/memory-skills.page.spec.ts';
  if (
    !exists(pageSpec) ||
    !read(pageSpec).includes(
      `from '../../../../harness-ui/memory/harness-memory-skills/harness-memory-skills.component'`
    )
  )
    fail(`contract: ${pageSpec} no longer imports the memory skills component from its folder`);

  const entryReadme = 'src/harness-ui/README.md';
  if (!exists(entryReadme)) fail(`contract: ${entryReadme} is missing`);
  else {
    const text = read(entryReadme);
    if (!text.includes('HarnessMemorySkills')) fail(`contract: ${entryReadme} does not name the memory skills component`);
    if (!text.includes('HarnessRecoverableGroup'))
      fail(`contract: ${entryReadme} does not name the recoverable group component`);
    if (!/inline/i.test(text))
      fail(`contract: ${entryReadme} no longer states the remaining inline-style parity`);
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-harness-memory-recovery-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
