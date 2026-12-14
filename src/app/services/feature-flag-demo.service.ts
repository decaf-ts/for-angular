import { Injectable, signal } from '@angular/core';
import {
  FeatureFlagEngine,
  FeatureFlagRuntime,
  InMemoryFeatureFlagProvider,
} from '@decaf-ts/integrations/feature-flags';

/**
 * Feature keys exercised by the `/feature-flags` demo page. They are registered
 * with the runtime so the synchronous engine snapshot always contains them.
 */
export const FEATURE_FLAG_DEMO_KEYS = [
  'demo.class',
  'demo.field',
  'demo.render',
  'demo.hideAlias',
  'demo.stack.a',
  'demo.stack.b',
  'demo.compose.a',
  'demo.compose.b',
  'demo.form.flag',
] as const;

export type FeatureFlagDemoKey = (typeof FEATURE_FLAG_DEMO_KEYS)[number];

/** Initial (all-on) state so every gated surface is visible on first paint. */
export const FEATURE_FLAG_DEMO_DEFAULTS: Record<FeatureFlagDemoKey, boolean> = {
  'demo.class': true,
  'demo.field': true,
  'demo.render': true,
  'demo.hideAlias': true,
  'demo.stack.a': true,
  'demo.stack.b': true,
  'demo.compose.a': true,
  'demo.compose.b': true,
  'demo.form.flag': true,
};

/**
 * Page-local store that drives a builtin {@link InMemoryFeatureFlagProvider}.
 *
 * `FeatureFlagRuntime.configure` installs the provider on the process-wide
 * client; `setFlag` mutates the provider and re-warms the client snapshot so
 * decorator predicates see the new value on their next evaluation. The exposed
 * `flags` signal lets the page re-run the rendering decisions reactively.
 *
 * @category Demo Pages
 */
@Injectable({ providedIn: 'root' })
export class FeatureFlagDemoService {
  private readonly provider = new InMemoryFeatureFlagProvider({
    ...FEATURE_FLAG_DEMO_DEFAULTS,
  });

  private engine?: FeatureFlagEngine;

  private ready?: Promise<void>;

  private readonly _flags = signal<Record<FeatureFlagDemoKey, boolean>>({
    ...FEATURE_FLAG_DEMO_DEFAULTS,
  });

  /** Current boolean flag state, mirrored as an Angular signal. */
  readonly flags = this._flags.asReadonly();

  /** Name reported by the active builtin provider. */
  readonly providerName = this.provider.metadata.name;

  /** Name of the provider used when no provider is configured (the default). */
  readonly defaultProviderName = 'decaf-environment';

  /**
   * Installs and warms the in-memory provider once per application lifetime.
   */
  initialize(): Promise<void> {
    if (!this.ready) {
      this.ready = FeatureFlagRuntime.configure({
        provider: this.provider,
        keys: [...FEATURE_FLAG_DEMO_KEYS],
        domain: 'for-angular-feature-flags-demo',
      }).then((client) => {
        this.engine = client as FeatureFlagEngine;
      });
    }
    return this.ready;
  }

  /** The warmed synchronously-readable client, once `initialize` resolved. */
  client(): FeatureFlagEngine | undefined {
    return this.engine;
  }

  /**
   * Applies a flag value to the builtin provider, re-warms the client snapshot
   * and finally publishes the new value to the page signal.
   */
  async setFlag(key: FeatureFlagDemoKey, value: boolean): Promise<void> {
    this.provider.setFlag(key, value);
    await FeatureFlagRuntime.refresh();
    this._flags.update((current) => ({ ...current, [key]: value }));
  }
}
