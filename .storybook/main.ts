import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';
import { mergeConfig, type Plugin } from 'vite';
import type { StorybookConfig } from '@storybook/angular-vite';

const src = (path: string) => fileURLToPath(new URL(`../src/${path}`, import.meta.url));

// zone.js cannot track native async/await (a caught rejection is reported as unhandled), so
// downlevel it like @angular/build does when zone.js is loaded. Vite does not do this.
// `files` must only match modules that are already JavaScript when the hook runs.
const zoneAsyncAwait = (files: RegExp): Plugin => ({
  name: 'dcf:zone-async-await',
  enforce: 'post',
  async transform(code, id) {
    if (!files.test(id) || !/\basync\b/.test(code)) return null;
    const result = await transform(code, {
      loader: 'js',
      sourcefile: id,
      sourcemap: true,
      supported: { 'async-await': false },
      // esbuild renames the inner binding of `X = class X`; models and components need `X.name`.
      keepNames: true,
    });
    return { code: result.code, map: result.map };
  },
});

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook/angular-vite',
    options: {},
  },
  staticDirs: [
    { from: '../src/assets', to: '/assets' },
    // Flatpickr CSS, served as static files and linked from preview-head.html
    { from: '../node_modules/flatpickr/dist', to: '/flatpickr' },
  ],
  viteFinal: async (config) =>
    mergeConfig(config, {
      // Runs last, so TypeScript sources are already compiled.
      plugins: [zoneAsyncAwait(/\.[cm]?[jt]sx?($|\?)/)],
      // The dev server pre-bundles dependencies outside the plugin pipeline above. Its scan also
      // runs these plugins on raw TypeScript, so match JavaScript files only. shimMissingExports:
      // the scanned graph reaches @decaf-ts/as-graph/workflows -> node manifests ->
      // @decaf-ts/integrations/blob/azure -> @azure/storage-blob, whose browser build drops the
      // Node-only `generateBlobSASQueryParameters` export; those modules are never executed in a
      // story, so shimming them (same policy as `build.rolldownOptions` below) is safe.
      optimizeDeps: {
        rolldownOptions: {
          plugins: [zoneAsyncAwait(/\.[cm]?js$/)],
          shimMissingExports: true,
        },
      },
      resolve: {
        // Same mapping as the tsconfig `paths`: Vite does not read them.
        alias: [
          { find: /^pdf-parse$/, replacement: fileURLToPath(new URL('./stubs/pdf-parse.ts', import.meta.url)) },
          { find: /^src\//, replacement: src('') },
          { find: /^@decaf-ts\/for-angular$/, replacement: src('lib/public-apis.ts') },
          { find: /^@decaf-ts\/for-angular\/([a-z-]+)$/, replacement: src('$1/public-api.ts') },
        ],
      },
      // Dynamic components and models are resolved by class name; @decaf-ts/integrations and
      // @decaf-ts/as-graph expose optional server-only exports/imports when bundled for preview.
      build: {
        rolldownOptions: {
          shimMissingExports: true,
          external: ['pdf-parse'],
          output: { keepNames: true },
        },
      },
    }),
};
export default config;
