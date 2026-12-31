/**
 * @module for-angular/feature-flags/contract
 * @description Public contracts for the Angular feature-flags entry point.
 * @summary Defines the frontend-safe {@link FeatureFlagAdapter} boundary, evaluation context and result
 * shapes, runtime event notifications, and the gate directive configuration used by
 * `@decaf-ts/for-angular/feature-flags`. It intentionally stays free of Angular and
 * `@decaf-ts/integrations` imports so hosts can adapt any client at the app layer.
 */

/**
 * @description JSON-compatible value accepted in feature-flag evaluation contexts, metadata and
 * adapter payloads.
 * @summary Recursive representation of the JSON primitives, arrays and objects allowed in flag context.
 */
export type FeatureFlagJsonValue =
  | string
  | number
  | boolean
  | null
  | FeatureFlagJsonValue[]
  | { [key: string]: FeatureFlagJsonValue };

/**
 * @description JSON object keyed by feature-flag context attribute names.
 * @summary A record whose values are JSON-compatible feature-flag values.
 */
export type FeatureFlagJsonObject = Record<string, FeatureFlagJsonValue>;

/**
 * @description Context passed to an adapter when evaluating a feature flag.
 * @summary Carries targeting identity plus optional user, account, namespace, model, route and
 * service attributes; unknown JSON attributes are forwarded to the adapter.
 * @interface FeatureFlagEvaluationContext
 * @memberOf module:for-angular/feature-flags/contract
 */
export interface FeatureFlagEvaluationContext {
  /** Stable targeting key identifying the subject of the evaluation. */
  targetingKey?: string;
  /** User attributes, optionally carrying `id`, `roles` and `namespaces`. */
  user?: FeatureFlagJsonObject & {
    /** User identifier. */
    id?: string;
    /** Roles assigned to the user. */
    roles?: string[];
    /** Namespaces available to the user. */
    namespaces?: string[];
  };
  /** Account attributes, optionally carrying `id`, `plan` and `config`. */
  account?: FeatureFlagJsonObject & {
    /** Account identifier. */
    id?: string;
    /** Account subscription plan. */
    plan?: string;
    /** Arbitrary account configuration attributes. */
    config?: FeatureFlagJsonObject;
  };
  /** Active namespace used for namespace-scoped gates. */
  namespace?: string;
  /** Active model name used for model-scoped gates. */
  model?: string;
  /** Active route used for route-scoped gates. */
  route?: string;
  /** Active service name used for service-scoped gates. */
  service?: string;
  /** Additional JSON-compatible context attributes. */
  [key: string]: FeatureFlagJsonValue | undefined;
}

/**
 * @description Reason attached to a feature-flag refresh or lifecycle event.
 * @summary Known refresh triggers plus open string values for custom adapter reasons.
 */
export type FeatureFlagRefreshReason =
  | 'initialize'
  | 'manual'
  | 'poll'
  | 'ttl-expired'
  | 'environment'
  | 'context'
  | 'invalidation'
  | 'warm'
  | (string & {});

/**
 * @description Event emitted when the adapter refreshes its flag state.
 * @interface FeatureFlagRefreshEvent
 * @memberOf module:for-angular/feature-flags/contract
 */
export interface FeatureFlagRefreshEvent {
  /** Discriminator identifying a refresh event. */
  readonly type: 'refresh';
  /** Optional provider name that produced the refresh. */
  readonly provider?: string;
  /** Trigger that caused the refresh. */
  readonly reason: FeatureFlagRefreshReason;
  /** Timestamp in milliseconds when the refresh completed. */
  readonly refreshedAt: number;
  /** Whether the refreshed data was served while stale. */
  readonly stale?: boolean;
}

/**
 * @description Event emitted when evaluated flag values change after a refresh.
 * @interface FeatureFlagChangeEvent
 * @memberOf module:for-angular/feature-flags/contract
 */
export interface FeatureFlagChangeEvent {
  /** Discriminator identifying a change event. */
  readonly type: 'change';
  /** Optional provider name that produced the change. */
  readonly provider?: string;
  /** Trigger that caused the change. */
  readonly reason: FeatureFlagRefreshReason;
  /** Keys whose evaluated value changed. */
  readonly changedKeys: string[];
  /** Keys that appeared since the previous snapshot. */
  readonly addedKeys: string[];
  /** Keys that disappeared since the previous snapshot. */
  readonly removedKeys: string[];
  /** Timestamp in milliseconds when the change was observed. */
  readonly refreshedAt: number;
}

/**
 * @description Event emitted when the adapter encounters an error.
 * @interface FeatureFlagErrorEvent
 * @memberOf module:for-angular/feature-flags/contract
 */
export interface FeatureFlagErrorEvent {
  /** Discriminator identifying an error event. */
  readonly type: 'error';
  /** Optional provider name that produced the error. */
  readonly provider?: string;
  /** Optional trigger associated with the failure. */
  readonly reason?: FeatureFlagRefreshReason;
  /** Human-readable error message. */
  readonly error: string;
  /** Timestamp in milliseconds when the error occurred. */
  readonly refreshedAt: number;
}

/**
 * @description Union of all runtime events delivered by a feature-flag adapter.
 * @summary Discriminated union of refresh, change and error notifications.
 */
export type FeatureFlagRuntimeEvent =
  | FeatureFlagRefreshEvent
  | FeatureFlagChangeEvent
  | FeatureFlagErrorEvent;

/**
 * @description Listener subscribed to adapter runtime events.
 * @summary Callback invoked with each {@link FeatureFlagRuntimeEvent}.
 */
export type FeatureFlagEventListener = (event: FeatureFlagRuntimeEvent) => void;

/**
 * @description Function returned by an event subscription that removes the listener.
 * @summary Idempotent cleanup callback for {@link FeatureFlagAdapter.subscribe}.
 */
export type FeatureFlagUnsubscribe = () => void;

/**
 * @description Overall readiness state of the feature-flag adapter or service.
 * @summary The adapter starts `loading`, becomes `ready` once usable, or reports `error`.
 */
export type FeatureFlagStatus = 'loading' | 'ready' | 'error';

/**
 * @description Status of a single feature-flag evaluation.
 * @summary Distinguishes ready results from loading, unknown and error outcomes.
 */
export type FeatureFlagEvaluationStatus =
  | 'ready'
  | 'loading'
  | 'unknown'
  | 'error';

/**
 * @description Combination rule applied when evaluating multiple feature-flag keys.
 * @summary `any` enables when at least one key is enabled; `all` requires every key to be enabled.
 */
export type FeatureFlagMatchMode = 'any' | 'all';

/**
 * @description Raw boolean evaluation returned by a feature-flag adapter.
 * @interface FeatureFlagBooleanEvaluation
 * @memberOf module:for-angular/feature-flags/contract
 */
export interface FeatureFlagBooleanEvaluation {
  /** Evaluated boolean flag value. */
  value: boolean;
  /** Optional evaluation status reported by the provider. */
  status?: FeatureFlagEvaluationStatus;
  /** Optional variant selected by the provider. */
  variant?: string;
  /** Optional human-readable reason for the evaluation. */
  reason?: string;
  /** Provider error code when evaluation did not succeed. */
  errorCode?: string;
  /** Provider error message when evaluation did not succeed. */
  errorMessage?: string;
  /** Arbitrary provider metadata attached to the evaluation. */
  flagMetadata?: Record<string, string | number | boolean>;
  /** Flag key associated with the evaluation when reported by the provider. */
  flagKey?: string;
}

/**
 * @description Normalized feature-flag evaluation exposed by `FeatureFlagsService`.
 * @interface FeatureFlagEvaluation
 * @memberOf module:for-angular/feature-flags/contract
 */
export interface FeatureFlagEvaluation {
  /** Evaluated flag key (or comma-joined keys for aggregate evaluations). */
  readonly key: string;
  /** Normalized evaluation status. */
  readonly status: FeatureFlagEvaluationStatus;
  /** Evaluated boolean value; `false` unless the evaluation is ready. */
  readonly value: boolean;
  /** Whether the gate is enabled; true only when ready and evaluated true. */
  readonly enabled: boolean;
  /** Optional reason returned by the provider. */
  readonly reason?: string;
  /** Optional provider error code. */
  readonly errorCode?: string;
  /** Optional provider error message. */
  readonly errorMessage?: string;
  /** Optional variant returned by the provider. */
  readonly variant?: string;
  /** Optional provider metadata. */
  readonly flagMetadata?: Record<string, string | number | boolean>;
}

/**
 * @description Frontend-safe adapter contract consumed by the Angular feature-flags entry.
 * @summary Abstracts flag evaluation, readiness, refresh, registration and runtime events so a host
 * can bridge any provider (for example an `@decaf-ts/integrations/feature-flags` runtime) without
 * importing the integration package inside the Angular library.
 * @interface FeatureFlagAdapter
 * @memberOf module:for-angular/feature-flags/contract
 */
export interface FeatureFlagAdapter {
  /** Optional provider name reported by the service and runtime events. */
  readonly name?: string;
  /** Current adapter status as a value or lazy getter. */
  readonly status?: FeatureFlagStatus | (() => FeatureFlagStatus);
  /**
   * Evaluates a boolean flag synchronously.
   * @param {string} key - Feature-flag key to evaluate.
   * @param {boolean} defaultValue - Value to use when the key is not defined.
   * @param {FeatureFlagEvaluationContext} context - Optional evaluation context.
   * @returns {FeatureFlagBooleanEvaluation} Raw boolean evaluation supplied by the adapter.
   */
  evaluateBoolean(
    key: string,
    defaultValue: boolean,
    context?: FeatureFlagEvaluationContext
  ): FeatureFlagBooleanEvaluation;
  /**
   * Subscribes to adapter runtime events.
   * @param {FeatureFlagEventListener} listener - Event callback to register.
   * @returns {FeatureFlagUnsubscribe} Cleanup function that unsubscribes the listener.
   */
  subscribe?(listener: FeatureFlagEventListener): FeatureFlagUnsubscribe;
  /**
   * Refreshes flag state from the provider.
   * @param {FeatureFlagEvaluationContext} context - Optional refresh context.
   * @param {FeatureFlagRefreshReason} reason - Optional trigger reason.
   * @returns {Promise<void> | void} Promise or synchronous completion.
   */
  refresh?(
    context?: FeatureFlagEvaluationContext,
    reason?: FeatureFlagRefreshReason
  ): Promise<void> | void;
  /**
   * Registers flag keys with the provider for streaming or prefetch.
   * @param {...string} keys - Feature-flag keys to register.
   * @returns {void}
   */
  register?(...keys: string[]): void;
  /**
   * Returns the adapter's default evaluation context.
   * @returns {FeatureFlagEvaluationContext | undefined} Default context when available.
   */
  defaultContext?(): FeatureFlagEvaluationContext | undefined;
  /**
   * Resolves once the adapter has warmed up.
   * @returns {Promise<void> | void} Promise or synchronous completion.
   */
  whenReady?(): Promise<void> | void;
}

/**
 * @description Structural shape of a provider client that can be adapted into a {@link FeatureFlagAdapter}.
 * @summary Supports nested `client()` accessors, provider status mapping, context accessors, key
 * registration, event subscriptions, refreshes and boolean evaluation details/value methods.
 * @interface FeatureFlagClientLike
 * @memberOf module:for-angular/feature-flags/contract
 */
export interface FeatureFlagClientLike {
  /** Optional provider metadata describing the domain and client name. */
  readonly metadata?: { domain?: string; name?: string };
  /** Optional provider-style status string mapped to {@link FeatureFlagStatus}. */
  readonly providerStatus?: string;
  /** Optional current provider evaluation context. */
  readonly currentContext?: FeatureFlagEvaluationContext;
  /**
   * Returns the underlying client instance when this object wraps one.
   * @returns {FeatureFlagClientLike | undefined} Underlying client, or undefined.
   */
  client?(): FeatureFlagClientLike | undefined;
  /**
   * Returns the provider's current evaluation context.
   * @returns {FeatureFlagEvaluationContext | undefined} Provider context when available.
   */
  context?(): FeatureFlagEvaluationContext | undefined;
  /**
   * Registers flag keys with the provider.
   * @param {...string} keys - Feature-flag keys to register.
   * @returns {void}
   */
  register?(...keys: string[]): void;
  /**
   * Subscribes to provider runtime events.
   * @param {FeatureFlagEventListener} listener - Event callback to register.
   * @returns {FeatureFlagUnsubscribe} Cleanup function that unsubscribes the listener.
   */
  subscribe?(listener: FeatureFlagEventListener): FeatureFlagUnsubscribe;
  /**
   * Refreshes flag state from the provider.
   * @param {FeatureFlagEvaluationContext} context - Optional refresh context.
   * @param {FeatureFlagRefreshReason} reason - Optional trigger reason.
   * @returns {Promise<void> | void} Promise or synchronous completion.
   */
  refresh?(
    context?: FeatureFlagEvaluationContext,
    reason?: FeatureFlagRefreshReason
  ): Promise<void> | void;
  /**
   * Evaluates a boolean flag and returns full provider details.
   * @param {string} key - Feature-flag key to evaluate.
   * @param {boolean} defaultValue - Value to use when the key is not defined.
   * @param {FeatureFlagEvaluationContext} context - Optional evaluation context.
   * @returns {FeatureFlagBooleanEvaluation} Detailed boolean evaluation.
   */
  getBooleanDetails?(
    key: string,
    defaultValue: boolean,
    context?: FeatureFlagEvaluationContext
  ): FeatureFlagBooleanEvaluation;
  /**
   * Evaluates a boolean flag to its raw value.
   * @param {string} key - Feature-flag key to evaluate.
   * @param {boolean} defaultValue - Value to use when the key is not defined.
   * @param {FeatureFlagEvaluationContext} context - Optional evaluation context.
   * @returns {boolean} Evaluated boolean value.
   */
  getBooleanValue?(
    key: string,
    defaultValue: boolean,
    context?: FeatureFlagEvaluationContext
  ): boolean;
}

/**
 * @description Options accepted by service evaluation helpers.
 * @interface FeatureFlagEvaluateOptions
 * @memberOf module:for-angular/feature-flags/contract
 */
export interface FeatureFlagEvaluateOptions {
  /** Default value used when a key is absent; defaults to `false`. */
  readonly defaultValue?: boolean;
  /** Context overriding the adapter/service default for this evaluation. */
  readonly context?: FeatureFlagEvaluationContext;
  /** Combination mode for multi-key evaluations; defaults to `any`. */
  readonly match?: FeatureFlagMatchMode;
}

/**
 * @description Evaluator bound to a fixed evaluation context.
 * @summary Returned by `FeatureFlagsService.forContext` to evaluate keys consistently for one
 * subject or render scope.
 * @interface FeatureFlagScopedEvaluator
 * @memberOf module:for-angular/feature-flags/contract
 */
export interface FeatureFlagScopedEvaluator {
  /** Context applied to every evaluation on this scoped evaluator. */
  readonly context: FeatureFlagEvaluationContext;
  /**
   * Evaluates one flag key with the bound context.
   * @param {string} key - Feature-flag key to evaluate.
   * @param {Omit<FeatureFlagEvaluateOptions, 'context'>} options - Evaluation options without context.
   * @returns {FeatureFlagEvaluation} Normalized evaluation result.
   */
  evaluate(
    key: string,
    options?: Omit<FeatureFlagEvaluateOptions, 'context'>
  ): FeatureFlagEvaluation;
  /**
   * Evaluates one or more keys with the bound context.
   * @param {string | readonly string[]} keys - Key or keys to evaluate.
   * @param {Omit<FeatureFlagEvaluateOptions, 'context'>} options - Evaluation options without context.
   * @returns {FeatureFlagEvaluation} Aggregate evaluation result.
   */
  evaluateKeys(
    keys: string | readonly string[],
    options?: Omit<FeatureFlagEvaluateOptions, 'context'>
  ): FeatureFlagEvaluation;
  /**
   * Returns whether a flag is enabled under the bound context.
   * @param {string} key - Feature-flag key to evaluate.
   * @param {Omit<FeatureFlagEvaluateOptions, 'context'>} options - Evaluation options without context.
   * @returns {boolean} True when the flag is ready and enabled.
   */
  isEnabled(
    key: string,
    options?: Omit<FeatureFlagEvaluateOptions, 'context'>
  ): boolean;
  /**
   * Refreshes flag state using the bound context.
   * @param {FeatureFlagRefreshReason} reason - Optional trigger reason.
   * @returns {Promise<void>} Promise resolved when refresh completes.
   */
  refresh(reason?: FeatureFlagRefreshReason): Promise<void>;
}

/**
 * @description Configuration understood by the `dcfFeatureFlag` structural directive.
 * @interface FeatureFlagGateConfig
 * @memberOf module:for-angular/feature-flags/contract
 */
export interface FeatureFlagGateConfig {
  /** Flag key or keys evaluated for the gate. */
  readonly keys: string | readonly string[];
  /** Combination mode for multiple keys; defaults to `any`. */
  readonly match?: FeatureFlagMatchMode;
  /** Default value used when a key is absent; defaults to `false`. */
  readonly defaultValue?: boolean;
  /** Context applied to this gate evaluation. */
  readonly context?: FeatureFlagEvaluationContext;
  /** Custom loading template or component type rendered while the gate is pending. */
  readonly loading?: unknown;
  /** Template rendered when the gate is ready and denied. */
  readonly else?: unknown;
  /** Whether to hide the gated content while flags are loading instead of showing a loading state. */
  readonly hideWhileLoading?: boolean;
}
