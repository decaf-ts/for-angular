import eslint from '@eslint/js';
import angular from 'angular-eslint';
import unusedImports from 'eslint-plugin-unused-imports';
import tseslint from 'typescript-eslint';
// import Ajv from 'ajv/dist/ajv.bundle.js';

// new Ajv({ missingRefs: 'ignore' });
export default tseslint.config(
  {
    ignores: [
      '.vscode/*',
      'tests/**',
      '**/*.spec.*',
      '**/cli-module.*',
      'src/tests/**',
      'src/app/**',
      'src/stories/**/*.ts',
      'src/polyfills.ts',
      'src/zone-flags.ts',
    ],
  },
  {
    files: ['**/*.ts'],
    languageOptions: {
      parserOptions: {
        // tsconfig.json is solution-style (project references), so let the
        // project service resolve tsconfig.lib/app/spec per file.
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },

    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    plugins: {
      'unused-imports': unusedImports,
    },
    rules: {
      // warn (not error) when a rethrown error does not pass the caught error as `cause`;
      // a catch without a parameter stays valid (requireCatchParameter: false is the default)
      'preserve-caught-error': ['warn', { requireCatchParameter: false }],
      'prefer-const': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-useless-constructor': 'off',
      '@typescript-eslint/no-useless-constructor': 'warn',
      '@typescript-eslint/no-inferrable-types': 'off',
      '@typescript-eslint/no-empty-function': 'warn',

      '@angular-eslint/no-empty-lifecycle-method': 'warn',
      '@angular-eslint/prefer-inject': 'warn',
      '@angular-eslint/component-class-suffix': ['error', { suffixes: ['Page', 'Component'] }],
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: ['ngx-decaf', ''],
          style: 'kebab-case',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: ['app', 'ngx-decaf'],
          style: 'kebab-case',
        },
      ],

      'unused-imports/no-unused-imports': 'warn',
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
        },
      ],

      '@typescript-eslint/no-unused-vars': 'warn',

      'no-restricted-imports': [
        'error',
        {
          name: '@decaf-ts/integrations/graph',
          message:
            'Use @decaf-ts/integrations/graph/shared instead. The bare export pulls in the execution engine (backend-only).',
        },
      ],
    },
  },

  // rules for types
  {
    files: ['**/*.ts', '**/*.spec.ts'],
    rules: {
      'unused-imports/no-unused-imports': 'off',
      'unused-imports/no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
    },
    // Only applies this override to files in the same folder as types.ts
    // or whose path contains "types"
    ignores: ['!**/types.ts', '!**/types/*'],
  },

  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {},
  }
);
