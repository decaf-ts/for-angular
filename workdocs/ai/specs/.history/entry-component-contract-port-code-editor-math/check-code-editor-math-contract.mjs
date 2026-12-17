#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-code-editor-math/check-code-editor-math-contract
 * @description Mechanical gate for the code-editor and math entry contract slice and its
 * shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 136 (math) and 161 (code-editor) are reserved
 * for this spec - the status is either the assignment
 * `in spec entry-component-contract-port-code-editor-math` (the orchestrator records it in the
 * checkout) or `pending` (a clean worktree born from the base commit, where the orchestrator folds
 * the assignment at close) - and that no other row names this spec. `--contract` validates that
 * `DcfCodeEditorComponent` and `DcfMathInputComponent` satisfy the component contract; it is
 * expected to fail before the implementation and to pass at the reviewed HEAD. No screenshot is
 * produced or inspected (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry is the
 * visual contract. The math input satisfies `IDecafComponent` through its `DcfInputFieldComponent`
 * base; the code editor implements it directly. `ChangeDetectionStrategy` is not audited beyond
 * keeping an existing one (POLICY 2026-12-16): the code editor declares `OnPush`, the math input
 * inherits the input-field strategy.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-code-editor-math';
const STATUS = `in spec ${SPEC}`;

const CHOSEN = [
  {
    row: 161,
    cls: 'DcfCodeEditorComponent',
    tag: 'ngx-decaf-code-editor',
    folder: 'src/code-editor/components/code-editor',
    base: 'code-editor',
    themeInterface: 'ICodeEditorTheme',
    themeConst: 'codeEditorTheme',
    themeMember: 'theme:',
    syntaxInterface: 'ICodeEditorSyntaxTokens',
    syntaxConst: 'codeEditorSyntaxTokens',
    syntaxClasses: ['text-primary-300', 'text-error-300', 'text-gray-400'],
    sourceColours: ['color.violet', 'color.coral', 'color.stone'],
    members: [
      'mode = model',
      'code = model',
      'placeholder = input',
      'ariaLabel = input',
      'className = input',
      'height = input',
      'minHeight = input',
      'uid = input',
      'locale = model',
      'refreshing = model',
      'handlers = model',
      'events = model',
      'enableDarkMode = input',
    ],
    specNeeds: ['text-primary-300', 'text-gray-400'],
    readmeNeeds: ['**/code-editor.component.spec.ts', 'code-editor.stories.spec.ts'],
    storyNeeds: ['CustomHeight', 'enterDarkMode', 'darkModeTemplate', 'getStoryMeta', 'play:'],
    storyTitle: 'Libraries/Code Editor',
    storySpec: 'src/stories/code-editor/code-editor.stories.spec.ts',
  },
  {
    row: 136,
    cls: 'DcfMathInputComponent',
    tag: 'ngx-decaf-math-input',
    folder: 'src/math/components/math-input',
    base: 'math-input',
    themeInterface: 'IMathInputTheme',
    themeConst: 'mathInputTheme',
    themeMember: 'get theme(',
    extendsBase: 'extends DcfInputFieldComponent',
    members: [
      'size = input',
      'override get elementClass',
      'override handleInput',
      'value',
      'placeholder',
      'disabled',
      'enableDarkMode',
    ],
    scssNeeds: [
      'var(--dcf-color-primary)',
      'var(--color-primary-shade)',
      'var(--color-primary-tint)',
      'var(--dcf-color-gray-5)',
      'var(--dcf-color-gray-4)',
    ],
    readmeNeeds: ['math-input.component.spec.ts', 'math-input.stories.spec.ts'],
    storyNeeds: ['Sizes', 'States', 'enterDarkMode', 'darkModeTemplate', 'getStoryMeta'],
    storyTitle: 'Libraries/Math/Math Input',
    storySpec: 'src/stories/math/math-input.stories.spec.ts',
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
  return [...new Set([...hexes, ...functional, ...legacyTokens])];
}

function checkRoadmapState() {
  const roadmap = parseRoadmap();
  const inventory = parseInventory();
  for (const chosen of CHOSEN) {
    const row = roadmap.find((r) => r.index === chosen.row);
    if (!row) {
      fail(`roadmap has no row ${chosen.row}`);
    } else {
      if (row.cls !== chosen.cls)
        fail(`roadmap row ${chosen.row} is ${row.cls}, expected ${chosen.cls}`);
      if (row.tag !== chosen.tag)
        fail(`roadmap row ${chosen.row} is ${row.tag}, expected ${chosen.tag}`);
      if (row.status !== STATUS && row.status !== 'pending')
        fail(`roadmap row ${chosen.row} status is '${row.status}', expected '${STATUS}' or 'pending'`);
      if (row.spec && row.spec !== SPEC)
        fail(`roadmap row ${chosen.row} spec is '${row.spec}', expected this spec or empty`);
    }
    const inv = inventory.find((r) => Number(r.idx) === chosen.row);
    if (!inv) {
      fail(`inventory has no row ${chosen.row}`);
    } else {
      if (inv.status !== STATUS && inv.status !== 'pending')
        fail(`inventory row ${chosen.row} status is '${inv.status}', expected '${STATUS}' or 'pending'`);
      if (inv.tag !== chosen.tag)
        fail(`inventory row ${chosen.row} tag is '${inv.tag}', expected ${chosen.tag}`);
      if (inv.cls !== chosen.cls)
        fail(`inventory row ${chosen.row} cls is '${inv.cls}', expected ${chosen.cls}`);
    }
  }
  const assigned = roadmap.filter((r) => r.spec === SPEC && !CHOSEN.some((c) => c.row === r.index));
  for (const row of assigned)
    fail(`roadmap row ${row.index} is assigned to this spec but is outside its two rows`);
}

function checkAllowlists() {
  const file = 'tests/package/bundle-isolation.spec.ts';
  if (!exists(file)) {
    fail(`contract: ${file} is missing; the optional-peer allowlists cannot be audited`);
    return;
  }
  const text = read(file);
  const codeEditor = /'\.\/code-editor':\s*\[([\s\S]*?)\]/.exec(text);
  if (!codeEditor) fail("contract: bundle-isolation lacks the './code-editor' FEATURE_SPECIFIERS entry");
  else
    for (const pkg of ['@codemirror/theme-one-dark', '@codemirror/view', 'codemirror'])
      if (!codeEditor[1].includes(pkg))
        fail(`contract: './code-editor' allowlist lost '${pkg}'`);
  const math = /'\.\/math':\s*\[([^\]]*)\]/.exec(text);
  if (!math) fail("contract: bundle-isolation lacks the './math' FEATURE_SPECIFIERS entry");
  else if (!math[1].includes('mathlive')) fail("contract: './math' allowlist lost 'mathlive'");
}

function checkContract() {
  for (const chosen of CHOSEN) {
    const file = `${chosen.folder}/${chosen.base}.component.ts`;
    if (!exists(file)) {
      fail(`contract: ${chosen.cls} has no ${file}`);
      continue;
    }
    const base = file.replace(/\.component\.ts$/, '');
    const html = `${base}.component.html`;
    const scss = `${base}.component.scss`;
    const spec = `${base}.component.spec.ts`;
    const theme = path.join(chosen.folder, 'theme.ts');
    const readme = path.join(chosen.folder, 'README.md');
    for (const p of [html, scss, theme, spec, readme])
      if (!exists(p)) fail(`contract: ${chosen.cls} lacks ${p}`);

    const text = read(file);
    if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
      fail(`contract: ${chosen.cls} keeps an inline template or styles`);
    if (/host\s*:\s*\{/.test(text))
      fail(`contract: ${chosen.cls} keeps host class metadata; bind classes in the template`);
    if (text.includes('styleUrls')) fail(`contract: ${chosen.cls} keeps styleUrls instead of styleUrl`);
    if (!text.includes('templateUrl:')) fail(`contract: ${chosen.cls} does not declare templateUrl`);
    if (!text.includes('styleUrl:')) fail(`contract: ${chosen.cls} does not declare styleUrl`);
    if (!text.includes('@Dynamic')) fail(`contract: ${chosen.cls} lacks @Dynamic()`);
    if (!/implements [^{]*\bIDecafComponent\b/.test(text) && !/extends Dcf\w*(?:Component|Directive)/.test(text))
      fail(`contract: ${chosen.cls} lacks IDecafComponent/base`);
    if (chosen.extendsBase && !text.includes(chosen.extendsBase))
      fail(`contract: ${chosen.cls} does not declare ${chosen.extendsBase}`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${chosen.cls} imports src/lib relatively`);
    if (!text.includes(chosen.tag)) fail(`contract: ${chosen.cls} lost its selector`);
    if (!text.includes(chosen.themeMember)) fail(`contract: ${chosen.cls} lacks its theme class map`);
    if (!text.includes('AngularEngineKeys.DARK_PALETTE_CLASS'))
      fail(`contract: ${chosen.cls} lacks the dark palette toggle`);
    if (!text.includes('untracked')) fail(`contract: ${chosen.cls} toggles the palette outside untracked`);
    for (const member of chosen.members)
      if (!text.includes(member)) fail(`contract: ${chosen.cls} lost the '${member}' member`);

    if (exists(readme)) {
      const readmeText = read(readme);
      for (const section of ['Consumer API', 'Gotchas', 'Testing'])
        if (!new RegExp(section, 'i').test(readmeText))
          fail(`contract: ${chosen.cls} README has no ${section} section`);
      for (const needle of chosen.readmeNeeds ?? [])
        if (!readmeText.includes(needle))
          fail(`contract: ${chosen.cls} README lacks '${needle}'`);
    }

    if (exists(theme)) {
      const themeText = read(theme);
      if (!themeText.includes(chosen.themeInterface)) fail(`contract: theme.ts lacks ${chosen.themeInterface}`);
      if (!themeText.includes(chosen.themeConst)) fail(`contract: theme.ts lacks ${chosen.themeConst}`);
      if (!themeText.includes('as const satisfies')) fail(`contract: theme.ts lacks 'as const satisfies'`);
      for (const doc of ['@interface', '@const', '@memberOf'])
        if (!themeText.includes(doc)) fail(`contract: theme.ts lacks the '${doc}' JSDoc tag`);
      if (chosen.syntaxInterface) {
        if (!themeText.includes(chosen.syntaxInterface))
          fail(`contract: theme.ts lacks ${chosen.syntaxInterface}`);
        if (!themeText.includes(chosen.syntaxConst)) fail(`contract: theme.ts lacks ${chosen.syntaxConst}`);
        for (const cls of chosen.syntaxClasses)
          if (!themeText.includes(cls)) fail(`contract: theme.ts lacks the '${cls}' palette class`);
      }
      for (const colour of chosen.sourceColours ?? [])
        if (!text.includes(colour)) fail(`contract: ${chosen.cls} does not key its syntax map through '${colour}'`);
    }

    if (chosen.row === 161 && text.includes('contrastSafeTokens'))
      fail(`contract: ${chosen.cls} keeps the contrastSafeTokens hex map`);
    if (chosen.row === 161 && exists(spec)) {
      const specText = read(spec);
      for (const needle of chosen.specNeeds)
        if (!specText.includes(needle)) fail(`contract: ${chosen.cls} spec does not prove '${needle}'`);
    }
    if (chosen.scssNeeds) {
      if (!exists(scss)) {
        fail(`contract: ${chosen.cls} has no stylesheet to audit`);
      } else {
        const scssText = read(scss);
        for (const needle of chosen.scssNeeds)
          if (!scssText.includes(needle)) fail(`contract: ${chosen.cls} stylesheet lacks '${needle}'`);
      }
    }

    const own = [file, html, scss, theme].filter((p) => exists(p)).map((p) => read(p));
    const found = offPalette(own.join('\n'));
    if (found.length) fail(`contract: ${chosen.cls} carries off-palette colour ${found.join(', ')}`);

    const story = findStory(chosen);
    if (!story) {
      fail(`contract: ${chosen.cls} has no story`);
    } else {
      for (const needle of chosen.storyNeeds)
        if (!story.text.includes(needle)) fail(`contract: ${chosen.cls} story lacks '${needle}'`);
      if (!story.text.includes(chosen.storyTitle))
        fail(`contract: ${chosen.cls} story title is not '${chosen.storyTitle}'`);
    }
    if (!exists(chosen.storySpec)) fail(`contract: ${chosen.cls} lacks ${chosen.storySpec}`);
    else {
      const storySpec = read(chosen.storySpec);
      for (const needle of [chosen.storyTitle, 'DarkMode'])
        if (!storySpec.includes(needle))
          fail(`contract: ${chosen.storySpec} lacks '${needle}'`);
    }
  }
  checkAllowlists();
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-code-editor-math-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-code-editor-math-contract: rows 136,161 reserved for this spec` +
      `${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
