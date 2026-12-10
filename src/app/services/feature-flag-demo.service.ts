/**
 * @module app/services/feature-flag-demo.service
 * @description In-memory feature-flag store and shared evaluation/form helpers for the feature-flags demos.
 */
import { Injectable, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import {
  FeatureFlagEngine,
  FeatureFlagRuntime,
  InMemoryFeatureFlagProvider,
} from '@decaf-ts/integrations/feature-flags';
import type { NgxRenderingEngine } from '../../lib/engine/NgxRenderingEngine';
import { NgxFormService } from '../../lib/services/NgxFormService/NgxFormService';
import { resolveDefinitionVisibility } from '../../lib/shared/helpers';
import type { IFormComponentProperties } from '../../lib/shared/interfaces';
import type { KeyValue } from '../../lib/shared/types';
import { FeatureFlagsFormDemoModel } from '../pages/feature-flags/feature-flags.models';

/**
 * Feature keys exercised by the `/feature-flags` demos.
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

/** Union of all demo feature-flag keys. */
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

/** Toggle descriptor shared by the hand-written page and the model route. */
export interface IFeatureFlagToggleMeta {
  key: FeatureFlagDemoKey;
  propName: string;
  slug: string;
  labelKey: string;
}

/** Ordered list of the nine feature-flag controls. */
export const FEATURE_FLAG_TOGGLES: readonly IFeatureFlagToggleMeta[] = [
  { key: 'demo.class', propName: 'demoClass', slug: 'demo-class', labelKey: 'featureFlags.flags.demoClass' },
  { key: 'demo.field', propName: 'demoField', slug: 'demo-field', labelKey: 'featureFlags.flags.demoField' },
  { key: 'demo.render', propName: 'demoRender', slug: 'demo-render', labelKey: 'featureFlags.flags.demoRender' },
  {
    key: 'demo.hideAlias',
    propName: 'demoHideAlias',
    slug: 'demo-hide-alias',
    labelKey: 'featureFlags.flags.demoHideAlias',
  },
  { key: 'demo.stack.a', propName: 'demoStackA', slug: 'demo-stack-a', labelKey: 'featureFlags.flags.demoStackA' },
  { key: 'demo.stack.b', propName: 'demoStackB', slug: 'demo-stack-b', labelKey: 'featureFlags.flags.demoStackB' },
  {
    key: 'demo.compose.a',
    propName: 'demoComposeA',
    slug: 'demo-compose-a',
    labelKey: 'featureFlags.flags.demoComposeA',
  },
  {
    key: 'demo.compose.b',
    propName: 'demoComposeB',
    slug: 'demo-compose-b',
    labelKey: 'featureFlags.flags.demoComposeB',
  },
  {
    key: 'demo.form.flag',
    propName: 'demoFormFlag',
    slug: 'demo-form-flag',
    labelKey: 'featureFlags.flags.demoFormFlag',
  },
];

/** Form snapshot built from `FeatureFlagsFormDemoModel` under the current visibility settings. */
export interface IFeatureFlagFormState {
  form: FormGroup;
  controls: string[];
  value: Record<string, unknown>;
  valid: boolean;
}

/** Visible entry paired with whether it renders hidden under `includeHidden`. */
export interface IVisibleChildEntry {
  child: KeyValue;
  hidden: boolean;
}

/**
 * Applies `resolveDefinitionVisibility` to every child definition, omitting skipped entries
 * (`renderDenied` or boolean-hidden without `includeHidden`) and reporting how many were skipped.
 */
export function partitionVisibleChildren(
  def: { children?: unknown[] } | undefined,
  options: { includeHidden: boolean; operation?: string }
): { visible: IVisibleChildEntry[]; skippedCount: number } {
  const visible: IVisibleChildEntry[] = [];
  let skippedCount = 0;
  for (const raw of (def?.children as KeyValue[] | undefined) ?? []) {
    const visibility = resolveDefinitionVisibility(raw, {
      inheritedIncludeHidden: options.includeHidden,
      operation: options.operation ?? OperationKeys.CREATE,
    });
    if (visibility.shouldSkip) {
      skippedCount += 1;
      continue;
    }
    visible.push({ child: raw, hidden: visibility.shouldRenderHidden });
  }
  return { visible, skippedCount };
}

/**
 * Builds the `FormGroup` for `FeatureFlagsFormDemoModel` via `NgxFormService.addControlFromProps`
 * so boolean `hidden` and `includeHidden` follow the exact engine/form contract.
 */
export function buildFeatureFlagFormState(
  engine: NgxRenderingEngine,
  options: { baselineDenied: boolean; includeHidden: boolean }
): IFeatureFlagFormState {
  const def = engine.getDecorators(new FeatureFlagsFormDemoModel(), {
    operation: OperationKeys.CREATE,
    namespaces: options.baselineDenied ? ['feature-demo:hide'] : ['feature-demo:render'],
    includeHidden: options.includeHidden,
  });
  const form = new FormGroup({});
  const parentProps = { includeHidden: options.includeHidden } as unknown as IFormComponentProperties;
  for (const child of (def.children ?? []) as Array<{ props?: IFormComponentProperties }>) {
    if (child.props) {
      NgxFormService.addControlFromProps(form, child.props, parentProps);
    }
  }
  return {
    form,
    controls: Object.keys(form.controls),
    value: { ...form.value } as Record<string, unknown>,
    valid: form.valid,
  };
}

/** Validates and extracts the submitted payload from a demo form group. */
export function submitFeatureFlagForm(form: FormGroup): { valid: boolean; payload: Record<string, unknown> } {
  const valid = NgxFormService.validateFields(form);
  return {
    valid,
    payload: NgxFormService.getFormData(form),
  };
}

/**
 * Page-local store driving a builtin {@link InMemoryFeatureFlagProvider}.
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

  /** Installs and warms the in-memory provider once per application lifetime. */
  initialize(): Promise<void> {
    if (!this.ready) {
      this.ready = FeatureFlagRuntime.configure({
        provider: this.provider,
        keys: [...FEATURE_FLAG_DEMO_KEYS],
        domain: 'saaskit-angular-feature-flags-demo',
      }).then((client) => {
        this.engine = client as FeatureFlagEngine;
      });
    }
    return this.ready;
  }

  /** Warmed synchronously-readable client, once `initialize` resolves. */
  client(): FeatureFlagEngine | undefined {
    return this.engine;
  }

  /** Applies a flag value to the builtin provider, re-warms the snapshot and updates the signal. */
  async setFlag(key: FeatureFlagDemoKey, value: boolean): Promise<void> {
    this.provider.setFlag(key, value);
    await FeatureFlagRuntime.refresh();
    this._flags.update((current) => ({ ...current, [key]: value }));
  }

  /** Restores all demo flags to their initial enabled state. */
  async resetFlags(): Promise<void> {
    for (const key of FEATURE_FLAG_DEMO_KEYS) {
      this.provider.setFlag(key, FEATURE_FLAG_DEMO_DEFAULTS[key]);
    }
    await FeatureFlagRuntime.refresh();
    this._flags.set({ ...FEATURE_FLAG_DEMO_DEFAULTS });
  }
}
