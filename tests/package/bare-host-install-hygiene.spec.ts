/**
 * @module tests/package/bare-host-install-hygiene.spec
 * @summary Bare-host install hygiene contract for the packed distribution.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

const PACKAGE_ROOT = process.cwd();
const DIST_LIB = path.join(PACKAGE_ROOT, 'dist', 'lib');
const DIST_LIB_PRESENT = fs.existsSync(DIST_LIB);
const DIST_LIB_MISSING_REASON = `dist/lib is missing at ${DIST_LIB}; run \`npm run build:lib\` before the package tests`;
const PACKAGE_SUITE = DIST_LIB_PRESENT ? describe : describe.skip;
const PACKAGE_SUITE_TITLE = DIST_LIB_PRESENT
  ? 'bare-host install hygiene'
  : `bare-host install hygiene (SKIPPED: ${DIST_LIB_MISSING_REASON})`;
if (!DIST_LIB_PRESENT) {
  console.warn(`[tests/package/bare-host-install-hygiene] SKIPPED: ${DIST_LIB_MISSING_REASON}`);
}

interface PackedArtifact {
  extractRoot: string;
  tarball: string;
  sha256: string;
  packageJson: Record<string, unknown>;
  ganttReadme: string;
}

function packFreshArtifact(): PackedArtifact {
  expect(fs.existsSync(DIST_LIB)).toBe(true);
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'saa1047-hygiene-'));
  const packSource = path.join(workDir, 'source');
  fs.cpSync(DIST_LIB, packSource, { recursive: true });
  for (const entry of fs.readdirSync(packSource)) {
    if (entry.endsWith('.tgz')) fs.rmSync(path.join(packSource, entry));
  }

  const tarballName = execFileSync('npm', ['pack', '--pack-destination', workDir], {
    cwd: packSource,
    encoding: 'utf8',
  })
    .trim()
    .split('\n')
    .filter((line) => line.endsWith('.tgz'))
    .pop();
  expect(tarballName).toBeTruthy();

  const tarball = path.join(workDir, tarballName as string);
  const extractRoot = path.join(workDir, 'package');
  fs.mkdirSync(extractRoot, { recursive: true });
  execFileSync('tar', ['-xzf', tarball, '-C', extractRoot, '--strip-components=1'], {
    stdio: 'pipe',
  });

  return {
    extractRoot,
    tarball,
    sha256: createHash('sha256').update(fs.readFileSync(tarball)).digest('hex'),
    packageJson: JSON.parse(fs.readFileSync(path.join(extractRoot, 'package.json'), 'utf8')) as Record<string, unknown>,
    ganttReadme: fs.readFileSync(path.join(extractRoot, 'gantt', 'README.md'), 'utf8'),
  };
}

PACKAGE_SUITE(PACKAGE_SUITE_TITLE, () => {
  let artifact: PackedArtifact;
  let peers: Record<string, string>;
  let peerMeta: Record<string, { optional?: boolean }>;
  let dependencies: Record<string, string>;

  beforeAll(() => {
    artifact = packFreshArtifact();
    peers = (artifact.packageJson['peerDependencies'] ?? {}) as Record<string, string>;
    peerMeta = (artifact.packageJson['peerDependenciesMeta'] ?? {}) as Record<string, { optional?: boolean }>;
    dependencies = (artifact.packageJson['dependencies'] ?? {}) as Record<string, string>;
  }, 120_000);

  it('keeps @angular/cdk as an optional peer and out of runtime dependencies', () => {
    expect(peers['@angular/cdk']).toBe('^21.2.14');
    expect(peerMeta['@angular/cdk']?.optional).toBe(true);
    expect(dependencies['@angular/cdk']).toBeUndefined();
  });

  it('keeps the /gantt renderer and print peers optional and out of runtime dependencies', () => {
    expect(peers['@worktile/gantt']).toBe('^21.0.0');
    expect(peers['html2canvas']).toBe('^1.4.1');
    for (const packageName of ['@worktile/gantt', 'html2canvas']) {
      expect(peerMeta[packageName]?.optional).toBe(true);
      expect(dependencies[packageName]).toBeUndefined();
    }
  });

  it('keeps the Angular 21 anchor and verifies installed @angular/cdk compatibility metadata', () => {
    expect(peers['@angular/core']).toMatch(/^\^21\./);
    expect(peers['@angular/common']).toMatch(/^\^21\./);

    const cdkManifestPath = path.join(PACKAGE_ROOT, 'node_modules', '@angular', 'cdk', 'package.json');
    expect(fs.existsSync(cdkManifestPath)).toBe(true);
    const cdkManifest = JSON.parse(fs.readFileSync(cdkManifestPath, 'utf8')) as {
      version?: string;
      peerDependencies?: Record<string, string>;
    };
    expect(cdkManifest.version).toMatch(/^21\./);
    // CDK accepting Angular 22 is what lets npm float an empty host to 22 (see the gantt README note).
    expect(cdkManifest.peerDependencies?.['@angular/core']).toMatch(/\^22\./);
    expect(cdkManifest.peerDependencies?.['@angular/common']).toMatch(/\^22\./);
  });

  it('documents the optional gantt peers in the packed /gantt README', () => {
    expect(artifact.ganttReadme).toContain('@worktile/gantt');
    expect(artifact.ganttReadme).toContain('html2canvas');
  });

  it('documents the bare-host ERESOLVE artifact and --legacy-peer-deps fallback in the packed /gantt README', () => {
    expect(artifact.ganttReadme).toMatch(/Bare-host install note/);
    expect(artifact.ganttReadme).toContain('ERESOLVE');
    expect(artifact.ganttReadme).toContain('npm 11');
    expect(artifact.ganttReadme).toContain('@angular/cdk');
    expect(artifact.ganttReadme).toMatch(/optional `@angular\/cdk` peer/);
    expect(artifact.ganttReadme).toMatch(/empty\s+directory/);
    expect(artifact.ganttReadme).toMatch(/npm install @decaf-ts\/for-angular --legacy-peer-deps/);
    expect(artifact.ganttReadme).toMatch(/does not\s+occur in an Angular 21 host/);
    expect(artifact.ganttReadme).toMatch(/do not replace the optional peer with a\s+regular dependency/);
  });
});
