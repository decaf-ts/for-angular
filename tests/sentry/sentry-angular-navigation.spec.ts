import '@decaf-ts/integrations/sentry/angular';
import {
  SentryAngularNavigationBreadcrumbCategory,
  SentryAngularRouteContext,
  SentryAngularRouteTags,
  SentryNavigationInstrumentation,
  getSentryAngularRuntime,
  provideDecafSentryAngular,
  resetDecafSentryAngularState,
  type DecafSentryAngularOptions,
} from '@decaf-ts/integrations/sentry/angular';
import { resetSentryState } from '@decaf-ts/integrations/sentry';
import { ApplicationInitStatus, Component } from '@angular/core';
import type { EnvironmentProviders, Provider } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Router, RouterOutlet } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Subject } from 'rxjs';
import { provideDecafRoutes } from '../../src/lib/shared/providers';
import {
  createSentryErrorRouteFixtures,
  createSentryOptOutClassRoute,
  createSentryOptOutNavigationRoutes,
  createSentryRouteFixtures,
  type SentryOptOutFlag,
} from '../fixtures/sentry/route-fixtures';
import {
  createFakeSentryAngularTraceService,
  createFakeTraceServiceState,
  createSentryAngularRuntimeMock,
  resetSentryAngularRuntimeMock,
  type SentryAngularRuntimeMock,
} from '../fixtures/sentry/sentry-angular-mock';

@Component({
  selector: 'ngx-decaf-sentry-test-host',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
class SentryTestHost {}

interface SetupOptions {
  routes: Parameters<typeof provideDecafRoutes>[0];
  sentryOptions?: DecafSentryAngularOptions;
  withSentry?: boolean;
  duplicateSentry?: boolean;
  extraProviders?: Array<Provider | EnvironmentProviders>;
}

async function setupTestBed(options: SetupOptions) {
  TestBed.resetTestingModule();
  const providers: Array<Provider | EnvironmentProviders> = [
    provideDecafRoutes(options.routes),
    ...(options.extraProviders ?? []),
  ];
  if (options.withSentry !== false) {
    providers.push(provideDecafSentryAngular(options.sentryOptions));
    if (options.duplicateSentry) providers.push(provideDecafSentryAngular(options.sentryOptions));
  }
  await TestBed.configureTestingModule({
    imports: [SentryTestHost],
    providers,
  }).compileComponents();
  const fixture = TestBed.createComponent(SentryTestHost);
  fixture.detectChanges();
  const status = TestBed.inject(ApplicationInitStatus) as ApplicationInitStatus & {
    donePromise?: Promise<unknown>;
  };
  await (status.donePromise ?? Promise.resolve());
  fixture.detectChanges();
  const router = TestBed.inject(Router);
  return { fixture, router };
}

async function navigate(
  fixture: ComponentFixture<SentryTestHost>,
  router: Router,
  url: string
): Promise<boolean> {
  const result = await router.navigateByUrl(url);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return result;
}

function observerCount(router: Router): number {
  return (router.events as unknown as Subject<unknown>).observers.length;
}

function expectRendered(fixture: ComponentFixture<SentryTestHost>, testId: string): void {
  expect(fixture.nativeElement.querySelector(`[data-testid="${testId}"]`)).toBeTruthy();
}

const ordersTags = {
  [SentryAngularRouteTags.name]: 'SentryInstrumentedRoutes',
  [SentryAngularRouteTags.path]: 'orders',
  [SentryAngularRouteTags.model]: 'OrderRecord',
  [SentryAngularRouteTags.operation]: OperationKeys.CREATE,
  [SentryAngularRouteTags.guard]: 'roles,namespaces,canActivate',
};

const ordersContext = {
  routeName: 'SentryInstrumentedRoutes',
  path: 'orders',
  model: 'OrderRecord',
  operation: OperationKeys.CREATE,
  guardKeys: ['roles', 'namespaces'],
  guardSlots: ['canActivate'],
};

const catalogTags = {
  [SentryAngularRouteTags.name]: 'SentryInstrumentedRoutes',
  [SentryAngularRouteTags.path]: 'catalog',
  [SentryAngularRouteTags.guard]: 'canMatch',
};

const catalogContext = {
  routeName: 'SentryInstrumentedRoutes',
  path: 'catalog',
  guardSlots: ['canMatch'],
};

describe('Sentry Angular navigation through provideDecafRoutes and the Angular Router', () => {
  beforeEach(() => {
    resetDecafSentryAngularState();
    resetSentryState();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    resetDecafSentryAngularState();
    resetSentryState();
  });

  it('produces exactly one TraceService span, one enrichment and one breadcrumb per navigation', async () => {
    const mock = createSentryAngularRuntimeMock();
    const traceState = createFakeTraceServiceState();
    const FakeTraceService = createFakeSentryAngularTraceService(mock.runtime, traceState);
    mock.runtime.TraceService = FakeTraceService;
    const { SentryInstrumentedRoutes } = createSentryRouteFixtures();

    const { fixture, router } = await setupTestBed({
      routes: SentryInstrumentedRoutes,
      sentryOptions: { runtime: mock.runtime },
      extraProviders: [
        {
          provide: FakeTraceService,
          useFactory: (router: Router) => new FakeTraceService(router),
          deps: [Router],
        },
      ],
    });
    resetSentryAngularRuntimeMock(mock);
    traceState.spansStarted = 0;
    traceState.spansEnded = 0;

    expect(traceState.instances).toBe(1);
    expect(traceState.subscriptions).toBe(1);
    expect(observerCount(router)).toBe(2);

    expect(await navigate(fixture, router, '/orders')).toBe(true);
    expectRendered(fixture, 'sentry-orders-page');

    expect(traceState.spansStarted).toBe(1);
    expect(traceState.spansEnded).toBe(1);
    expect(mock.state.startedSpans).toHaveLength(1);
    expect(mock.state.startedSpans[0].name).toBe('Navigation /orders');
    expect(mock.state.startedSpans[0].op).toBe('navigation');
    expect(mock.startInactiveSpan).toHaveBeenCalledTimes(1);
    expect(mock.startSpan).not.toHaveBeenCalled();
    expect(mock.startSpanManual).not.toHaveBeenCalled();
    expect(mock.setTags).toHaveBeenCalledTimes(1);
    expect(mock.setTags).toHaveBeenNthCalledWith(1, ordersTags);
    expect(mock.setContext).toHaveBeenCalledTimes(1);
    expect(mock.setContext).toHaveBeenNthCalledWith(1, SentryAngularRouteContext, ordersContext);
    expect(mock.getActiveSpan).toHaveBeenCalledTimes(1);
    expect(mock.state.startedSpans[0].span.setAttributes).toHaveBeenCalledTimes(1);
    expect(mock.state.startedSpans[0].span.setAttributes).toHaveBeenCalledWith(ordersTags);
    expect(mock.addBreadcrumb).toHaveBeenCalledTimes(1);
    expect(mock.addBreadcrumb).toHaveBeenNthCalledWith(1, {
      category: SentryAngularNavigationBreadcrumbCategory,
      level: 'info',
      message: 'decaf.route orders',
      data: { ...ordersContext, ...ordersTags },
    });
    expect(mock.captureException).not.toHaveBeenCalled();
    expect(mock.captureMessage).not.toHaveBeenCalled();

    expect(await navigate(fixture, router, '/catalog')).toBe(true);
    expectRendered(fixture, 'sentry-catalog-page');

    expect(traceState.spansStarted).toBe(2);
    expect(traceState.spansEnded).toBe(2);
    expect(mock.state.startedSpans).toHaveLength(2);
    expect(mock.state.startedSpans[1].name).toBe('Navigation /catalog');
    expect(mock.startInactiveSpan).toHaveBeenCalledTimes(2);
    expect(mock.startSpan).not.toHaveBeenCalled();
    expect(mock.startSpanManual).not.toHaveBeenCalled();
    expect(mock.setTags).toHaveBeenCalledTimes(2);
    expect(mock.setTags).toHaveBeenNthCalledWith(2, catalogTags);
    expect(mock.setContext).toHaveBeenCalledTimes(2);
    expect(mock.setContext).toHaveBeenNthCalledWith(2, SentryAngularRouteContext, catalogContext);
    expect(mock.state.startedSpans[1].span.setAttributes).toHaveBeenCalledTimes(1);
    expect(mock.state.startedSpans[1].span.setAttributes).toHaveBeenCalledWith(catalogTags);
    expect(mock.addBreadcrumb).toHaveBeenCalledTimes(2);
    expect(mock.addBreadcrumb).toHaveBeenNthCalledWith(2, {
      category: SentryAngularNavigationBreadcrumbCategory,
      level: 'info',
      message: 'decaf.route catalog',
      data: { ...catalogContext, ...catalogTags },
    });
    expect(mock.captureException).not.toHaveBeenCalled();
    expect(mock.captureMessage).not.toHaveBeenCalled();
    expect(observerCount(router)).toBe(2);
  });

  it('does not duplicate subscriptions, spans, breadcrumbs or captures with repeated provider registration', async () => {
    const mock = createSentryAngularRuntimeMock();
    const traceState = createFakeTraceServiceState();
    const FakeTraceService = createFakeSentryAngularTraceService(mock.runtime, traceState);
    mock.runtime.TraceService = FakeTraceService;
    const { SentryInstrumentedRoutes } = createSentryRouteFixtures();

    const { fixture, router } = await setupTestBed({
      routes: SentryInstrumentedRoutes,
      sentryOptions: { runtime: mock.runtime },
      duplicateSentry: true,
      extraProviders: [
        {
          provide: FakeTraceService,
          useFactory: (router: Router) => new FakeTraceService(router),
          deps: [Router],
        },
      ],
    });
    resetSentryAngularRuntimeMock(mock);
    traceState.spansStarted = 0;
    traceState.spansEnded = 0;

    expect(traceState.instances).toBe(1);
    expect(traceState.subscriptions).toBe(1);
    expect(observerCount(router)).toBe(2);

    const instrumentation = TestBed.inject(SentryNavigationInstrumentation);
    expect(instrumentation.isStarted).toBe(true);
    expect(instrumentation.start()).toBe(false);
    expect(instrumentation.start()).toBe(false);
    expect(observerCount(router)).toBe(2);
    expect(traceState.instances).toBe(1);
    expect(traceState.subscriptions).toBe(1);

    expect(await navigate(fixture, router, '/orders')).toBe(true);
    expect(await navigate(fixture, router, '/catalog')).toBe(true);

    expect(traceState.spansStarted).toBe(2);
    expect(traceState.spansEnded).toBe(2);
    expect(mock.state.startedSpans).toHaveLength(2);
    expect(mock.setTags).toHaveBeenCalledTimes(2);
    expect(mock.setContext).toHaveBeenCalledTimes(2);
    expect(mock.addBreadcrumb).toHaveBeenCalledTimes(2);
    expect(mock.captureException).not.toHaveBeenCalled();
    expect(mock.captureMessage).not.toHaveBeenCalled();
    expect(traceState.instances).toBe(1);
    expect(traceState.subscriptions).toBe(1);
    expect(observerCount(router)).toBe(2);
  });

  it('never starts spans or captures from instrumentation and unsubscribes on destroy', async () => {
    const mock = createSentryAngularRuntimeMock({ traceService: {} });
    const { SentryInstrumentedRoutes } = createSentryRouteFixtures();

    const { fixture, router } = await setupTestBed({
      routes: SentryInstrumentedRoutes,
      sentryOptions: { runtime: mock.runtime },
    });
    resetSentryAngularRuntimeMock(mock);

    const instrumentation = TestBed.inject(SentryNavigationInstrumentation);
    expect(instrumentation.isStarted).toBe(true);
    expect(observerCount(router)).toBe(1);
    expect(instrumentation.start()).toBe(false);
    expect(instrumentation.start()).toBe(false);
    expect(observerCount(router)).toBe(1);

    expect(await navigate(fixture, router, '/orders')).toBe(true);
    expectRendered(fixture, 'sentry-orders-page');

    expect(mock.state.startedSpans).toHaveLength(0);
    expect(mock.startSpan).not.toHaveBeenCalled();
    expect(mock.startInactiveSpan).not.toHaveBeenCalled();
    expect(mock.startSpanManual).not.toHaveBeenCalled();
    expect(mock.captureException).not.toHaveBeenCalled();
    expect(mock.captureMessage).not.toHaveBeenCalled();
    expect(mock.setTags).toHaveBeenCalledTimes(1);
    expect(mock.setTags).toHaveBeenCalledWith(ordersTags);
    expect(mock.setContext).toHaveBeenCalledTimes(1);
    expect(mock.setContext).toHaveBeenCalledWith(SentryAngularRouteContext, ordersContext);
    expect(mock.addBreadcrumb).toHaveBeenCalledTimes(1);

    const events = router.events as unknown as Subject<unknown>;
    expect(events.observers.length).toBe(1);
    TestBed.resetTestingModule();
    expect(instrumentation.isStarted).toBe(false);
    expect((events.observers ?? []).length).toBe(0);
    expect(instrumentation.start()).toBe(false);
  });

  it('keeps the app-without-Sentry navigation path working unchanged', async () => {
    const { SentryInstrumentedRoutes } = createSentryRouteFixtures();

    const { fixture, router } = await setupTestBed({
      routes: SentryInstrumentedRoutes,
      withSentry: false,
    });

    expect(await navigate(fixture, router, '/orders')).toBe(true);
    expectRendered(fixture, 'sentry-orders-page');
    expect(router.url).toBe('/orders');
    expect(observerCount(router)).toBe(0);
    expect(getSentryAngularRuntime()).toBeUndefined();
  });

  it('leaves routes and navigation working with zero runtime calls when the integration is disabled', async () => {
    const mock = createSentryAngularRuntimeMock();
    const traceState = createFakeTraceServiceState();
    const FakeTraceService = createFakeSentryAngularTraceService(mock.runtime, traceState);
    mock.runtime.TraceService = FakeTraceService;
    const { SentryInstrumentedRoutes } = createSentryRouteFixtures();

    const { fixture, router } = await setupTestBed({
      routes: SentryInstrumentedRoutes,
      sentryOptions: { enabled: false, runtime: mock.runtime },
      extraProviders: [
        {
          provide: FakeTraceService,
          useFactory: (router: Router) => new FakeTraceService(router),
          deps: [Router],
        },
      ],
    });
    resetSentryAngularRuntimeMock(mock);

    expect(await navigate(fixture, router, '/orders')).toBe(true);
    expectRendered(fixture, 'sentry-orders-page');
    expect(router.url).toBe('/orders');
    expect(traceState.instances).toBe(0);
    expect(traceState.subscriptions).toBe(0);
    expect(observerCount(router)).toBe(0);
    for (const spy of mock.allSpies) {
      expect(spy).not.toHaveBeenCalled();
    }
  });

  it('skips enrichment for sentry:false and instrument:false on @uipage and @uiguard routes', async () => {
    const mock = createSentryAngularRuntimeMock({ traceService: {} });
    const Routes = createSentryOptOutNavigationRoutes();

    const { fixture, router } = await setupTestBed({
      routes: Routes,
      sentryOptions: { runtime: mock.runtime },
    });
    resetSentryAngularRuntimeMock(mock);

    for (const path of [
      '/opt-out-page-sentry',
      '/opt-out-page-instrument',
      '/opt-out-guard-sentry',
      '/opt-out-guard-instrument',
    ]) {
      expect(await navigate(fixture, router, path), path).toBe(true);
      expectRendered(fixture, 'sentry-secret-page');
      expect(router.url).toBe(path);
    }
    expect(observerCount(router)).toBe(1);
    for (const spy of mock.allSpies) {
      expect(spy).not.toHaveBeenCalled();
    }
  });

  for (const flag of ['sentry', 'instrument'] as const satisfies readonly SentryOptOutFlag[]) {
    it(`skips enrichment for class-level ${flag}:false @uiroutes`, async () => {
      const mock = createSentryAngularRuntimeMock({ traceService: {} });
      const Routes = createSentryOptOutClassRoute(flag);

      const { fixture, router } = await setupTestBed({
        routes: Routes,
        sentryOptions: { runtime: mock.runtime },
      });
      resetSentryAngularRuntimeMock(mock);

      expect(await navigate(fixture, router, `/opt-out-class-${flag}`)).toBe(true);
      expectRendered(fixture, 'sentry-secret-page');
      expect(router.url).toBe(`/opt-out-class-${flag}`);
      expect(observerCount(router)).toBe(1);
      for (const spy of mock.allSpies) {
        expect(spy).not.toHaveBeenCalled();
      }
    });
  }

  it('does not leave runtime calls after a failed navigation error path on a normal app', async () => {
    const error = new Error('no sentry configured');
    const Routes = createSentryErrorRouteFixtures(error);

    const { router } = await setupTestBed({
      routes: Routes,
      withSentry: false,
    });

    await expect(router.navigateByUrl('/explode')).rejects.toBe(error);
    expect(getSentryAngularRuntime()).toBeUndefined();
  });
});
