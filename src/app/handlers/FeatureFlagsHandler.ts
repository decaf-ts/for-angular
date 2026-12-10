/**
 * @module app/handlers/FeatureFlagsHandler
 * @description Handler for the `feature-flags-model` route: drives the in-memory feature-flag
 * provider, tracks baseline/operation/`includeHidden` toggles, validates/submits the demo form,
 * and mirrors every live evaluation into the section badges.
 */
import { OperationKeys } from '@decaf-ts/db-decorators';
import {
  FeatureFlagEngine,
  FeatureFlagRuntime,
  InMemoryFeatureFlagProvider,
} from '@decaf-ts/integrations/feature-flags';
import { NgxRenderingEngine } from 'src/lib/engine/NgxRenderingEngine';
import { NgxEventHandler } from 'src/lib/handlers';
import type { KeyValue } from 'src/lib/shared/types';
import {
  FeatureFlagsBaselineDemoModel,
  FeatureFlagsClassDemoModel,
  FeatureFlagsCompositionDemoModel,
  FeatureFlagsFieldDemoModel,
  FeatureFlagsOperationDemoModel,
  FeatureFlagsStackedDemoModel,
} from '../pages/feature-flags/feature-flags.models';
import {
  buildFeatureFlagFormState,
  FEATURE_FLAG_DEMO_DEFAULTS,
  FEATURE_FLAG_DEMO_KEYS,
  FEATURE_FLAG_TOGGLES,
  type FeatureFlagDemoKey,
  partitionVisibleChildren,
  submitFeatureFlagForm,
} from '../services/feature-flag-demo.service';

/** @description Writable signal surface used on captured components. */
interface IWritable<T> {
  (): T;
  set(value: T): void;
}

/** @description Output surface subscribed on captured components. */
interface IOutput<E> {
  subscribe(fn: (event: E) => void): unknown;
}

/** @description Checkbox members captured by the render hook. */
export interface IFeatureFlagCheckbox {
  name: IWritable<string>;
  checked: IWritable<boolean>;
  value?: IWritable<unknown>;
  changeEvent: IOutput<{ value?: unknown }>;
}

/** @description Badge members captured by the render hook. */
export interface IFeatureFlagBadge {
  className: () => string;
  content: IWritable<string | undefined>;
}

/** @description Badge class markers matching `FeatureFlagsPageModel`. */
export const FEATURE_FLAG_BADGE_MARKERS = [
  'dcf-ff-badge-provider-active',
  'dcf-ff-badge-provider-default',
  'dcf-ff-badge-class',
  'dcf-ff-badge-field',
  'dcf-ff-badge-baseline',
  'dcf-ff-badge-stacked',
  'dcf-ff-badge-composition',
  'dcf-ff-badge-form-state',
  'dcf-ff-badge-form-submit',
  'dcf-ff-badge-eval',
  'dcf-ff-badge-backend',
] as const;

export type FeatureFlagBadgeKey = (typeof FEATURE_FLAG_BADGE_MARKERS)[number];

const PROP_TO_FLAG_KEY: Record<string, FeatureFlagDemoKey> = Object.fromEntries(
  FEATURE_FLAG_TOGGLES.map((entry) => [entry.propName, entry.key])
);

function fieldNames(entries: Array<{ child: KeyValue; hidden: boolean }>): string {
  if (!entries.length) return 'none';
  return entries
    .map(({ child, hidden }) => {
      const name = String((child['props'] as KeyValue | undefined)?.['name'] ?? '');
      return hidden ? `${name} (hidden)` : name;
    })
    .join(', ');
}

/**
 * @description Coordinates feature-flag state, form validation/submission, and live section badges.
 * @class FeatureFlagsHandler
 * @extends {NgxEventHandler}
 */
export class FeatureFlagsHandler extends NgxEventHandler {
  /** @description Anchor checkbox (`demoClass`) identifying the active route render. */
  static anchor?: IFeatureFlagCheckbox;
  /** @description Captured control checkboxes keyed by model property name. */
  static readonly checkboxes = new Map<string, IFeatureFlagCheckbox>();
  /** @description Captured output badges keyed by `dcf-ff-badge-*` marker class. */
  static readonly badges = new Map<FeatureFlagBadgeKey, IFeatureFlagBadge>();

  /** @description Current boolean values for the nine demo feature flags. */
  static flags: Record<FeatureFlagDemoKey, boolean> = { ...FEATURE_FLAG_DEMO_DEFAULTS };
  /** @description When true, baseline namespace denies `@hideFor` and `@renderIf`. */
  static baselineDenied = true;
  /** @description When true, `@hideOn(DELETE)` runs under `OperationKeys.DELETE`. */
  static operationDelete = false;
  /** @description When true, boolean `props.hidden` fields render hidden and participate in forms. */
  static includeHidden = false;
  /** @description Latest form submit outcome, or `null` before submit. */
  static submitted: { valid: boolean; payload: Record<string, unknown> } | null = null;

  private static provider?: InMemoryFeatureFlagProvider;
  private static flagEngine?: FeatureFlagEngine;
  private static readyPromise?: Promise<void>;
  private static syncToken = 0;
  private static readonly notReadyEngine = new FeatureFlagEngine();
  private static readonly wired = new WeakSet<object>();

  /** @description Resets all static state; useful for specs and fresh route activations. */
  static resetStatics(): void {
    FeatureFlagsHandler.anchor = undefined;
    FeatureFlagsHandler.checkboxes.clear();
    FeatureFlagsHandler.badges.clear();
    FeatureFlagsHandler.flags = { ...FEATURE_FLAG_DEMO_DEFAULTS };
    FeatureFlagsHandler.baselineDenied = true;
    FeatureFlagsHandler.operationDelete = false;
    FeatureFlagsHandler.includeHidden = false;
    FeatureFlagsHandler.submitted = null;
    FeatureFlagsHandler.provider = undefined;
    FeatureFlagsHandler.flagEngine = undefined;
    FeatureFlagsHandler.readyPromise = undefined;
    ++FeatureFlagsHandler.syncToken;
  }

  /** @description Installs and warms the in-memory feature-flag provider once per session. */
  static ensureInitialized(): Promise<void> {
    if (!FeatureFlagsHandler.readyPromise) {
      const provider = new InMemoryFeatureFlagProvider({ ...FeatureFlagsHandler.flags });
      FeatureFlagsHandler.provider = provider;
      FeatureFlagsHandler.readyPromise = FeatureFlagRuntime.configure({
        provider,
        keys: [...FEATURE_FLAG_DEMO_KEYS],
        domain: 'saaskit-angular-feature-flags-model',
      })
        .then((client) => {
          FeatureFlagsHandler.flagEngine = client as FeatureFlagEngine;
        })
        .catch((error) => {
          FeatureFlagsHandler.readyPromise = undefined;
          throw error;
        });
    }
    return FeatureFlagsHandler.readyPromise;
  }

  /** @description Re-evaluates every demo model and writes the summaries into captured badges. */
  static async sync(): Promise<void> {
    const token = ++FeatureFlagsHandler.syncToken;
    await FeatureFlagsHandler.ensureInitialized();
    if (token !== FeatureFlagsHandler.syncToken) return;

    const rendering = NgxRenderingEngine.instance();
    const namespaces = FeatureFlagsHandler.baselineDenied ? ['feature-demo:hide'] : ['feature-demo:render'];
    const globals = {
      operation: OperationKeys.CREATE,
      namespaces,
      includeHidden: FeatureFlagsHandler.includeHidden,
    };

    const classDef = rendering.getDecorators(new FeatureFlagsClassDemoModel(), globals);
    const classVisible = partitionVisibleChildren(classDef, { includeHidden: FeatureFlagsHandler.includeHidden });
    FeatureFlagsHandler.setBadge(
      'dcf-ff-badge-class',
      `${classDef.renderSatisfied ? 'allowed' : 'denied'} · fields: ${fieldNames(classVisible.visible)}`
    );

    const fieldDef = rendering.getDecorators(new FeatureFlagsFieldDemoModel(), globals);
    const fieldVisible = partitionVisibleChildren(fieldDef, { includeHidden: FeatureFlagsHandler.includeHidden });
    FeatureFlagsHandler.setBadge('dcf-ff-badge-field', `fields: ${fieldNames(fieldVisible.visible)}`);

    const baselineDef = rendering.getDecorators(new FeatureFlagsBaselineDemoModel(), globals);
    const baselineVisible = partitionVisibleChildren(baselineDef, {
      includeHidden: FeatureFlagsHandler.includeHidden,
    });
    const op = FeatureFlagsHandler.operationDelete ? OperationKeys.DELETE : OperationKeys.CREATE;
    const opDef = rendering.getDecorators(new FeatureFlagsOperationDemoModel(), {
      operation: op,
      includeHidden: FeatureFlagsHandler.includeHidden,
    });
    const opVisible = partitionVisibleChildren(opDef, {
      includeHidden: FeatureFlagsHandler.includeHidden,
      operation: op,
    });
    const skippedTotal = baselineVisible.skippedCount + opVisible.skippedCount;
    FeatureFlagsHandler.setBadge(
      'dcf-ff-badge-baseline',
      `baseline: ${fieldNames(baselineVisible.visible)} | op(${op}): ${fieldNames(opVisible.visible)} | skipped: ${skippedTotal}`
    );

    const stackDef = rendering.getDecorators(new FeatureFlagsStackedDemoModel(), globals);
    const stackVisible = partitionVisibleChildren(stackDef, { includeHidden: FeatureFlagsHandler.includeHidden });
    FeatureFlagsHandler.setBadge('dcf-ff-badge-stacked', `fields: ${fieldNames(stackVisible.visible)}`);

    const composeDef = rendering.getDecorators(new FeatureFlagsCompositionDemoModel(), globals);
    const composeVisible = partitionVisibleChildren(composeDef, {
      includeHidden: FeatureFlagsHandler.includeHidden,
    });
    FeatureFlagsHandler.setBadge('dcf-ff-badge-composition', `fields: ${fieldNames(composeVisible.visible)}`);

    const formState = buildFeatureFlagFormState(rendering, {
      baselineDenied: FeatureFlagsHandler.baselineDenied,
      includeHidden: FeatureFlagsHandler.includeHidden,
    });
    FeatureFlagsHandler.setBadge(
      'dcf-ff-badge-form-state',
      `controls: [${formState.controls.join(', ')}] · valid=${formState.valid} · value=${JSON.stringify(formState.value)}`
    );

    const submittedText = FeatureFlagsHandler.submitted
      ? `valid=${FeatureFlagsHandler.submitted.valid} · payload=${JSON.stringify(FeatureFlagsHandler.submitted.payload)}`
      : 'Not submitted yet.';
    FeatureFlagsHandler.setBadge('dcf-ff-badge-form-submit', submittedText);

    const client = FeatureFlagsHandler.flagEngine;
    if (client) {
      const unknown = client.getBooleanDetails('demo.unknown', true);
      const notReady = FeatureFlagsHandler.notReadyEngine.getBooleanDetails('demo.unknown', false);
      const activeCount = FEATURE_FLAG_DEMO_KEYS.filter((k) => client.getBooleanDetails(k, false).value).length;
      FeatureFlagsHandler.setBadge(
        'dcf-ff-badge-eval',
        `enabled=${activeCount}/${FEATURE_FLAG_DEMO_KEYS.length} · unknown=${unknown.value}/${unknown.errorCode} · notReady=${notReady.value}/${notReady.errorCode}`
      );
    }

    FeatureFlagsHandler.setBadge('dcf-ff-badge-provider-active', 'decaf-in-memory');
    FeatureFlagsHandler.setBadge('dcf-ff-badge-provider-default', 'decaf-environment');
  }

  /** @description Restores default flags, toggle states, and re-syncs all badges. */
  static async reset(): Promise<void> {
    await FeatureFlagsHandler.ensureInitialized();
    FeatureFlagsHandler.flags = { ...FEATURE_FLAG_DEMO_DEFAULTS };
    FeatureFlagsHandler.baselineDenied = true;
    FeatureFlagsHandler.operationDelete = false;
    FeatureFlagsHandler.includeHidden = false;
    FeatureFlagsHandler.submitted = null;
    for (const key of FEATURE_FLAG_DEMO_KEYS) {
      FeatureFlagsHandler.provider?.setFlag(key, FEATURE_FLAG_DEMO_DEFAULTS[key]);
    }
    await FeatureFlagRuntime.refresh();
    for (const [propName, checkbox] of FeatureFlagsHandler.checkboxes.entries()) {
      const next = FeatureFlagsHandler.expectedControlValue(propName);
      checkbox.checked.set(next);
      checkbox.value?.set(next);
    }
    await FeatureFlagsHandler.sync();
  }

  private static setBadge(key: FeatureFlagBadgeKey, text: string): void {
    FeatureFlagsHandler.badges.get(key)?.content.set(text);
  }

  private static expectedControlValue(propName: string): boolean {
    if (propName === 'baselineDenied') return FeatureFlagsHandler.baselineDenied;
    if (propName === 'operationDelete') return FeatureFlagsHandler.operationDelete;
    if (propName === 'includeHidden') return FeatureFlagsHandler.includeHidden;
    const flagKey = PROP_TO_FLAG_KEY[propName];
    return flagKey ? FeatureFlagsHandler.flags[flagKey] : false;
  }

  private static async applyControlChange(propName: string, checked: boolean): Promise<void> {
    await FeatureFlagsHandler.ensureInitialized();
    if (propName === 'baselineDenied') {
      FeatureFlagsHandler.baselineDenied = checked;
    } else if (propName === 'operationDelete') {
      FeatureFlagsHandler.operationDelete = checked;
    } else if (propName === 'includeHidden') {
      FeatureFlagsHandler.includeHidden = checked;
    } else {
      const flagKey = PROP_TO_FLAG_KEY[propName];
      if (!flagKey) return;
      FeatureFlagsHandler.flags = { ...FeatureFlagsHandler.flags, [flagKey]: checked };
      FeatureFlagsHandler.provider?.setFlag(flagKey, checked);
      await FeatureFlagRuntime.refresh();
    }
    await FeatureFlagsHandler.sync();
  }

  private static wire<E>(component: object, output: IOutput<E>, fn: (event: E) => void): void {
    if (FeatureFlagsHandler.wired.has(component)) return;
    FeatureFlagsHandler.wired.add(component);
    output.subscribe(fn);
  }

  /** @description Captures rendered control checkboxes and section badges, wiring change listeners once. */
  override async render(component: unknown): Promise<void> {
    const target = component as Partial<IFeatureFlagCheckbox & IFeatureFlagBadge>;
    if (target.changeEvent && typeof target.name === 'function' && target.checked) {
      const propName = target.name();
      if (propName === 'demoClass' && FeatureFlagsHandler.anchor !== target) {
        FeatureFlagsHandler.resetStatics();
        FeatureFlagsHandler.anchor = target as IFeatureFlagCheckbox;
      }
      FeatureFlagsHandler.checkboxes.set(propName, target as IFeatureFlagCheckbox);
      FeatureFlagsHandler.wire(target, target.changeEvent, (detail) => {
        const next = detail?.value === true || detail?.value === 'true';
        void FeatureFlagsHandler.applyControlChange(propName, next);
      });
      await FeatureFlagsHandler.sync();
      return;
    }

    if (typeof target.content === 'function' && 'set' in target.content && typeof target.className === 'function') {
      const classList = target.className();
      const marker = FEATURE_FLAG_BADGE_MARKERS.find((candidate) => classList.includes(candidate));
      if (marker) {
        FeatureFlagsHandler.badges.set(marker, target as IFeatureFlagBadge);
        await FeatureFlagsHandler.sync();
      }
    }
  }

  /** @description Handles `submitForm` and `reset` button clicks. */
  override async handleClick(_component: unknown, _event: unknown, prop: unknown): Promise<void> {
    if (prop === 'submitForm') {
      const rendering = NgxRenderingEngine.instance();
      const { form } = buildFeatureFlagFormState(rendering, {
        baselineDenied: FeatureFlagsHandler.baselineDenied,
        includeHidden: FeatureFlagsHandler.includeHidden,
      });
      FeatureFlagsHandler.submitted = submitFeatureFlagForm(form);
      await FeatureFlagsHandler.sync();
      return;
    }
    if (prop === 'reset') {
      await FeatureFlagsHandler.reset();
    }
  }
}
