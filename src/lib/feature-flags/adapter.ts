/**
 * @module for-angular/feature-flags/adapter
 * @description Bridge from provider-like clients to the Angular feature-flag adapter contract.
 * @summary Exposes {@link featureFlagAdapterFromClient} and {@link FeatureFlagAdapterOptions} to
 * wrap an object implementing {@link FeatureFlagClientLike} as a frontend-safe
 * {@link FeatureFlagAdapter} without importing provider or integrations packages.
 */
import type {
  FeatureFlagAdapter,
  FeatureFlagBooleanEvaluation,
  FeatureFlagClientLike,
  FeatureFlagEvaluationContext,
  FeatureFlagEventListener,
  FeatureFlagRefreshReason,
  FeatureFlagStatus,
  FeatureFlagUnsubscribe,
} from './contract';

/**
 * @description Options that customize {@link featureFlagAdapterFromClient}.
 * @interface FeatureFlagAdapterOptions
 * @memberOf module:for-angular/feature-flags/adapter
 */
export interface FeatureFlagAdapterOptions {
  /** Explicit adapter name overriding client metadata. */
  readonly name?: string;
  /** Explicit status value or getter overriding the client provider status mapping. */
  readonly status?: FeatureFlagStatus | (() => FeatureFlagStatus);
  /** Optional readiness hook awaited by the service to mark the adapter warm. */
  readonly whenReady?: () => Promise<void> | void;
  /** Optional default context provider, taking precedence over the client context. */
  readonly defaultContext?: () =>
    | FeatureFlagEvaluationContext
    | undefined;
}

function clientOf(
  source: FeatureFlagClientLike
): FeatureFlagClientLike {
  if (typeof source.client === 'function') {
    return source.client() ?? source;
  }
  return source;
}

function mapProviderStatus(status?: string): FeatureFlagStatus | undefined {
  if (!status) return undefined;
  switch (status) {
    case 'READY':
      return 'ready';
    case 'ERROR':
    case 'FATAL':
      return 'error';
    default:
      return 'loading';
  }
}

/**
 * @description Adapts a provider-like client to the frontend-safe {@link FeatureFlagAdapter} contract.
 * @summary Resolves nested clients, maps provider status strings, forwards context, evaluation,
 * refresh, registration and event subscriptions, and falls back to a fail-closed `NO_EVALUATOR`
 * result when the client exposes no boolean evaluator.
 * @param {FeatureFlagClientLike} source - Client-like object to adapt.
 * @param {FeatureFlagAdapterOptions} options - Optional overrides for name, status, readiness and context.
 * @returns {FeatureFlagAdapter} Adapter suitable for {@link provideFeatureFlags}.
 */
export function featureFlagAdapterFromClient(
  source: FeatureFlagClientLike,
  options: FeatureFlagAdapterOptions = {}
): FeatureFlagAdapter {
  const resolveTarget = (): FeatureFlagClientLike => clientOf(source);
  const readStatus = (): FeatureFlagStatus | undefined => {
    const configured = options.status;
    if (typeof configured === 'function') return configured();
    if (configured) return configured;
    return mapProviderStatus(resolveTarget().providerStatus);
  };
  const readContext = (): FeatureFlagEvaluationContext | undefined => {
    if (typeof options.defaultContext === 'function') {
      return options.defaultContext();
    }
    const target = resolveTarget();
    if (typeof source.context === 'function') return source.context();
    if (target.currentContext) return target.currentContext;
    return typeof target.context === 'function'
      ? target.context()
      : undefined;
  };
  const adapter: FeatureFlagAdapter = {
    get name(): string | undefined {
      const target = resolveTarget();
      return (
        options.name ??
        target.metadata?.name ??
        target.metadata?.domain ??
        'feature-flag-adapter'
      );
    },
    get status(): FeatureFlagStatus | undefined {
      return readStatus();
    },
    evaluateBoolean(
      key: string,
      defaultValue: boolean,
      context?: FeatureFlagEvaluationContext
    ): FeatureFlagBooleanEvaluation {
      const target = resolveTarget();
      const resolvedContext = context ?? readContext();
      if (typeof target.getBooleanDetails === 'function') {
        return target.getBooleanDetails(key, defaultValue, resolvedContext);
      }
      if (typeof target.getBooleanValue === 'function') {
        return {
          value:
            target.getBooleanValue(key, defaultValue, resolvedContext) === true,
        };
      }
      return {
        value: false,
        status: 'unknown',
        errorCode: 'NO_EVALUATOR',
        errorMessage:
          'Feature flag client does not provide a boolean evaluator',
      };
    },
    subscribe(listener: FeatureFlagEventListener): FeatureFlagUnsubscribe {
      const target = resolveTarget();
      const subscribe = source.subscribe
        ? source.subscribe.bind(source)
        : target.subscribe
          ? target.subscribe.bind(target)
          : undefined;
      if (!subscribe) return (): void => undefined;
      return subscribe(listener);
    },
    refresh(
      context?: FeatureFlagEvaluationContext,
      reason?: FeatureFlagRefreshReason
    ): Promise<void> | void {
      const target = resolveTarget();
      const refresh = source.refresh
        ? source.refresh.bind(source)
        : target.refresh
          ? target.refresh.bind(target)
          : undefined;
      return refresh?.(context, reason);
    },
    register(...keys: string[]): void {
      const target = resolveTarget();
      const register = source.register
        ? source.register.bind(source)
        : target.register
          ? target.register.bind(target)
          : undefined;
      register?.(...keys);
    },
    defaultContext(): FeatureFlagEvaluationContext | undefined {
      return readContext();
    },
  };
  if (options.whenReady) {
    adapter.whenReady = (): Promise<void> | void => options.whenReady?.();
  }
  return adapter;
}
