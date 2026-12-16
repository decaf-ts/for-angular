#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract
 * @description Mechanical gate for the harness-ui scoped credentials and integrations contract slice
 * and its shared-roadmap state. Run from the repository root.
 * @summary Default mode validates that roadmap rows 11 and 12 are assigned to this spec in both the
 * shared roadmap and its inventory, and that row 13 stays outside the spec. `--contract` validates
 * that `HarnessScopedCredentialsComponent` and `HarnessScopedIntegrationsComponent` satisfy the
 * component contract; it is expected to fail before the implementation and to pass at the reviewed
 * HEAD. No screenshot is produced or inspected (`POLICY.md`, 2026-12-16); a story with its closing
 * dark-mode entry is the visual contract.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = 'workdocs/ai/specs/features/entry-component-contract-port-program';
const SPEC = 'entry-component-contract-port-scoped-credentials-integrations';
const STATUS = `in spec ${SPEC}`;
const CHOSEN = [
  {
    row: 11,
    cls: 'HarnessScopedCredentialsComponent',
    tag: 'ngx-decaf-harness-scoped-credentials',
    old: 'src/harness-ui/projects/harness-scoped-credentials.component.ts',
    folder: 'src/harness-ui/projects/harness-scoped-credentials',
    base: 'harness-scoped-credentials',
    themeInterface: 'IHarnessScopedCredentialsTheme',
    themeConst: 'harnessScopedCredentialsTheme',
    slots: [
      'root',
      'head',
      'title',
      'subtitle',
      'button',
      'link',
      'form',
      'field',
      'input',
      'formActions',
      'state',
      'error',
      'list',
      'row',
      'rowMain',
      'key',
      'provider',
      'source',
      'sourceTone',
      'rowMeta',
      'inherited',
      'label',
      'rowActions',
      'confirm',
      'confirmText',
      'mono',
    ],
    maps: { sourceTone: ['project', 'workspace', 'organization', 'unresolved'] },
    testids: [
      'credentials-section',
      'credential-add',
      'credential-key-input',
      'credential-secretref-input',
      'credential-provider-input',
      'credential-description-input',
      'credential-form-error',
      'credential-save',
      'credential-cancel',
      'credentials-empty',
      'credential-row-',
      'credential-effective-',
      'credential-runtime-',
      'credential-remove-confirm-',
      'credential-remove-confirm-button-',
      'credential-remove-cancel-',
      'credential-remove-',
      'credential-override-',
      'credential-bind-',
      'credential-form',
    ],
    specHooks: [
      { path: 'harness-scoped-credentials.component.spec.ts', needle: `from './theme'` },
      { path: 'harness-scoped-credentials.component.spec.ts', needle: 'sourceTone' },
      { path: 'harness-scoped-credentials.component.spec.ts', needle: 'NgxMediaService' },
    ],
    importers: [
      {
        path: 'src/harness-ui/public-api.ts',
        expected: `from './projects/harness-scoped-credentials/harness-scoped-credentials.component'`,
        stale: `from './projects/harness-scoped-credentials.component'`,
      },
      {
        path: 'src/harness-ui/projects/harness-project-settings/harness-project-settings.component.ts',
        expected: `from '../harness-scoped-credentials/harness-scoped-credentials.component'`,
        stale: `from './harness-scoped-credentials/harness-scoped-credentials.component'`,
      },
      {
        path: 'src/harness-ui/integrations/harness-integrations.page.ts',
        expected: `from '../projects/harness-scoped-credentials/harness-scoped-credentials.component'`,
        stale: `from '../projects/harness-scoped-credentials.component'`,
      },
      {
        path: 'src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.ts',
        expected: `from '../../projects/harness-scoped-credentials/harness-scoped-credentials.component'`,
        stale: `from '../projects/harness-scoped-credentials/harness-scoped-credentials.component'`,
      },
      {
        path: 'src/app/pages/harness/projects/projects.page.ts',
        expected: `from '../../../../harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component'`,
        stale: `from '../../../../harness-ui/projects/harness-scoped-credentials.component'`,
      },
      {
        path: 'src/app/pages/harness/projects/projects.page.spec.ts',
        expected: `from '../../../../harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component'`,
        stale: `from '../../../../harness-ui/projects/harness-scoped-credentials.component'`,
      },
    ],
    entryReadmeName: 'HarnessScopedCredentials',
  },
  {
    row: 12,
    cls: 'HarnessScopedIntegrationsComponent',
    tag: 'ngx-decaf-harness-scoped-integrations',
    old: 'src/harness-ui/projects/harness-scoped-integrations.component.ts',
    folder: 'src/harness-ui/projects/harness-scoped-integrations',
    base: 'harness-scoped-integrations',
    themeInterface: 'IHarnessScopedIntegrationsTheme',
    themeConst: 'harnessScopedIntegrationsTheme',
    slots: [
      'root',
      'head',
      'title',
      'subtitle',
      'button',
      'link',
      'form',
      'field',
      'input',
      'toggle',
      'formActions',
      'state',
      'error',
      'list',
      'row',
      'rowMain',
      'provider',
      'desc',
      'source',
      'sourceTone',
      'rowMeta',
      'inherited',
      'label',
      'rowActions',
      'confirm',
      'confirmText',
      'mono',
    ],
    maps: { sourceTone: ['project', 'workspace', 'organization', 'unresolved'] },
    testids: [
      'integrations-bindings-section',
      'integration-binding-add',
      'integration-binding-provider',
      'integration-binding-credential',
      'integration-binding-description',
      'integration-binding-enabled',
      'integration-binding-error',
      'integration-binding-save',
      'integration-binding-cancel',
      'integrations-bindings-empty',
      'integration-binding-row-',
      'integration-binding-effective-',
      'integration-binding-credential-',
      'integration-binding-remove-confirm-',
      'integration-binding-remove-confirm-button-',
      'integration-binding-remove-cancel-',
      'integration-binding-remove-',
      'integration-binding-override-',
      'integration-binding-form',
    ],
    specHooks: [
      { path: 'harness-scoped-integrations.component.spec.ts', needle: `from './theme'` },
      { path: 'harness-scoped-integrations.component.spec.ts', needle: 'sourceTone' },
      { path: 'harness-scoped-integrations.component.spec.ts', needle: 'NgxMediaService' },
    ],
    importers: [
      {
        path: 'src/harness-ui/public-api.ts',
        expected: `from './projects/harness-scoped-integrations/harness-scoped-integrations.component'`,
        stale: `from './projects/harness-scoped-integrations.component'`,
      },
      {
        path: 'src/harness-ui/projects/harness-project-settings/harness-project-settings.component.ts',
        expected: `from '../harness-scoped-integrations/harness-scoped-integrations.component'`,
        stale: `from './harness-scoped-integrations/harness-scoped-integrations.component'`,
      },
      {
        path: 'src/harness-ui/integrations/harness-integrations.page.ts',
        expected: `from '../projects/harness-scoped-integrations/harness-scoped-integrations.component'`,
        stale: `from '../projects/harness-scoped-integrations.component'`,
      },
      {
        path: 'src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.ts',
        expected: `from '../../projects/harness-scoped-integrations/harness-scoped-integrations.component'`,
        stale: `from '../projects/harness-scoped-integrations/harness-scoped-integrations.component'`,
      },
      {
        path: 'src/app/pages/harness/projects/projects.page.ts',
        expected: `from '../../../../harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component'`,
        stale: `from '../../../../harness-ui/projects/harness-scoped-integrations.component'`,
      },
      {
        path: 'src/app/pages/harness/projects/projects.page.spec.ts',
        expected: `from '../../../../harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component'`,
        stale: `from '../../../../harness-ui/projects/harness-scoped-integrations.component'`,
      },
    ],
    entryReadmeName: 'HarnessScopedIntegrations',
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
  const neighbour = parseRoadmapRow(13);
  if (!neighbour) {
    fail('roadmap has no row 13 (the next pending row must stay outside this spec)');
  } else if (neighbour.status.includes(SPEC) || neighbour.spec === SPEC) {
    fail(`roadmap row 13 is assigned to this spec; it must stay outside it`);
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
    if (!text.includes('elementClass'))
      fail(`contract: ${chosen.cls} lacks the elementClass member`);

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
      for (const [map, keys] of Object.entries(chosen.maps ?? {}))
        for (const key of keys)
          if (!new RegExp(`\\b${key}\\b`).test(themeText))
            fail(`contract: theme.ts lacks the '${key}' key of '${map}'`);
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
    for (const id of chosen.testids)
      if (!html.includes(id)) fail(`contract: ${chosen.cls} lost the '${id}' data-testid hook`);
    for (const attribute of ['data-source', 'data-scope-kind', 'aria-busy'])
      if (!html.includes(attribute))
        fail(`contract: ${chosen.cls} lost its ${attribute} attribute`);
    if (!html.includes('role="alert"'))
      fail(`contract: ${chosen.cls} lost the role="alert" error and confirm surfaces`);
    if (!html.includes('role="status"'))
      fail(`contract: ${chosen.cls} lost the role="status" empty state`);
    if (!html.includes('role="list"'))
      fail(`contract: ${chosen.cls} lost its role="list" collections`);
    if (chosen.base === 'harness-scoped-integrations' && !html.includes('datalist'))
      fail(`contract: ${chosen.cls} lost the provider datalist`);

    const scss = exists(`${base}.component.scss`) ? read(`${base}.component.scss`) : '';
    if (scss && !scss.includes(':host'))
      fail(`contract: ${chosen.cls} host stylesheet has no :host rule`);

    for (const hook of chosen.specHooks ?? []) {
      const specPath = `${chosen.folder}/${hook.path}`;
      if (!exists(specPath)) fail(`contract: ${chosen.cls} spec is missing ${specPath}`);
      else if (!read(specPath).includes(hook.needle))
        fail(`contract: ${hook.path} lacks '${hook.needle}'`);
    }

    const story = findStory(chosen);
    if (!story) fail(`contract: ${chosen.cls} has no story`);
    else if (!dark(story.text)) fail(`contract: ${chosen.cls} story has no dark-mode entry`);
  }

  const contrast = 'src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts';
  if (!exists(contrast)) {
    fail(`contract: ${contrast} is missing`);
  } else {
    const text = read(contrast);
    for (const needle of [
      'harness-scoped-credentials/theme.ts',
      'harness-scoped-integrations/theme.ts',
    ])
      if (!text.includes(needle))
        fail(`contract: ${contrast} does not read '${needle}'`);
  }

  const appPageSpec = 'src/app/pages/harness/integrations/integrations.page.spec.ts';
  if (!exists(appPageSpec)) {
    fail(`contract: ${appPageSpec} is missing`);
  } else {
    const text = read(appPageSpec);
    for (const needle of ['[data-testid="credential-form"]', '[data-testid="integration-binding-form"]'])
      if (!text.includes(needle))
        fail(`contract: ${appPageSpec} does not submit through ${needle}`);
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
    console.error(`\ncheck-scoped-credentials-integrations-contract: ${errors.length} error(s)`);
    process.exit(1);
  }
  console.log(
    `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec${process.argv.includes('--contract') ? ', contract green' : ''}`
  );
}

main();
