import { ApplicationInitStatus, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Adapter } from '@decaf-ts/core';
import { Model } from '@decaf-ts/decorator-validation';
import { afterEach, beforeEach } from 'vitest';
import type { DecafEnvConfig } from '../engine/types';
import {
  DECAF_MODEL_TRANSACTION_HANDLER as publicTransactionHandlerToken,
  provideDecafModelTransactionHandler as publicTransactionHandlerProvider,
} from '../public-apis';
import { DECAF_ENVIRONMENT, DECAF_MODEL_TRANSACTION_HANDLER, DB_ADAPTER_PROVIDER_TOKEN } from './constants';
import { NgxTransactionHandler } from '../handlers/NgxTransactionHandler';
import type { DcfModelDirective } from '../directives/model/model.directive';
import {
  getDbAdapterEnvInjector,
  provideDecafDarkMode,
  provideDecafDbAdapter,
  provideDecafEnvironment,
  provideDecafModelTransactionHandler,
  provideDecafPageTransition,
} from './providers';
import { DcfEmptyStateComponent } from '../components/empty-state/empty-state.component';
import { DcfLoadingComponent } from '../components/loading/loading.component';
import { DcfPageComponent } from '../components/page/page.component';
import { DcfRendererComponent } from '../components/renderer/renderer.component';
import { DcfToastComponent } from '../components/toast/toast.component';
import { provideDecafDynamicComponents } from './dynamic-components';
import { SessionRamAdapter } from './SessionRamAdapter';
import { KeyValue } from './types';

// Specs pass partial environments with app-specific keys, as `environment.ts` does.
const asEnvConfig = (config: KeyValue): DecafEnvConfig => config as unknown as DecafEnvConfig;

const unregisterCurrentAdapter = (): void => {
  try {
    const current = Adapter.current;
    if (current) Adapter.unregister(current.alias);
  } catch {}
};

class AdapterFixture {
  readonly flavour = 'fixture';

  constructor(readonly options: Record<string, unknown>) {}
}

class FirstComponent {}

class SecondComponent {}

class ProviderTransactionHandler extends NgxTransactionHandler<Model> {
  constructor(host: DcfModelDirective<Model>) {
    super(host);
  }
}

class StructuralTransactionHandler {
  constructor(readonly host: unknown) {}

  async process(..._args: unknown[]): Promise<unknown> {
    return undefined;
  }
}

class UnrelatedHandler {}

class AlreadyRegisteredAdapter {
  readonly flavour = 'duplicate';

  constructor() {
    throw new Error('already registered');
  }
}

describe('providers', () => {
  beforeEach(unregisterCurrentAdapter);

  afterEach(() => {
    TestBed.resetTestingModule();
    delete (window as unknown as KeyValue)['ENV'];
    unregisterCurrentAdapter();
  });

  it('returns no database injector from a fresh module before bootstrap', async () => {
    // vi.resetModules() is forbidden here: the Angular builder runs all specs with
    // `isolate: false`, so clearing the shared module registry leaves already-imported
    // bindings (e.g. DecafFakerRepository) partially re-evaluated downstream. A query
    // string yields a fresh copy of `providers` without touching the shared registry.
    const providers = await import('./providers?spec-fresh' as string);

    expect(providers.getDbAdapterEnvInjector()).toBeUndefined();
  });

  it('captures the environment injector while providing the database adapter', () => {
    TestBed.configureTestingModule({ providers: [provideDecafDbAdapter(AdapterFixture, { enabled: true })] });
    const injector = TestBed.inject(EnvironmentInjector);

    expect(TestBed.inject(DB_ADAPTER_PROVIDER_TOKEN)).toBeInstanceOf(AdapterFixture);
    expect(getDbAdapterEnvInjector()).toBe(injector);
  });

  it('reuses the current adapter when a duplicate registration throws', () => {
    const current = new SessionRamAdapter({ user: '', dbName: 'provider-reuse' }, 'provider-reuse');
    TestBed.configureTestingModule({ providers: [provideDecafDbAdapter(AlreadyRegisteredAdapter)] });

    expect(Adapter.current?.flavour).toBe(current.flavour);
    expect(TestBed.inject(DB_ADAPTER_PROVIDER_TOKEN)).toBe(current);
  });

  it('merges the library base components with the given ones into one array without duplicates', () => {
    const base = [
      DcfRendererComponent,
      DcfPageComponent,
      DcfToastComponent,
      DcfEmptyStateComponent,
      DcfLoadingComponent,
    ];
    expect(provideDecafDynamicComponents()).toEqual(base);
    expect(provideDecafDynamicComponents(FirstComponent, SecondComponent)).toEqual([
      ...base,
      FirstComponent,
      SecondComponent,
    ]);
    expect(provideDecafDynamicComponents(DcfToastComponent, FirstComponent, FirstComponent)).toEqual([
      ...base,
      FirstComponent,
    ]);
  });

  it('registers the application transaction handler class under its token', () => {
    TestBed.configureTestingModule({ providers: [provideDecafModelTransactionHandler(ProviderTransactionHandler)] });

    expect(TestBed.inject(DECAF_MODEL_TRANSACTION_HANDLER)).toBe(ProviderTransactionHandler);
    expect(publicTransactionHandlerProvider).toBe(provideDecafModelTransactionHandler);
    expect(publicTransactionHandlerToken).toBe(DECAF_MODEL_TRANSACTION_HANDLER);
  });

  it('accepts NgxTransactionHandler itself', () => {
    TestBed.configureTestingModule({ providers: [provideDecafModelTransactionHandler(NgxTransactionHandler)] });

    expect(TestBed.inject(DECAF_MODEL_TRANSACTION_HANDLER)).toBe(NgxTransactionHandler);
  });

  it('rejects a structurally compatible class at compile time when it does not extend NgxTransactionHandler', () => {
    const rejectedCall = (): void => {
      // @ts-expect-error Transaction handler classes must extend NgxTransactionHandler.
      provideDecafModelTransactionHandler(StructuralTransactionHandler);
    };

    expect(rejectedCall).toBeTypeOf('function');
  });

  it('rejects an unrelated class at compile time', () => {
    const rejectedCall = (): void => {
      // @ts-expect-error Transaction handler classes must extend NgxTransactionHandler.
      provideDecafModelTransactionHandler(UnrelatedHandler);
    };

    expect(rejectedCall).toBeTypeOf('function');
  });

  it('returns Angular environment providers for dark mode and page transition', () => {
    document.documentElement.classList.remove('has-dark-mode');
    TestBed.configureTestingModule({ providers: [provideDecafDarkMode(), provideDecafPageTransition()] });

    expect(TestBed.inject(EnvironmentInjector)).toBeDefined();
    expect(document.documentElement.classList.contains('has-dark-mode')).toBe(true);
  });

  it('injects the provided environment into window.ENV with NODE_ENV derived from env', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideDecafEnvironment(
          asEnvConfig({ app: 'spec', env: 'staging', api: { host: 'localhost:3000', protocol: 'http' } })
        ),
      ],
    });
    await TestBed.inject(ApplicationInitStatus).donePromise;

    const env = (window as unknown as KeyValue)['ENV'] as KeyValue;
    expect(env['app']).toBe('spec');
    expect(env['api']).toEqual({ host: 'localhost:3000', protocol: 'http' });
    expect(env['NODE_ENV']).toBe('staging');
  });

  it('preserves window.ENV keys not covered by the provided environment', async () => {
    (window as unknown as KeyValue)['ENV'] = { KEEP: 'me' };
    TestBed.configureTestingModule({
      providers: [provideDecafEnvironment(asEnvConfig({ env: 'development' }))],
    });
    await TestBed.inject(ApplicationInitStatus).donePromise;

    const env = (window as unknown as KeyValue)['ENV'] as KeyValue;
    expect(env['KEEP']).toBe('me');
    expect(env['NODE_ENV']).toBe('development');
  });

  it('provides the environment object under DECAF_ENVIRONMENT and still fills window.ENV', async () => {
    const environment = asEnvConfig({ app: 'spec', env: 'development', logo: { src: 'brand.svg' } });
    TestBed.configureTestingModule({ providers: [provideDecafEnvironment(environment)] });
    await TestBed.inject(ApplicationInitStatus).donePromise;

    expect(TestBed.inject(DECAF_ENVIRONMENT)).toBe(environment);
    const env = (window as unknown as KeyValue)['ENV'] as KeyValue;
    expect(env['logo']).toEqual({ src: 'brand.svg' });
  });
});
