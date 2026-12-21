/**
 * @module tests/package/bundle-isolation.spec
 * @summary Phase 2 bundle-wall: every packed secondary entry point imports only
 * its own feature peers plus root/core, and the root FESM stays feature-clean.
 */
import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import * as ts from 'typescript';

const PACKAGE_ROOT = process.cwd();
const DIST_LIB = path.join(PACKAGE_ROOT, 'dist', 'lib');
const DIST_LIB_PRESENT = fs.existsSync(DIST_LIB);
const DIST_LIB_MISSING_REASON = `dist/lib is missing at ${DIST_LIB}; run \`npm run build:lib\` before the package tests`;
const PACKAGE_SUITE = DIST_LIB_PRESENT ? describe : describe.skip;
const FESM_SCANNER_TITLE = DIST_LIB_PRESENT
  ? 'FESM import scanner'
  : `FESM import scanner (SKIPPED: ${DIST_LIB_MISSING_REASON})`;
const PACKED_ISOLATION_TITLE = DIST_LIB_PRESENT
  ? 'packed bundle isolation (Phase 2)'
  : `packed bundle isolation (Phase 2) (SKIPPED: ${DIST_LIB_MISSING_REASON})`;
if (!DIST_LIB_PRESENT) {
  console.warn(`[tests/package/bundle-isolation] SKIPPED: ${DIST_LIB_MISSING_REASON}`);
}

const CORE_SPECIFIERS = [
  '@angular/animations',
  '@angular/common',
  '@angular/common/http',
  '@angular/compiler',
  '@angular/core',
  '@angular/core/rxjs-interop',
  '@angular/forms',
  '@angular/platform-browser',
  '@angular/platform-browser-dynamic',
  '@angular/router',
  '@decaf-ts/core',
  '@decaf-ts/core/ram',
  '@decaf-ts/db-decorators',
  '@decaf-ts/decoration',
  '@decaf-ts/decorator-validation',
  '@decaf-ts/for-http',
  '@decaf-ts/injectable-decorators',
  '@decaf-ts/logging',
  '@decaf-ts/transactional-decorators',
  '@decaf-ts/ui-decorators',
  '@decaf-ts/styles',
  '@ionic/angular',
  '@ionic/angular/standalone',
  '@ionic/core',
  '@ngx-translate/core',
  '@ngx-translate/http-loader',
  'flatpickr',
  'flatpickr/dist/l10n/pt',
  'ionicons',
  'ionicons/icons',
  'reflect-metadata',
  'rxjs',
  'rxjs/operators',
  'tslib',
  'zone.js',
];

const FEATURE_SPECIFIERS: Record<string, string[]> = {
  '.': [],
  './agent': ['@decaf-ts/as-graph/shared', '@ai-sdk/angular'],
  './barcode': ['@bwip-js/browser'],
  './builders': ['gridstack'],
  './calendar': [],
  './charts': ['@cortex-js/compute-engine', 'apexcharts', 'echarts'],
  './code-editor': [
    '@codemirror/autocomplete',
    '@codemirror/commands',
    '@codemirror/lang-javascript',
    '@codemirror/language',
    '@codemirror/lint',
    '@codemirror/state',
    '@codemirror/theme-one-dark',
    '@codemirror/view',
    'codemirror',
  ],
  './cron': ['cronstrue', 'cronstrue/i18n'],
  './diagrams': ['@decaf-ts/as-graph/shared', 'ng-diagram'],
  './files': [],
  './gantt': ['@worktile/gantt', 'date-fns/locale'],
  './gen-ui': [
    'twitter-text/dist/configs.js',
    'twitter-text/dist/extractUrlsWithIndices.js',
    'twitter-text/dist/parseTweet.js',
  ],
  './harness-ui': [],
  './kanban': ['@angular/cdk/drag-drop'],
  './math': ['mathlive'],
  './primitives': [],
  './scrum': [],
  './slots': [],
  './storyboard': [],
  './terminal': ['@xterm/addon-fit', '@xterm/xterm'],
};

const CROSS_ENTRY_SPECIFIERS: Record<string, string[]> = {
  './agent': ['@decaf-ts/for-angular/code-editor', '@decaf-ts/for-angular/diagrams', '@decaf-ts/for-angular/gen-ui'],
  './files': ['@decaf-ts/for-angular/agent'],
  './gen-ui': ['@decaf-ts/for-angular/charts'],
  './harness-ui': ['@decaf-ts/for-angular/agent', '@decaf-ts/for-angular/kanban', '@decaf-ts/for-angular/terminal'],
  './scrum': ['@decaf-ts/for-angular/kanban'],
  './terminal': [],
};

const NON_SCRUM_FEATURE_DIRECTORIES = [
  'agent',
  'gantt',
  'builders',
  'calendar',
  'diagrams',
  'charts',
  'code-editor',
  'files',
  'gen-ui',
  'harness-ui',
  'math',
  'barcode',
  'cron',
  'primitives',
  'slots',
  'storyboard',
  'terminal',
];

const OPTIONAL_PEER_PACKAGES = [
  '@ai-sdk/angular',
  '@angular/cdk',
  '@bwip-js/browser',
  '@codemirror/autocomplete',
  '@codemirror/commands',
  '@codemirror/lang-javascript',
  '@codemirror/language',
  '@codemirror/lint',
  '@codemirror/state',
  '@codemirror/theme-one-dark',
  '@codemirror/view',
  '@decaf-ts/as-graph',
  '@worktile/gantt',
  '@xterm/addon-fit',
  '@xterm/xterm',
  'apexcharts',
  'codemirror',
  'gridstack',
  'html2canvas',
  'ng-diagram',
];

const ALL_FEATURE_SPECIFIERS = new Set(Object.values(FEATURE_SPECIFIERS).flat());

// External specifiers allowed for ONE entry only, beyond the core wall — kept
// out of FEATURE_SPECIFIERS so they never feed the FEATURE_PACKAGES root wall.
const ENTRY_EXTRA_ALLOWED: Record<string, string[]> = {
  './harness-ui': ['@decaf-ts/ui-decorators/plugin'],
};
const FEATURE_PACKAGES = new Set(
  [...ALL_FEATURE_SPECIFIERS].map((specifier) =>
    specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0]
  )
);

function externalSpecifiersOf(source: string): string[] {
  const specifiers = new Set<string>();
  const file = ts.createSourceFile('bundle.mjs', source, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
  function visit(node: ts.Node): void {
    const moduleSpecifier =
      ts.isImportDeclaration(node) || ts.isExportDeclaration(node)
        ? node.moduleSpecifier
        : ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword
          ? node.arguments[0]
          : undefined;
    if (moduleSpecifier && ts.isStringLiteralLike(moduleSpecifier)) {
      const specifier = moduleSpecifier.text;
      if (!specifier.startsWith('.') && !specifier.startsWith('/')) specifiers.add(specifier);
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return [...specifiers].sort();
}

PACKAGE_SUITE(FESM_SCANNER_TITLE, () => {
  it('finds imports and re-exports while ignoring comments, strings, and local modules', () => {
    expect(
      externalSpecifiersOf(`
      import { value } from 'static-peer';
      import 'side-effect-peer';
      export { other } from 'export-peer';
      const load = () => import('dynamic-peer');
      import './local.mjs';
      import '/absolute.mjs';
      // Read from 'set to empty' when no value exists.
      /* import 'comment-peer'; */
      const example = "import('example-peer')";
    `)
    ).toEqual(['dynamic-peer', 'export-peer', 'side-effect-peer', 'static-peer']);
  });
});

function packageOf(specifier: string): string {
  return specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0];
}

function fesmFileOf(exportKey: string): string {
  return exportKey === '.' ? 'decaf-ts-for-angular.mjs' : `decaf-ts-for-angular-${exportKey.replace('./', '')}.mjs`;
}

PACKAGE_SUITE(PACKED_ISOLATION_TITLE, () => {
  let extractRoot: string;
  let packedPackageJson: Record<string, unknown>;

  beforeAll(() => {
    expect(fs.existsSync(DIST_LIB)).toBe(true);
    const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'saa1003-pack-'));
    execFileSync('npm', ['pack', '--pack-destination', workDir], {
      cwd: DIST_LIB,
      stdio: 'pipe',
    });
    const tarball = fs.readdirSync(workDir).find((entry) => entry.endsWith('.tgz')) as string;
    expect(tarball).toBeTruthy();
    extractRoot = path.join(workDir, 'package');
    fs.mkdirSync(extractRoot, { recursive: true });
    execFileSync('tar', ['-xzf', path.join(workDir, tarball), '-C', extractRoot, '--strip-components=1'], {
      stdio: 'pipe',
    });
    packedPackageJson = JSON.parse(fs.readFileSync(path.join(extractRoot, 'package.json'), 'utf8')) as Record<
      string,
      unknown
    >;
  }, 120_000);

  it('ships a root FESM with no specialised feature import', () => {
    const source = fs.readFileSync(path.join(extractRoot, 'fesm2022', fesmFileOf('.')), 'utf8');
    const featureImports = externalSpecifiersOf(source).filter((specifier) =>
      FEATURE_PACKAGES.has(packageOf(specifier))
    );
    expect(featureImports).toEqual([]);
  }, 30_000);

  it.each(Object.keys(FEATURE_SPECIFIERS).filter((entry) => entry !== '.'))(
    '%s FESM imports only its own feature peers plus root/core',
    (exportKey) => {
      const file = path.join(extractRoot, 'fesm2022', fesmFileOf(exportKey));
      expect(fs.existsSync(file)).toBe(true);
      const imports = externalSpecifiersOf(fs.readFileSync(file, 'utf8'));
      const allowed = new Set([
        ...CORE_SPECIFIERS,
        '@decaf-ts/for-angular',
        ...(CROSS_ENTRY_SPECIFIERS[exportKey] ?? []),
        ...FEATURE_SPECIFIERS[exportKey],
        ...(ENTRY_EXTRA_ALLOWED[exportKey] ?? []),
      ]);

      const violations = imports.filter((specifier) => !allowed.has(specifier));
      expect(violations).toEqual([]);
    }
  );

  it.each(Object.keys(FEATURE_SPECIFIERS).filter((entry) => entry !== '.'))(
    '%s FESM imports only its explicitly allowed cross-feature entry points',
    (exportKey) => {
      const source = fs.readFileSync(path.join(extractRoot, 'fesm2022', fesmFileOf(exportKey)), 'utf8');
      const secondaryImports = externalSpecifiersOf(source).filter((specifier) =>
        specifier.startsWith('@decaf-ts/for-angular/')
      );
      expect(secondaryImports).toEqual(CROSS_ENTRY_SPECIFIERS[exportKey] ?? []);
    }
  );

  it('exports every secondary entry point from the packed manifest', () => {
    const exportsMap = packedPackageJson['exports'] as Record<string, unknown>;
    for (const exportKey of Object.keys(FEATURE_SPECIFIERS)) {
      expect(exportsMap[exportKey]).toBeTruthy();
    }
  });

  it('ships ./gantt as a distinct export with its own optional peers', () => {
    const exportsMap = packedPackageJson['exports'] as Record<string, unknown>;
    const peers = (packedPackageJson['peerDependencies'] ?? {}) as Record<string, string>;
    const peerMeta = (packedPackageJson['peerDependenciesMeta'] ?? {}) as Record<string, { optional?: boolean }>;
    const dependencies = (packedPackageJson['dependencies'] ?? {}) as Record<string, string>;
    expect(exportsMap['./gantt']).toBeTruthy();
    expect(peers['@worktile/gantt']).toBe('^21.0.0');
    expect(peers['html2canvas']).toBe('^1.4.1');
    expect(peerMeta['@worktile/gantt']?.optional).toBe(true);
    expect(peerMeta['html2canvas']?.optional).toBe(true);
    expect(peerMeta['@angular/cdk']?.optional).toBe(true);
    expect(dependencies['@worktile/gantt']).toBeUndefined();
    expect(dependencies['html2canvas']).toBeUndefined();
    expect(fs.existsSync(path.join(extractRoot, 'gantt', 'README.md'))).toBe(true);
    expect(fs.existsSync(path.join(extractRoot, 'types', 'decaf-ts-for-angular-gantt.d.ts'))).toBe(true);
    expect(fs.existsSync(path.join(extractRoot, 'fesm2022', fesmFileOf('./gantt') + '.map'))).toBe(true);
  });

  it('pins @angular/cdk as an optional peer', () => {
    const exportsMap = packedPackageJson['exports'] as Record<string, unknown>;
    const peers = (packedPackageJson['peerDependencies'] ?? {}) as Record<string, string>;
    const peerMeta = (packedPackageJson['peerDependenciesMeta'] ?? {}) as Record<string, { optional?: boolean }>;
    const dependencies = (packedPackageJson['dependencies'] ?? {}) as Record<string, string>;
    expect(exportsMap['./kanban']).toBeTruthy();
    expect(peers['@angular/cdk']).toBe('^21.2.14');
    expect(peerMeta['@angular/cdk']?.optional).toBe(true);
    expect(dependencies['@angular/cdk']).toBeUndefined();
  });

  it('keeps cronstrue as an optional peer of ./cron only', () => {
    const peers = (packedPackageJson['peerDependencies'] ?? {}) as Record<string, string>;
    const peerMeta = (packedPackageJson['peerDependenciesMeta'] ?? {}) as Record<string, { optional?: boolean }>;
    const dependencies = (packedPackageJson['dependencies'] ?? {}) as Record<string, string>;
    expect(peers['cronstrue']).toBe('^3.24.0');
    expect(peerMeta['cronstrue']?.optional).toBe(true);
    expect(dependencies['cronstrue']).toBeUndefined();
    expect(dependencies['@decaf-ts/as-zod']).toBeUndefined();
    expect(dependencies['zod']).toBeUndefined();
    expect(peers['@decaf-ts/as-zod']).toBeUndefined();
    expect(peers['zod']).toBeUndefined();
  });

  it('keeps apexcharts and gridstack as optional entry peers only', () => {
    const peers = (packedPackageJson['peerDependencies'] ?? {}) as Record<string, string>;
    const peerMeta = (packedPackageJson['peerDependenciesMeta'] ?? {}) as Record<string, { optional?: boolean }>;
    const dependencies = (packedPackageJson['dependencies'] ?? {}) as Record<string, string>;
    expect(peers['apexcharts']).toBe('^8.9.1');
    expect(peers['gridstack']).toBe('^14.0.0');
    for (const packageName of ['apexcharts', 'gridstack']) {
      expect(peerMeta[packageName]?.optional).toBe(true);
      expect(dependencies[packageName]).toBeUndefined();
    }
    // The root FESM imports flatpickr statically, so it stays a runtime dependency.
    expect(dependencies['flatpickr']).toBe('^4.6.13');
  });

  it('does not ship a /model-builder entry point', () => {
    const exportsMap = packedPackageJson['exports'] as Record<string, unknown>;
    expect(exportsMap['./model-builder']).toBeUndefined();
    expect(fs.existsSync(path.join(extractRoot, 'fesm2022', 'decaf-ts-for-angular-model-builder.mjs'))).toBe(false);
    expect(fs.existsSync(path.join(extractRoot, 'model-builder'))).toBe(false);
  });

  it('keeps optional feature peers optional and excludes build/test tooling from root peers', () => {
    const peers = (packedPackageJson['peerDependencies'] ?? {}) as Record<string, string>;
    const peerMeta = (packedPackageJson['peerDependenciesMeta'] ?? {}) as Record<string, { optional?: boolean }>;
    for (const packageName of OPTIONAL_PEER_PACKAGES) {
      expect(peers[packageName]).toBeTruthy();
      expect(peerMeta[packageName]?.optional).toBe(true);
    }
    expect(peers['@angular-builders/custom-webpack']).toBeUndefined();
    expect(peers['@angular-builders/custom-esbuild']).toBeUndefined();
    expect(peers['@decaf-ts/as-zod']).toBeUndefined();
    expect(peers['zod']).toBeUndefined();
    expect(peers['@faker-js/faker']).toBeUndefined();
  });

  it.each(['./agent', './cron', './storyboard', './barcode', './charts', './code-editor', './diagrams', './math'])(
    '%s ships its README, declarations, and FESM',
    (exportKey) => {
      const exportsMap = packedPackageJson['exports'] as Record<string, unknown>;
      const directory = exportKey.replace('./', '');
      expect(exportsMap[exportKey]).toBeTruthy();
      expect(fs.existsSync(path.join(extractRoot, directory, 'README.md'))).toBe(true);
      expect(fs.existsSync(path.join(extractRoot, 'types', `decaf-ts-for-angular-${directory}.d.ts`))).toBe(true);
      expect(fs.existsSync(path.join(extractRoot, 'fesm2022', fesmFileOf(exportKey)))).toBe(true);
    }
  );

  it('keeps the extracted feature implementations out of the root FESM', () => {
    const rootSource = fs.readFileSync(path.join(extractRoot, 'fesm2022', fesmFileOf('.')), 'utf8');
    expect(rootSource).not.toMatch(
      /DcfAgentChatComponent|DcfCronSelectorFieldComponent|DcfCronBuilderComponent|DcfStoryboardTutorialComponent/
    );
    expect(rootSource).not.toMatch(/cronstrue/);
    expect(rootSource).not.toMatch(/@decaf-ts\/as-zod|from ['"]zod['"]/);
  });

  describe('phase 5 scrum entry-point isolation', () => {
    function scrumSource(): string {
      return fs.readFileSync(path.join(extractRoot, 'fesm2022', fesmFileOf('./scrum')), 'utf8');
    }

    it('imports /kanban and nothing else cross-feature', () => {
      const secondaryImports = externalSpecifiersOf(scrumSource()).filter((specifier) =>
        specifier.startsWith('@decaf-ts/for-angular/')
      );
      expect(secondaryImports).toEqual(['@decaf-ts/for-angular/kanban']);
    });

    it('has zero references to every other feature entry point', () => {
      const imports = externalSpecifiersOf(scrumSource());
      const leakedImports = imports.filter((specifier) =>
        NON_SCRUM_FEATURE_DIRECTORIES.some((directory) => specifier.includes(`for-angular/${directory}`))
      );
      expect(leakedImports).toEqual([]);

      const source = scrumSource();
      const featureEntryPattern = new RegExp(`@decaf-ts/for-angular/(?:${NON_SCRUM_FEATURE_DIRECTORIES.join('|')})`);
      expect(source).not.toMatch(featureEntryPattern);
    });

    it('imports no @angular/cdk code directly', () => {
      const cdkImports = externalSpecifiersOf(scrumSource()).filter(
        (specifier) => specifier === '@angular/cdk' || specifier.startsWith('@angular/cdk/')
      );
      expect(cdkImports).toEqual([]);
      expect(scrumSource()).not.toMatch(/@angular\/cdk/);
    });

    it('composes Kanban without defining or re-exporting its components', () => {
      const source = scrumSource();
      expect(source).toMatch(
        /import\s*\{[^}]*DcfKanbanBoardComponent[^}]*\}\s*from\s*'@decaf-ts\/for-angular\/kanban'/
      );
      expect(source).not.toMatch(/class\s+DcfKanban(?:Board|Card|Column)Component\b/);
      expect(source).not.toMatch(/export\s*\{[^}]*\bDcfKanban(?:Board|Card|Column)Component\b/);
    });

    it('ships ./scrum with its README, declarations, and no new peer or dependency', () => {
      const exportsMap = packedPackageJson['exports'] as Record<string, unknown>;
      const peers = (packedPackageJson['peerDependencies'] ?? {}) as Record<string, string>;
      const dependencies = (packedPackageJson['dependencies'] ?? {}) as Record<string, string>;

      expect(exportsMap['./scrum']).toBeTruthy();
      expect(fs.existsSync(path.join(extractRoot, 'scrum', 'README.md'))).toBe(true);
      expect(fs.existsSync(path.join(extractRoot, 'types', 'decaf-ts-for-angular-scrum.d.ts'))).toBe(true);

      for (const specifier of externalSpecifiersOf(scrumSource())) {
        const packageName = packageOf(specifier);
        if (packageName === '@decaf-ts/for-angular') {
          expect(peers['@decaf-ts/for-angular']).toBeUndefined();
          expect(dependencies['@decaf-ts/for-angular']).toBeUndefined();
          continue;
        }
        expect(peers[packageName] ?? dependencies[packageName]).toBeTruthy();
      }
      expect(peers['scrum']).toBeUndefined();
      expect(dependencies['scrum']).toBeUndefined();
      expect(dependencies['@decaf-ts/for-angular/scrum']).toBeUndefined();
    });

    it('keeps scrum code out of the root FESM', () => {
      const rootSource = fs.readFileSync(path.join(extractRoot, 'fesm2022', fesmFileOf('.')), 'utf8');
      expect(rootSource).not.toMatch(
        /@decaf-ts\/for-angular\/scrum|ngx-decaf-scrum-|DcfScrumBacklogComponent|DcfScrumSprintBoardComponent|DcfSprintSelectorComponent|SCRUM_BACKLOG_COLUMN_ID|scrumSprintIdOf/
      );
    });
  });
});
