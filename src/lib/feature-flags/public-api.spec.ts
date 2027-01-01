/**
 * @module lib/feature-flags/public-api.spec
 * @description Export, subpath and bundle-wall specs for the feature-flags entry point.
 * @summary Proves the `@decaf-ts/for-angular/feature-flags` alias exposes the
 * Angular reactive surface and contract types, the package export map wires
 * the built subpath, `src/lib` carries no forbidden backend import, and the
 * main `public-apis.ts` barrel does not re-export feature flags.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as featureFlags from '@decaf-ts/for-angular/feature-flags';
import type {
  FeatureFlagAdapter,
  FeatureFlagBooleanEvaluation,
  FeatureFlagChangeEvent,
  FeatureFlagClientLike,
  FeatureFlagErrorEvent,
  FeatureFlagEvaluateOptions,
  FeatureFlagEvaluation,
  FeatureFlagEvaluationContext,
  FeatureFlagEvaluationStatus,
  FeatureFlagEventListener,
  FeatureFlagGateConfig,
  FeatureFlagJsonObject,
  FeatureFlagJsonValue,
  FeatureFlagMatchMode,
  FeatureFlagRefreshEvent,
  FeatureFlagRefreshReason,
  FeatureFlagRuntimeEvent,
  FeatureFlagScopedEvaluator,
  FeatureFlagStatus,
  FeatureFlagUnsubscribe,
  FeatureFlagLoadingConfig,
} from '@decaf-ts/for-angular/feature-flags';
import * as mainPublicApi from '../public-apis';

const PACKAGE_ROOT = process.cwd();
const LIB_ROOT = path.join(PACKAGE_ROOT, 'src', 'lib');
const FORBIDDEN_SPECIFIER = ['@decaf-ts', 'integrations'].join('/');

function walkTypescriptFiles(root: string): string[] {
  const files: string[] = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkTypescriptFiles(full));
    } else if (entry.name.endsWith('.ts')) {
      files.push(full);
    }
  }
  return files;
}

function importSpecifiersOf(content: string): string[] {
  const specifiers: string[] = [];
  for (const match of content.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)) {
    specifiers.push(match[1]);
  }
  for (const match of content.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]/g)) {
    specifiers.push(match[1]);
  }
  for (const match of content.matchAll(/\bimport\s+['"]([^'"]+)['"]/g)) {
    specifiers.push(match[1]);
  }
  return specifiers;
}

describe('feature-flags public subpath', () => {
  it('exposes the runtime surface through @decaf-ts/for-angular/feature-flags', () => {
    expect(featureFlags.FeatureFlagsService).toBeTypeOf('function');
    expect(featureFlags.FeatureFlagDirective).toBeTypeOf('function');
    expect(featureFlags.FeatureFlagLoadingComponent).toBeTypeOf('function');
    expect(featureFlags.featureFlagAdapterFromClient).toBeTypeOf('function');
    expect(featureFlags.provideFeatureFlags).toBeTypeOf('function');
    expect(featureFlags.provideFeatureFlagLoading).toBeTypeOf('function');
    expect(featureFlags.provideFeatureFlagContext).toBeTypeOf('function');
    expect(featureFlags.featureFlagLoadingTheme.host).toBeTypeOf('string');
  });

  it('exposes the injection tokens as distinct tokens', () => {
    const tokens = [
      featureFlags.FEATURE_FLAG_ADAPTER,
      featureFlags.FEATURE_FLAG_DEFAULT_CONTEXT,
      featureFlags.FEATURE_FLAG_LOADING_CONFIG,
      featureFlags.FEATURE_FLAG_KEYS,
    ];

    expect(new Set(tokens).size).toBe(4);
    expect(featureFlags.FEATURE_FLAG_ADAPTER.toString()).toContain(
      'FEATURE_FLAG_ADAPTER'
    );
    expect(featureFlags.FEATURE_FLAG_DEFAULT_CONTEXT.toString()).toContain(
      'FEATURE_FLAG_DEFAULT_CONTEXT'
    );
    expect(featureFlags.FEATURE_FLAG_LOADING_CONFIG.toString()).toContain(
      'FEATURE_FLAG_LOADING_CONFIG'
    );
    expect(featureFlags.FEATURE_FLAG_KEYS.toString()).toContain(
      'FEATURE_FLAG_KEYS'
    );
  });

  it('exposes the contract types through the public subpath', () => {
    const typeSurface: {
      adapter: FeatureFlagAdapter;
      booleanEvaluation: FeatureFlagBooleanEvaluation;
      changeEvent: FeatureFlagChangeEvent;
      client: FeatureFlagClientLike;
      errorEvent: FeatureFlagErrorEvent;
      evaluateOptions: FeatureFlagEvaluateOptions;
      evaluation: FeatureFlagEvaluation;
      context: FeatureFlagEvaluationContext;
      evaluationStatus: FeatureFlagEvaluationStatus;
      eventListener: FeatureFlagEventListener;
      gateConfig: FeatureFlagGateConfig;
      jsonObject: FeatureFlagJsonObject;
      jsonValue: FeatureFlagJsonValue;
      loadingConfig: FeatureFlagLoadingConfig;
      matchMode: FeatureFlagMatchMode;
      refreshEvent: FeatureFlagRefreshEvent;
      refreshReason: FeatureFlagRefreshReason;
      runtimeEvent: FeatureFlagRuntimeEvent;
      scopedEvaluator: FeatureFlagScopedEvaluator;
      status: FeatureFlagStatus;
      unsubscribe: FeatureFlagUnsubscribe;
    } | null = null;

    expect(typeSurface).toBeNull();
  });

  it('declares the ./feature-flags package export, tsconfig alias and entry point', () => {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8')
    ) as { exports?: Record<string, { types?: string; default?: string }> };
    const tsconfig = fs.readFileSync(
      path.join(PACKAGE_ROOT, 'tsconfig.json'),
      'utf8'
    );

    expect(pkg.exports?.['./feature-flags']?.types).toContain(
      'decaf-ts-for-angular-lib-feature-flags.d.ts'
    );
    expect(pkg.exports?.['./feature-flags']?.default).toContain(
      'decaf-ts-for-angular-lib-feature-flags.mjs'
    );
    expect(tsconfig).toContain(
      '"@decaf-ts/for-angular/feature-flags": ["./src/lib/feature-flags/public-api.ts"]'
    );
    expect(
      fs.existsSync(path.join(LIB_ROOT, 'feature-flags', 'public-api.ts'))
    ).toBe(true);
  });

  it('keeps the bundle wall green: no src/lib TypeScript file imports the backend package', () => {
    const violations: string[] = [];
    for (const file of walkTypescriptFiles(LIB_ROOT)) {
      const content = fs.readFileSync(file, 'utf8');
      for (const specifier of importSpecifiersOf(content)) {
        if (
          specifier === FORBIDDEN_SPECIFIER ||
          specifier.startsWith(`${FORBIDDEN_SPECIFIER}/`)
        ) {
          violations.push(
            `${path.relative(LIB_ROOT, file)} imports '${specifier}'`
          );
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('does not re-export feature flags from the main public-apis barrel', () => {
    const source = fs.readFileSync(
      path.join(LIB_ROOT, 'public-apis.ts'),
      'utf8'
    );
    const mainApi = mainPublicApi as Record<string, unknown>;

    expect(source).not.toMatch(/feature-flags/);
    expect(mainApi['FeatureFlagsService']).toBeUndefined();
    expect(mainApi['FeatureFlagDirective']).toBeUndefined();
    expect(mainApi['FeatureFlagLoadingComponent']).toBeUndefined();
    expect(mainApi['featureFlagAdapterFromClient']).toBeUndefined();
    expect(mainApi['provideFeatureFlags']).toBeUndefined();
  });
});
