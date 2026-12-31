import '@decaf-ts/integrations/sentry/angular';
import {
  SentryAngularNavigationBreadcrumbCategory,
  SentryAngularNamespace,
  SentryAngularRouteContext,
  SentryAngularRouteKeys,
  SentryAngularRouteTags,
  SentryNavigationInstrumentation,
  installSentryAngularExtensions,
  isSentryAngularExtensionsInstalled,
  resetDecafSentryAngularState,
} from '@decaf-ts/integrations/sentry/angular';
import { resetSentryState } from '@decaf-ts/integrations/sentry';
import { NavigationEnd } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Decoration, DecorationKeys, Metadata } from '@decaf-ts/decoration';
import { getUIAttributeKey, UIKeys } from '@decaf-ts/ui-decorators';
import { Subject } from 'rxjs';
import { uipage, uiroutes } from '../../src/lib/engine/uidecorators';
import {
  SentryFixtureSecretPage,
  createSentryOptOutFixtures,
  createSentryRouteFixtures,
  sentryFixtureCatalogCanMatch,
  sentryFixtureCatalogPageConfig,
  sentryFixtureOrderGuardConfig,
  sentryFixtureOrdersCanActivate,
  sentryFixtureOrdersPageConfig,
  sentryFixtureRouteProps,
  sentryRouteFixtures,
  type SentryOptOutFlag,
} from '../fixtures/sentry/route-fixtures';
import { createSentryAngularRuntimeMock } from '../fixtures/sentry/sentry-angular-mock';

const ROUTE_DECORATOR_KEYS = ['uiroutes', 'uipage', 'uiguard'] as const;

function baseKey(key: string): string {
  return Metadata.key(UIKeys.REFLECT, key);
}

function sentryClassKey(): string {
  return Metadata.key(UIKeys.REFLECT, SentryAngularNamespace, SentryAngularRouteKeys.ROUTES);
}

function sentryPropertyKey(prop: string, key: string): string {
  return Metadata.key(UIKeys.REFLECT, SentryAngularNamespace, DecorationKeys.PROPERTIES, prop, key);
}

function baseRoutes(cls: unknown): unknown {
  return Metadata.get(cls as never, baseKey(SentryAngularRouteKeys.ROUTES));
}

function basePage(cls: unknown, prop: string): unknown {
  return Metadata.get(cls as never, getUIAttributeKey(prop, SentryAngularRouteKeys.PAGE));
}

function baseGuard(cls: unknown, prop: string): unknown {
  return Metadata.get(cls as never, getUIAttributeKey(prop, SentryAngularRouteKeys.GUARD));
}

function baseSlot(cls: unknown, prop: string, slot: string): unknown {
  return Metadata.get(cls as never, getUIAttributeKey(prop, slot));
}

function extensionCount(key: string): number {
  const registry = (
    Decoration as unknown as {
      decorators?: Record<string, Record<string, { extras?: Set<unknown> }>>;
    }
  ).decorators;
  return registry?.[key]?.[Decoration.defaultFlavour]?.extras?.size ?? 0;
}

describe('Sentry Angular import-time route extension coverage', () => {
  beforeEach(() => {
    resetDecafSentryAngularState();
    resetSentryState();
  });

  afterEach(() => {
    resetDecafSentryAngularState();
    resetSentryState();
  });

  it('installs each route decorator extension exactly once across repeated imports and install calls', async () => {
    expect(isSentryAngularExtensionsInstalled()).toBe(true);
    for (const key of ROUTE_DECORATOR_KEYS) {
      expect(extensionCount(key), key).toBe(1);
    }

    const module = await import('@decaf-ts/integrations/sentry/angular');
    expect(module.installSentryAngularExtensions()).toBe(false);
    expect(installSentryAngularExtensions()).toBe(false);
    expect(installSentryAngularExtensions()).toBe(false);

    for (const key of ROUTE_DECORATOR_KEYS) {
      expect(extensionCount(key), key).toBe(1);
    }
  });

  it('keeps base route metadata intact and adds Sentry metadata to fixture classes declared after import', () => {
    const { SentryInstrumentedRoutes } = sentryRouteFixtures;

    expect(baseRoutes(SentryInstrumentedRoutes)).toEqual({
      name: 'SentryInstrumentedRoutes',
      props: sentryFixtureRouteProps,
    });
    expect(basePage(SentryInstrumentedRoutes, 'orders')).toEqual(sentryFixtureOrdersPageConfig);
    expect(baseGuard(SentryInstrumentedRoutes, 'orders')).toEqual({
      props: sentryFixtureOrderGuardConfig,
      inheritKeys: false,
    });
    expect(baseSlot(SentryInstrumentedRoutes, 'orders', 'uicanactivate')).toBe(sentryFixtureOrdersCanActivate);
    expect(basePage(SentryInstrumentedRoutes, 'catalog')).toEqual(sentryFixtureCatalogPageConfig);
    expect(baseSlot(SentryInstrumentedRoutes, 'catalog', 'uicanmatch')).toBe(sentryFixtureCatalogCanMatch);

    expect(Metadata.get(SentryInstrumentedRoutes, sentryClassKey())).toEqual({
      key: 'uiroutes',
      name: 'SentryInstrumentedRoutes',
      instrumented: true,
    });
    expect(Metadata.get(SentryInstrumentedRoutes, sentryPropertyKey('orders', 'uipage'))).toEqual({
      key: 'uipage',
      prop: 'orders',
      path: 'orders',
      model: 'OrderRecord',
      operation: OperationKeys.CREATE,
      instrumented: true,
    });
    expect(Metadata.get(SentryInstrumentedRoutes, sentryPropertyKey('orders', 'uiguard'))).toEqual({
      key: 'uiguard',
      prop: 'orders',
      guardKeys: ['roles', 'namespaces'],
      inheritKeys: false,
      slots: ['canActivate'],
      instrumented: true,
    });
    expect(Metadata.get(SentryInstrumentedRoutes, sentryPropertyKey('catalog', 'uipage'))).toEqual({
      key: 'uipage',
      prop: 'catalog',
      path: 'catalog',
      instrumented: true,
    });
    expect(Metadata.get(SentryInstrumentedRoutes, sentryPropertyKey('catalog', 'uiguard'))).toEqual({
      key: 'uiguard',
      prop: 'catalog',
      guardKeys: [],
      inheritKeys: true,
      slots: ['canMatch'],
      instrumented: true,
    });
  });

  it('registers real decorated route classes for navigation enrichment with no spans or captures from instrumentation', () => {
    const { SentryInstrumentedRoutes } = createSentryRouteFixtures();
    const mock = createSentryAngularRuntimeMock();
    const subject = new Subject<unknown>();
    const routerDouble = {
      events: { subscribe: (observer: unknown) => subject.subscribe(observer as never) },
      routerState: {
        snapshot: {
          root: {
            data: {},
            routeConfig: {},
            firstChild: { data: {}, routeConfig: { path: 'orders' }, firstChild: null },
          },
        },
      },
    };
    const activeSpan = { setAttributes: vi.fn(), setAttribute: vi.fn(), end: vi.fn() };
    mock.state.activeSpan = activeSpan;
    const instrumentation = new SentryNavigationInstrumentation(routerDouble as never, {
      runtime: mock.runtime,
    });

    expect(instrumentation.start()).toBe(true);
    subject.next(new NavigationEnd(1, '/orders', '/orders'));

    const tags = {
      [SentryAngularRouteTags.name]: 'SentryInstrumentedRoutes',
      [SentryAngularRouteTags.path]: 'orders',
      [SentryAngularRouteTags.model]: 'OrderRecord',
      [SentryAngularRouteTags.operation]: OperationKeys.CREATE,
      [SentryAngularRouteTags.guard]: 'roles,namespaces,canActivate',
    };
    const context = {
      routeName: 'SentryInstrumentedRoutes',
      path: 'orders',
      model: 'OrderRecord',
      operation: OperationKeys.CREATE,
      guardKeys: ['roles', 'namespaces'],
      guardSlots: ['canActivate'],
    };

    expect(mock.setTags).toHaveBeenCalledTimes(1);
    expect(mock.setTags).toHaveBeenCalledWith(tags);
    expect(mock.setContext).toHaveBeenCalledTimes(1);
    expect(mock.setContext).toHaveBeenCalledWith(SentryAngularRouteContext, context);
    expect(mock.getActiveSpan).toHaveBeenCalledTimes(1);
    expect(activeSpan.setAttributes).toHaveBeenCalledTimes(1);
    expect(activeSpan.setAttributes).toHaveBeenCalledWith(tags);
    expect(activeSpan.setAttribute).not.toHaveBeenCalled();
    expect(mock.addBreadcrumb).toHaveBeenCalledTimes(1);
    expect(mock.addBreadcrumb).toHaveBeenCalledWith({
      category: SentryAngularNavigationBreadcrumbCategory,
      level: 'info',
      message: 'decaf.route orders',
      data: { ...context, ...tags },
    });
    expect(mock.startSpan).not.toHaveBeenCalled();
    expect(mock.startInactiveSpan).not.toHaveBeenCalled();
    expect(mock.startSpanManual).not.toHaveBeenCalled();
    expect(mock.captureException).not.toHaveBeenCalled();
    expect(mock.captureMessage).not.toHaveBeenCalled();
    expect(SentryInstrumentedRoutes).toBeTruthy();
  });

  it('continues enriching later real @uiroutes and @uipage declarations after repeated import and install', async () => {
    const module = await import('@decaf-ts/integrations/sentry/angular');
    expect(module.installSentryAngularExtensions()).toBe(false);

    @uiroutes({ label: 'late' })
    class LateRoutes {
      @uipage({ path: 'late', model: 'LateModel', operation: OperationKeys.READ })
      late!: unknown;
    }

    expect(baseRoutes(LateRoutes)).toEqual({ name: 'LateRoutes', props: { label: 'late' } });
    expect(basePage(LateRoutes, 'late')).toEqual({
      path: 'late',
      model: 'LateModel',
      operation: OperationKeys.READ,
    });
    expect(Metadata.get(LateRoutes, sentryClassKey())).toEqual({
      key: 'uiroutes',
      name: 'LateRoutes',
      instrumented: true,
    });
    expect(Metadata.get(LateRoutes, sentryPropertyKey('late', 'uipage'))).toEqual({
      key: 'uipage',
      prop: 'late',
      path: 'late',
      model: 'LateModel',
      operation: OperationKeys.READ,
      instrumented: true,
    });
    for (const key of ROUTE_DECORATOR_KEYS) {
      expect(extensionCount(key), key).toBe(1);
    }
  });

  for (const flag of ['sentry', 'instrument'] as const satisfies readonly SentryOptOutFlag[]) {
    it(`honors ${flag}:false on @uipage, @uiguard and @uiroutes while preserving base metadata`, () => {
      const { SentryOptOutClassRoutes, SentryOptOutPageRoutes, SentryOptOutGuardRoutes, classProps } =
        createSentryOptOutFixtures(flag);

      expect(baseRoutes(SentryOptOutClassRoutes)).toEqual({
        name: 'SentryOptOutClassRoutes',
        props: classProps,
      });
      expect(Metadata.get(SentryOptOutClassRoutes, sentryClassKey())).toBeUndefined();

      expect(basePage(SentryOptOutPageRoutes, 'page')).toEqual({
        path: `opt-out-page-${flag}`,
        component: SentryFixtureSecretPage,
        [flag]: false,
      });
      expect(Metadata.get(SentryOptOutPageRoutes, sentryPropertyKey('page', 'uipage'))).toBeUndefined();

      expect(baseGuard(SentryOptOutGuardRoutes, 'page')).toEqual({
        props: { roles: ['secret.read'], [flag]: false },
        inheritKeys: true,
      });
      expect(basePage(SentryOptOutGuardRoutes, 'page')).toEqual({
        path: `opt-out-guard-${flag}`,
        component: SentryFixtureSecretPage,
      });
      expect(Metadata.get(SentryOptOutGuardRoutes, sentryPropertyKey('page', 'uiguard'))).toBeUndefined();

      @uiroutes({ [flag]: false })
      class InlineOptOutRoutes {}

      expect(baseRoutes(InlineOptOutRoutes)).toEqual({
        name: 'InlineOptOutRoutes',
        props: { [flag]: false },
      });
      expect(Metadata.get(InlineOptOutRoutes, sentryClassKey())).toBeUndefined();
    });
  }
});
