#!/usr/bin/env node
/**
 * Duplicate/parity gate for `@decaf-ts/ui-decorators` in for-angular.
 *
 * Fails when for-angular resolves anything other than exactly one
 * `@decaf-ts/ui-decorators` version equal to the workspace pin, or when the
 * installed build is not contract v2 / its fixture hash drifted, or when
 * for-angular's declared registry range does not accept the pin.
 *
 * Run in CI after the compat job installs the packed workspace build; run
 * locally with `npm run contract:parity`.
 */
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const FOR_ANGULAR_DIR = resolve(process.cwd());
const INSTALLED_DIR = join(FOR_ANGULAR_DIR, 'node_modules', '@decaf-ts', 'ui-decorators');
const CONTRACT_FIXTURE_PATH = 'tests/contract/ui-visibility.contract.json';

function fail(message) {
  console.error(`[contract-parity] ${message}`);
  process.exit(1);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function parseArgs(argv) {
  const args = {
    expectedVersion: process.env.UI_VISIBILITY_CONTRACT_EXPECTED_VERSION || '',
    uiDecorators: process.env.UI_DECORATORS_DIR || '',
  };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--expected-version') args.expectedVersion = argv[++i];
    else if (argv[i] === '--ui-decorators') args.uiDecorators = argv[++i];
    else fail(`unknown argument: ${argv[i]}`);
  }
  return args;
}

function resolvesToPackageRoot() {
  if (!existsSync(INSTALLED_DIR)) fail(`@decaf-ts/ui-decorators is not installed at ${INSTALLED_DIR}`);
  const libEntry = join(INSTALLED_DIR, 'lib');
  const libDir = lstatSync(libEntry).isSymbolicLink()
    ? require('node:fs').realpathSync(libEntry)
    : libEntry;
  return dirname(libDir);
}

function satisfies(version, range) {
  try {
    return require('semver').satisfies(version, range);
  } catch {
    return version === range;
  }
}

function collectVersions(tree, versions = new Set()) {
  if (!tree) return versions;
  for (const [name, node] of Object.entries(tree.dependencies || {})) {
    if (name === '@decaf-ts/ui-decorators' && node && node.version) versions.add(node.version);
    collectVersions(node, versions);
  }
  return versions;
}

const args = parseArgs(process.argv.slice(2));
const rootPackage = readJson(join(FOR_ANGULAR_DIR, 'package.json'));
const declaredRange = (rootPackage.dependencies || {})['@decaf-ts/ui-decorators'];
if (!declaredRange) fail('for-angular/package.json does not declare @decaf-ts/ui-decorators');

const installed = readJson(join(INSTALLED_DIR, 'package.json'));
const expectedVersion =
  args.expectedVersion ||
  (args.uiDecorators ? readJson(join(resolve(args.uiDecorators), 'package.json')).version : '');

const packageRoot = resolvesToPackageRoot();
const normalizedRoot = packageRoot.split('\\').join('/');
const workspaceMode = !normalizedRoot.includes('/node_modules/');

if (workspaceMode) {
  console.log(
    `[contract-parity] workspace link active (lib -> ${packageRoot}/lib); ` +
      'strict manifest-version parity is enforced in the packed CI job.'
  );
} else {
  if (!expectedVersion) {
    fail('pass --expected-version (or UI_VISIBILITY_CONTRACT_EXPECTED_VERSION) in packed mode');
  }
  if (installed.version !== expectedVersion) {
    fail(`resolved @decaf-ts/ui-decorators@${installed.version}, expected ${expectedVersion}`);
  }
  if (!satisfies(expectedVersion, declaredRange)) {
    fail(`declared range "${declaredRange}" does not accept ${expectedVersion}`);
  }
  const listed = spawnSync('npm', ['ls', '@decaf-ts/ui-decorators', '--all', '--json'], {
    cwd: FOR_ANGULAR_DIR,
    encoding: 'utf8',
  });
  let tree = {};
  try {
    tree = JSON.parse(listed.stdout || '{}');
  } catch {
    fail(`could not parse npm ls output:\n${listed.stdout}`);
  }
  const versions = collectVersions(tree, new Set());
  if (versions.size !== 1) {
    fail(
      `expected exactly one resolved @decaf-ts/ui-decorators version, found ` +
        `${versions.size}: ${[...versions].join(', ')}`
    );
  }
  const [resolvedVersion] = [...versions];
  if (resolvedVersion !== expectedVersion) {
    fail(`npm ls resolved ${resolvedVersion}, expected ${expectedVersion}`);
  }
  const blocking = (tree.problems || []).filter(
    (problem) =>
      /@decaf-ts\/ui-decorators/.test(problem) && /(invalid|missing|duplicate)/i.test(problem)
  );
  if (blocking.length) fail(`npm ls problems:\n  ${blocking.join('\n  ')}`);
  console.log(`[contract-parity] single @decaf-ts/ui-decorators@${resolvedVersion} within "${declaredRange}"`);
}

const contract = require(join(packageRoot, 'lib', 'cjs', 'ui', 'visibility-contract.cjs'));
if (contract.UI_VISIBILITY_CONTRACT_VERSION !== 2) {
  fail(`contract version ${String(contract.UI_VISIBILITY_CONTRACT_VERSION)} !== 2`);
}
const fixturePath = join(packageRoot, contract.UI_VISIBILITY_CONTRACT_FIXTURE_PATH);
if (!existsSync(fixturePath)) fail(`missing contract fixture at ${fixturePath}`);
const fixtureHash = createHash('sha256').update(readFileSync(fixturePath)).digest('hex');
if (fixtureHash !== contract.UI_VISIBILITY_CONTRACT_FIXTURE_HASH) {
  fail(`fixture hash drift: file ${fixtureHash} != declared ${contract.UI_VISIBILITY_CONTRACT_FIXTURE_HASH}`);
}
const fixture = readJson(fixturePath);
if (fixture.contractVersion !== contract.UI_VISIBILITY_CONTRACT_VERSION) {
  fail(`fixture.contractVersion ${fixture.contractVersion} != ${contract.UI_VISIBILITY_CONTRACT_VERSION}`);
}
console.log('[contract-parity] contract v2 fixture hash/version match');
