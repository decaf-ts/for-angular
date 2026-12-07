import * as fs from 'fs';
import * as path from 'path';
import { createHash } from 'crypto';
import * as uiDecorators from '@decaf-ts/ui-decorators';

/**
 * Release compat proof (SAA-3062): the compat job must run for-angular's
 * contract-v2 suite against the just-built/just-packed `@decaf-ts/ui-decorators`
 * artifact, never a stale registry copy.
 *
 * The runner (`scripts/ui-visibility-contract-compat.mjs`) replaces
 * `node_modules/@decaf-ts/ui-decorators` with the packed workspace build and
 * exports `UI_VISIBILITY_CONTRACT_EXPECTED_VERSION`. This spec then proves the
 * resolved package *is* that build: expected version from package.json, contract
 * v2 export, and a fixture hash that matches the shipped fixture.
 */
type ContractModule = {
  UI_VISIBILITY_CONTRACT_VERSION?: number;
  UI_VISIBILITY_CONTRACT_FIXTURE_PATH?: string;
  UI_VISIBILITY_CONTRACT_FIXTURE_HASH?: string;
  resolveAuthoredHidden?: unknown;
  resolveVisibilityProps?: unknown;
  resolveVisibility?: unknown;
};

const expectedVersion = process.env['UI_VISIBILITY_CONTRACT_EXPECTED_VERSION'];
const resolvedModulePath = fs.realpathSync(require.resolve('@decaf-ts/ui-decorators'));
const packageRoot = path.resolve(path.dirname(resolvedModulePath), '..', '..');
const installedPackage = JSON.parse(
  fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8')
) as { name: string; version: string };

const contract = uiDecorators as ContractModule;
const fixturePath = path.join(
  packageRoot,
  String(contract.UI_VISIBILITY_CONTRACT_FIXTURE_PATH)
);
const fixtureHash = createHash('sha256')
  .update(fs.readFileSync(fixturePath))
  .digest('hex');

// Only the compat runner (`jest.compat.config.cjs`) sets this mode; the
// developer workspace suite includes this file but must skip the packed proof.
const describePacked =
  process.env['UI_VISIBILITY_CONTRACT_MODE'] === 'packed' ? describe : describe.skip;

describePacked('packed ui-decorators contract compat proof', () => {
  it('resolves the packed workspace artifact, not a linked dev build', () => {
    const normalized = resolvedModulePath.split(path.sep).join('/');
    expect(normalized).toContain('/node_modules/@decaf-ts/ui-decorators/');
    expect(installedPackage.name).toBe('@decaf-ts/ui-decorators');
  });

  it('is the expected workspace version', () => {
    expect(expectedVersion).toBeTruthy();
    expect(installedPackage.version).toBe(expectedVersion);
  });

  it('exports contract v2 with the shipped fixture hash', () => {
    expect(contract.UI_VISIBILITY_CONTRACT_VERSION).toBe(2);
    expect(contract.UI_VISIBILITY_CONTRACT_FIXTURE_PATH).toBe(
      'tests/contract/ui-visibility.contract.json'
    );
    expect(contract.UI_VISIBILITY_CONTRACT_FIXTURE_HASH).toBe(fixtureHash);
    const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8')) as {
      contractVersion: number;
    };
    expect(fixture.contractVersion).toBe(2);
  });

  it('exposes the contract-v2 resolution API', () => {
    expect(typeof contract.resolveAuthoredHidden).toBe('function');
    expect(typeof contract.resolveVisibilityProps).toBe('function');
    expect(typeof contract.resolveVisibility).toBe('function');
  });
});
