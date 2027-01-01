/**
 * @module for-angular/feature-flags/feature-flags.service
 * @description Angular DI service exposing feature-flag signals and evaluations.
 * @summary Provides {@link FeatureFlagsService}, a root-level-shaped injectable that wraps a
 * frontend-safe {@link FeatureFlagAdapter}, exposes reactive status and revision signals, evaluates
 * single and aggregate flags, and forwards refresh, registration and runtime event subscriptions.
 */
import {
  DestroyRef,
  Injectable,
  computed,
  inject,
  signal,
  type Signal,
} from '@angular/core';
import type {
  FeatureFlagAdapter,
  FeatureFlagBooleanEvaluation,
  FeatureFlagEvaluation,
  FeatureFlagEvaluationContext,
  FeatureFlagEvaluationStatus,
  FeatureFlagEventListener,
  FeatureFlagEvaluateOptions,
  FeatureFlagMatchMode,
  FeatureFlagRefreshReason,
  FeatureFlagRuntimeEvent,
  FeatureFlagScopedEvaluator,
  FeatureFlagStatus,
  FeatureFlagUnsubscribe,
} from './contract';
import {
  FEATURE_FLAG_ADAPTER,
  FEATURE_FLAG_DEFAULT_CONTEXT,
  FEATURE_FLAG_KEYS,
} from './tokens';

function errorMessageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function normalizeEvaluationStatus(
  status: unknown
): FeatureFlagEvaluationStatus | undefined {
  return status === 'ready' ||
    status === 'loading' ||
    status === 'unknown' ||
    status === 'error'
    ? status
    : undefined;
}

function mapErrorStatus(
  errorCode?: string
): FeatureFlagEvaluationStatus | undefined {
  if (!errorCode) return undefined;
  switch (errorCode) {
    case 'PROVIDER_NOT_READY':
      return 'loading';
    case 'FLAG_NOT_FOUND':
    case 'TYPE_MISMATCH':
    case 'INVALID_CONTEXT':
    case 'TARGETING_KEY_MISSING':
      return 'unknown';
    default:
      return 'error';
  }
}

function keysOf(input: string | readonly string[]): string[] {
  if (typeof input === 'string') return input.length ? [input] : [];
  return Array.isArray(input) ? [...input] : [];
}

function emptyEvaluation(
  key: string,
  status: FeatureFlagEvaluationStatus,
  errorCode: string,
  errorMessage?: string
): FeatureFlagEvaluation {
  return {
    key,
    status,
    value: false,
    enabled: false,
    errorCode,
    ...(errorMessage !== undefined ? { errorMessage } : {}),
  };
}

/**
 * @description Angular service that evaluates feature flags and exposes reactive state.
 * @summary Injects the configured {@link FeatureFlagAdapter}, optional default context and
 * registration keys, tracks adapter runtime events through Angular signals, and provides
 * fail-closed evaluation helpers for directives, components and guards.
 * @class FeatureFlagsService
 * @memberOf module:for-angular/feature-flags/feature-flags.service
 */
@Injectable()
export class FeatureFlagsService {
  private readonly adapter = inject(FEATURE_FLAG_ADAPTER);
  private readonly providedContext = inject(FEATURE_FLAG_DEFAULT_CONTEXT, {
    optional: true,
  });
  private readonly destroyRef = inject(DestroyRef);
  private readonly listeners = new Set<FeatureFlagEventListener>();
  private readonly adapterUnsubscribe?: FeatureFlagUnsubscribe;
  private readonly _status = signal<FeatureFlagStatus>('loading');
  private readonly _revision = signal(0);
  private readonly _error = signal<string | undefined>(undefined);
  private readonly _lastEvent = signal<FeatureFlagRuntimeEvent | undefined>(
    undefined
  );
  private destroyed = false;

  /** Readonly signal reporting the current adapter readiness status. */
  readonly status: Signal<FeatureFlagStatus> = this._status.asReadonly();
  /** Readonly computed signal that is true once the adapter is ready. */
  readonly ready: Signal<boolean> = computed(
    () => this._status() === 'ready'
  );
  /** Readonly signal incremented whenever evaluations may have changed. */
  readonly revision: Signal<number> = this._revision.asReadonly();
  /** Readonly signal containing the most recent adapter error, when present. */
  readonly error: Signal<string | undefined> = this._error.asReadonly();
  /** Readonly signal containing the most recent runtime event, when present. */
  readonly lastEvent: Signal<FeatureFlagRuntimeEvent | undefined> =
    this._lastEvent.asReadonly();

  constructor() {
    const keys = inject(FEATURE_FLAG_KEYS, { optional: true });
    if (keys?.length) this.register(...keys);
    this.syncStatus();
    if (typeof this.adapter.subscribe === 'function') {
      this.adapterUnsubscribe = this.adapter.subscribe((event) =>
        this.handleEvent(event)
      );
    }
    this.watchReady();
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.adapterUnsubscribe?.();
      this.listeners.clear();
    });
  }

  /** Name reported by the configured adapter, when it provides one. */
  get adapterName(): string | undefined {
    return this.adapter.name;
  }

  /**
   * Resolves the evaluation context for a call, preferring an explicit context, then the adapter
   * default context, then the provided default context.
   * @param {FeatureFlagEvaluationContext} context - Optional explicit evaluation context.
   * @returns {FeatureFlagEvaluationContext} Resolved evaluation context.
   */
  resolveContext(
    context?: FeatureFlagEvaluationContext
  ): FeatureFlagEvaluationContext {
    if (context) return context;
    const adapterContext = this.adapter.defaultContext?.();
    if (adapterContext) return adapterContext;
    return this.providedContext ?? {};
  }

  /**
   * Evaluates a single feature flag and normalizes the adapter result.
   * @param {string} key - Feature-flag key to evaluate.
   * @param {FeatureFlagEvaluateOptions} options - Default value, context and combination options.
   * @returns {FeatureFlagEvaluation} Normalized fail-closed evaluation result.
   */
  evaluate(
    key: string,
    options: FeatureFlagEvaluateOptions = {}
  ): FeatureFlagEvaluation {
    this._revision();
    const serviceStatus = this._status();
    if (!key) {
      return emptyEvaluation(
        '',
        serviceStatus === 'error' ? 'error' : 'unknown',
        'NO_KEY',
        'A feature flag key is required'
      );
    }
    const context = this.resolveContext(options.context);
    const defaultValue = options.defaultValue ?? false;
    let raw: FeatureFlagBooleanEvaluation;
    try {
      raw = this.adapter.evaluateBoolean(key, defaultValue, context);
    } catch (error) {
      return emptyEvaluation(
        key,
        'error',
        'ADAPTER_ERROR',
        errorMessageOf(error)
      );
    }
    return this.normalizeEvaluation(key, raw, serviceStatus);
  }

  /**
   * Evaluates one or more feature-flag keys using the requested match mode.
   * @param {string | readonly string[]} keysInput - Flag key or keys to evaluate.
   * @param {FeatureFlagEvaluateOptions} options - Default value, context and combination options.
   * @returns {FeatureFlagEvaluation} Aggregate evaluation result.
   */
  evaluateKeys(
    keysInput: string | readonly string[],
    options: FeatureFlagEvaluateOptions = {}
  ): FeatureFlagEvaluation {
    this._revision();
    const serviceStatus = this._status();
    const keys = keysOf(keysInput);
    if (!keys.length) {
      return emptyEvaluation(
        '',
        serviceStatus === 'error' ? 'error' : 'unknown',
        'NO_KEYS',
        'At least one feature flag key is required'
      );
    }
    const match: FeatureFlagMatchMode = options.match ?? 'any';
    const evaluations = keys.map((key) => this.evaluate(key, options));
    if (match === 'all') {
      const denied = evaluations.find(
        (entry) => entry.status === 'ready' && !entry.enabled
      );
      if (denied) {
        return {
          ...denied,
          key: keys.join(','),
          value: false,
          enabled: false,
        };
      }
      if (evaluations.every((entry) => entry.enabled)) {
        return {
          key: keys.join(','),
          status: 'ready',
          value: true,
          enabled: true,
        };
      }
      return this.pendingAggregate(keys, evaluations);
    }
    const enabled = evaluations.find((entry) => entry.enabled);
    if (enabled) {
      return {
        ...enabled,
        key: keys.join(','),
        status: 'ready',
        value: true,
        enabled: true,
      };
    }
    if (evaluations.every((entry) => entry.status === 'ready')) {
      return {
        key: keys.join(','),
        status: 'ready',
        value: false,
        enabled: false,
      };
    }
    return this.pendingAggregate(keys, evaluations);
  }

  /**
   * Returns whether a feature flag is enabled.
   * @param {string} key - Feature-flag key to evaluate.
   * @param {FeatureFlagEvaluateOptions} options - Default value, context and combination options.
   * @returns {boolean} True only when the evaluation is ready and enabled.
   */
  isEnabled(
    key: string,
    options: FeatureFlagEvaluateOptions = {}
  ): boolean {
    return this.evaluate(key, options).enabled;
  }

  /**
   * Creates a simple boolean evaluator function bound to an optional context.
   * @param {FeatureFlagEvaluationContext} context - Optional context applied to every call.
   * @returns {(key: string, defaultValue?: boolean) => boolean} Evaluator callback.
   */
  evaluator(
    context?: FeatureFlagEvaluationContext
  ): (key: string, defaultValue?: boolean) => boolean {
    return (key: string, defaultValue = false): boolean =>
      this.isEnabled(key, { defaultValue, context });
  }

  /**
   * Creates a scoped evaluator bound to a fixed evaluation context.
   * @param {FeatureFlagEvaluationContext} context - Context applied to every scoped evaluation.
   * @returns {FeatureFlagScopedEvaluator} Evaluator bound to the supplied context.
   */
  forContext(
    context: FeatureFlagEvaluationContext
  ): FeatureFlagScopedEvaluator {
    const scoped = context;
    return {
      context: scoped,
      evaluate: (
        key: string,
        options: Omit<FeatureFlagEvaluateOptions, 'context'> = {}
      ): FeatureFlagEvaluation =>
        this.evaluate(key, { ...options, context: scoped }),
      evaluateKeys: (
        keys: string | readonly string[],
        options: Omit<FeatureFlagEvaluateOptions, 'context'> = {}
      ): FeatureFlagEvaluation =>
        this.evaluateKeys(keys, { ...options, context: scoped }),
      isEnabled: (
        key: string,
        options: Omit<FeatureFlagEvaluateOptions, 'context'> = {}
      ): boolean => this.isEnabled(key, { ...options, context: scoped }),
      refresh: (reason: FeatureFlagRefreshReason = 'context'): Promise<void> =>
        this.refresh(scoped, reason),
    };
  }

  /**
   * Subscribes a listener to runtime events processed by the service.
   * @param {FeatureFlagEventListener} listener - Event callback to register.
   * @returns {FeatureFlagUnsubscribe} Cleanup function that removes the listener.
   */
  subscribe(listener: FeatureFlagEventListener): FeatureFlagUnsubscribe {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Registers feature-flag keys with the adapter and bumps the evaluation revision.
   * @param {...string} keys - Feature-flag keys to register.
   * @returns {void}
   */
  register(...keys: string[]): void {
    if (!keys.length) return;
    this.adapter.register?.(...keys);
    this._revision.update((value) => value + 1);
  }

  /**
   * Refreshes flag state through the adapter and updates service status and revision signals.
   * @param {FeatureFlagEvaluationContext} context - Optional refresh context.
   * @param {FeatureFlagRefreshReason} reason - Trigger reason recorded with the refresh.
   * @returns {Promise<void>} Promise resolved when the refresh finishes.
   */
  async refresh(
    context?: FeatureFlagEvaluationContext,
    reason: FeatureFlagRefreshReason = 'manual'
  ): Promise<void> {
    const resolvedContext = this.resolveContext(context);
    try {
      await this.adapter.refresh?.(resolvedContext, reason);
      if (this.destroyed) return;
      const adapterStatus = this.readAdapterStatus();
      if (adapterStatus) this._status.set(adapterStatus);
      else this._status.set('ready');
      this._error.set(undefined);
      this._revision.update((value) => value + 1);
    } catch (error) {
      if (!this.destroyed) {
        this._error.set(errorMessageOf(error));
        if (!this.readAdapterStatus()) this._status.set('error');
        this._revision.update((value) => value + 1);
      }
      throw error;
    }
  }

  private normalizeEvaluation(
    key: string,
    raw: FeatureFlagBooleanEvaluation | undefined,
    serviceStatus: FeatureFlagStatus
  ): FeatureFlagEvaluation {
    if (!raw || typeof raw !== 'object') {
      return emptyEvaluation(
        key,
        serviceStatus === 'error' ? 'error' : 'unknown',
        'INVALID_EVALUATION',
        'Feature flag adapter returned no evaluation'
      );
    }
    const status: FeatureFlagEvaluationStatus =
      mapErrorStatus(raw.errorCode) ??
      normalizeEvaluationStatus(raw.status) ??
      (serviceStatus === 'ready'
        ? 'ready'
        : serviceStatus === 'error'
          ? 'error'
          : 'loading');
    const enabled = status === 'ready' && raw.value === true;
    const value = status === 'ready' ? raw.value === true : false;
    return {
      key,
      status,
      value,
      enabled,
      ...(raw.reason !== undefined ? { reason: raw.reason } : {}),
      ...(raw.errorCode !== undefined ? { errorCode: raw.errorCode } : {}),
      ...(raw.errorMessage !== undefined
        ? { errorMessage: raw.errorMessage }
        : {}),
      ...(raw.variant !== undefined ? { variant: raw.variant } : {}),
      ...(raw.flagMetadata !== undefined
        ? { flagMetadata: raw.flagMetadata }
        : {}),
    };
  }

  private pendingAggregate(
    keys: string[],
    evaluations: FeatureFlagEvaluation[]
  ): FeatureFlagEvaluation {
    const combinedKey = keys.join(',');
    for (const status of [
      'error',
      'loading',
      'unknown',
    ] as FeatureFlagEvaluationStatus[]) {
      const match = evaluations.find((entry) => entry.status === status);
      if (match) {
        return {
          ...match,
          key: combinedKey,
          value: false,
          enabled: false,
        };
      }
    }
    return {
      key: combinedKey,
      status: 'unknown',
      value: false,
      enabled: false,
    };
  }

  private readAdapterStatus(): FeatureFlagStatus | undefined {
    const raw = this.adapter.status;
    const status = typeof raw === 'function' ? raw() : raw;
    return status === 'ready' || status === 'loading' || status === 'error'
      ? status
      : undefined;
  }

  private syncStatus(): void {
    const status = this.readAdapterStatus();
    if (status) this._status.set(status);
  }

  private handleEvent(event: FeatureFlagRuntimeEvent): void {
    if (this.destroyed) return;
    this._lastEvent.set(event);
    const adapterStatus = this.readAdapterStatus();
    if (adapterStatus) {
      this._status.set(adapterStatus);
    } else if (event.type === 'error') {
      this._status.set('error');
    } else {
      this._status.set('ready');
    }
    if (event.type === 'error') {
      this._error.set(event.error);
    } else if (adapterStatus === 'ready' || adapterStatus === undefined) {
      const stale = event.type === 'refresh' && event.stale === true;
      if (!stale) this._error.set(undefined);
      else {
        this._error.set(
          this._error() ?? 'Feature flag refresh completed with stale data'
        );
      }
    }
    this._revision.update((value) => value + 1);
    for (const listener of [...this.listeners]) {
      try {
        listener(event);
      } catch {
        // Observability handlers must never break flag notifications.
      }
    }
  }

  private watchReady(): void {
    if (typeof this.adapter.whenReady !== 'function') return;
    let pending: Promise<void> | void;
    try {
      pending = this.adapter.whenReady();
    } catch (error) {
      this.handleEvent({
        type: 'error',
        provider: this.adapter.name,
        reason: 'initialize',
        error: errorMessageOf(error),
        refreshedAt: Date.now(),
      });
      return;
    }
    Promise.resolve(pending)
      .then(() => {
        if (this.destroyed) return;
        this.handleEvent({
          type: 'refresh',
          provider: this.adapter.name,
          reason: 'warm',
          refreshedAt: Date.now(),
        });
      })
      .catch((error: unknown) => {
        if (this.destroyed) return;
        this.handleEvent({
          type: 'error',
          provider: this.adapter.name,
          reason: 'initialize',
          error: errorMessageOf(error),
          refreshedAt: Date.now(),
        });
      });
  }
}
