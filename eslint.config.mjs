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
      '**/*.stories.ts',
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
        // root config files belong to no tsconfig: lint them with the default project
        projectService: { allowDefaultProject: ['*.config.ts'] },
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
      'preserve-caught-error': 'warn',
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
        {
          name: '@decaf-ts/decorator-validation',
          importNames: ['isValidDate'],
          message:
            'BUG-14-12-2026-04: the package isValidDate accepts an Invalid Date. Use isValidDate from src/lib/shared/helpers instead until the upstream fix is published.',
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

  // The ascii entry vendors the bas3line/ascii source (MIT) at a pinned commit with only import and
  // type-config adaptations. Its compact comma-expression style and control-character regexes are
  // part of the parity baseline, so the rules below stay off for the ported files only; the Angular
  // components under src/ascii/components keep the full library rule set.
  {
    files: ['src/ascii/**/*.ts', 'src/ascii-core/**/*.ts', 'src/ascii-kit/**/*.ts'],
    ignores: ['src/ascii/components/**'],
    rules: {
      '@typescript-eslint/no-unused-expressions': 'off',
      '@typescript-eslint/prefer-for-of': 'off',
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      'no-control-regex': 'off',
      'prefer-const': 'off',
    },
  },

  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {},
  }
);
