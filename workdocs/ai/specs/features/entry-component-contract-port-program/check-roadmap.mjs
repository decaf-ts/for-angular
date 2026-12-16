#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap
 * @description Mechanical gate for the entry-component port roadmap and its two assigned
 * components. Run from the repository root.
 * @summary Default mode validates the roadmap against `evidence/inventory.tsv`, checks ordering
 * and status vocabulary, and re-audits every `ported` row against the filesystem. `excluded` rows
 * are a first-class status: they are only valid for the graph editor (`src/diagrams/components/graph/`,
 * out of the port program by owner decision 2026-12-16) and are counted separately in the totals.
 * `--contract` validates that the two components assigned to this spec satisfy the component
 * contract; it is expected to fail before the implementation and to pass at the reviewed HEAD.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SPEC = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const CHOSEN = [
  {
    index: 1,
    tag: 'ngx-decaf-harness-file-preview',
    cls: 'HarnessFilePreviewComponent',
    old: 'src/harness-ui/workspaces/harness-file-preview.component.ts',
    folder: 'src/harness-ui/workspaces/harness-file-preview',
    base: 'harness-file-preview',
  },
  {
    index: 2,
    tag: 'ngx-decaf-harness-rewind-confirm',
    cls: 'HarnessRewindConfirmComponent',
    old: 'src/harness-ui/chat/harness-rewind-confirm.component.ts',
    folder: 'src/harness-ui/chat/harness-rewind-confirm',
    base: 'harness-rewind-confirm',
  },
];
const STATUS = /^(ported|pending|excluded|in spec [\w-]+|done [0-9a-f]{7,40})$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const EXCLUDED_PATH = 'src/diagrams/components/graph/';

const errors = [];
const fail = (message) => errors.push(message);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));

function parseRoadmap() {
  const rows = [];
  for (const line of read(`${SPEC}/roadmap.md`).split('\n')) {
    const m = /^\|\s*(\d+)\s*\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|(.*)\|$/.exec(
      line
    );
    if (!m) continue;
    rows.push({
      index: Number(m[1]),
      entry: m[2].trim(),
      cls: m[3].trim().replace(/`/g, ''),
      tag: m[4].trim().replace(/`/g, ''),
      added: (m[5].match(/\d{4}-\d{2}-\d{2}/) || [''])[0],
      status: m[6].trim(),
      spec: m[7].trim(),
      notes: m[8].trim(),
    });
  }
  return rows;
}

function parseInventory() {
  const lines = read(`${SPEC}/evidence/inventory.tsv`).trim().split('\n');
  const header = lines.shift().split('\t');
  return lines.map((line) => {
    const cells = line.split('\t');
    const row = {};
    header.forEach((key, i) => (row[key] = cells[i] ?? ''));
    return row;
  });
}

function ownText(row) {
  const base = row.path.replace(/\.component\.ts$/, '');
  return [
    row.path,
    `${base}.component.html`,
    `${base}.component.scss`,
    path.join(path.dirname(row.path), 'theme.ts'),
  ]
    .filter((p) => exists(p))
    .map((p) => read(p))
    .join('\n');
}

function findStory(row) {
  const dir = 'src/stories';
  const stack = [dir];
  const matches = [];
  const dark = (text) =>
    /name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(text) || text.includes('DarkMode');
  while (stack.length) {
    const current = stack.pop();
    for (const name of fs.readdirSync(path.join(ROOT, current))) {
      const p = path.join(current, name);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) stack.push(p);
      else if (name.endsWith('.stories.ts')) {
        const text = read(p);
        if (text.includes(row.cls) || text.includes(row.tag)) matches.push({ path: p, text });
      }
    }
  }
  return matches.find((m) => dark(m.text)) ?? matches[0] ?? null;
}

function checkPorted(row) {
  const base = row.path.replace(/\.component\.ts$/, '');
  const required = [
    row.path,
    `${base}.component.html`,
    `${base}.component.scss`,
    path.join(path.dirname(row.path), 'theme.ts'),
    `${base}.component.spec.ts`,
  ];
  for (const p of required) if (!exists(p)) fail(`ported row ${row.idx} (${row.tag}) lacks ${p}`);
  const folderReadme = path.join(path.dirname(row.path), 'README.md');
  const entryReadme = path.join(row.path.split('/').slice(0, 2).join('/'), 'README.md');
  const readmeText = exists(folderReadme)
    ? read(folderReadme)
    : exists(entryReadme)
      ? read(entryReadme)
      : '';
  if (!readmeText || !(readmeText.includes(row.cls) || readmeText.includes(row.tag)))
    fail(`ported row ${row.idx} (${row.tag}) has no README documenting it`);
  const story = findStory(row);
  if (!story) fail(`ported row ${row.idx} (${row.tag}) has no story`);
  else if (
    !/name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(story.text) &&
    !story.text.includes('DarkMode')
  )
    fail(`ported row ${row.idx} (${row.tag}) story has no dark-mode entry`);
  const text = ownText(row);
  if (!text.includes('@Dynamic')) fail(`ported row ${row.idx} (${row.tag}) lacks @Dynamic()`);
  if (!text.includes('OnPush')) fail(`ported row ${row.idx} (${row.tag}) lacks OnPush`);
  if (!text.includes('implements IDecafComponent') && !/extends Dcf\w*Directive/.test(text))
    fail(`ported row ${row.idx} (${row.tag}) lacks IDecafComponent/base`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
    fail(`ported row ${row.idx} (${row.tag}) imports src/lib relatively`);
  const hexes = [...text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
    .map((m) => m[0])
    .filter((h) => !['#fff', '#ffffff', '#000', '#000000'].includes(h.toLowerCase()));
  if (hexes.length)
    fail(
      `ported row ${row.idx} (${row.tag}) carries off-palette hex ${[...new Set(hexes)].join(',')}`
    );
}

function checkChosenContract() {
  for (const chosen of CHOSEN) {
    const file = `${chosen.folder}/${chosen.base}.component.ts`;
    if (exists(chosen.old))
      fail(`contract: ${chosen.tag} still sits at the flat path ${chosen.old}`);
    if (!exists(file)) {
      fail(`contract: ${chosen.tag} lacks ${file}`);
      continue;
    }
    const base = file.replace(/\.component\.ts$/, '');
    for (const p of [
      `${base}.component.html`,
      `${base}.component.scss`,
      path.join(chosen.folder, 'theme.ts'),
      `${base}.component.spec.ts`,
      path.join(chosen.folder, 'README.md'),
    ])
      if (!exists(p)) fail(`contract: ${chosen.tag} lacks ${p}`);
    if (exists(path.join(chosen.folder, 'README.md'))) {
      const readme = read(path.join(chosen.folder, 'README.md'));
      if (!/Consumer API/i.test(readme))
        fail(`contract: ${chosen.tag} README has no Consumer API section`);
      if (!/Gotchas/i.test(readme)) fail(`contract: ${chosen.tag} README has no Gotchas section`);
    }
    const text = read(file);
    if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
      fail(`contract: ${chosen.tag} keeps an inline template or styles`);
    if (!text.includes('@Dynamic')) fail(`contract: ${chosen.tag} lacks @Dynamic()`);
    if (!text.includes('OnPush')) fail(`contract: ${chosen.tag} lacks OnPush`);
    if (!text.includes('implements IDecafComponent') && !/extends Dcf\w*Directive/.test(text))
      fail(`contract: ${chosen.tag} lacks IDecafComponent/base`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${chosen.tag} imports src/lib relatively`);
    const story = findStory({ cls: chosen.cls, tag: chosen.tag });
    if (!story) fail(`contract: ${chosen.tag} has no story`);
    else if (
      !/name:\s*['"](Dark mode|Dark Mode|Dark)['"]/.test(story.text) &&
      !story.text.includes('DarkMode')
    )
      fail(`contract: ${chosen.tag} story has no dark-mode entry`);
    const own = [text];
    for (const p of [
      `${base}.component.html`,
      `${base}.component.scss`,
      path.join(chosen.folder, 'theme.ts'),
    ])
      if (exists(p)) own.push(read(p));
    const hexes = [...own.join('\n').matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
      .map((m) => m[0])
      .filter((h) => !['#fff', '#ffffff', '#000', '#000000'].includes(h.toLowerCase()));
    if (hexes.length)
      fail(`contract: ${chosen.tag} carries off-palette hex ${[...new Set(hexes)].join(',')}`);
  }
  const entryReadme = 'src/harness-ui/README.md';
  if (!exists(entryReadme)) fail(`contract: ${entryReadme} is missing`);
  else {
    const text = read(entryReadme);
    if (!text.includes('theme.ts') || !/inline/i.test(text))
      fail(
        `contract: ${entryReadme} does not state the theme.ts conversion and the remaining inline-style parity`
      );
  }
}

function main() {
  const roadmap = parseRoadmap();
  const inventory = parseInventory();
  if (roadmap.length !== 173) fail(`roadmap has ${roadmap.length} rows, expected 173`);
  if (inventory.length !== 173) fail(`inventory has ${inventory.length} rows, expected 173`);
  roadmap.forEach((row, i) => {
    if (row.index !== i + 1) fail(`roadmap row ${i + 1} has index ${row.index}`);
    if (!STATUS.test(row.status))
      fail(`roadmap row ${row.index} has invalid status '${row.status}'`);
    if (!DATE.test(row.added)) fail(`roadmap row ${row.index} has no ISO addition date`);
    if (i && roadmap[i - 1].added < row.added)
      fail(`roadmap row ${row.index} is newer than the row above it`);
    const inv = inventory.find((r) => Number(r.idx) === row.index);
    if (!inv) fail(`roadmap row ${row.index} has no inventory row`);
    else {
      if (inv.tag !== row.tag)
        fail(`roadmap row ${row.index} tag ${row.tag} != inventory ${inv.tag}`);
      if (inv.status !== row.status)
        fail(`roadmap row ${row.index} status ${row.status} != inventory ${inv.status}`);
      if (inv.cls !== row.cls)
        fail(`roadmap row ${row.index} class ${row.cls} != inventory ${inv.cls}`);
      if (row.status === 'ported') checkPorted(inv);
      if (row.status === 'excluded' && !inv.path.startsWith(EXCLUDED_PATH))
        fail(`roadmap row ${row.index} is excluded but ${inv.path} is not the graph editor`);
      if (inv.path.startsWith(EXCLUDED_PATH) && row.status !== 'excluded')
        fail(`roadmap row ${row.index} (${inv.path}) is the graph editor and must be excluded`);
    }
  });
  for (const chosen of CHOSEN) {
    const row = roadmap.find((r) => r.index === chosen.index);
    if (!row) fail(`roadmap has no row ${chosen.index}`);
    else {
      if (row.tag !== chosen.tag)
        fail(`roadmap row ${chosen.index} is ${row.tag}, expected ${chosen.tag}`);
      if (row.status !== 'in spec entry-component-contract-port' && !row.status.startsWith('done '))
        fail(`roadmap row ${chosen.index} status is '${row.status}'`);
    }
  }
  if (process.argv.includes('--contract')) checkChosenContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-roadmap: ${errors.length} error(s)`);
    process.exit(1);
  }
  const count = (status) => roadmap.filter((r) => r.status.split(' ')[0] === status).length;
  console.log(
    `check-roadmap: ${roadmap.length} rows, ${count('ported')} ported, ${count('pending')} pending, ` +
      `${count('done')} done, ${count('in')} in spec, ${count('excluded')} excluded` +
      `${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
