#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-test-bench-inspector/check-harness-test-bench-inspector-contract
 * @description Mechanical gate for the harness-ui test bench and block inspector contract slice
 * (rows 78 and 79) and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 78 and 79 are assigned to this spec in both the
 * shared roadmap and its inventory, and that row 80 stays outside the spec. `--contract` validates
 * that `HarnessAgentTestBench` and `HarnessBlockInspector` satisfy the component contract, that
 * their consumers no longer select the old BEM classes, and that both stories keep a dark-mode
 * entry; it is expected to fail before the implementation and to pass at the reviewed HEAD. No
 * screenshot is produced or inspected (`POLICY.md`, 2026-12-16); a story with its closing dark-mode
 * entry is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-test-bench-inspector';
const STATUS = `in spec ${SPEC}`;
const STUDIO = 'src/harness-ui/studio';
const WORKFLOW = 'src/harness-ui/workflow';
const LIBRARY_FLAT = `${STUDIO}/harness-agent-library.component.ts`;
const LIBRARY_MOVED = `${STUDIO}/harness-agent-library/harness-agent-library.component.ts`;

const CHOSEN = [
  {
    row: 78,
    cls: 'HarnessAgentTestBench',
    tag: 'ngx-decaf-harness-agent-test-bench',
    old: `${STUDIO}/harness-agent-test-bench.component.ts`,
    folder: `${STUDIO}/harness-agent-test-bench`,
    base: 'harness-agent-test-bench',
    themeInterface: 'IHarnessAgentTestBenchTheme',
    themeConst: 'harnessAgentTestBenchTheme',
    slots: [
      'root', 'head', 'title', 'pill', 'body', 'bubble', 'bubbleSys', 'bubbleUser', 'bubbleAgent',
      'error', 'meta', 'foot', 'input', 'button',
    ],
    members: ['agent', 'busy', 'error', 'result', 'run'],
    testids: [
      'agent-test-result', 'agent-test-output', 'agent-test-meta', 'agent-test-input',
      'agent-test-run', 'agent-test-error',
    ],
    i18nKeys: [
      'harness.studio.test.title', 'harness.studio.test.dryRun', 'harness.studio.test.sample',
      'harness.studio.test.placeholder', 'harness.studio.test.run',
    ],
    htmlRoles: ['role="alert"', 'aria-label'],
    specHooks: [
      `from './theme'`,
      'NgxMediaService',
      'harnessAgentTestBenchTheme',
      '../../testing/harness-ui-testing',
    ],
    staleSpecHook: `from '../testing/`,
    typeImport: '../../api/',
    staleTypeImport: `from '../api/`,
    importers: [
      {
        path: 'src/harness-ui/public-api.ts',
        expected: `from './studio/harness-agent-test-bench/harness-agent-test-bench.component'`,
        stale: `from './studio/harness-agent-test-bench.component'`,
      },
    ],
    // The library hosts the bench. Rows 76-77 move the library into its own folder; until that
    // lands the flat library imports the bench with `./`, afterwards with `../`. Either way the
    // import must point at the moved bench folder.
    libraryImporter: true,
    // Files whose old BEM selectors must be gone: the moved spec and the bench story play.
    staleSelectors: [
      `${STUDIO}/harness-agent-test-bench/harness-agent-test-bench.component.spec.ts`,
      'src/stories/harness-ui/harness-agent-test-bench.stories.ts',
    ],
    staleSelector: 'harness-test-bench__',
    entryReadmeName: 'HarnessAgentTestBench',
  },
  {
    row: 79,
    cls: 'HarnessBlockInspector',
    tag: 'ngx-decaf-harness-block-inspector',
    old: `${WORKFLOW}/harness-block-inspector.component.ts`,
    folder: `${WORKFLOW}/harness-block-inspector`,
    base: 'harness-block-inspector',
    themeInterface: 'IHarnessBlockInspectorTheme',
    themeConst: 'harnessBlockInspectorTheme',
    slots: [
      'root', 'title', 'empty', 'field', 'kind', 'id', 'input', 'label', 'routes', 'route',
      'routeLabel', 'routeValue', 'routeCode', 'exec', 'execLegend', 'execInput', 'remove',
    ],
    members: [
      'block', 'agents', 'change', 'remove', 'routing', 'exec', 'patch', 'patchConfig',
      'patchTools', 'patchOptions',
    ],
    testids: [
      'inspector-title', 'inspector-empty', 'inspector-kind', 'inspector-id',
      'inspector-label-input', 'inspector-prompt-input', 'inspector-model-input', 'inspector-routes',
      'inspector-route-block', 'inspector-route-cheap', 'inspector-route-fallback',
      'inspector-route-agent', 'inspector-exec', 'inspector-exec-max-out', 'inspector-exec-exit',
      'inspector-exec-cap', 'inspector-exec-tools', 'inspector-exec-runner',
      'inspector-exec-persona', 'inspector-agent-select', 'inspector-command-input',
      'inspector-condition-input', 'inspector-options-input', 'inspector-message-input',
      'inspector-remove',
    ],
    i18nKeys: [
      'harness.workflow.inspector.title', 'harness.workflow.inspector.empty',
      'harness.workflow.inspector.label', 'harness.workflow.inspector.prompt',
      'harness.workflow.inspector.model', 'harness.workflow.inspector.routing.label',
      'harness.workflow.inspector.routing.block', 'harness.workflow.inspector.routing.cheap',
      'harness.workflow.inspector.routing.fallback', 'harness.workflow.inspector.routing.agent',
      'harness.workflow.inspector.exec.label', 'harness.workflow.inspector.exec.maxOut',
      'harness.workflow.inspector.exec.exit', 'harness.workflow.inspector.exec.cap',
      'harness.workflow.inspector.exec.tools', 'harness.workflow.inspector.exec.runner',
      'harness.workflow.inspector.exec.persona', 'harness.workflow.inspector.agent',
      'harness.workflow.inspector.pickAgent', 'harness.workflow.inspector.command',
      'harness.workflow.inspector.condition', 'harness.workflow.inspector.options',
      'harness.workflow.inspector.message', 'harness.workflow.inspector.remove',
    ],
    htmlRoles: ['role="status"', 'aria-label'],
    specHooks: [
      `from './theme'`,
      'NgxMediaService',
      'harnessBlockInspectorTheme',
      '../../testing/harness-ui-testing',
    ],
    staleSpecHook: `from '../testing/`,
    typeImport: '../../api/',
    staleTypeImport: `from '../api/`,
    importers: [
      {
        path: 'src/harness-ui/public-api.ts',
        expected: `from './workflow/harness-block-inspector/harness-block-inspector.component'`,
        stale: `from './workflow/harness-block-inspector.component'`,
      },
      {
        path: `${WORKFLOW}/harness-workflow-canvas.component.ts`,
        expected: `from './harness-block-inspector/harness-block-inspector.component'`,
        stale: `from './harness-block-inspector.component'`,
      },
    ],
    // The moved spec, the canvas component spec, the canvas story plays and the app page spec
    // select the old BEM classes today; they must use the new testids at the reviewed HEAD.
    staleSelectors: [
      `${WORKFLOW}/harness-block-inspector/harness-block-inspector.component.spec.ts`,
      `${WORKFLOW}/harness-workflow-canvas.component.spec.ts`,
      'src/stories/harness-ui/harness-workflow-canvas.stories.ts',
      'src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts',
    ],
    staleSelector: 'harness-inspector__',
    consumerHooks: [
      {
        path: `${WORKFLOW}/harness-workflow-canvas.component.spec.ts`,
        hooks: ['[data-testid="inspector-remove"]', '[data-testid="inspector-id"]'],
      },
      {
        path: 'src/stories/harness-ui/harness-workflow-canvas.stories.ts',
        hooks: ['[data-testid="inspector-kind"]'],
      },
      {
        path: 'src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts',
        hooks: ['[data-testid="inspector-kind"]'],
      },
    ],
    entryReadmeName: 'HarnessBlockInspector',
  },
];
const NEXT_ROW = 80;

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
  return [...new Set([...hexes, ...functional, ...mixes])];
}

function checkLibraryImporter(chosen) {
  const candidates = [LIBRARY_FLAT, LIBRARY_MOVED].filter((p) => exists(p));
  if (!candidates.length) {
    fail(`contract: neither ${LIBRARY_FLAT} nor ${LIBRARY_MOVED} exists (rows 76-77 state)`);
    return;
  }
  const source = read(candidates[0]);
  if (!source.includes('/harness-agent-test-bench/harness-agent-test-bench.component'))
    fail(`contract: ${candidates[0]} does not import the bench from its folder path`);
  if (
    source.includes(`from './harness-agent-test-bench.component'`) ||
    source.includes(`from '../harness-agent-test-bench.component'`)
  )
    fail(`contract: ${candidates[0]} still imports the bench from the flat path`);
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
  const neighbour = parseRoadmapRow(NEXT_ROW);
  if (!neighbour) {
    fail(`roadmap has no row ${NEXT_ROW} (the next row must stay outside this spec)`);
  } else if (neighbour.status.includes(SPEC) || neighbour.spec === SPEC) {
    fail(`roadmap row ${NEXT_ROW} is assigned to this spec; it must stay outside it`);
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
      if (!/data-testid/i.test(text))
        fail(`contract: ${chosen.cls} README does not document the data-testid contract`);
    }

    const text = read(file);
    if (/template\s*:\s*`/.test(text) || /styles\s*:\s*\[/.test(text))
      fail(`contract: ${chosen.cls} keeps an inline template or styles`);
    if (/host\s*:\s*\{/.test(text))
      fail(`contract: ${chosen.cls} keeps host class metadata; bind classes in the template`);
    if (!text.includes('templateUrl')) fail(`contract: ${chosen.cls} lacks templateUrl`);
    if (!text.includes('styleUrl')) fail(`contract: ${chosen.cls} lacks styleUrl`);
    if (!text.includes('@Dynamic')) fail(`contract: ${chosen.cls} lacks @Dynamic()`);
    if (!text.includes('implements IDecafComponent') && !/extends Dcf\w*Directive/.test(text))
      fail(`contract: ${chosen.cls} lacks IDecafComponent/base`);
    if (!text.includes('ChangeDetectionStrategy.OnPush'))
      fail(`contract: ${chosen.cls} lost its existing OnPush strategy`);
    if (/from\s+['"](?:\.\.\/)+lib\//.test(text) || /from\s+['"]src\/lib\//.test(text))
      fail(`contract: ${chosen.cls} imports src/lib relatively`);
    if (!text.includes(chosen.tag)) fail(`contract: ${chosen.cls} lost its selector`);
    if (!text.includes('enableDarkMode'))
      fail(`contract: ${chosen.cls} lacks the enableDarkMode input`);
    if (!text.includes('elementClass')) fail(`contract: ${chosen.cls} lacks the elementClass member`);
    if (chosen.typeImport && !text.includes(chosen.typeImport))
      fail(`contract: ${chosen.cls} does not import from ${chosen.typeImport}`);
    if (chosen.staleTypeImport && text.includes(chosen.staleTypeImport))
      fail(`contract: ${chosen.cls} still imports from the flat sibling path`);
    for (const member of chosen.members)
      if (!text.includes(member)) fail(`contract: ${chosen.cls} lost the '${member}' member`);

    for (const importer of chosen.importers) {
      if (!exists(importer.path)) {
        fail(`contract: importer ${importer.path} is missing`);
        continue;
      }
      const source = read(importer.path);
      if (!source.includes(importer.expected))
        fail(`contract: ${importer.path} does not import ${chosen.cls} from its folder path`);
      if (source.includes(importer.stale))
        fail(`contract: ${importer.path} still imports ${chosen.cls} from the flat path`);
    }
    if (chosen.libraryImporter) checkLibraryImporter(chosen);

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
    }

    const own = [text];
    for (const p of [`${base}.component.html`, `${base}.component.scss`, theme])
      if (exists(p)) own.push(read(p));
    const ownText = own.join('\n');
    const literals = offPalette(ownText);
    if (literals.length)
      fail(`contract: ${chosen.cls} carries off-palette colour ${literals.join(',')}`);
    if (ownText.includes('--dcf-alias-'))
      fail(`contract: ${chosen.cls} keeps an alias-variable fallback`);

    const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
    if (!html.includes('elementClass()'))
      fail(`contract: ${chosen.cls} template does not bind elementClass()`);
    if (!html.includes('theme.'))
      fail(`contract: ${chosen.cls} template does not bind theme slots`);
    if (html.includes(`class="${chosen.base}__`))
      fail(`contract: ${chosen.cls} template keeps old literal component classes`);
    for (const expression of chosen.testids)
      if (!html.includes(expression))
        fail(`contract: ${chosen.cls} lost the '${expression}' data-testid hook`);
    for (const attribute of ['aria-label'])
      if (!html.includes(attribute))
        fail(`contract: ${chosen.cls} lost its ${attribute} attribute`);
    for (const role of chosen.htmlRoles)
      if (!html.includes(role)) fail(`contract: ${chosen.cls} lost '${role}'`);
    for (const key of chosen.i18nKeys)
      if (!html.includes(key)) fail(`contract: ${chosen.cls} lost the '${key}' translation key`);

    const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
    if (scss && !scss.includes(':host'))
      fail(`contract: ${chosen.cls} host stylesheet has no :host rule`);
    if (scss.includes(`.${chosen.base}__`))
      fail(`contract: ${chosen.cls} host stylesheet keeps the old component rules`);
    if (scss.includes('color-mix'))
      fail(`contract: ${chosen.cls} host stylesheet keeps a color-mix literal`);

    const specPath = `${chosen.folder}/${chosen.base}.component.spec.ts`;
    for (const hook of chosen.specHooks ?? []) {
      if (!exists(specPath)) fail(`contract: ${chosen.cls} spec is missing ${specPath}`);
      else if (!read(specPath).includes(hook))
        fail(`contract: ${base}.component.spec.ts lacks '${hook}'`);
    }
    if (exists(specPath) && chosen.staleSpecHook && read(specPath).includes(chosen.staleSpecHook)) {
      fail(`contract: ${base}.component.spec.ts still imports the testing helpers from the flat path`);
    }

    for (const stale of chosen.staleSelectors ?? []) {
      if (!exists(stale)) {
        fail(`contract: consumer file ${stale} is missing`);
        continue;
      }
      if (read(stale).includes(chosen.staleSelector))
        fail(`contract: ${stale} still selects the old '${chosen.staleSelector}' classes`);
    }
    for (const consumer of chosen.consumerHooks ?? []) {
      if (!exists(consumer.path)) {
        fail(`contract: consumer file ${consumer.path} is missing`);
        continue;
      }
      const source = read(consumer.path);
      for (const hook of consumer.hooks)
        if (!source.includes(hook))
          fail(`contract: ${consumer.path} does not select '${hook}'`);
    }

    const story = findStory(chosen);
    if (!story) fail(`contract: ${chosen.cls} has no story`);
    else if (!dark(story.text)) fail(`contract: ${chosen.cls} story has no dark-mode entry`);
    if (!exists(`${story?.path?.replace(/\.stories\.ts$/, '')}.stories.spec.ts`) && story)
      fail(`contract: ${chosen.cls} story has no story spec`);
  }

  const entryReadme = 'src/harness-ui/README.md';
  if (!exists(entryReadme)) {
    fail(`contract: ${entryReadme} is missing`);
  } else {
    const text = read(entryReadme);
    for (const chosen of CHOSEN)
      if (!text.includes(chosen.entryReadmeName))
        fail(`contract: ${entryReadme} does not name ${chosen.entryReadmeName}`);
    if (!/inline/i.test(text))
      fail(`contract: ${entryReadme} no longer states the remaining inline-style parity`);
  }
}

function main() {
  checkRoadmapState();
  if (process.argv.includes('--contract')) checkContract();
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-harness-test-bench-inspector-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
