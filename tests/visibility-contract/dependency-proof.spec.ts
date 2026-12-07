import * as fs from 'fs';
import * as path from 'path';
import { createHash } from 'crypto';
import * as uiDecorators from '@decaf-ts/ui-decorators';

/**
 * SAA-3061 item 1 — dependency proof for the contract-v2 suite.
 *
 * `for-angular/node_modules/@decaf-ts/ui-decorators/lib` is a symlink to the
 * umbrella workspace build (`ui-decorators/lib`, commit 94b1979). The installed
 * `package.json` still reports `1.3.1` and must NOT be used as evidence: this
 * spec proves the *resolved build* is the workspace 1.4.0 contract-v2 build by
 * checking its real path, its exported contract version, its exported fixture
 * hash and the presence of the contract-v2 resolution API. It also proves the
 * guard rejects a stale 1.2.0/1.3.x copy (no `visibility` resolution).
 */

type ContractModule = {
  UI_VISIBILITY_CONTRACT_VERSION?: number;
  UI_VISIBILITY_CONTRACT_FIXTURE_PATH?: string;
  UI_VISIBILITY_CONTRACT_FIXTURE_HASH?: string;
  resolveAuthoredHidden?: unknown;
  resolveVisibilityProps?: unknown;
  resolveVisibility?: unknown;
};

const resolvedModulePath = fs.realpathSync(require.resolve('@decaf-ts/ui-decorators'));
const normalizedModulePath = resolvedModulePath.split(path.sep).join('/');
const workspacePackageRoot = path.resolve(path.dirname(resolvedModulePath), '..', '..');

function fixtureHash(): string {
  const fixturePath = path.join(
    workspacePackageRoot,
    (uiDecorators as ContractModule).UI_VISIBILITY_CONTRACT_FIXTURE_PATH as string
  );
  return createHash('sha256').update(fs.readFileSync(fixturePath)).digest('hex');
}

/**
 * The contract-v2 acceptance gate. A stale 1.2.0/1.3.x build fails it because
 * it has no contract version, no `resolveAuthoredHidden`/`resolveVisibilityProps`
 * and no resolved `visibility.hidden` payload.
 */
function assertContractV2(candidate: ContractModule, expectedFixtureHash: string): void {
  if (candidate.UI_VISIBILITY_CONTRACT_VERSION !== 2) {
    throw new Error(
      `Expected UI_VISIBILITY_CONTRACT_VERSION === 2, got ${String(
        candidate.UI_VISIBILITY_CONTRACT_VERSION
      )} (stale 1.2.0/1.3.x build?)`
    );
  }
  if (!candidate.UI_VISIBILITY_CONTRACT_FIXTURE_HASH) {
    throw new Error('Missing UI_VISIBILITY_CONTRACT_FIXTURE_HASH (stale build)');
  }
  if (candidate.UI_VISIBILITY_CONTRACT_FIXTURE_HASH !== expectedFixtureHash) {
    throw new Error(
      `Fixture hash drift: build declares ${candidate.UI_VISIBILITY_CONTRACT_FIXTURE_HASH}, file is ${expectedFixtureHash}`
    );
  }
  for (const fn of ['resolveAuthoredHidden', 'resolveVisibilityProps'] as const) {
    if (typeof candidate[fn] !== 'function') {
      throw new Error(`Missing contract-v2 ${fn} (stale build without visibility)`);
    }
  }
}

describe('ui-decorators dependency proof (contract v2 / workspace build)', () => {
  it('resolves the linked workspace build, not a registry copy', () => {
    expect(normalizedModulePath).toContain('/ui-decorators/lib/');
    // The registry install target is a symlink; a stale copy would sit inside a
    // `node_modules` tree rather than the umbrella workspace package.
    expect(normalizedModulePath).not.toContain('/node_modules/');
    expect(fs.existsSync(resolvedModulePath)).toBe(true);
  });

  it('exports the contract-v2 version and a fixture hash matching the workspace fixture', () => {
    const contract = uiDecorators as ContractModule;
    expect(contract.UI_VISIBILITY_CONTRACT_VERSION).toBe(2);
    expect(contract.UI_VISIBILITY_CONTRACT_FIXTURE_PATH).toBe(
      'tests/contract/ui-visibility.contract.json'
    );
    expect(contract.UI_VISIBILITY_CONTRACT_FIXTURE_HASH).toBe(fixtureHash());
  });

  it('exposes the contract-v2 visibility resolution API', () => {
    const contract = uiDecorators as ContractModule;
    expect(typeof contract.resolveAuthoredHidden).toBe('function');
    expect(typeof contract.resolveVisibilityProps).toBe('function');
    expect(typeof contract.resolveVisibility).toBe('function');
  });

  it('accepts the resolved workspace build', () => {
    expect(() =>
      assertContractV2(uiDecorators as ContractModule, fixtureHash())
    ).not.toThrow();
  });

  it('rejects a stale 1.2.0/1.3.x copy that has no visibility contract', () => {
    // Shape of the stale registry build this migration replaces.
    const stale = {
      UI_VISIBILITY_CONTRACT_VERSION: undefined,
      UI_VISIBILITY_CONTRACT_FIXTURE_HASH: undefined,
    } as ContractModule;
    expect(() => assertContractV2(stale, fixtureHash())).toThrow(/contract_version|2|stale/i);
  });

  it('rejects a stale copy that only bumps the version but lacks the resolution API', () => {
    const staleWithoutApi = {
      UI_VISIBILITY_CONTRACT_VERSION: 2,
      UI_VISIBILITY_CONTRACT_FIXTURE_HASH: fixtureHash(),
    } as ContractModule;
    expect(() => assertContractV2(staleWithoutApi, fixtureHash())).toThrow(
      /resolveAuthoredHidden|resolveVisibilityProps|visibility/i
    );
  });

  it('rejects a build whose declared fixture hash drifts from the fixture on disk', () => {
    const drifted = {
      UI_VISIBILITY_CONTRACT_VERSION: 2,
      UI_VISIBILITY_CONTRACT_FIXTURE_HASH: 'stale-fixture-hash',
      resolveAuthoredHidden: () => false,
      resolveVisibilityProps: () => ({ hidden: false }),
    } as ContractModule;
    expect(() => assertContractV2(drifted, fixtureHash())).toThrow(/hash drift/i);
  });
});
