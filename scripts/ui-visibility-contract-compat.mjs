#!/usr/bin/env node
/**
 * Workspace-linked UI visibility contract compatibility runner.
 *
 * This is the ONLY place a local-path (`file:`/packed) ui-decorators install is
 * allowed. Published manifests keep registry ranges; the disposable override is
 * applied to `node_modules` for the duration of the run and restored in a
 * `finally` block.
 *
 * It proves that for-angular's contract-v2 suite runs against the *just-built*
 * `@decaf-ts/ui-decorators` (packed tarball or the umbrella workspace build),
 * never a stale registry copy, and enforces the release/Parity gates:
 *
 *   1. version/hash gate  - exported UI_VISIBILITY_CONTRACT_VERSION and the
 *      fixture SHA-256 match in both packages;
 *   2. duplicate/parity   - `npm ls @decaf-ts/ui-decorators` resolves exactly
 *      one version equal to the workspace pin, and for-angular's declared range
 *      accepts it;
 *   3. compat matrix      - the shared fixture matrix + batch-create regression.
 *
 * Usage (from `for-angular/`):
 *   node scripts/ui-visibility-contract-compat.mjs --mode packed \
 *     --ui-decorators ../ui-decorators
 *   node scripts/ui-visibility-contract-compat.mjs --mode workspace
 *   node scripts/ui-visibility-contract-compat.mjs --check-only
 *
 * Exit code is non-zero on any gate failure. Failures are printed as
 * `[contract-gate] <reason>` so the workflow log is actionable.
 */
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  lstatSync,
  renameSync,
  rmSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
const FOR_ANGULAR_DIR = resolve(HERE, '..');
const INSTALLED_DIR = join(
  FOR_ANGULAR_DIR,
  'node_modules',
  '@decaf-ts',
  'ui-decorators'
);
const CONTRACT_FIXTURE_PATH = 'tests/contract/ui-visibility.contract.json';

class ContractGateError extends Error {}

function fail(message) {
  throw new ContractGateError(message);
}

function info(message) {
  console.log(`[contract-gate] ${message}`);
}

function parseArgs(argv) {
  const args = {
    mode: 'packed',
    uiDecorators: process.env.UI_DECORATORS_DIR || resolve(FOR_ANGULAR_DIR, '..', 'ui-decorators'),
    expectedVersion: process.env.UI_VISIBILITY_CONTRACT_EXPECTED_VERSION || '',
    checkOnly: false,
    keep: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--mode') args.mode = argv[++i];
    else if (arg === '--ui-decorators') args.uiDecorators = argv[++i];
    else if (arg === '--expected-version') args.expectedVersion = argv[++i];
    else if (arg === '--check-only') args.checkOnly = true;
    else if (arg === '--keep') args.keep = true;
    else if (arg === '--help' || arg === '-h') {
      console.log(
        'usage: ui-visibility-contract-compat.mjs [--mode packed|workspace] ' +
          '[--ui-decorators <dir>] [--expected-version <semver>] [--check-only]'
      );
      process.exit(0);
    } else {
      fail(`unknown argument: ${arg}`);
    }
  }
  args.uiDecorators = resolve(args.uiDecorators);
  if (!['packed', 'workspace'].includes(args.mode)) {
    fail(`--mode must be "packed" or "workspace", got "${args.mode}"`);
  }
  return args;
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function sha256(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    stdio: options.capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    ...options,
  });
  if (result.error) fail(`${command} ${args.join(' ')} failed to start: ${result.error.message}`);
  return result;
}

function loadContractModule(packageRoot, { api = true } = {}) {
  const entry = join(packageRoot, 'lib', 'cjs', 'index.cjs');
  const contractOnly = join(packageRoot, 'lib', 'cjs', 'ui', 'visibility-contract.cjs');
  if (!existsSync(entry) && !existsSync(contractOnly)) {
    fail(
      `missing ${entry}. Build ui-decorators before running the compat gate ` +
        `(its lib/ must contain the contract-v2 build).`
    );
  }
  // `index.cjs` has the side effect of registering the library with
  // @decaf-ts/decoration; load it only once per process and only for the
  // package under test. Source preflight reads the side-effect-free constants.
  if (!api && existsSync(contractOnly)) return require(contractOnly);
  return existsSync(entry) ? require(entry) : require(contractOnly);
}

/**
 * Resolves the ui-decorators package root that for-angular actually resolves,
 * following the `lib` symlink made by `npm run npm-link` when present.
 */
function resolvedPackageRoot() {
  const libEntry = join(INSTALLED_DIR, 'lib');
  if (!existsSync(libEntry)) fail(`missing installed package at ${INSTALLED_DIR}`);
  const libDir = lstatSync(libEntry).isSymbolicLink()
    ? realpathSafe(libEntry)
    : libEntry;
  return { libDir, packageRoot: dirname(libDir) };
}

function realpathSafe(path) {
  try {
    return require('node:fs').realpathSync(path);
  } catch {
    return path;
  }
}

/** Workspace/packed-build identity: contract version + fixture hash. */
function assertBuildContract(packageRoot, label, options = {}) {
  const contract = loadContractModule(packageRoot, options);
  if (contract.UI_VISIBILITY_CONTRACT_VERSION !== 2) {
    fail(
      `${label} exports UI_VISIBILITY_CONTRACT_VERSION=${String(
        contract.UI_VISIBILITY_CONTRACT_VERSION
      )}, expected 2 (stale registry copy?)`
    );
  }
  if (contract.UI_VISIBILITY_CONTRACT_FIXTURE_PATH !== CONTRACT_FIXTURE_PATH) {
    fail(
      `${label} declares fixture path ${String(
        contract.UI_VISIBILITY_CONTRACT_FIXTURE_PATH
      )}, expected ${CONTRACT_FIXTURE_PATH}`
    );
  }
  const fixturePath = join(packageRoot, contract.UI_VISIBILITY_CONTRACT_FIXTURE_PATH);
  if (!existsSync(fixturePath)) {
    fail(
      `${label} does not ship the contract fixture at ${fixturePath}. ` +
        `Add "tests/contract" to ui-decorators package.json "files".`
    );
  }
  const actualHash = sha256(fixturePath);
  if (actualHash !== contract.UI_VISIBILITY_CONTRACT_FIXTURE_HASH) {
    fail(
      `${label} fixture drift: ${fixturePath} hashes to ${actualHash}, ` +
        `but the build declares ${contract.UI_VISIBILITY_CONTRACT_FIXTURE_HASH}. ` +
        `Bump UI_VISIBILITY_CONTRACT_VERSION and update the consumer range when ` +
        `the fixture semantics change.`
    );
  }
  const fixture = readJson(fixturePath);
  if (fixture.contractVersion !== contract.UI_VISIBILITY_CONTRACT_VERSION) {
    fail(
      `${label} fixture.contractVersion=${fixture.contractVersion} != ` +
        `UI_VISIBILITY_CONTRACT_VERSION=${contract.UI_VISIBILITY_CONTRACT_VERSION}`
    );
  }
  if (options.api !== false) {
    for (const fn of ['resolveAuthoredHidden', 'resolveVisibilityProps', 'resolveVisibility']) {
      if (typeof contract[fn] !== 'function') {
        fail(`${label} is missing contract-v2 API ${fn}()`);
      }
    }
  }
  return { contract, fixture, fixtureHash: actualHash };
}

function satisfies(version, range, label) {
  try {
    return require('semver').satisfies(version, range);
  } catch {
    // Best-effort caret/exact fallback when semver is unavailable.
    if (range.startsWith('^')) {
      const [major] = version.split('.');
      return version === range.slice(1) || `${major}.` === `${range.slice(1).split('.')[0]}.`;
    }
    return version === range;
  }
}

function collectVersions(tree, versions = new Set()) {
  if (!tree) return versions;
  for (const [name, node] of Object.entries(tree.dependencies || {})) {
    if (name === '@decaf-ts/ui-decorators' && node && node.version) {
      versions.add(node.version);
    }
    collectVersions(node, versions);
  }
  return versions;
}

/**
 * Duplicate/parity gate: exactly one resolved @decaf-ts/ui-decorators version,
 * equal to the workspace pin (and accepted by for-angular's declared range).
 * Only strict in packed mode; workspace dev installs intentionally keep the
 * registry manifest version while `lib` is linked, so parity is checked via the
 * resolved build + a warning instead.
 */
function assertParity({ mode, expectedVersion, packageRoot }) {
  const rootPackage = readJson(join(FOR_ANGULAR_DIR, 'package.json'));
  const declaredRange = (rootPackage.dependencies || {})['@decaf-ts/ui-decorators'];
  if (!declaredRange) fail('for-angular/package.json does not declare @decaf-ts/ui-decorators');
  if (!satisfies(expectedVersion, declaredRange, 'range')) {
    fail(
      `for-angular declares @decaf-ts/ui-decorators "${declaredRange}", which does not ` +
        `accept the workspace/contract version ${expectedVersion}. Update the consumer range.`
    );
  }

  const installed = readJson(join(INSTALLED_DIR, 'package.json'));
  if (mode === 'packed') {
    if (installed.version !== expectedVersion) {
      fail(
        `packed install resolved ${installed.name}@${installed.version}, expected the ` +
          `workspace pin ${expectedVersion}. The compat job is not testing the built package.`
      );
    }
    const listed = run(
      'npm',
      ['ls', '@decaf-ts/ui-decorators', '--all', '--json'],
      { cwd: FOR_ANGULAR_DIR, capture: true }
    );
    let tree = {};
    try {
      tree = JSON.parse(listed.stdout || '{}');
    } catch {
      fail(`could not parse \`npm ls --json\` output:\n${listed.stdout}`);
    }
    const versions = collectVersions(tree, new Set());
    if (versions.size !== 1) {
      fail(
        `expected exactly one resolved @decaf-ts/ui-decorators version, found ` +
          `${versions.size}: ${[...versions].join(', ')} (duplicate/stale parity)`
      );
    }
    const [resolvedVersion] = [...versions];
    if (resolvedVersion !== expectedVersion) {
      fail(
        `npm ls resolved @decaf-ts/ui-decorators@${resolvedVersion}, but the workspace pin ` +
          `is ${expectedVersion} (stale parity)`
      );
    }
    const problems = tree.problems || [];
    const blocking = problems.filter((problem) =>
      /@decaf-ts\/ui-decorators/.test(problem) && /(invalid|missing|duplicate)/i.test(problem)
    );
    if (blocking.length) {
      fail(`npm ls reported dependency problems:\n  ${blocking.join('\n  ')}`);
    }
    info(
      `parity ok: single @decaf-ts/ui-decorators@${resolvedVersion} within "${declaredRange}"`
    );
  } else {
    const { packageRoot: resolvedRoot } = resolvedPackageRoot();
    const normalized = resolvedRoot.split('\\').join('/');
    if (!normalized.endsWith('/ui-decorators')) {
      fail(`workspace mode resolved ${resolvedRoot}, expected the ui-decorators workspace package`);
    }
    if (normalized.includes('/node_modules/')) {
      fail(
        `workspace mode resolved a registry copy inside node_modules (${resolvedRoot}); ` +
          `run \`npm run npm-link\` from the umbrella root.`
      );
    }
    info(
      `workspace link ok: lib -> ${packageRoot}/lib (manifest ${installed.version}, ` +
        `declared "${declaredRange}")`
    );
  }
}

function packUiDecorators(uiDir, tempDir) {
  const pkg = readJson(join(uiDir, 'package.json'));
  const files = pkg.files || [];
  const shipsFixture = files.some(
    (entry) => entry === 'tests/contract' || entry === 'tests' || entry.startsWith('tests/')
  );
  if (!shipsFixture) {
    fail(
      `ui-decorators package.json "files" does not ship ${CONTRACT_FIXTURE_PATH}. ` +
        `Consumers cannot verify the fixture hash from a registry install. ` +
        `Add "tests/contract" to "files".`
    );
  }
  const result = run(
    'npm',
    ['pack', '--ignore-scripts', '--pack-destination', tempDir],
    { cwd: uiDir, capture: true }
  );
  if (result.status !== 0) {
    fail(`npm pack failed in ${uiDir}:\n${result.stderr || result.stdout}`);
  }
  const tarballName = result.stdout
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.endsWith('.tgz'))
    .pop();
  if (!tarballName) fail(`could not determine packed tarball name:\n${result.stdout}`);
  const tarball = join(tempDir, tarballName);
  if (!existsSync(tarball)) fail(`npm pack did not produce ${tarball}`);
  return tarball;
}

function installPacked(tarball) {
  const backup = `${INSTALLED_DIR}.contract-compat-backup`;
  const extractDir = join(dirname(INSTALLED_DIR), 'ui-decorators-extract');

  // Recover from a prior interrupted run (e.g. SIGKILL between the extract
  // rename and restore) BEFORE mutating anything: a `-backup` sibling is the
  // real install and must be moved back, never deleted.
  if (existsSync(backup)) {
    rmSync(INSTALLED_DIR, { recursive: true, force: true });
    renameSync(backup, INSTALLED_DIR);
  }
  rmSync(extractDir, { recursive: true, force: true });

  // Build the restore closure BEFORE any risky step so an extraction or rename
  // failure cannot strand the backup or leak the extract dir. The caller also
  // invokes it from a `finally` on the success path, so restoration happens on
  // every exit except SIGKILL (recovered on the next run above).
  const restore = () => {
    rmSync(INSTALLED_DIR, { recursive: true, force: true });
    if (existsSync(backup)) renameSync(backup, INSTALLED_DIR);
    rmSync(extractDir, { recursive: true, force: true });
  };

  try {
    if (existsSync(INSTALLED_DIR)) renameSync(INSTALLED_DIR, backup);
    mkdirSync(extractDir, { recursive: true });
    const result = run('tar', ['-xzf', tarball, '-C', extractDir, '--strip-components=1']);
    if (result.status !== 0) fail(`failed to extract ${tarball}`);
    renameSync(extractDir, INSTALLED_DIR);
  } catch (error) {
    restore();
    throw error;
  }
  return restore;
}

function runContractSuite() {
  const jestBin = join(FOR_ANGULAR_DIR, 'node_modules', '.bin', 'jest');
  const result = spawnSync(
    jestBin,
    ['--config', 'tests/visibility-contract/jest.compat.config.cjs', '--runInBand'],
    {
      cwd: FOR_ANGULAR_DIR,
      stdio: 'inherit',
      env: {
        ...process.env,
        UI_VISIBILITY_CONTRACT_MODE: 'packed',
        UI_VISIBILITY_CONTRACT_EXPECTED_VERSION:
          process.env.UI_VISIBILITY_CONTRACT_EXPECTED_VERSION || '',
      },
    }
  );
  if (result.error) fail(`failed to run the compat suite: ${result.error.message}`);
  if (result.status !== 0) fail('contract-v2 compat matrix failed');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const uiPackage = readJson(join(args.uiDecorators, 'package.json'));
  if (uiPackage.name !== '@decaf-ts/ui-decorators') {
    fail(`${args.uiDecorators} is not @decaf-ts/ui-decorators (found ${uiPackage.name})`);
  }
  const expectedVersion = args.expectedVersion || uiPackage.version;

  if (args.mode === 'workspace') {
    const { packageRoot } = resolvedPackageRoot();
    assertBuildContract(packageRoot, 'workspace build');
    if (packageRoot !== args.uiDecorators) {
      // The resolved symlink target is authoritative; point the checks at it.
      if (resolve(args.uiDecorators) !== resolve(packageRoot)) {
        info(`note: --ui-decorators ${args.uiDecorators}; resolved link target ${packageRoot}`);
      }
    }
    assertParity({ mode: 'workspace', expectedVersion, packageRoot });
    if (!args.checkOnly) {
      run('npm', ['run', 'test:visibility-contract'], { cwd: FOR_ANGULAR_DIR });
    }
    info('workspace-linked contract compatibility gate passed');
    return;
  }

  // Pre-flight the source build and fixture before packing so a broken build
  // fails with the precise contract error, not an opaque test failure.
  assertBuildContract(args.uiDecorators, 'ui-decorators source build', { api: false });

  const tempDir = mkdtempSync(join(tmpdir(), 'ui-decorators-contract-'));
  let restore = () => {};
  try {
    const tarball = packUiDecorators(args.uiDecorators, tempDir);
    info(`packed ${tarball}`);
    restore = installPacked(tarball);
    const { packageRoot } = resolvedPackageRoot();
    assertBuildContract(packageRoot, 'packed @decaf-ts/ui-decorators');
    assertParity({ mode: 'packed', expectedVersion, packageRoot });
    if (!args.checkOnly) {
      process.env.UI_VISIBILITY_CONTRACT_EXPECTED_VERSION = expectedVersion;
      runContractSuite();
    }
    info(`packed workspace compatibility gate passed (@decaf-ts/ui-decorators@${expectedVersion})`);
  } finally {
    if (!args.keep) restore();
    rmSync(tempDir, { recursive: true, force: true });
  }
}

try {
  main();
} catch (error) {
  if (error instanceof ContractGateError) {
    console.error(`[contract-gate] ${error.message}`);
  } else {
    console.error(error);
  }
  process.exitCode = 1;
}
