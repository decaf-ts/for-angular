import { fileURLToPath } from 'node:url';
import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vite';

const resolveFromHarness = (...parts: string[]): string =>
  fileURLToPath(new URL(parts.join('/'), import.meta.url));

const src = (...parts: string[]): string =>
  fileURLToPath(new URL(`../../../src/${parts.join('/')}`, import.meta.url));

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  cacheDir:
    process.env['FEATURE_FLAGS_LIBRARY_VITE_CACHE'] ||
    '/tmp/saa6233-feature-flags-vite-cache',
  plugins: [
    angular({
      tsconfig: resolveFromHarness('tsconfig.harness.json'),
      workspaceRoot: fileURLToPath(new URL('../../..', import.meta.url)),
      disableTypeChecking: true,
    }),
  ],
  resolve: {
    alias: [
      {
        find: /^@decaf-ts\/for-angular\/feature-flags$/,
        replacement: src('lib/feature-flags/public-api.ts'),
      },
      {
        find: /^@decaf-ts\/for-angular$/,
        replacement: src('lib/public-apis.ts'),
      },
      { find: /^src\//, replacement: src('') },
    ],
  },
  server: {
    host: '127.0.0.1',
    port: 8137,
    strictPort: true,
  },
  optimizeDeps: {
    include: ['tslib', 'rxjs', 'rxjs/operators'],
    exclude: ['@angular/platform-server'],
  },
});
