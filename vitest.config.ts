import { fileURLToPath } from 'url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // Every importer of `echarts` gets the same stub module (see tools/tests/echarts-mock.ts).
    alias: [
      { find: /^echarts$/, replacement: fileURLToPath(new URL('./tools/tests/echarts-mock.ts', import.meta.url)) },
    ],
  },
  test: {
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
