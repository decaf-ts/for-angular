/**
 * Contract-v2 compatibility Jest config (packed/workspace ui-decorators build).
 *
 * Unlike `jest.config.cjs` (the developer workspace-link suite, which requires
 * the `node_modules/@decaf-ts/ui-decorators/lib` symlink), this config is used
 * by `scripts/ui-visibility-contract-compat.mjs`. That runner temporarily
 * installs the just-built ui-decorators tarball into node_modules and restores
 * the previous install afterwards, so this suite proves the published artifact
 * and for-angular's declared registry range, not a dev symlink.
 *
 * `packed-package-proof.spec.ts` asserts the resolved package is the expected
 * version and exports contract v2; `contract-fixture.visibility.spec.ts` runs
 * the shared scenario x context matrix and `layout-template.visibility.spec.ts`
 * covers the batch-create regression. `dependency-proof.spec.ts` stays in the
 * workspace config (it asserts the linked path is outside node_modules).
 */
const path = require('path');

require('ts-node/register/transpile-only');
const base = require('../../jest.config.ts').default;

const rootDir = path.resolve(__dirname, '../..');

module.exports = {
  ...base,
  rootDir,
  testPathIgnorePatterns: (base.testPathIgnorePatterns || []).filter(
    (pattern) => pattern !== '/tests/visibility-contract'
  ),
  testMatch: [
    '<rootDir>/tests/visibility-contract/contract-fixture.visibility.spec.ts',
    '<rootDir>/tests/visibility-contract/layout-template.visibility.spec.ts',
    '<rootDir>/tests/visibility-contract/packed-package-proof.spec.ts',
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
