/**
 * @module lib/feature-flags/providers.spec
 * @description Unit specs for the feature-flags providers.
 * @summary Proves `provideFeatureFlags` (bare adapter and full config), the
 * keys/context/loading token wiring and key registration, and the standalone
 * `provideFeatureFlagLoading` / `provideFeatureFlagContext` helpers.
 */
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import type {
  FeatureFlagAdapter,
  FeatureFlagEvaluationContext,
} from './contract';
import { FeatureFlagsService } from './feature-flags.service';
import {
  provideFeatureFlagContext,
  provideFeatureFlagLoading,
  provideFeatureFlags,
} from './providers';
import {
  FEATURE_FLAG_ADAPTER,
  FEATURE_FLAG_DEFAULT_CONTEXT,
  FEATURE_FLAG_KEYS,
  FEATURE_FLAG_LOADING_CONFIG,
  type FeatureFlagLoadingConfig,
} from './tokens';

class RecordingAdapter implements FeatureFlagAdapter {
  readonly name = 'recording-adapter';
  readonly registerCalls: string[][] = [];

  evaluateBoolean(): { value: boolean } {
    return { value: false };
  }

  register(...keys: string[]): void {
    this.registerCalls.push(keys);
  }
}

describe('feature-flags providers', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('provideFeatureFlags(adapter) provides the adapter and service and leaves optional tokens unset', () => {
    const adapter = new RecordingAdapter();
    TestBed.configureTestingModule({
      providers: [provideFeatureFlags(adapter)],
    });

    const service = TestBed.inject(FeatureFlagsService);

    expect(TestBed.inject(FEATURE_FLAG_ADAPTER)).toBe(adapter);
    expect(service).toBeInstanceOf(FeatureFlagsService);
    expect(service.adapterName).toBe('recording-adapter');
    expect(service.status()).toBe('loading');
    expect(TestBed.inject(FEATURE_FLAG_KEYS, null, { optional: true })).toBeUndefined();
    expect(
      TestBed.inject(FEATURE_FLAG_DEFAULT_CONTEXT, null, { optional: true })
    ).toBeNull();
    expect(
      TestBed.inject(FEATURE_FLAG_LOADING_CONFIG, null, { optional: true })
    ).toBeNull();
    expect(adapter.registerCalls).toEqual([]);
  });

  it('provideFeatureFlags(config) provides keys, context and loading tokens and registers keys', () => {
    const adapter = new RecordingAdapter();
    const context: FeatureFlagEvaluationContext = {
      targetingKey: 'tenant-a',
      namespace: 'billing',
    };
    const loading: FeatureFlagLoadingConfig = {
      text: 'Checking flags...',
      ariaLabel: 'Checking feature flags',
    };
    const keys = ['alpha', 'beta'];

    TestBed.configureTestingModule({
      providers: [
        provideFeatureFlags({
          adapter,
          keys,
          context,
          loading,
        }),
      ],
    });

    const service = TestBed.inject(FeatureFlagsService);

    expect(TestBed.inject(FEATURE_FLAG_ADAPTER)).toBe(adapter);
    expect(TestBed.inject(FEATURE_FLAG_KEYS)).toEqual(['alpha', 'beta']);
    expect(TestBed.inject(FEATURE_FLAG_KEYS)).not.toBe(keys);
    expect(TestBed.inject(FEATURE_FLAG_DEFAULT_CONTEXT)).toBe(context);
    expect(TestBed.inject(FEATURE_FLAG_LOADING_CONFIG)).toEqual(loading);
    expect(service.resolveContext()).toBe(context);
    expect(adapter.registerCalls).toEqual([['alpha', 'beta']]);
    expect(service.revision()).toBe(1);
  });

  it('provideFeatureFlagLoading and provideFeatureFlagContext provide their tokens', () => {
    const loading: FeatureFlagLoadingConfig = { hideWhileLoading: true };
    const context: FeatureFlagEvaluationContext = { targetingKey: 'user-1' };

    TestBed.configureTestingModule({
      providers: [
        provideFeatureFlagLoading(loading),
        provideFeatureFlagContext(context),
      ],
    });

    expect(TestBed.inject(FEATURE_FLAG_LOADING_CONFIG)).toBe(loading);
    expect(TestBed.inject(FEATURE_FLAG_DEFAULT_CONTEXT)).toBe(context);
  });
});
