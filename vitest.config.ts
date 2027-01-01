import { fileURLToPath } from 'url';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // Every importer of `echarts` gets the same stub module (see tools/tests/echarts-mock.ts).
    alias: [
      { find: /^echarts$/, replacement: fileURLToPath(new URL('./tools/tests/echarts-mock.ts', import.meta.url)) },
    ],
    // Workspace packages under node_modules/@decaf-ts/* are symlinked to sibling module realpaths, so their
    // imports (e.g. @decaf-ts/integrations/sentry/angular) would otherwise resolve a second @angular/core copy
    // from that module's node_modules instead of this workspace's copy, breaking Angular DI/TestBed identity.
    dedupe: [
      '@angular/core',
      '@angular/router',
      '@angular/common',
      '@angular/platform-browser',
      '@angular/compiler',
      '@angular/forms',
    ],
  },
  test: {
    // Harness worktrees under .claude/worktrees carry their own copies of the specs; never discover them.
    exclude: [...configDefaults.exclude, '.claude/**'],
    environment: './vitest.environment.ts',
    testTimeout: 30000,
    hookTimeout: 30000,
    maxWorkers: 2,
    isolate: true,
    reporters: ['default', ['junit', { outputFile: 'workdocs/reports/junit/junit.xml' }]],
    coverage: {
      provider: 'v8',
      reportsDirectory: 'workdocs/reports/coverage',
      reportOnFailure: true,
      // collectCoverageFrom parity lives in angular.json (`coverageInclude`/`coverageExclude`):
      // the Angular builder must add its bundle globs to `include`, a config-level `include` zeroes coverage.
      // Default jest coverageReporters.
      reporter: ['clover', 'json', 'lcov', 'text'],
      // Parity with upstream workdocs/reports/jest.coverage.config.ts coverageThreshold.
      thresholds: { statements: 25, branches: 5, functions: 15, lines: 25 },
    },
  },
});
