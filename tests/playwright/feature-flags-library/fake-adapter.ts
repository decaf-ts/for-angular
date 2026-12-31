import type {
  FeatureFlagAdapter,
  FeatureFlagBooleanEvaluation,
  FeatureFlagEvaluationContext,
  FeatureFlagEventListener,
  FeatureFlagRefreshReason,
  FeatureFlagRuntimeEvent,
  FeatureFlagStatus,
  FeatureFlagUnsubscribe,
} from '@decaf-ts/for-angular/feature-flags';

export type FakeFlagValue = boolean | FeatureFlagBooleanEvaluation;

export interface FakeAdapterOptions {
  readonly status?: FeatureFlagStatus;
  readonly values?: Record<string, FakeFlagValue>;
  readonly deferReady?: boolean;
}

export class ControllableFeatureFlagAdapter implements FeatureFlagAdapter {
  readonly name = 'browser-harness-fake';
  readonly evaluations: Array<{
    key: string;
    defaultValue: boolean;
    context?: FeatureFlagEvaluationContext;
  }> = [];
  readonly refreshCalls: Array<{
    context?: FeatureFlagEvaluationContext;
    reason?: FeatureFlagRefreshReason;
  }> = [];
  readonly registerCalls: string[][] = [];

  private currentStatus: FeatureFlagStatus;
  private readonly values = new Map<string, FakeFlagValue>();
  private readonly listeners = new Set<FeatureFlagEventListener>();
  private readonly readyPromise: Promise<void>;
  private resolveReadyFn?: () => void;
  private rejectReadyFn?: (error: Error) => void;
  private readySettled = false;

  constructor(options: FakeAdapterOptions = {}) {
    this.currentStatus = options.status ?? 'ready';
    for (const [key, value] of Object.entries(options.values ?? {})) {
      this.values.set(key, value);
    }
    if (options.deferReady) {
      this.readyPromise = new Promise<void>((resolve, reject) => {
        this.resolveReadyFn = resolve;
        this.rejectReadyFn = reject;
      });
    } else {
      this.readyPromise = Promise.resolve();
    }
  }

  get status(): FeatureFlagStatus {
    return this.currentStatus;
  }

  setStatus(status: FeatureFlagStatus): void {
    this.currentStatus = status;
  }

  setFlag(key: string, value: FakeFlagValue): void {
    this.values.set(key, value);
  }

  evaluateBoolean(
    key: string,
    defaultValue: boolean,
    context?: FeatureFlagEvaluationContext
  ): FeatureFlagBooleanEvaluation {
    this.evaluations.push({
      key,
      defaultValue,
      ...(context !== undefined ? { context } : {}),
    });
    const value = this.values.get(key);
    if (value === undefined) {
      return {
        value: false,
        status: 'unknown',
        errorCode: 'FLAG_NOT_FOUND',
        errorMessage: `Unknown feature flag: ${key}`,
      };
    }
    return typeof value === 'boolean' ? { value } : { ...value };
  }

  subscribe(listener: FeatureFlagEventListener): FeatureFlagUnsubscribe {
    this.listeners.add(listener);
    return (): void => {
      this.listeners.delete(listener);
    };
  }

  refresh(
    context?: FeatureFlagEvaluationContext,
    reason?: FeatureFlagRefreshReason
  ): Promise<void> | void {
    this.refreshCalls.push({
      ...(context !== undefined ? { context } : {}),
      ...(reason !== undefined ? { reason } : {}),
    });
  }

  register(...keys: string[]): void {
    this.registerCalls.push(keys);
  }

  whenReady(): Promise<void> {
    return this.readyPromise;
  }

  emit(event: FeatureFlagRuntimeEvent): void {
    for (const listener of [...this.listeners]) {
      listener(event);
    }
  }

  change(
    changedKeys: string[],
    reason: FeatureFlagRefreshReason = 'invalidation'
  ): void {
    this.emit({
      type: 'change',
      provider: this.name,
      reason,
      changedKeys: [...changedKeys],
      addedKeys: [],
      removedKeys: [],
      refreshedAt: Date.now(),
    });
  }

  resolveReady(): void {
    if (this.readySettled) return;
    this.readySettled = true;
    this.currentStatus = 'ready';
    this.resolveReadyFn?.();
  }

  rejectReady(message = 'Feature flag warm-up failed'): void {
    if (this.readySettled) return;
    this.readySettled = true;
    this.currentStatus = 'error';
    this.rejectReadyFn?.(new Error(message));
  }
}
