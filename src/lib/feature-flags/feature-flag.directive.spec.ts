/**
 * @module lib/feature-flags/feature-flag.directive.spec
 * @description Unit specs for `FeatureFlagDirective`.
 * @summary Proves live refresh/change re-rendering with no manual toggle,
 * explicit/configurable loading and unknown/error states, hide-while-loading
 * opt-in through inputs and providers, custom loading templates/components,
 * match any/all and stacked keys, config-object gates, else/denied/no-fallback
 * outcomes, and exact per-render context forwarding.
 */
import {
  Component,
  TemplateRef,
  signal,
  viewChild,
  type EnvironmentProviders,
  type Provider,
  type Type,
} from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NgxMediaService } from '../services/media/media.service';
import { WindowColorSchemes } from '../shared/constants';
import type {
  FeatureFlagAdapter,
  FeatureFlagBooleanEvaluation,
  FeatureFlagChangeEvent,
  FeatureFlagErrorEvent,
  FeatureFlagEvaluationContext,
  FeatureFlagEventListener,
  FeatureFlagGateConfig,
  FeatureFlagMatchMode,
  FeatureFlagRefreshEvent,
  FeatureFlagRefreshReason,
  FeatureFlagRuntimeEvent,
  FeatureFlagStatus,
} from './contract';
import { FeatureFlagDirective } from './feature-flag.directive';
import { provideFeatureFlagLoading, provideFeatureFlags } from './providers';
import { FEATURE_FLAG_LOADING_CONFIG } from './tokens';

interface FakeDirectiveAdapterOptions {
  status?: FeatureFlagStatus;
  values?: Record<string, FeatureFlagBooleanEvaluation | boolean>;
  defaultContext?: FeatureFlagEvaluationContext;
  resolve?: (
    key: string,
    defaultValue: boolean,
    context?: FeatureFlagEvaluationContext
  ) => FeatureFlagBooleanEvaluation;
}

class FakeDirectiveAdapter implements FeatureFlagAdapter {
  readonly name = 'directive-fake';
  status?: FeatureFlagStatus;
  defaultContextValue?: FeatureFlagEvaluationContext;
  readonly values: Record<string, FeatureFlagBooleanEvaluation | boolean>;
  readonly evaluations: Array<{
    key: string;
    defaultValue: boolean;
    context?: FeatureFlagEvaluationContext;
  }> = [];
  readonly listeners = new Set<FeatureFlagEventListener>();
  readonly refreshCalls: Array<{
    context?: FeatureFlagEvaluationContext;
    reason?: FeatureFlagRefreshReason;
  }> = [];
  readonly registerCalls: string[][] = [];
  readonly throwingKeys = new Set<string>();
  private readonly customResolve?: FakeDirectiveAdapterOptions['resolve'];

  constructor(options: FakeDirectiveAdapterOptions = {}) {
    this.status = options.status;
    this.values = { ...(options.values ?? {}) };
    this.defaultContextValue = options.defaultContext;
    this.customResolve = options.resolve;
  }

  evaluateBoolean(
    key: string,
    defaultValue: boolean,
    context?: FeatureFlagEvaluationContext
  ): FeatureFlagBooleanEvaluation {
    this.evaluations.push({ key, defaultValue, context });
    if (this.throwingKeys.has(key)) {
      throw new Error(`adapter failure for ${key}`);
    }
    if (this.customResolve) {
      return this.customResolve(key, defaultValue, context);
    }
    const value = this.values[key];
    if (value === undefined) {
      return { value: false, status: 'unknown', errorCode: 'FLAG_NOT_FOUND' };
    }
    return typeof value === 'boolean' ? { value } : value;
  }

  subscribe(listener: FeatureFlagEventListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  refresh(
    context?: FeatureFlagEvaluationContext,
    reason?: FeatureFlagRefreshReason
  ): Promise<void> | void {
    this.refreshCalls.push({ context, reason });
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

  flip(key: string, value: FeatureFlagBooleanEvaluation | boolean): void {
    this.values[key] = value;
  }
}

const contextA: FeatureFlagEvaluationContext = Object.freeze({
  targetingKey: 'user-a',
  route: '/alpha',
});
const contextB: FeatureFlagEvaluationContext = Object.freeze({
  targetingKey: 'user-b',
  route: '/beta',
});

const translateMock = {
  instant: (key: string | string[]): string => {
    if (Array.isArray(key)) return key.join(',');
    return key === 'component.spinner.loading' ? 'Loading...' : key;
  },
};

const translateProvider: Provider = {
  provide: TranslateService,
  useValue: translateMock,
};

function refreshEvent(
  reason: FeatureFlagRefreshReason = 'warm'
): FeatureFlagRefreshEvent {
  return {
    type: 'refresh',
    provider: 'directive-fake',
    reason,
    refreshedAt: 1000,
  };
}

function changeEvent(
  keys: string[] = ['beta'],
  reason: FeatureFlagRefreshReason = 'invalidation'
): FeatureFlagChangeEvent {
  return {
    type: 'change',
    provider: 'directive-fake',
    reason,
    changedKeys: keys,
    addedKeys: [],
    removedKeys: [],
    refreshedAt: 2000,
  };
}

function errorEvent(error = 'boom'): FeatureFlagErrorEvent {
  return {
    type: 'error',
    provider: 'directive-fake',
    reason: 'initialize',
    error,
    refreshedAt: 3000,
  };
}

async function settle<T>(fixture: ComponentFixture<T>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

async function renderHost<T>(
  component: Type<T>,
  providers: (Provider | EnvironmentProviders)[]
): Promise<ComponentFixture<T>> {
  TestBed.configureTestingModule({
    imports: [component],
    providers,
  });
  const fixture = TestBed.createComponent(component);
  await settle(fixture);
  return fixture;
}

function standardProviders(
  adapter: FeatureFlagAdapter,
  extra: Provider[] = []
): (Provider | EnvironmentProviders)[] {
  return [provideFeatureFlags(adapter), translateProvider, ...extra];
}

@Component({
  selector: 'ngx-decaf-ff-basic-host',
  standalone: true,
  imports: [FeatureFlagDirective],
  template: `
    <ng-template [dcfFeatureFlag]="key()">
      <span data-testid="main-content">Feature enabled</span>
    </ng-template>
  `,
})
class BasicHostComponent {
  readonly key = signal<
    string | readonly string[] | FeatureFlagGateConfig | null | undefined
  >('beta');
}

@Component({
  selector: 'ngx-decaf-ff-else-host',
  standalone: true,
  imports: [FeatureFlagDirective],
  template: `
    <ng-template #elseTpl
      ><span data-testid="else-content">Feature disabled</span></ng-template
    >
    <ng-template [dcfFeatureFlag]="'beta'" [dcfFeatureFlagElse]="elseTpl">
      <span data-testid="main-content">Feature enabled</span>
    </ng-template>
  `,
})
class ElseHostComponent {}

@Component({
  selector: 'ngx-decaf-ff-denied-host',
  standalone: true,
  imports: [FeatureFlagDirective],
  template: `
    <ng-template #deniedTpl
      ><span data-testid="denied-content">Not permitted</span></ng-template
    >
    <ng-template [dcfFeatureFlag]="'beta'" [dcfFeatureFlagDenied]="deniedTpl">
      <span data-testid="main-content">Feature enabled</span>
    </ng-template>
  `,
})
class DeniedHostComponent {}

@Component({
  selector: 'ngx-decaf-ff-hide-input-host',
  standalone: true,
  imports: [FeatureFlagDirective],
  template: `
    <ng-template
      [dcfFeatureFlag]="'beta'"
      [dcfFeatureFlagHideWhileLoading]="true"
    >
      <span data-testid="main-content">Feature enabled</span>
    </ng-template>
  `,
})
class HideWhileLoadingHostComponent {}

@Component({
  selector: 'ngx-decaf-ff-custom-loading',
  standalone: true,
  template: `<span data-testid="custom-component-loading">Loading via component</span>`,
})
class CustomLoadingComponent {}

@Component({
  selector: 'ngx-decaf-ff-custom-template-input-host',
  standalone: true,
  imports: [FeatureFlagDirective],
  template: `
    <ng-template #customLoadingTpl
      ><span data-testid="custom-template-loading"
        >Loading via template</span
      ></ng-template
    >
    <ng-template
      [dcfFeatureFlag]="'beta'"
      [dcfFeatureFlagLoading]="customLoadingTpl"
    >
      <span data-testid="main-content">Feature enabled</span>
    </ng-template>
  `,
})
class CustomTemplateInputHostComponent {}

@Component({
  selector: 'ngx-decaf-ff-custom-component-input-host',
  standalone: true,
  imports: [FeatureFlagDirective],
  template: `
    <ng-template
      [dcfFeatureFlag]="'beta'"
      [dcfFeatureFlagLoading]="customLoadingComponent"
    >
      <span data-testid="main-content">Feature enabled</span>
    </ng-template>
  `,
})
class CustomComponentInputHostComponent {
  readonly customLoadingComponent = CustomLoadingComponent;
}

@Component({
  selector: 'ngx-decaf-ff-token-template-host',
  standalone: true,
  imports: [FeatureFlagDirective],
  template: `
    <ng-template #tokenLoadingTpl
      ><span data-testid="token-template-loading"
        >Loading via token template</span
      ></ng-template
    >
    <ng-template [dcfFeatureFlag]="key()">
      <span data-testid="main-content">Feature enabled</span>
    </ng-template>
  `,
})
class TokenTemplateHostComponent {
  readonly key = signal('beta');
  readonly loadingTpl =
    viewChild.required<TemplateRef<unknown>>('tokenLoadingTpl');
}

@Component({
  selector: 'ngx-decaf-ff-context-host',
  standalone: true,
  imports: [FeatureFlagDirective],
  template: `
    <ng-template #deniedTpl
      ><span data-testid="context-b-denied">B denied</span></ng-template
    >
    <ng-template [dcfFeatureFlag]="'beta'" [dcfFeatureFlagContext]="contextA">
      <span data-testid="context-a-main">A enabled</span>
    </ng-template>
    <ng-template
      [dcfFeatureFlag]="'beta'"
      [dcfFeatureFlagContext]="contextB"
      [dcfFeatureFlagElse]="deniedTpl"
    >
      <span data-testid="context-b-main">B enabled</span>
    </ng-template>
  `,
})
class ContextHostComponent {
  readonly contextA = contextA;
  readonly contextB = contextB;
}

@Component({
  selector: 'ngx-decaf-ff-match-host',
  standalone: true,
  imports: [FeatureFlagDirective],
  template: `
    <ng-template #elseTpl
      ><span data-testid="else-content">Denied</span></ng-template
    >
    <ng-template
      [dcfFeatureFlag]="keys()"
      [dcfFeatureFlagMatch]="match()"
      [dcfFeatureFlagElse]="elseTpl"
    >
      <span data-testid="main-content">Feature enabled</span>
    </ng-template>
  `,
})
class MatchHostComponent {
  readonly keys = signal<readonly string[]>(['a', 'b', 'c']);
  readonly match = signal<FeatureFlagMatchMode>('any');
}

@Component({
  selector: 'ngx-decaf-ff-config-host',
  standalone: true,
  imports: [FeatureFlagDirective],
  template: `
    <ng-template #configLoading
      ><span data-testid="config-loading">Config loading</span></ng-template
    >
    <ng-template #configElse
      ><span data-testid="config-else">Config denied</span></ng-template
    >
    <ng-template
      [dcfFeatureFlag]="{
        keys: keys(),
        match: match(),
        defaultValue: defaultValue(),
        context: context(),
        loading: configLoading,
        else: configElse,
        hideWhileLoading: hideWhileLoading()
      }"
    >
      <span data-testid="main-content">Feature enabled</span>
    </ng-template>
  `,
})
class ConfigHostComponent {
  readonly keys = signal<string | readonly string[]>(['a', 'b']);
  readonly match = signal<FeatureFlagMatchMode | undefined>('all');
  readonly defaultValue = signal<boolean | undefined>(true);
  readonly context = signal<FeatureFlagEvaluationContext | undefined>(
    contextA
  );
  readonly hideWhileLoading = signal<boolean | undefined>(false);
}

const text = (root: HTMLElement, testId: string): string | null =>
  root.querySelector(`[data-testid="${testId}"]`)?.textContent?.trim() ??
  null;

describe('FeatureFlagDirective', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  afterEach(() => {
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
    TestBed.resetTestingModule();
  });

  describe('live refresh and change re-rendering', () => {
    it('pending -> ready true shows content from a warm event with no manual toggle', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true },
      });
      const fixture = await renderHost(
        BasicHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      expect(text(root, 'main-content')).toBeNull();
      expect(root.querySelector('ngx-decaf-feature-flag-loading')).not.toBeNull();
      expect(adapter.refreshCalls).toEqual([]);

      adapter.emit(refreshEvent('warm'));
      await settle(fixture);

      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(root.querySelector('ngx-decaf-feature-flag-loading')).toBeNull();
      expect(adapter.refreshCalls).toEqual([]);
    });

    it('ready true -> ready false removes content and swaps else; ready false -> ready true restores', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true },
      });
      const fixture = await renderHost(
        ElseHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      adapter.emit(refreshEvent('warm'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(text(root, 'else-content')).toBeNull();

      adapter.flip('beta', false);
      adapter.emit(changeEvent(['beta'], 'invalidation'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBeNull();
      expect(text(root, 'else-content')).toBe('Feature disabled');

      adapter.flip('beta', true);
      adapter.emit(changeEvent(['beta'], 'invalidation'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(text(root, 'else-content')).toBeNull();
    });

    it('re-renders a live value flip on refresh events', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true },
      });
      const fixture = await renderHost(
        BasicHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      adapter.emit(refreshEvent('initialize'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');

      adapter.flip('beta', false);
      adapter.emit(refreshEvent('poll'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBeNull();

      adapter.flip('beta', true);
      adapter.emit(refreshEvent('ttl-expired'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
    });
  });

  describe('loading, unknown and error states', () => {
    it('pending renders the default loading component and never the main template', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true },
      });
      const fixture = await renderHost(
        BasicHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;
      const loading = root.querySelector('ngx-decaf-feature-flag-loading');
      const status = root.querySelector('[role="status"]');

      expect(text(root, 'main-content')).toBeNull();
      expect(loading).not.toBeNull();
      expect(loading?.getAttribute('data-feature-flag-state')).toBe('loading');
      expect(root.querySelector('ngx-decaf-spinner')).not.toBeNull();
      expect(status?.getAttribute('aria-live')).toBe('polite');
      expect(root.querySelector('.sr-only')?.textContent?.trim()).toBe(
        'Loading...'
      );
    });

    it('shows the unknown state in the loading component and never the main template', async () => {
      const adapter = new FakeDirectiveAdapter({
        status: 'ready',
        values: {
          beta: { value: true, errorCode: 'FLAG_NOT_FOUND' },
        },
      });
      const fixture = await renderHost(
        BasicHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;
      const loading = root.querySelector('ngx-decaf-feature-flag-loading');

      expect(text(root, 'main-content')).toBeNull();
      expect(loading).not.toBeNull();
      expect(loading?.getAttribute('data-feature-flag-state')).toBe('unknown');
      expect(root.querySelector('[role="status"]')).not.toBeNull();
    });

    it('shows the error state when the adapter throws and never the main template', async () => {
      const adapter = new FakeDirectiveAdapter({
        status: 'ready',
        values: { beta: true },
      });
      adapter.throwingKeys.add('beta');
      const fixture = await renderHost(
        BasicHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;
      const loading = root.querySelector('ngx-decaf-feature-flag-loading');

      expect(text(root, 'main-content')).toBeNull();
      expect(loading).not.toBeNull();
      expect(loading?.getAttribute('data-feature-flag-state')).toBe('error');
    });

    it('an error event drives the error loading state and a warm event recovers', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true },
      });
      const fixture = await renderHost(
        BasicHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      adapter.emit(errorEvent('provider failed'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBeNull();
      expect(
        root
          .querySelector('ngx-decaf-feature-flag-loading')
          ?.getAttribute('data-feature-flag-state')
      ).toBe('error');

      adapter.emit(refreshEvent('warm'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(root.querySelector('ngx-decaf-feature-flag-loading')).toBeNull();
    });

    it('hideWhileLoading input explicitly hides pending content and renders when ready', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true },
      });
      const fixture = await renderHost(
        HideWhileLoadingHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      expect(text(root, 'main-content')).toBeNull();
      expect(root.querySelector('ngx-decaf-feature-flag-loading')).toBeNull();
      expect(root.querySelector('ngx-decaf-spinner')).toBeNull();
      expect(root.textContent?.trim()).toBe('');

      adapter.emit(refreshEvent('warm'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
    });

    it('provideFeatureFlags loading.hideWhileLoading explicitly hides pending content', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true },
      });
      const fixture = await renderHost(BasicHostComponent, [
        provideFeatureFlags({ adapter, loading: { hideWhileLoading: true } }),
        translateProvider,
      ]);
      const root = fixture.nativeElement as HTMLElement;

      expect(root.querySelector('ngx-decaf-feature-flag-loading')).toBeNull();
      expect(text(root, 'main-content')).toBeNull();

      adapter.emit(refreshEvent('warm'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
    });

    it('provideFeatureFlagLoading hideWhileLoading explicitly hides pending content', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true },
      });
      const fixture = await renderHost(BasicHostComponent, [
        provideFeatureFlags(adapter),
        provideFeatureFlagLoading({ hideWhileLoading: true }),
        translateProvider,
      ]);
      const root = fixture.nativeElement as HTMLElement;

      expect(root.querySelector('ngx-decaf-feature-flag-loading')).toBeNull();
      expect(text(root, 'main-content')).toBeNull();

      adapter.emit(refreshEvent('warm'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
    });

    it('renders text and ariaLabel from the loading token config', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true },
      });
      const fixture = await renderHost(BasicHostComponent, [
        provideFeatureFlags({
          adapter,
          loading: {
            text: 'Checking feature access...',
            ariaLabel: 'Checking feature flag access',
          },
        }),
        translateProvider,
      ]);
      const root = fixture.nativeElement as HTMLElement;
      const loading = root.querySelector('ngx-decaf-feature-flag-loading');

      expect(text(root, 'main-content')).toBeNull();
      expect(loading).not.toBeNull();
      expect(loading?.getAttribute('data-feature-flag-state')).toBe('loading');
      expect(root.textContent).toContain('Checking feature access...');
      expect(root.querySelector('.sr-only')?.textContent?.trim()).toBe(
        'Checking feature flag access'
      );
    });

    it('renders a custom loading TemplateRef supplied via input', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true },
      });
      const fixture = await renderHost(
        CustomTemplateInputHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      expect(text(root, 'custom-template-loading')).toBe(
        'Loading via template'
      );
      expect(text(root, 'main-content')).toBeNull();
      expect(root.querySelector('ngx-decaf-feature-flag-loading')).toBeNull();

      adapter.emit(refreshEvent('warm'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(text(root, 'custom-template-loading')).toBeNull();
    });

    it('renders a custom loading component supplied via input', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true },
      });
      const fixture = await renderHost(
        CustomComponentInputHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      expect(text(root, 'custom-component-loading')).toBe(
        'Loading via component'
      );
      expect(text(root, 'main-content')).toBeNull();
      expect(root.querySelector('ngx-decaf-feature-flag-loading')).toBeNull();

      adapter.emit(refreshEvent('warm'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(root.querySelector('ngx-decaf-ff-custom-loading')).toBeNull();
    });

    it('renders a custom loading component supplied via the loading token config', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true },
      });
      const fixture = await renderHost(BasicHostComponent, [
        provideFeatureFlags({
          adapter,
          loading: { component: CustomLoadingComponent },
        }),
        translateProvider,
      ]);
      const root = fixture.nativeElement as HTMLElement;

      expect(text(root, 'custom-component-loading')).toBe(
        'Loading via component'
      );
      expect(text(root, 'main-content')).toBeNull();
      expect(root.querySelector('ngx-decaf-feature-flag-loading')).toBeNull();

      adapter.emit(refreshEvent('warm'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(root.querySelector('ngx-decaf-ff-custom-loading')).toBeNull();
    });

    it('renders a custom loading TemplateRef supplied via the loading token config', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { beta: true, gamma: true },
      });
      const loadingConfig: { template?: TemplateRef<unknown> } = {};
      const fixture = await renderHost(TokenTemplateHostComponent, [
        provideFeatureFlags(adapter),
        { provide: FEATURE_FLAG_LOADING_CONFIG, useValue: loadingConfig },
        translateProvider,
      ]);
      const root = fixture.nativeElement as HTMLElement;

      expect(root.querySelector('ngx-decaf-feature-flag-loading')).not.toBeNull();
      expect(text(root, 'main-content')).toBeNull();

      loadingConfig.template = fixture.componentInstance.loadingTpl();
      fixture.componentInstance.key.set('gamma');
      await settle(fixture);

      expect(text(root, 'token-template-loading')).toBe(
        'Loading via token template'
      );
      expect(root.querySelector('ngx-decaf-feature-flag-loading')).toBeNull();
      expect(text(root, 'main-content')).toBeNull();

      adapter.emit(refreshEvent('warm'));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(text(root, 'token-template-loading')).toBeNull();
    });
  });

  describe('match modes, stacked keys, config form and fallbacks', () => {
    it('composes stacked keys with match any and match all', async () => {
      const adapter = new FakeDirectiveAdapter({
        status: 'ready',
        values: { a: true, b: true, c: false },
      });
      const fixture = await renderHost(
        MatchHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(text(root, 'else-content')).toBeNull();

      fixture.componentInstance.match.set('all');
      await settle(fixture);
      expect(text(root, 'main-content')).toBeNull();
      expect(text(root, 'else-content')).toBe('Denied');

      adapter.flip('c', true);
      adapter.emit(changeEvent(['a', 'b', 'c']));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(text(root, 'else-content')).toBeNull();

      adapter.flip('a', false);
      adapter.emit(changeEvent(['a', 'b', 'c']));
      await settle(fixture);
      expect(text(root, 'main-content')).toBeNull();
      expect(text(root, 'else-content')).toBe('Denied');

      fixture.componentInstance.match.set('any');
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(text(root, 'else-content')).toBeNull();
    });

    it('supports the config-object gate form with keys, match, defaultValue, context, loading, else and hideWhileLoading', async () => {
      const adapter = new FakeDirectiveAdapter({
        values: { a: true, b: false },
      });
      const fixture = await renderHost(
        ConfigHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      expect(text(root, 'config-loading')).toBe('Config loading');
      expect(text(root, 'main-content')).toBeNull();
      expect(root.querySelector('ngx-decaf-feature-flag-loading')).toBeNull();
      expect(adapter.evaluations.map((entry) => entry.key)).toEqual(['a', 'b']);
      expect(
        adapter.evaluations.every((entry) => entry.defaultValue === true)
      ).toBe(true);
      expect(
        adapter.evaluations.every((entry) => entry.context === contextA)
      ).toBe(true);

      fixture.componentInstance.hideWhileLoading.set(true);
      await settle(fixture);
      expect(text(root, 'config-loading')).toBeNull();
      expect(text(root, 'config-else')).toBeNull();
      expect(text(root, 'main-content')).toBeNull();
      expect(root.textContent?.trim()).toBe('');

      adapter.emit(refreshEvent('warm'));
      await settle(fixture);
      expect(text(root, 'config-else')).toBe('Config denied');
      expect(text(root, 'main-content')).toBeNull();

      adapter.flip('b', true);
      adapter.emit(changeEvent(['a', 'b']));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(text(root, 'config-else')).toBeNull();
    });

    it('renders the else template when ready false and swaps to main when ready true', async () => {
      const adapter = new FakeDirectiveAdapter({
        status: 'ready',
        values: { beta: false },
      });
      const fixture = await renderHost(
        ElseHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      expect(text(root, 'main-content')).toBeNull();
      expect(text(root, 'else-content')).toBe('Feature disabled');
      expect(root.querySelector('ngx-decaf-feature-flag-loading')).toBeNull();

      adapter.flip('beta', true);
      adapter.emit(changeEvent(['beta']));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(text(root, 'else-content')).toBeNull();
    });

    it('renders the denied template alias when ready false and swaps to main when ready true', async () => {
      const adapter = new FakeDirectiveAdapter({
        status: 'ready',
        values: { beta: false },
      });
      const fixture = await renderHost(
        DeniedHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      expect(text(root, 'main-content')).toBeNull();
      expect(text(root, 'denied-content')).toBe('Not permitted');

      adapter.flip('beta', true);
      adapter.emit(changeEvent(['beta']));
      await settle(fixture);
      expect(text(root, 'main-content')).toBe('Feature enabled');
      expect(text(root, 'denied-content')).toBeNull();
    });

    it('renders nothing when ready false and no fallback template is given', async () => {
      const adapter = new FakeDirectiveAdapter({
        status: 'ready',
        values: { beta: false },
      });
      const fixture = await renderHost(
        BasicHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      expect(text(root, 'main-content')).toBeNull();
      expect(root.textContent?.trim()).toBe('');
      expect(root.querySelector('ngx-decaf-feature-flag-loading')).toBeNull();
    });
  });

  describe('per-render evaluation context', () => {
    it('passes each dcfFeatureFlagContext exact object to the adapter per render', async () => {
      const adapter = new FakeDirectiveAdapter({
        status: 'ready',
        resolve: (_key, _defaultValue, context) => ({
          value: context?.targetingKey === 'user-a',
        }),
      });
      const fixture = await renderHost(
        ContextHostComponent,
        standardProviders(adapter)
      );
      const root = fixture.nativeElement as HTMLElement;

      expect(text(root, 'context-a-main')).toBe('A enabled');
      expect(text(root, 'context-b-main')).toBeNull();
      expect(text(root, 'context-b-denied')).toBe('B denied');
      expect(adapter.evaluations).toHaveLength(2);
      expect(
        adapter.evaluations.some((entry) => entry.context === contextA)
      ).toBe(true);
      expect(
        adapter.evaluations.some((entry) => entry.context === contextB)
      ).toBe(true);
      expect(contextA).toEqual({ targetingKey: 'user-a', route: '/alpha' });
      expect(contextB).toEqual({ targetingKey: 'user-b', route: '/beta' });
    });
  });
});
