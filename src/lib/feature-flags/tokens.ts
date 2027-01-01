/**
 * @module for-angular/feature-flags/tokens
 * @description Angular injection tokens for the feature-flags entry point.
 * @summary Defines {@link FeatureFlagLoadingConfig} and the tokens for the adapter, default
 * evaluation context, loading configuration and registration keys consumed by
 * `FeatureFlagsService` and `FeatureFlagDirective`.
 */
import { InjectionToken, type TemplateRef, type Type } from '@angular/core';
import type { FeatureFlagAdapter, FeatureFlagEvaluationContext } from './contract';

/**
 * @description Loading UI configuration used while feature-flag gates are pending.
 * @interface FeatureFlagLoadingConfig
 * @memberOf module:for-angular/feature-flags/tokens
 */
export interface FeatureFlagLoadingConfig {
  /** Custom template rendered as the pending state. */
  readonly template?: TemplateRef<unknown>;
  /** Custom component type rendered as the pending state. */
  readonly component?: Type<unknown>;
  /** Text message rendered by the built-in loading component. */
  readonly text?: string;
  /** Accessible label applied to the built-in loading component. */
  readonly ariaLabel?: string;
  /** Whether gates should render nothing while loading instead of a loading state. */
  readonly hideWhileLoading?: boolean;
}

/**
 * @description Injection token supplying the configured feature-flag adapter.
 * @type {InjectionToken<FeatureFlagAdapter>}
 * @const FEATURE_FLAG_ADAPTER
 * @memberOf module:for-angular/feature-flags/tokens
 */
export const FEATURE_FLAG_ADAPTER =
  new InjectionToken<FeatureFlagAdapter>('FEATURE_FLAG_ADAPTER');

/**
 * @description Injection token supplying the default feature-flag evaluation context.
 * @type {InjectionToken<FeatureFlagEvaluationContext>}
 * @const FEATURE_FLAG_DEFAULT_CONTEXT
 * @memberOf module:for-angular/feature-flags/tokens
 */
export const FEATURE_FLAG_DEFAULT_CONTEXT =
  new InjectionToken<FeatureFlagEvaluationContext>(
    'FEATURE_FLAG_DEFAULT_CONTEXT'
  );

/**
 * @description Injection token supplying the loading UI configuration for pending gates.
 * @type {InjectionToken<FeatureFlagLoadingConfig>}
 * @const FEATURE_FLAG_LOADING_CONFIG
 * @memberOf module:for-angular/feature-flags/tokens
 */
export const FEATURE_FLAG_LOADING_CONFIG =
  new InjectionToken<FeatureFlagLoadingConfig>('FEATURE_FLAG_LOADING_CONFIG');

/**
 * @description Injection token supplying feature-flag keys registered on service creation.
 * @type {InjectionToken<readonly string[]>}
 * @const FEATURE_FLAG_KEYS
 * @memberOf module:for-angular/feature-flags/tokens
 */
export const FEATURE_FLAG_KEYS = new InjectionToken<readonly string[]>(
  'FEATURE_FLAG_KEYS'
);
