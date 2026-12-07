/**
 * Test-only Jest config for the SAA-3061 contract-v2 visibility suite.
 *
 * The suite must resolve the **workspace** `@decaf-ts/ui-decorators` build
 * (`for-angular/node_modules/@decaf-ts/ui-decorators/lib` is a symlink to
 * `../../../../ui-decorators/lib`, i.e. the 1.4.0 contract-v2 build at
 * `ui-decorators` commit `94b1979`). The installed `package.json` still reports
 * `1.3.1`, so the package version is NOT evidence of the contract: the guard
 * below asserts the resolved build's real path plus its exported contract
 * version and fixture hash.
 *
 * A stale registry 1.2.0/1.3.x copy has no `UI_VISIBILITY_CONTRACT_VERSION` and
 * no `resolveAuthoredHidden`/`resolveVisibilityProps`, so it fails the guard
 * (and `dependency-proof.spec.ts`) instead of silently turning this suite green
 * against the wrong contract.
 */
const fs = require('fs');
const path = require('path');
const { createHash } = require('crypto');

require('ts-node/register/transpile-only');
const base = require('../../jest.config.ts').default;

const rootDir = path.resolve(__dirname, '../..');
const linkedPackageDir = path.join(rootDir, 'node_modules', '@decaf-ts', 'ui-decorators');

if (!fs.existsSync(linkedPackageDir)) {
  throw new Error(
    `tests/visibility-contract requires the linked @decaf-ts/ui-decorators package at ${linkedPackageDir}.`
  );
}

// Follow the `lib` symlink into the umbrella workspace build.
const workspaceLibDir = fs.realpathSync(path.join(linkedPackageDir, 'lib'));
const workspacePackageRoot = path.dirname(workspaceLibDir);
const normalizedLib = workspaceLibDir.split(path.sep).join('/');

if (!normalizedLib.endsWith('/ui-decorators/lib')) {
  throw new Error(
    `tests/visibility-contract must resolve the workspace ui-decorators build, but ` +
      `the linked lib resolves to ${workspaceLibDir}.`
  );
}
if (normalizedLib.includes('/node_modules/')) {
  throw new Error(
    `tests/visibility-contract resolved a registry copy inside node_modules ` +
      `(${workspaceLibDir}); pin the workspace build instead.`
  );
}

const workspaceContract = require(path.join(workspaceLibDir, 'cjs', 'ui', 'visibility-contract.cjs'));
if (workspaceContract.UI_VISIBILITY_CONTRACT_VERSION !== 2) {
  throw new Error(
    `tests/visibility-contract requires UI_VISIBILITY_CONTRACT_VERSION === 2, but the ` +
      `workspace build exports ${workspaceContract.UI_VISIBILITY_CONTRACT_VERSION}. ` +
      `A stale 1.2.0/1.3.x copy would land here.`
  );
}

const fixtureAbsolutePath = path.join(
  workspacePackageRoot,
  workspaceContract.UI_VISIBILITY_CONTRACT_FIXTURE_PATH
);
const actualFixtureHash = createHash('sha256')
  .update(fs.readFileSync(fixtureAbsolutePath))
  .digest('hex');
if (actualFixtureHash !== workspaceContract.UI_VISIBILITY_CONTRACT_FIXTURE_HASH) {
  throw new Error(
    `tests/visibility-contract fixture drift: ${fixtureAbsolutePath} hashes to ` +
      `${actualFixtureHash}, but the workspace build declares ` +
      `${workspaceContract.UI_VISIBILITY_CONTRACT_FIXTURE_HASH}.`
  );
}

const baseMapper = { ...(base.moduleNameMapper || {}) };
// The umbrella catch-all would otherwise win for `@decaf-ts/ui-decorators`; the
// explicit entry below pins the linked workspace package for this suite.
delete baseMapper['^@decaf-ts/([^/]+)$'];

const moduleNameMapper = {
  '^@decaf-ts/ui-decorators$': linkedPackageDir,
  '^@decaf-ts/ui-decorators/(.*)$': path.join(linkedPackageDir, '$1'),
  ...baseMapper,
  '^@decaf-ts/([^/]+)$': path.join(rootDir, 'node_modules', '@decaf-ts', '$1'),
};

module.exports = {
  ...base,
  rootDir,
  moduleNameMapper,
  // The root config excludes the contract directory from the default run; this
  // config owns it, so drop only that exclusion while keeping every other rule.
  testPathIgnorePatterns: (base.testPathIgnorePatterns || []).filter(
    (pattern) => pattern !== '/tests/visibility-contract'
  ),
  // Scope the run to the contract v2 suite plus the specs this ticket updates.
  testMatch: [
    '<rootDir>/tests/visibility-contract/**/*.spec.ts',
    '<rootDir>/src/lib/engine/visibility.spec.ts',
    '<rootDir>/src/lib/components/layout/layout.component.spec.ts',
    '<rootDir>/src/lib/components/crud-field/crud-field.component.spec.ts',
  ],
  transform: {
    '^.+\\.(ts|js|mjs|html|svg)$': [
      'jest-preset-angular',
      {
        tsconfig: '<rootDir>/tests/visibility-contract/tsconfig.json',
        stringifyContentPathRegex: '\\.(html|svg)$',
        useESM: true,
      },
    ],
  },
};
