/**
 * @module for-angular/feature-flags/providers
 * @description Angular provider helpers for the feature-flags entry point.
 * @summary Exposes {@link provideFeatureFlags}, {@link provideFeatureFlagLoading} and
 * {@link provideFeatureFlagContext} to configure the adapter, registration keys, default context
 * and loading UI through Angular's environment providers and injector providers.
 */
import {
  makeEnvironmentProviders,
  type EnvironmentProviders,
  type Provider,
} from '@angular/core';
import type { FeatureFlagAdapter, FeatureFlagEvaluationContext } from './contract';
import { FeatureFlagsService } from './feature-flags.service';
import {
  FEATURE_FLAG_ADAPTER,
  FEATURE_FLAG_DEFAULT_CONTEXT,
  FEATURE_FLAG_KEYS,
  FEATURE_FLAG_LOADING_CONFIG,
  type FeatureFlagLoadingConfig,
} from './tokens';

/**
 * @description Configuration accepted by {@link provideFeatureFlags}.
 * @interface FeatureFlagProviderConfig
 * @memberOf module:for-angular/feature-flags/providers
 */
export interface FeatureFlagProviderConfig {
  /** Frontend-safe adapter used by the injected {@link FeatureFlagsService}. */
  readonly adapter: FeatureFlagAdapter;
  /** Optional loading UI configuration used by pending gates. */
  readonly loading?: FeatureFlagLoadingConfig;
  /** Optional default evaluation context for all flags. */
  readonly context?: FeatureFlagEvaluationContext;
  /** Optional flag keys registered with the adapter on service creation. */
  readonly keys?: readonly string[];
}

function isProviderConfig(
  value: FeatureFlagAdapter | FeatureFlagProviderConfig
): value is FeatureFlagProviderConfig {
  return (
    !!value &&
    typeof value === 'object' &&
    'adapter' in value &&
    !!value.adapter &&
    typeof value.adapter.evaluateBoolean === 'function'
  );
}

/**
 * @description Creates environment providers for the Angular feature-flags service.
 * @summary Accepts either a bare {@link FeatureFlagAdapter} or a {@link FeatureFlagProviderConfig},
 * normalizes it, and provides the adapter token, optional keys/context/loading config and
 * {@link FeatureFlagsService}.
 * @param {FeatureFlagAdapter | FeatureFlagProviderConfig} config - Adapter or provider configuration.
 * @returns {EnvironmentProviders} Environment providers to pass to `bootstrapApplication` or a route.
 */
export function provideFeatureFlags(
  config: FeatureFlagAdapter | FeatureFlagProviderConfig
): EnvironmentProviders {
  const normalized: FeatureFlagProviderConfig = isProviderConfig(config)
    ? config
    : { adapter: config };
  const providers: Provider[] = [
    { provide: FEATURE_FLAG_ADAPTER, useValue: normalized.adapter },
    {
      provide: FEATURE_FLAG_KEYS,
      useValue: normalized.keys ? [...normalized.keys] : undefined,
    },
    FeatureFlagsService,
  ];
  if (normalized.context) {
    providers.push({
      provide: FEATURE_FLAG_DEFAULT_CONTEXT,
      useValue: normalized.context,
    });
  }
  if (normalized.loading) {
    providers.push({
      provide: FEATURE_FLAG_LOADING_CONFIG,
      useValue: normalized.loading,
    });
  }
  return makeEnvironmentProviders(providers);
}

/**
 * @description Provides loading UI configuration for pending feature-flag gates.
 * @param {FeatureFlagLoadingConfig} config - Template, component, text, aria label and hide options.
 * @returns {Provider} Angular injector provider for {@link FEATURE_FLAG_LOADING_CONFIG}.
 */
export function provideFeatureFlagLoading(
  config: FeatureFlagLoadingConfig
): Provider {
  return { provide: FEATURE_FLAG_LOADING_CONFIG, useValue: config };
}

/**
 * @description Provides the default evaluation context for feature flags.
 * @param {FeatureFlagEvaluationContext} context - Context applied when evaluations omit one.
 * @returns {Provider} Angular injector provider for {@link FEATURE_FLAG_DEFAULT_CONTEXT}.
 */
export function provideFeatureFlagContext(
  context: FeatureFlagEvaluationContext
): Provider {
  return { provide: FEATURE_FLAG_DEFAULT_CONTEXT, useValue: context };
}
