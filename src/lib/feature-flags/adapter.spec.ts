/**
 * @module lib/feature-flags/adapter.spec
 * @description Unit specs for `featureFlagAdapterFromClient`.
 * @summary Proves the structural adapter factory: engine-like client evaluation
 * paths (`getBooleanDetails`, `getBooleanValue`, no evaluator), provider status
 * mapping, option precedence, default-context resolution, and forwarding of
 * subscribe/refresh/register for both engine-like clients and runtime-like
 * sources (`client()`, `context()`, static methods).
 */
import { describe, expect, it } from 'vitest';
import { featureFlagAdapterFromClient } from './adapter';
import type {
  FeatureFlagBooleanEvaluation,
  FeatureFlagClientLike,
  FeatureFlagEvaluationContext,
  FeatureFlagEventListener,
  FeatureFlagRefreshReason,
  FeatureFlagStatus,
} from './contract';

const contextA: FeatureFlagEvaluationContext = {
  targetingKey: 'user-a',
  route: '/alpha',
};
const contextB: FeatureFlagEvaluationContext = {
  targetingKey: 'user-b',
  route: '/beta',
};

class EngineLikeClient implements FeatureFlagClientLike {
  readonly metadata: { domain?: string; name?: string } = {
    domain: 'engine-domain',
    name: 'engine-client',
  };
  providerStatus: string | undefined = 'READY';
  currentContext: FeatureFlagEvaluationContext | undefined = {
    targetingKey: 'engine-default',
  };
  readonly detailsCalls: Array<{
    key: string;
    defaultValue: boolean;
    context?: FeatureFlagEvaluationContext;
  }> = [];
  readonly valueCalls: Array<{
    key: string;
    defaultValue: boolean;
    context?: FeatureFlagEvaluationContext;
  }> = [];
  readonly subscribeListeners: FeatureFlagEventListener[] = [];
  readonly refreshCalls: Array<{
    context?: FeatureFlagEvaluationContext;
    reason?: FeatureFlagRefreshReason;
  }> = [];
  readonly registerCalls: string[][] = [];
  unsubscribeCalls = 0;
  refreshResult: Promise<void> | void = undefined;

  getBooleanDetails(
    key: string,
    defaultValue: boolean,
    context?: FeatureFlagEvaluationContext
  ): FeatureFlagBooleanEvaluation {
    this.detailsCalls.push({ key, defaultValue, context });
    return { value: true, status: 'ready', variant: 'variant-a' };
  }

  getBooleanValue(
    key: string,
    defaultValue: boolean,
    context?: FeatureFlagEvaluationContext
  ): boolean {
    this.valueCalls.push({ key, defaultValue, context });
    return true;
  }

  subscribe(listener: FeatureFlagEventListener): () => void {
    this.subscribeListeners.push(listener);
    return () => {
      this.unsubscribeCalls += 1;
    };
  }

  refresh(
    context?: FeatureFlagEvaluationContext,
    reason?: FeatureFlagRefreshReason
  ): Promise<void> | void {
    this.refreshCalls.push({ context, reason });
    return this.refreshResult;
  }

  register(...keys: string[]): void {
    this.registerCalls.push(keys);
  }
}

describe('featureFlagAdapterFromClient', () => {
  describe('engine-like client evaluation paths', () => {
    it('forwards evaluateBoolean to getBooleanDetails with the per-call context', () => {
      const client = new EngineLikeClient();
      const adapter = featureFlagAdapterFromClient(client);
      const result = adapter.evaluateBoolean('beta', true, contextA);

      expect(result).toEqual({ value: true, status: 'ready', variant: 'variant-a' });
      expect(client.detailsCalls).toEqual([
        { key: 'beta', defaultValue: true, context: contextA },
      ]);
      expect(client.valueCalls).toEqual([]);
    });

    it('uses getBooleanValue when getBooleanDetails is absent and returns a boolean evaluation', () => {
      const calls: Array<{
        key: string;
        defaultValue: boolean;
        context?: FeatureFlagEvaluationContext;
      }> = [];
      const client: FeatureFlagClientLike = {
        providerStatus: 'READY',
        getBooleanValue(key, defaultValue, context) {
          calls.push({ key, defaultValue, context });
          return true;
        },
      };
      const adapter = featureFlagAdapterFromClient(client);

      expect(adapter.evaluateBoolean('beta', false, contextB)).toEqual({ value: true });
      expect(calls).toEqual([
        { key: 'beta', defaultValue: false, context: contextB },
      ]);
    });

    it('returns a fail-closed unknown evaluation when the client exposes no evaluator', () => {
      const adapter = featureFlagAdapterFromClient({
        providerStatus: 'READY',
        metadata: { name: 'no-evaluator' },
      });

      expect(adapter.evaluateBoolean('beta', true, contextA)).toEqual({
        value: false,
        status: 'unknown',
        errorCode: 'NO_EVALUATOR',
        errorMessage: 'Feature flag client does not provide a boolean evaluator',
      });
    });

    it('passes the client currentContext when no per-call context is given', () => {
      const client = new EngineLikeClient();
      const adapter = featureFlagAdapterFromClient(client);

      adapter.evaluateBoolean('beta', false);

      expect(client.detailsCalls).toEqual([
        {
          key: 'beta',
          defaultValue: false,
          context: { targetingKey: 'engine-default' },
        },
      ]);
    });
  });

  describe('providerStatus mapping and option precedence', () => {
    it.each([
      ['READY', 'ready'],
      ['ERROR', 'error'],
      ['FATAL', 'error'],
      ['INITIALIZING', 'loading'],
      ['STALE', 'loading'],
      ['NOT_READY', 'loading'],
    ] as const)('maps providerStatus %s to %s', (providerStatus, expected) => {
      const adapter = featureFlagAdapterFromClient({
        providerStatus,
        getBooleanValue: () => true,
      });

      expect(adapter.status).toBe(expected);
    });

    it('leaves status undefined when providerStatus is absent or empty', () => {
      expect(
        featureFlagAdapterFromClient({ getBooleanValue: () => true }).status
      ).toBeUndefined();
      expect(
        featureFlagAdapterFromClient({
          providerStatus: '',
          getBooleanValue: () => true,
        }).status
      ).toBeUndefined();
    });

    it('prefers options.status (value or function) over providerStatus on every read', () => {
      const client = new EngineLikeClient();
      let dynamic: FeatureFlagStatus = 'loading';
      const constantAdapter = featureFlagAdapterFromClient(client, {
        status: 'error',
      });
      const dynamicAdapter = featureFlagAdapterFromClient(client, {
        status: () => dynamic,
      });

      expect(constantAdapter.status).toBe('error');
      expect(dynamicAdapter.status).toBe('loading');
      dynamic = 'ready';
      expect(dynamicAdapter.status).toBe('ready');
    });

    it('resolves name from options, metadata name, metadata domain and final fallback', () => {
      expect(
        featureFlagAdapterFromClient(new EngineLikeClient(), { name: 'override' }).name
      ).toBe('override');

      const named = new EngineLikeClient();
      named.metadata.name = 'from-name';
      named.metadata.domain = 'from-domain';
      expect(featureFlagAdapterFromClient(named).name).toBe('from-name');

      const domainOnly = new EngineLikeClient();
      domainOnly.metadata.name = undefined;
      domainOnly.metadata.domain = 'only-domain';
      expect(featureFlagAdapterFromClient(domainOnly).name).toBe('only-domain');

      expect(
        featureFlagAdapterFromClient({ getBooleanValue: () => true }).name
      ).toBe('feature-flag-adapter');
    });

    it('exposes whenReady only when configured and forwards its result', async () => {
      const ready = Promise.resolve();
      const withReady = featureFlagAdapterFromClient(
        { getBooleanValue: () => true },
        { whenReady: () => ready }
      );
      const withoutReady = featureFlagAdapterFromClient({
        getBooleanValue: () => true,
      });

      expect(withoutReady.whenReady).toBeUndefined();
      expect(withReady.whenReady).toBeTypeOf('function');
      await expect(withReady.whenReady?.()).resolves.toBeUndefined();
    });
  });

  describe('default context resolution', () => {
    it('prefers options.defaultContext over the source context and currentContext', () => {
      const client = new EngineLikeClient();
      const adapter = featureFlagAdapterFromClient(client, {
        defaultContext: () => contextB,
      });

      expect(adapter.defaultContext?.()).toBe(contextB);
      adapter.evaluateBoolean('beta', false);
      expect(client.detailsCalls[0].context).toBe(contextB);
    });

    it('falls back to currentContext when no options.defaultContext is configured', () => {
      const client = new EngineLikeClient();
      const adapter = featureFlagAdapterFromClient(client);

      expect(adapter.defaultContext?.()).toEqual({
        targetingKey: 'engine-default',
      });
    });

    it('lets a per-call context override options.defaultContext', () => {
      const client = new EngineLikeClient();
      const adapter = featureFlagAdapterFromClient(client, {
        defaultContext: () => contextB,
      });

      adapter.evaluateBoolean('beta', false, contextA);

      expect(client.detailsCalls[0].context).toBe(contextA);
    });
  });

  describe('subscribe, refresh and register forwarding', () => {
    it('forwards engine-like client subscribe, refresh and register', async () => {
      const client = new EngineLikeClient();
      const pending = Promise.resolve();
      client.refreshResult = pending;
      const adapter = featureFlagAdapterFromClient(client);
      const listener: FeatureFlagEventListener = () => undefined;

      const unsubscribe = adapter.subscribe?.(listener);
      expect(client.subscribeListeners).toEqual([listener]);
      expect(unsubscribe).toBeTypeOf('function');
      unsubscribe?.();
      expect(client.unsubscribeCalls).toBe(1);

      await expect(adapter.refresh?.(contextB, 'poll')).resolves.toBeUndefined();
      expect(client.refreshCalls).toEqual([{ context: contextB, reason: 'poll' }]);

      adapter.register?.('alpha', 'beta');
      expect(client.registerCalls).toEqual([['alpha', 'beta']]);
    });

    it('returns a no-op unsubscribe when the client cannot subscribe', () => {
      const adapter = featureFlagAdapterFromClient({
        getBooleanValue: () => true,
      });

      const unsubscribe = adapter.subscribe?.(() => undefined);
      expect(unsubscribe).toBeTypeOf('function');
      expect(() => unsubscribe?.()).not.toThrow();
    });
  });

  describe('runtime-like source', () => {
    it('evaluates through client() and forwards static methods, context and status', async () => {
      const target = new EngineLikeClient();
      const sourceCalls = {
        subscribe: [] as FeatureFlagEventListener[],
        refresh: [] as Array<{
          context?: FeatureFlagEvaluationContext;
          reason?: FeatureFlagRefreshReason;
        }>,
        register: [] as string[][],
      };
      const source: FeatureFlagClientLike = {
        client: () => target,
        context: () => contextA,
        subscribe(listener) {
          sourceCalls.subscribe.push(listener);
          return () => undefined;
        },
        refresh(context, reason) {
          sourceCalls.refresh.push({ context, reason });
          return Promise.resolve();
        },
        register(...keys) {
          sourceCalls.register.push(keys);
        },
      };
      const adapter = featureFlagAdapterFromClient(source);
      const listener: FeatureFlagEventListener = () => undefined;

      expect(adapter.status).toBe('ready');
      expect(adapter.name).toBe('engine-client');
      expect(adapter.defaultContext?.()).toBe(contextA);
      expect(adapter.evaluateBoolean('beta', false)).toEqual({
        value: true,
        status: 'ready',
        variant: 'variant-a',
      });
      expect(target.detailsCalls[0].context).toBe(contextA);

      adapter.subscribe?.(listener);
      expect(sourceCalls.subscribe).toEqual([listener]);
      expect(target.subscribeListeners).toEqual([]);

      await adapter.refresh?.(contextB, 'invalidation');
      expect(sourceCalls.refresh).toEqual([
        { context: contextB, reason: 'invalidation' },
      ]);
      expect(target.refreshCalls).toEqual([]);

      adapter.register?.('gamma');
      expect(sourceCalls.register).toEqual([['gamma']]);
      expect(target.registerCalls).toEqual([]);
    });

    it('delegates to the client() target when the source has no static methods', () => {
      const target = new EngineLikeClient();
      const adapter = featureFlagAdapterFromClient({
        client: () => target,
      });
      const listener: FeatureFlagEventListener = () => undefined;

      expect(adapter.defaultContext?.()).toEqual({
        targetingKey: 'engine-default',
      });
      expect(adapter.name).toBe('engine-client');
      adapter.subscribe?.(listener);
      expect(target.subscribeListeners).toEqual([listener]);
      adapter.refresh?.(contextA, 'manual');
      expect(target.refreshCalls).toEqual([
        { context: contextA, reason: 'manual' },
      ]);
      adapter.register?.('alpha');
      expect(target.registerCalls).toEqual([['alpha']]);
    });

    it('falls back to the source itself when client() returns undefined', () => {
      const source: FeatureFlagClientLike = {
        metadata: { name: 'source-itself' },
        providerStatus: 'READY',
        client: () => undefined,
        getBooleanValue: () => true,
      };
      const adapter = featureFlagAdapterFromClient(source);

      expect(adapter.name).toBe('source-itself');
      expect(adapter.status).toBe('ready');
      expect(adapter.evaluateBoolean('beta', false)).toEqual({ value: true });
    });
  });
});
