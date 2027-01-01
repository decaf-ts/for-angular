/**
 * @module lib/feature-flags/feature-flags.service.spec
 * @description Unit specs for `FeatureFlagsService`.
 * @summary Proves fail-closed warm-up/loading behavior, event-driven signals,
 * whenReady resolve/reject handling, ADAPTER_ERROR and errorCode mapping,
 * explicit status/errorCode precedence, evaluateKeys any/all aggregation,
 * refresh/register/listener forwarding, destroy cleanup and per-render context
 * isolation with per-call > adapter default > provided token precedence.
 */
import type { Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  FeatureFlagAdapter,
  FeatureFlagBooleanEvaluation,
  FeatureFlagChangeEvent,
  FeatureFlagErrorEvent,
  FeatureFlagEvaluationContext,
  FeatureFlagEvaluationStatus,
  FeatureFlagEventListener,
  FeatureFlagRefreshEvent,
  FeatureFlagRefreshReason,
  FeatureFlagRuntimeEvent,
  FeatureFlagStatus,
} from './contract';
import { FeatureFlagsService } from './feature-flags.service';
import { FEATURE_FLAG_ADAPTER, FEATURE_FLAG_DEFAULT_CONTEXT } from './tokens';

type EvaluateImpl = (
  key: string,
  defaultValue: boolean,
  context?: FeatureFlagEvaluationContext
) => FeatureFlagBooleanEvaluation;

interface FakeAdapterOptions {
  status?: FeatureFlagStatus | (() => FeatureFlagStatus);
  evaluate?: EvaluateImpl;
  refresh?: (
    context?: FeatureFlagEvaluationContext,
    reason?: FeatureFlagRefreshReason
  ) => Promise<void> | void;
  defaultContext?: FeatureFlagEvaluationContext;
  whenReady?: () => Promise<void> | void;
}

class FakeAdapter implements FeatureFlagAdapter {
  readonly name = 'fake-adapter';
  status?: FeatureFlagStatus | (() => FeatureFlagStatus);
  defaultContextValue?: FeatureFlagEvaluationContext;
  whenReady?: () => Promise<void> | void;
  readonly listeners = new Set<FeatureFlagEventListener>();
  readonly contexts: Array<{
    key: string;
    defaultValue: boolean;
    context?: FeatureFlagEvaluationContext;
  }> = [];
  readonly refreshCalls: Array<{
    context?: FeatureFlagEvaluationContext;
    reason?: FeatureFlagRefreshReason;
  }> = [];
  readonly registerCalls: string[][] = [];
  subscribeCalls = 0;
  unsubscribed = 0;
  evaluateImpl: EvaluateImpl;
  refreshImpl?: FakeAdapterOptions['refresh'];

  constructor(options: FakeAdapterOptions = {}) {
    this.status = options.status;
    this.evaluateImpl = options.evaluate ?? (() => ({ value: false }));
    this.refreshImpl = options.refresh;
    this.defaultContextValue = options.defaultContext;
    this.whenReady = options.whenReady;
  }

  evaluateBoolean(
    key: string,
    defaultValue: boolean,
    context?: FeatureFlagEvaluationContext
  ): FeatureFlagBooleanEvaluation {
    this.contexts.push({ key, defaultValue, context });
    return this.evaluateImpl(key, defaultValue, context);
  }

  subscribe(listener: FeatureFlagEventListener): () => void {
    this.subscribeCalls += 1;
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
      this.unsubscribed += 1;
    };
  }

  refresh(
    context?: FeatureFlagEvaluationContext,
    reason?: FeatureFlagRefreshReason
  ): Promise<void> | void {
    this.refreshCalls.push({ context, reason });
    return this.refreshImpl?.(context, reason);
  }

  register(...keys: string[]): void {
    this.registerCalls.push(keys);
  }

  defaultContext(): FeatureFlagEvaluationContext | undefined {
    return this.defaultContextValue;
  }

  emit(event: FeatureFlagRuntimeEvent): void {
    for (const listener of [...this.listeners]) listener(event);
  }
}

function refreshEvent(
  reason: FeatureFlagRefreshReason = 'warm',
  provider = 'fake-adapter'
): FeatureFlagRefreshEvent {
  return { type: 'refresh', provider, reason, refreshedAt: 1000 };
}

function changeEvent(
  keys: string[] = ['beta'],
  reason: FeatureFlagRefreshReason = 'invalidation',
  provider = 'fake-adapter'
): FeatureFlagChangeEvent {
  return {
    type: 'change',
    provider,
    reason,
    changedKeys: keys,
    addedKeys: [],
    removedKeys: [],
    refreshedAt: 2000,
  };
}

function errorEvent(
  error = 'boom',
  reason: FeatureFlagRefreshReason = 'initialize',
  provider = 'fake-adapter'
): FeatureFlagErrorEvent {
  return { type: 'error', provider, reason, error, refreshedAt: 3000 };
}

function createService(
  adapter: FakeAdapter,
  extraProviders: Provider[] = []
): FeatureFlagsService {
  TestBed.configureTestingModule({
    providers: [
      { provide: FEATURE_FLAG_ADAPTER, useValue: adapter },
      FeatureFlagsService,
      ...extraProviders,
    ],
  });
  return TestBed.inject(FeatureFlagsService);
}

function keyedAdapter(): FakeAdapter {
  const evaluations: Record<string, FeatureFlagBooleanEvaluation> = {
    a: { value: true },
    b: { value: false },
    c: { value: true },
    loading: { value: true, errorCode: 'PROVIDER_NOT_READY' },
    unknown: { value: true, errorCode: 'FLAG_NOT_FOUND' },
    error: { value: true, errorCode: 'PROVIDER_FATAL' },
  };
  return new FakeAdapter({
    status: 'ready',
    evaluate: (key) =>
      evaluations[key] ?? { value: false, errorCode: 'FLAG_NOT_FOUND' },
  });
}

describe('FeatureFlagsService', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  describe('initial loading and fail-closed warm-up', () => {
    it('withholds a true raw value while the adapter is loading', () => {
      const adapter = new FakeAdapter({
        status: 'loading',
        evaluate: () => ({ value: true }),
      });
      const service = createService(adapter);

      expect(service.status()).toBe('loading');
      expect(service.ready()).toBe(false);
      expect(service.revision()).toBe(0);
      expect(service.lastEvent()).toBeUndefined();
      expect(service.error()).toBeUndefined();

      const evaluation = service.evaluate('beta');
      expect(evaluation.key).toBe('beta');
      expect(evaluation.status).toBe('loading');
      expect(evaluation.value).toBe(false);
      expect(evaluation.enabled).toBe(false);
      expect(service.isEnabled('beta')).toBe(false);
    });

    it('honors an explicit ready status on the raw evaluation before warm-up', () => {
      const adapter = new FakeAdapter({
        status: 'loading',
        evaluate: () => ({ value: true, status: 'ready' }),
      });
      const service = createService(adapter);

      const evaluation = service.evaluate('beta');

      expect(service.status()).toBe('loading');
      expect(evaluation.status).toBe('ready');
      expect(evaluation.value).toBe(true);
      expect(evaluation.enabled).toBe(true);
      expect(service.isEnabled('beta')).toBe(true);
      expect(service.lastEvent()).toBeUndefined();
    });

    it('starts loading without adapter status and becomes ready only after an explicit refresh', async () => {
      const adapter = new FakeAdapter({
        evaluate: () => ({ value: true }),
      });
      const service = createService(adapter);

      expect(service.status()).toBe('loading');
      expect(service.evaluate('beta').status).toBe('loading');
      expect(service.evaluate('beta').enabled).toBe(false);

      await service.refresh();

      expect(adapter.refreshCalls).toEqual([{ context: {}, reason: 'manual' }]);
      expect(service.status()).toBe('ready');
      expect(service.ready()).toBe(true);
      expect(service.revision()).toBe(1);
      expect(service.error()).toBeUndefined();
      expect(service.lastEvent()).toBeUndefined();
      expect(service.evaluate('beta')).toMatchObject({
        status: 'ready',
        value: true,
        enabled: true,
      });
    });

    it('starts in error and fails closed when the adapter status is error', () => {
      const adapter = new FakeAdapter({
        status: 'error',
        evaluate: () => ({ value: true }),
      });
      const service = createService(adapter);

      expect(service.status()).toBe('error');
      expect(service.ready()).toBe(false);
      expect(service.evaluate('beta')).toMatchObject({
        status: 'error',
        value: false,
        enabled: false,
      });
    });
  });

  describe('warm-up events and signals', () => {
    it('drives status, ready, revision and lastEvent from a warm refresh event', () => {
      const adapter = new FakeAdapter({
        evaluate: () => ({ value: true }),
      });
      const service = createService(adapter);
      const event = refreshEvent('warm');

      expect(service.status()).toBe('loading');
      adapter.emit(event);

      expect(service.status()).toBe('ready');
      expect(service.ready()).toBe(true);
      expect(service.revision()).toBe(1);
      expect(service.lastEvent()).toBe(event);
      expect(service.error()).toBeUndefined();
      expect(service.evaluate('beta')).toMatchObject({
        status: 'ready',
        value: true,
        enabled: true,
      });
    });

    it('drives status, ready, revision and lastEvent from a change event with initialize reason', () => {
      const adapter = new FakeAdapter({
        evaluate: () => ({ value: true }),
      });
      const service = createService(adapter);
      const event = changeEvent(['beta'], 'initialize');

      adapter.emit(event);

      expect(service.status()).toBe('ready');
      expect(service.ready()).toBe(true);
      expect(service.revision()).toBe(1);
      expect(service.lastEvent()).toBe(event);
      expect(service.error()).toBeUndefined();
    });

    it('transitions to error on an error event, fails closed, and recovers on a warm refresh', () => {
      const adapter = new FakeAdapter({
        evaluate: () => ({ value: true }),
      });
      const service = createService(adapter);
      const failure = errorEvent('provider unreachable', 'initialize');

      adapter.emit(failure);

      expect(service.status()).toBe('error');
      expect(service.ready()).toBe(false);
      expect(service.error()).toBe('provider unreachable');
      expect(service.lastEvent()).toBe(failure);
      expect(service.revision()).toBe(1);
      expect(service.evaluate('beta')).toMatchObject({
        status: 'error',
        value: false,
        enabled: false,
      });

      const recovery = refreshEvent('warm');
      adapter.emit(recovery);

      expect(service.status()).toBe('ready');
      expect(service.ready()).toBe(true);
      expect(service.error()).toBeUndefined();
      expect(service.lastEvent()).toBe(recovery);
      expect(service.revision()).toBe(2);
      expect(service.evaluate('beta')).toMatchObject({
        status: 'ready',
        value: true,
        enabled: true,
      });
    });

    it('treats an adapter status getter as authoritative over events and refresh', async () => {
      const adapter = new FakeAdapter({
        evaluate: () => ({ value: true }),
      });
      let currentStatus: FeatureFlagStatus | undefined = 'loading';
      Object.defineProperty(adapter, 'status', {
        configurable: true,
        get: () => currentStatus,
      });
      const service = createService(adapter);

      expect(service.status()).toBe('loading');

      const warm = refreshEvent('warm');
      adapter.emit(warm);
      expect(service.lastEvent()).toBe(warm);
      expect(service.status()).toBe('loading');
      expect(service.ready()).toBe(false);
      expect(service.evaluate('beta').enabled).toBe(false);

      await service.refresh();
      expect(service.status()).toBe('loading');
      expect(service.evaluate('beta').enabled).toBe(false);

      currentStatus = 'ready';
      adapter.emit(changeEvent());
      expect(service.status()).toBe('ready');
      expect(service.evaluate('beta').enabled).toBe(true);

      currentStatus = 'error';
      adapter.emit(refreshEvent('poll'));
      expect(service.status()).toBe('error');
      expect(service.evaluate('beta')).toMatchObject({
        status: 'error',
        value: false,
        enabled: false,
      });
    });

    it('reads function-valued adapter status on construction and on events', () => {
      let currentStatus: FeatureFlagStatus = 'loading';
      const adapter = new FakeAdapter({
        status: () => currentStatus,
        evaluate: () => ({ value: true }),
      });
      const service = createService(adapter);

      expect(service.status()).toBe('loading');

      currentStatus = 'ready';
      adapter.emit(refreshEvent('warm'));

      expect(service.status()).toBe('ready');
      expect(service.evaluate('beta').enabled).toBe(true);
    });
  });

  describe('whenReady', () => {
    it('resolves whenReady with a warm refresh event', async () => {
      let calls = 0;
      const adapter = new FakeAdapter({
        evaluate: () => ({ value: true }),
        whenReady: () => {
          calls += 1;
          return Promise.resolve();
        },
      });
      const service = createService(adapter);

      expect(calls).toBe(1);
      await vi.waitFor(() => expect(service.status()).toBe('ready'));

      const event = service.lastEvent();
      expect(event).toMatchObject({
        type: 'refresh',
        provider: 'fake-adapter',
        reason: 'warm',
      });
      expect(typeof event?.refreshedAt).toBe('number');
      expect(service.ready()).toBe(true);
      expect(service.revision()).toBe(1);
      expect(service.error()).toBeUndefined();
      expect(service.evaluate('beta').enabled).toBe(true);
    });

    it('reports a rejected whenReady as an initialize error and fails closed', async () => {
      const adapter = new FakeAdapter({
        evaluate: () => ({ value: true }),
        whenReady: async () => {
          throw new Error('warm failed');
        },
      });
      const service = createService(adapter);

      await vi.waitFor(() => expect(service.status()).toBe('error'));

      expect(service.ready()).toBe(false);
      expect(service.error()).toBe('warm failed');
      expect(service.lastEvent()).toMatchObject({
        type: 'error',
        provider: 'fake-adapter',
        reason: 'initialize',
        error: 'warm failed',
      });
      expect(service.revision()).toBe(1);
      expect(service.evaluate('beta')).toMatchObject({
        status: 'error',
        value: false,
        enabled: false,
      });
    });

    it('reports a synchronous whenReady throw as an initialize error', () => {
      const adapter = new FakeAdapter({
        evaluate: () => ({ value: true }),
        whenReady: () => {
          throw new Error('sync warm failure');
        },
      });
      const service = createService(adapter);

      expect(service.status()).toBe('error');
      expect(service.error()).toBe('sync warm failure');
      expect(service.lastEvent()).toMatchObject({
        type: 'error',
        provider: 'fake-adapter',
        reason: 'initialize',
        error: 'sync warm failure',
      });
      expect(service.ready()).toBe(false);
      expect(service.evaluate('beta').enabled).toBe(false);
    });
  });

  describe('fail-closed error handling and errorCode mapping', () => {
    it('returns ADAPTER_ERROR when the adapter throws during evaluation', () => {
      const adapter = new FakeAdapter({
        status: 'ready',
        evaluate: () => {
          throw new Error('evaluation crashed');
        },
      });
      const service = createService(adapter);

      const evaluation = service.evaluate('beta');

      expect(evaluation).toMatchObject({
        key: 'beta',
        status: 'error',
        value: false,
        enabled: false,
        errorCode: 'ADAPTER_ERROR',
        errorMessage: 'evaluation crashed',
      });
      expect(service.isEnabled('beta')).toBe(false);
    });

    it('stringifies non-Error adapter throws in ADAPTER_ERROR', () => {
      const adapter = new FakeAdapter({
        status: 'ready',
        evaluate: () => {
          throw 'string failure';
        },
      });
      const service = createService(adapter);

      expect(service.evaluate('beta')).toMatchObject({
        status: 'error',
        errorCode: 'ADAPTER_ERROR',
        errorMessage: 'string failure',
        enabled: false,
      });
    });

    it.each([
      ['PROVIDER_NOT_READY', 'loading'],
      ['FLAG_NOT_FOUND', 'unknown'],
      ['TYPE_MISMATCH', 'unknown'],
      ['INVALID_CONTEXT', 'unknown'],
      ['TARGETING_KEY_MISSING', 'unknown'],
      ['PROVIDER_FATAL', 'error'],
      ['GENERAL', 'error'],
    ] as const)(
      'maps errorCode %s to %s and fails closed',
      (errorCode, expectedStatus) => {
        const adapter = new FakeAdapter({
          status: 'ready',
          evaluate: () => ({ value: true, errorCode }),
        });
        const service = createService(adapter);

        const evaluation = service.evaluate('beta');

        expect(evaluation.status).toBe(expectedStatus);
        expect(evaluation.value).toBe(false);
        expect(evaluation.enabled).toBe(false);
        expect(evaluation.errorCode).toBe(errorCode);
        expect(service.isEnabled('beta')).toBe(false);
      }
    );

    it.each([
      {
        name: 'errorCode wins over an explicit ready status',
        serviceStatus: 'ready',
        raw: {
          value: true,
          status: 'ready',
          errorCode: 'FLAG_NOT_FOUND',
        } as FeatureFlagBooleanEvaluation,
        expectedStatus: 'unknown',
        expectedValue: false,
      },
      {
        name: 'PROVIDER_NOT_READY wins over an explicit ready status',
        serviceStatus: 'ready',
        raw: {
          value: true,
          status: 'ready',
          errorCode: 'PROVIDER_NOT_READY',
        } as FeatureFlagBooleanEvaluation,
        expectedStatus: 'loading',
        expectedValue: false,
      },
      {
        name: 'explicit raw loading status wins over a ready service',
        serviceStatus: 'ready',
        raw: { value: true, status: 'loading' } as FeatureFlagBooleanEvaluation,
        expectedStatus: 'loading',
        expectedValue: false,
      },
      {
        name: 'explicit raw ready status wins over a loading service',
        serviceStatus: 'loading',
        raw: { value: true, status: 'ready' } as FeatureFlagBooleanEvaluation,
        expectedStatus: 'ready',
        expectedValue: true,
      },
      {
        name: 'explicit raw ready status wins over an error service',
        serviceStatus: 'error',
        raw: { value: true, status: 'ready' } as FeatureFlagBooleanEvaluation,
        expectedStatus: 'ready',
        expectedValue: true,
      },
      {
        name: 'error service fails closed when the raw evaluation has no status',
        serviceStatus: 'error',
        raw: { value: true } as FeatureFlagBooleanEvaluation,
        expectedStatus: 'error',
        expectedValue: false,
      },
      {
        name: 'generic errorCode wins over an explicit loading status',
        serviceStatus: 'ready',
        raw: {
          value: true,
          status: 'loading',
          errorCode: 'PROVIDER_FATAL',
        } as FeatureFlagBooleanEvaluation,
        expectedStatus: 'error',
        expectedValue: false,
      },
    ] as const)(
      'explicit status/errorCode precedence: $name',
      ({ serviceStatus, raw, expectedStatus, expectedValue }) => {
        const adapter = new FakeAdapter({
          status: serviceStatus,
          evaluate: () => raw,
        });
        const service = createService(adapter);

        const evaluation = service.evaluate('beta');

        expect(evaluation.status).toBe(expectedStatus);
        expect(evaluation.value).toBe(expectedValue);
        expect(evaluation.enabled).toBe(expectedValue);
      }
    );

    it('fails closed on missing keys', () => {
      const service = createService(keyedAdapter());

      expect(service.evaluate('')).toMatchObject({
        status: 'unknown',
        value: false,
        enabled: false,
        errorCode: 'NO_KEY',
      });
      expect(service.evaluateKeys([])).toMatchObject({
        status: 'unknown',
        value: false,
        enabled: false,
        errorCode: 'NO_KEYS',
      });
    });
  });

  describe('evaluateKeys any/all aggregation', () => {
    it('composes match any across stacked keys with fail-closed pending precedence', () => {
      const service = createService(keyedAdapter());

      expect(service.evaluateKeys(['a', 'b'], { match: 'any' })).toMatchObject({
        key: 'a,b',
        status: 'ready',
        value: true,
        enabled: true,
      });
      expect(service.evaluateKeys(['b'], { match: 'any' })).toMatchObject({
        key: 'b',
        status: 'ready',
        value: false,
        enabled: false,
      });
      expect(service.evaluateKeys('a')).toMatchObject({
        key: 'a',
        status: 'ready',
        value: true,
        enabled: true,
      });
      expect(
        service.evaluateKeys(['a', 'loading'], { match: 'any' })
      ).toMatchObject({
        key: 'a,loading',
        status: 'ready',
        value: true,
        enabled: true,
      });
      expect(
        service.evaluateKeys(['b', 'loading'], { match: 'any' })
      ).toMatchObject({
        key: 'b,loading',
        status: 'loading',
        value: false,
        enabled: false,
      });
      expect(
        service.evaluateKeys(['b', 'unknown'], { match: 'any' })
      ).toMatchObject({
        key: 'b,unknown',
        status: 'unknown',
        value: false,
        enabled: false,
      });
      expect(
        service.evaluateKeys(['b', 'error'], { match: 'any' })
      ).toMatchObject({
        key: 'b,error',
        status: 'error',
        value: false,
        enabled: false,
      });
    });

    it('composes match all across stacked keys and denies on any ready false', () => {
      const service = createService(keyedAdapter());

      expect(
        service.evaluateKeys(['a', 'c'], { match: 'all' })
      ).toMatchObject({
        key: 'a,c',
        status: 'ready',
        value: true,
        enabled: true,
      });
      expect(
        service.evaluateKeys(['a', 'b'], { match: 'all' })
      ).toMatchObject({
        key: 'a,b',
        status: 'ready',
        value: false,
        enabled: false,
      });
      expect(
        service.evaluateKeys(['b', 'loading'], { match: 'all' })
      ).toMatchObject({
        key: 'b,loading',
        status: 'ready',
        value: false,
        enabled: false,
      });
      expect(
        service.evaluateKeys(['a', 'loading'], { match: 'all' })
      ).toMatchObject({
        key: 'a,loading',
        status: 'loading',
        value: false,
        enabled: false,
      });
      expect(
        service.evaluateKeys(['a', 'unknown'], { match: 'all' })
      ).toMatchObject({
        key: 'a,unknown',
        status: 'unknown',
        value: false,
        enabled: false,
      });
      expect(
        service.evaluateKeys(['a', 'error'], { match: 'all' })
      ).toMatchObject({
        key: 'a,error',
        status: 'error',
        value: false,
        enabled: false,
      });
    });
  });

  describe('refresh, register, listeners and destroy cleanup', () => {
    it('forwards refresh context and reason, updates status and propagates failure', async () => {
      const adapter = new FakeAdapter({
        refresh: () => Promise.resolve(),
        evaluate: () => ({ value: true }),
      });
      const service = createService(adapter);
      const context: FeatureFlagEvaluationContext = { targetingKey: 'user-1' };

      await service.refresh(context, 'poll');

      expect(adapter.refreshCalls).toEqual([
        { context, reason: 'poll' },
      ]);
      expect(service.status()).toBe('ready');
      expect(service.revision()).toBe(1);
      expect(service.error()).toBeUndefined();

      adapter.refreshImpl = () => Promise.reject(new Error('refresh failed'));

      await expect(service.refresh(undefined, 'manual')).rejects.toThrow(
        'refresh failed'
      );
      expect(service.status()).toBe('error');
      expect(service.ready()).toBe(false);
      expect(service.error()).toBe('refresh failed');
      expect(service.revision()).toBe(2);
      expect(service.evaluate('beta')).toMatchObject({
        status: 'error',
        value: false,
        enabled: false,
      });
    });

    it('forwards registered keys and bumps revision', () => {
      const adapter = new FakeAdapter({ status: 'ready' });
      const service = createService(adapter);

      service.register('alpha', 'beta');
      service.register();

      expect(adapter.registerCalls).toEqual([['alpha', 'beta']]);
      expect(service.revision()).toBe(1);
    });

    it('notifies service listeners of adapter events until unsubscribed', () => {
      const adapter = new FakeAdapter({ status: 'ready' });
      const service = createService(adapter);
      const seen: FeatureFlagRuntimeEvent[] = [];
      const unsubscribe = service.subscribe((event) => seen.push(event));

      const first = refreshEvent('poll');
      adapter.emit(first);
      expect(seen).toEqual([first]);

      unsubscribe();
      const second = changeEvent(['beta'], 'invalidation');
      adapter.emit(second);
      expect(seen).toEqual([first]);
    });

    it('unsubscribes from the adapter when the injector is destroyed', () => {
      const adapter = new FakeAdapter({ status: 'ready' });
      const service = createService(adapter);
      const seen: FeatureFlagRuntimeEvent[] = [];
      service.subscribe((event) => seen.push(event));

      expect(adapter.subscribeCalls).toBe(1);
      expect(adapter.unsubscribed).toBe(0);
      expect(adapter.listeners.size).toBe(1);

      TestBed.resetTestingModule();

      expect(adapter.unsubscribed).toBe(1);
      expect(adapter.listeners.size).toBe(0);
      adapter.emit(refreshEvent('warm'));
      expect(seen).toEqual([]);
    });
  });

  describe('per-render context isolation', () => {
    const contextA: FeatureFlagEvaluationContext = Object.freeze({
      targetingKey: 'user-a',
      route: '/alpha',
    });
    const contextB: FeatureFlagEvaluationContext = Object.freeze({
      targetingKey: 'user-b',
      route: '/beta',
    });

    it('evaluates interleaved contexts independently with no shared state', () => {
      const adapter = new FakeAdapter({
        status: 'ready',
        evaluate: (_key, _defaultValue, context) => ({
          value: context?.targetingKey === 'user-a',
        }),
      });
      const service = createService(adapter);

      expect(
        service.evaluate('beta', { context: contextA })
      ).toMatchObject({
        status: 'ready',
        value: true,
        enabled: true,
      });
      expect(
        service.evaluate('beta', { context: contextB })
      ).toMatchObject({
        status: 'ready',
        value: false,
        enabled: false,
      });
      expect(
        service.evaluate('beta', { context: contextA })
      ).toMatchObject({
        status: 'ready',
        value: true,
        enabled: true,
      });

      expect(adapter.contexts.map((entry) => entry.context)).toEqual([
        contextA,
        contextB,
        contextA,
      ]);
      expect(adapter.contexts[0].context).toBe(contextA);
      expect(adapter.contexts[1].context).toBe(contextB);
      expect(service.resolveContext()).toEqual({});
    });

    it('binds evaluate/evaluateKeys/isEnabled/refresh through forContext without mutating the default context', async () => {
      const defaultContext: FeatureFlagEvaluationContext = Object.freeze({
        targetingKey: 'user-default',
      });
      const adapter = new FakeAdapter({
        status: 'ready',
        defaultContext,
        evaluate: (key, _defaultValue, context) => ({
          value: key === 'beta' && context?.targetingKey === 'user-a',
        }),
        refresh: () => Promise.resolve(),
      });
      const service = createService(adapter);
      const scoped = service.forContext(contextA);

      expect(scoped.context).toBe(contextA);

      expect(scoped.evaluate('beta', { defaultValue: true })).toMatchObject({
        status: 'ready',
        value: true,
        enabled: true,
      });
      expect(scoped.isEnabled('beta')).toBe(true);
      expect(
        scoped.evaluateKeys(['beta', 'gamma'], { match: 'all' })
      ).toMatchObject({
        key: 'beta,gamma',
        status: 'ready',
        value: false,
        enabled: false,
      });

      expect(adapter.contexts[0]).toEqual({
        key: 'beta',
        defaultValue: true,
        context: contextA,
      });
      expect(adapter.contexts[1].context).toBe(contextA);
      expect(adapter.contexts[2].context).toBe(contextA);
      expect(adapter.contexts[3].context).toBe(contextA);

      expect(service.resolveContext()).toBe(defaultContext);
      expect(service.evaluate('beta')).toMatchObject({
        status: 'ready',
        value: false,
        enabled: false,
      });
      expect(adapter.contexts[4].context).toBe(defaultContext);

      await scoped.refresh();
      await scoped.refresh('invalidation');
      expect(adapter.refreshCalls).toEqual([
        { context: contextA, reason: 'context' },
        { context: contextA, reason: 'invalidation' },
      ]);
      expect(service.resolveContext()).toBe(defaultContext);
      expect(defaultContext).toEqual({ targetingKey: 'user-default' });
      expect(contextA).toEqual({ targetingKey: 'user-a', route: '/alpha' });
    });

    it('resolves context precedence: per-call > adapter defaultContext > provided token', () => {
      const callContext: FeatureFlagEvaluationContext = Object.freeze({
        targetingKey: 'user-call',
      });
      const adapterContext: FeatureFlagEvaluationContext = Object.freeze({
        targetingKey: 'adapter-default',
      });
      const tokenContext: FeatureFlagEvaluationContext = Object.freeze({
        targetingKey: 'token-default',
      });
      const adapter = new FakeAdapter({
        status: 'ready',
        defaultContext: adapterContext,
        evaluate: () => ({ value: true }),
      });
      const service = createService(adapter, [
        { provide: FEATURE_FLAG_DEFAULT_CONTEXT, useValue: tokenContext },
      ]);

      expect(service.resolveContext()).toBe(adapterContext);
      expect(service.resolveContext(callContext)).toBe(callContext);

      service.evaluate('beta', { context: callContext });
      expect(adapter.contexts[0].context).toBe(callContext);

      adapter.defaultContextValue = undefined;
      expect(service.resolveContext()).toBe(tokenContext);
      service.evaluate('beta');
      expect(adapter.contexts[1].context).toBe(tokenContext);
    });

    it('falls back to an empty context when neither call, adapter nor token provides one', () => {
      const adapter = new FakeAdapter({
        status: 'ready',
        evaluate: () => ({ value: true }),
      });
      const service = createService(adapter);

      expect(service.resolveContext()).toEqual({});
      service.evaluate('beta');
      expect(adapter.contexts[0].context).toEqual({});

      const explicitEmpty: FeatureFlagEvaluationContext = {};
      expect(service.resolveContext(explicitEmpty)).toBe(explicitEmpty);
    });
  });
});
