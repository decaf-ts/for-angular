#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/check-harness-agent-studio-contract
 * @description Mechanical gate for the harness-ui agent studio contract slice (editor and library)
 * and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 76 and 77 are assigned to this spec in both the
 * shared roadmap and its inventory, and that row 78 stays outside the spec. `--contract` validates
 * that `HarnessAgentEditor` and `HarnessAgentLibrary` satisfy the component contract; it is expected
 * to fail before the implementation and to pass at the reviewed HEAD. No screenshot is produced or
 * inspected (`POLICY.md`, 2026-12-16); a story with its closing dark-mode entry is the visual
 * contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-harness-agent-studio';
const STATUS = `in spec ${SPEC}`;
const STUDIO = 'src/harness-ui/studio';

const CHOSEN = [
  {
    row: 76,
    cls: 'HarnessAgentEditor',
    tag: 'ngx-decaf-harness-agent-editor',
    old: `${STUDIO}/harness-agent-editor.component.ts`,
    folder: `${STUDIO}/harness-agent-editor`,
    base: 'harness-agent-editor',
    themeInterface: 'IHarnessAgentEditorTheme',
    themeConst: 'harnessAgentEditorTheme',
    slots: [
      'root', 'header', 'avatar', 'heading', 'title', 'revision', 'spacer', 'pill', 'pillSuccess',
      'grid', 'panel', 'panelSpan', 'plabel', 'row', 'field', 'input', 'vars', 'var', 'kv',
      'kvValue', 'mono', 'toolList', 'toolRow', 'toolDot', 'toggle', 'muted', 'scope', 'scopeItem',
      'scopeItemActive', 'actions', 'button', 'buttonPrimary',
    ],
    members: [
      'agent', 'save', 'publish', 'name', 'description', 'persona', 'provider', 'model',
      'cheapModel', 'fallbackModel', 'tools', 'memory', 'handoff', 'initials', 'toolList',
      'setting', 'onSubmit',
    ],
    testids: [
      'agent-title', 'agent-revision', 'agent-name-input', 'agent-description-input',
      'agent-persona-input', 'agent-provider-input', 'agent-model-input',
      'agent-cheap-model-input', 'agent-fallback-model-input', 'agent-tools-input',
      'agent-memory-input', 'agent-handoff-input', 'agent-save', 'agent-publish',
    ],
    i18nKeys: [
      'harness.studio.editor.editTitle', 'harness.studio.editor.newTitle',
      'harness.studio.editor.published', 'harness.studio.editor.draft',
      'harness.studio.panel.identity', 'harness.studio.panel.persona', 'harness.studio.panel.model',
      'harness.studio.panel.tools', 'harness.studio.panel.memory', 'harness.studio.panel.handoff',
      'harness.studio.field.name', 'harness.studio.field.description', 'harness.studio.field.persona',
      'harness.studio.field.provider', 'harness.studio.field.model', 'harness.studio.field.cheapModel',
      'harness.studio.field.fallbackModel', 'harness.studio.field.tools', 'harness.studio.field.memory',
      'harness.studio.field.handoff', 'harness.studio.field.temperature',
      'harness.studio.field.maxTokens', 'harness.studio.field.costCap', 'harness.studio.tools.empty',
      'harness.studio.memory.none', 'harness.studio.memory.session', 'harness.studio.memory.project',
      'harness.studio.memory.cross', 'harness.studio.handoff.reviews', 'harness.studio.action.save',
      'harness.studio.action.publish',
    ],
    htmlRoles: ['role="list"', 'role="group"', 'aria-label', 'aria-hidden'],
    specHooks: [
      `from './theme'`,
      'NgxMediaService',
      'harnessAgentEditorTheme',
      '../../testing/harness-ui-testing',
    ],
    staleSpecHook: `from '../testing/`,
    typeImport: '../../api/types',
    staleTypeImport: `from '../api/`,
    importers: [
      {
        path: 'src/harness-ui/public-api.ts',
        expected: `from './studio/harness-agent-editor/harness-agent-editor.component'`,
        stale: `from './studio/harness-agent-editor.component'`,
      },
    ],
    entryReadmeName: 'HarnessAgentEditor',
  },
  {
    row: 77,
    cls: 'HarnessAgentLibrary',
    tag: 'ngx-decaf-harness-agent-library',
    old: `${STUDIO}/harness-agent-library.component.ts`,
    folder: `${STUDIO}/harness-agent-library`,
    base: 'harness-agent-library',
    themeInterface: 'IHarnessAgentLibraryTheme',
    themeConst: 'harnessAgentLibraryTheme',
    slots: [
      'root', 'header', 'headerActions', 'title', 'link', 'button', 'alert', 'status', 'studio',
      'list', 'listHead', 'listTitle', 'search', 'group', 'card', 'cardActive', 'avatar',
      'cardBody', 'cardName', 'cardRole', 'cardMeta', 'cardPublish', 'cardPublishDraft', 'empty',
      'listFoot', 'editor', 'bench', 'subtitle', 'versions', 'version',
    ],
    members: [
      'loading', 'error', 'message', 'agents', 'selected', 'versions', 'search', 'selectedId',
      'filteredAgents', 'onSearch', 'initials', 'ngOnInit', 'select', 'createNew', 'save', 'publish',
    ],
    testids: [
      'studio-agents-page', 'studio-hierarchy-link', 'studio-team-run-link', 'studio-agent-new',
      'studio-agent-search', 'studio-agent-row', 'studio-agent-status', 'studio-agent-versions',
      "'studio-agent-' + agent.id", "'studio-agent-publish-state-' + agent.id",
      "'studio-agent-version-' + version.revision",
    ],
    i18nKeys: [
      'harness.studio.title', 'harness.studio.hierarchy.list.title', 'harness.studio.agentic.title',
      'harness.studio.action.new', 'harness.studio.list.label', 'harness.studio.list.filter',
      'harness.studio.list.agents', 'harness.studio.list.empty', 'harness.studio.list.note',
      'harness.studio.editor.draft', 'harness.studio.versions.title',
    ],
    htmlRoles: ['role="alert"', 'role="status"', 'role="list"', 'aria-busy', 'aria-label'],
    htmlTags: ['ngx-decaf-harness-agent-editor', 'ngx-decaf-harness-agent-test-bench'],
    specHooks: [
      `from './theme'`,
      'NgxMediaService',
      'harnessAgentLibraryTheme',
      '../../testing/harness-ui-testing',
    ],
    staleSpecHook: `from '../testing/`,
    typeImport: '../../api/',
    staleTypeImport: `from '../api/`,
    importers: [
      {
        path: 'src/harness-ui/public-api.ts',
        expected: `from './studio/harness-agent-library/harness-agent-library.component'`,
        stale: `from './studio/harness-agent-library.component'`,
      },
      {
        path: `${STUDIO}/harness-agent-library/harness-agent-library.component.ts`,
        expected: `from '../harness-agent-editor/harness-agent-editor.component'`,
        stale: `from './harness-agent-editor.component'`,
      },
    ],
    entryReadmeName: 'HarnessAgentLibrary',
  },
];
const NEXT_ROW = 78;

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
    const literals = offPalette(own.join('\n'));
    if (literals.length)
      fail(`contract: ${chosen.cls} carries off-palette colour ${literals.join(',')}`);

    const html = exists(`${base}.component.html`) ? read(`${base}.component.html`) : '';
    if (!html.includes('elementClass()'))
      fail(`contract: ${chosen.cls} template does not bind elementClass()`);
    if (!html.includes('theme.'))
      fail(`contract: ${chosen.cls} template does not bind theme slots`);
    if (html.includes(`class="${chosen.base}__`) || html.includes(`class="harness-studio-agents`))
      fail(`contract: ${chosen.cls} template keeps old literal component classes`);
    for (const expression of chosen.testids)
      if (!html.includes(expression))
        fail(`contract: ${chosen.cls} lost the '${expression}' data-testid hook`);
    for (const attribute of ['aria-label'])
      if (!html.includes(attribute))
        fail(`contract: ${chosen.cls} lost its ${attribute} attribute`);
    for (const role of chosen.htmlRoles)
      if (!html.includes(role)) fail(`contract: ${chosen.cls} lost '${role}'`);
    for (const tag of chosen.htmlTags ?? [])
      if (!html.includes(tag)) fail(`contract: ${chosen.cls} lost the hosted <${tag}>`);
    for (const key of chosen.i18nKeys)
      if (!html.includes(key)) fail(`contract: ${chosen.cls} lost the '${key}' translation key`);

    const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
    if (scss && !scss.includes(':host'))
      fail(`contract: ${chosen.cls} host stylesheet has no :host rule`);
    if (scss.includes(`.${chosen.base}__`) || scss.includes('.harness-studio-agents'))
      fail(`contract: ${chosen.cls} host stylesheet keeps the old component rules`);
    if (scss.includes('color-mix'))
      fail(`contract: ${chosen.cls} host stylesheet keeps a color-mix literal`);

    for (const hook of chosen.specHooks ?? []) {
      const specPath = `${chosen.folder}/${chosen.base}.component.spec.ts`;
      if (!exists(specPath)) fail(`contract: ${chosen.cls} spec is missing ${specPath}`);
      else if (!read(specPath).includes(hook))
        fail(`contract: ${base}.component.spec.ts lacks '${hook}'`);
    }
    const specFile = `${chosen.folder}/${chosen.base}.component.spec.ts`;
    if (exists(specFile) && chosen.staleSpecHook && read(specFile).includes(chosen.staleSpecHook)) {
      fail(`contract: ${base}.component.spec.ts still imports the testing helpers from the flat path`);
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
    console.error(`\ncheck-harness-agent-studio-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-harness-agent-studio-contract: rows 76-77 assigned to this spec${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
