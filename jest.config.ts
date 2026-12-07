
const config = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jsdom',
  testPathIgnorePatterns: [
    '/tests/playwright',
    // The Kanban functional suite must consume the packed tarball, never the
    // monorepo path aliases; it runs through tests/kanban/jest.config.cjs.
    '/tests/kanban',
    // The Gantt functional suite must consume the packed tarball, never the
    // monorepo path aliases; it runs through tests/gantt/jest.config.cjs.
    '/tests/gantt/functional',
    // The Scrum functional suite consumes the packed tarball through
    // tests/scrum/jest.config.cjs, never the monorepo path aliases.
    '/tests/scrum/functional',
    // Gantt browser E2E specs run through tests/gantt/playwright.config.ts.
    '/tests/gantt/playwright',
    // The dedicated contract-v2 visibility suite is owned by
    // `tests/visibility-contract/jest.config.cjs` /
    // `npm run test:visibility-contract`, which pins `@decaf-ts/ui-decorators`
    // to the linked workspace build (contract v2: UI_VISIBILITY_CONTRACT_VERSION
    // === 2) and verifies the shared fixture hash. It stays out of the default
    // run so that suite resolves that build explicitly. The in-source
    // `src/lib/engine/visibility.spec.ts` also runs in the default suite.
    '/tests/visibility-contract',
    // Pre-existing legacy specs that were never run because `src/app` was ignored
    // wholesale; they reference removed/renamed APIs and lack the router/i18n
    // providers the current components need. They are excluded so the standard
    // suite stays green while the new SAA-68 `src/app` specs run.
    'src/app/components/product-item/',
    'src/app/components/select-field/',
    'src/app/components/switcher/',
    'src/app/pages/audit/',
    'src/app/pages/leaflet/',
    'src/app/pages/batches/',
    'src/app/pages/account/',
  ],
  // The built `lib/` artifact and `src/` (copied by `bin/lib-package-root.js`
  // during the lib build, left behind if the build fails) carry copies of the
  // root package.json. Haste would otherwise report a duplicate
  // `@decaf-ts/for-angular` package once a spec imports the root barrel directly.
  modulePathIgnorePatterns: ['/dist', '<rootDir>/lib/package.json', '<rootDir>/src/package.json'],
  transform: {
    '^.+\\.(ts|js|mjs|html|svg)$': [
      'jest-preset-angular',
      {
        tsconfig: '<rootDir>/tsconfig.spec.json',
        stringifyContentPathRegex: '\\.(html|svg)$',
        // isolatedModules: true,
        useESM: true,
      },
    ],
  },
  // Module handling
  moduleNameMapper: {
    // The `files` secondary entry point ships Node-style `.js` specifiers
    // (TypeScript resolves them to `.ts`); Jest must mirror that resolution.
    '^(\\.{1,2}/.*)\\.js$': '$1',
    '^src/app/(.*)$': '<rootDir>/src/app/$1',
    '^src/diagrams/components/graph/(.*)$': '<rootDir>/src/diagrams/components/graph/$1',
    '^src/diagrams/components/graph$': '<rootDir>/src/diagrams/components/graph/index.ts',
    '^@decaf-ts/for-angular$': '<rootDir>/src/lib/public-apis.ts',
    '^@decaf-ts/for-angular/(.*)$': '<rootDir>/src/$1/public-api.ts',
    '^src/lib/engine/(.*)$': '<rootDir>/src/lib/engine/$1',
    '^src/lib/helpers/(.*)$': '<rootDir>/src/lib/helpers/$1',
    '^src/lib/(.*)$': '<rootDir>/src/lib/$1',
    '^src/(.*)$': '<rootDir>/src/$1',
    '^lodash-es$': 'lodash',
    '^@bwip-js/browser$': '<rootDir>/node_modules/@bwip-js/browser/dist/bwip-js.mjs',
    '^ionicons/components/ion-icon.js$': '@ionic/core/components/ion-icon.js',
    '@decaf-ts/overrides/ui-decorators': '<rootDir>/node_modules/@decaf-ts/ui-decorators/lib/esm/model/overrides.js',
    // for-angular is developed inside the decaf-ts umbrella repo, where
    // `@decaf-ts/*` dependencies also exist in the transitive packages'
    // node_modules (e.g. `@decaf-ts/as-graph/node_modules/@decaf-ts/decoration`).
    // Without pinning, jest loads a second copy of the stateful
    // `@decaf-ts/decoration` Metadata registry: `@uielement`/`@required` write
    // to one copy while the `@decaf-ts/as-graph/shared` readers read the other,
    // dropping element tags and validators from the workflow-input ports. Pin
    // every bare `@decaf-ts/*` import to this package's own copy so the whole
    // test graph shares one instance of each package (mirrors as-graph's
    // jest.config.cjs).
    '^@decaf-ts/([^/]+)$': '<rootDir>/node_modules/@decaf-ts/$1',
  },

  // Critical for Ionic/Stencil modules
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@ionic/core|@stencil|@ionic/angular|ionicons|@decaf-ts|@storybook|storybook|@ai-sdk|ai/|zod/|@workflow/|eventsource-parser/)'],

  // Other settings
  verbose: true,
  collectCoverage: false,
  coverageDirectory: './workdocs/reports/coverage',
  collectCoverageFrom: ['src/**/*.{js,jsx,ts,tsx}', '!src/bin/**/*'],
  reporters: ['default'],
  moduleFileExtensions: ['ts', 'tsx', 'mjs', 'js', 'jsx', 'json', 'node', 'html'],
  snapshotSerializers: [
    'jest-preset-angular/build/serializers/no-ng-attributes',
    'jest-preset-angular/build/serializers/ng-snapshot',
    'jest-preset-angular/build/serializers/html-comment',
  ],
};

export default config;
