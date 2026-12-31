import '@decaf-ts/integrations/sentry/angular';
import {
  DecafSentryErrorHandler,
  SentryNavigationInstrumentation,
  getSentryAngularRuntime,
  provideDecafSentryAngular,
  resetDecafSentryAngularState,
  type DecafSentryAngularOptions,
} from '@decaf-ts/integrations/sentry/angular';
import { resetSentryState } from '@decaf-ts/integrations/sentry';
import { ApplicationInitStatus, Component, ErrorHandler, inject } from '@angular/core';
import type { EnvironmentProviders, Provider } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import {
  NavigationError,
  Router,
  RouterOutlet,
  withNavigationErrorHandler,
} from '@angular/router';
import { Subject } from 'rxjs';
import { provideDecafRoutes } from '../../src/lib/shared/providers';
import { createSentryErrorRouteFixtures } from '../fixtures/sentry/route-fixtures';
import {
  createFakeSentryAngularTraceService,
  createFakeTraceServiceState,
  createSentryAngularRuntimeMock,
  resetSentryAngularRuntimeMock,
} from '../fixtures/sentry/sentry-angular-mock';

@Component({
  selector: 'ngx-decaf-sentry-error-test-host',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
class SentryErrorTestHost {}

interface SetupOptions {
  routes: Parameters<typeof provideDecafRoutes>[0];
  sentryOptions?: DecafSentryAngularOptions;
  provider?: Parameters<typeof provideDecafSentryAngular>[0];
  withSentry?: boolean;
  duplicateSentry?: boolean;
  forwardNavigationErrors?: boolean;
  extraProviders?: Array<Provider | EnvironmentProviders>;
}

async function setupTestBed(options: SetupOptions) {
  TestBed.resetTestingModule();
  const features = options.forwardNavigationErrors
    ? [
        withNavigationErrorHandler((event: NavigationError) => {
          inject(ErrorHandler).handleError(event.error);
        }),
      ]
    : [];
  const providers: Array<Provider | EnvironmentProviders> = [
    provideDecafRoutes(options.routes, { features }),
    ...(options.extraProviders ?? []),
  ];
  if (options.withSentry !== false) {
    providers.push(provideDecafSentryAngular(options.sentryOptions ?? options.provider));
    if (options.duplicateSentry) {
      providers.push(provideDecafSentryAngular(options.sentryOptions ?? options.provider));
    }
  }
  await TestBed.configureTestingModule({
    imports: [SentryErrorTestHost],
    providers,
  }).compileComponents();
  const fixture = TestBed.createComponent(SentryErrorTestHost);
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
  fixture: ComponentFixture<SentryErrorTestHost>,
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

function expectSanitizedErrorContext(context: unknown, secrets: string[] = []): void {
  expect(context).toBeInstanceOf(Object);
  const record = context as Record<string, unknown>;
  expect(Object.keys(record).filter((key) => key !== 'level')).toEqual([]);
  if ('level' in record) expect(record['level']).toBe('error');
  for (const secret of secrets) {
    expect(JSON.stringify(record)).not.toContain(secret);
  }
}

describe('DecafSentryErrorHandler integration', () => {
  beforeEach(() => {
    resetDecafSentryAngularState();
    resetSentryState();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    resetDecafSentryAngularState();
    resetSentryState();
  });

  it('captures a real navigation error and a runtime error once each with sanitized Error clones', async () => {
    const navigationError = new Error('navigation boom');
    const runtimeError = new Error('runtime boom');
    const mock = createSentryAngularRuntimeMock();
    const Routes = createSentryErrorRouteFixtures(navigationError);

    const { router } = await setupTestBed({
      routes: Routes,
      sentryOptions: { runtime: mock.runtime },
      duplicateSentry: true,
      forwardNavigationErrors: true,
    });

    const instrumentation = TestBed.inject(SentryNavigationInstrumentation);
    expect(instrumentation.isStarted).toBe(true);
    expect(instrumentation.start()).toBe(false);
    expect(instrumentation.start()).toBe(false);
    expect(observerCount(router)).toBe(1);

    await expect(router.navigateByUrl('/explode')).rejects.toBe(navigationError);
    expect(mock.captureException).toHaveBeenCalledTimes(1);
    const [firstCaptured, firstContext] = mock.captureException.mock.calls[0];
    expect(firstCaptured).not.toBe(navigationError);
    expect(firstCaptured).toBeInstanceOf(Error);
    expect((firstCaptured as Error).name).toBe('Error');
    expect((firstCaptured as Error).message).toBe('navigation boom');
    expectSanitizedErrorContext(firstContext);

    const handler = TestBed.inject(ErrorHandler);
    expect(handler).toBeInstanceOf(DecafSentryErrorHandler);
    expect(() => handler.handleError(runtimeError)).not.toThrow();
    expect(mock.captureException).toHaveBeenCalledTimes(2);
    const [secondCaptured, secondContext] = mock.captureException.mock.calls[1];
    expect(secondCaptured).not.toBe(runtimeError);
    expect(secondCaptured).toBeInstanceOf(Error);
    expect((secondCaptured as Error).message).toBe('runtime boom');
    expectSanitizedErrorContext(secondContext);
    expect(mock.captureException.mock.calls[0][0]).not.toBe(navigationError);

    expect(mock.captureMessage).not.toHaveBeenCalled();
    expect(mock.startSpan).not.toHaveBeenCalled();
    expect(mock.startInactiveSpan).not.toHaveBeenCalled();
    expect(mock.startSpanManual).not.toHaveBeenCalled();
    expect(mock.addBreadcrumb).not.toHaveBeenCalled();
    expect(observerCount(router)).toBe(1);
  });

  it('sanitizes a secret-bearing uncaught error before it reaches mocked Sentry', () => {
    const mock = createSentryAngularRuntimeMock();
    const handler = new DecafSentryErrorHandler({ runtime: mock.runtime });
    const secret = 'S3cr3t!';
    const error = Object.assign(new Error(`runtime failure password=${secret}`), {
      code: 500,
      password: secret,
    });
    error.stack = `Error: runtime failure password=${secret}\n    at secret.ts:1:1`;

    expect(() => handler.handleError(error)).not.toThrow();

    expect(mock.captureException).toHaveBeenCalledTimes(1);
    const [captured, context] = mock.captureException.mock.calls[0];
    expect(captured).not.toBe(error);
    expect(captured).toBeInstanceOf(Error);
    expect((captured as Error).name).toBe('Error');
    expect((captured as Error).message).toBe('runtime failure [REDACTED]');
    expect((captured as Error).stack).not.toContain(secret);
    expect((captured as { code?: number }).code).toBe(500);
    expect((captured as { password?: string }).password).toBe('[REDACTED]');
    expectSanitizedErrorContext(context, [secret]);
    const serialized = JSON.stringify({
      name: (captured as Error).name,
      message: (captured as Error).message,
      stack: (captured as Error).stack,
      ...(captured as unknown as Record<string, unknown>),
      context,
    });
    expect(serialized).not.toContain(secret);
    expect(error.message).toContain(secret);
    for (const spy of mock.allSpies) {
      if (spy === mock.captureException) continue;
      expect(spy).not.toHaveBeenCalled();
    }
  });

  it('no-ops without throwing or capturing when the integration is disabled', async () => {
    const navigationError = new Error('disabled navigation');
    const mock = createSentryAngularRuntimeMock();
    const traceState = createFakeTraceServiceState();
    const FakeTraceService = createFakeSentryAngularTraceService(mock.runtime, traceState);
    mock.runtime.TraceService = FakeTraceService;
    const Routes = createSentryErrorRouteFixtures(navigationError);

    const { fixture, router } = await setupTestBed({
      routes: Routes,
      sentryOptions: { enabled: false, runtime: mock.runtime },
      forwardNavigationErrors: true,
      extraProviders: [
        {
          provide: FakeTraceService,
          useFactory: (router: Router) => new FakeTraceService(router),
          deps: [Router],
        },
      ],
    });
    resetSentryAngularRuntimeMock(mock);

    const handler = TestBed.inject(ErrorHandler);
    expect(handler).toBeInstanceOf(DecafSentryErrorHandler);
    expect(() => handler.handleError(new Error('disabled runtime'))).not.toThrow();
    expect(await navigate(fixture, router, '/orders')).toBe(true);
    expect(fixture.nativeElement.querySelector('[data-testid="sentry-orders-page"]')).toBeTruthy();
    await expect(router.navigateByUrl('/explode')).rejects.toBe(navigationError);

    expect(traceState.instances).toBe(0);
    expect(traceState.subscriptions).toBe(0);
    expect(observerCount(router)).toBe(0);
    for (const spy of mock.allSpies) {
      expect(spy).not.toHaveBeenCalled();
    }
  });

  it('no-ops without throwing or capturing when no runtime or Sentry peer is available', async () => {
    const navigationError = new Error('missing runtime navigation');
    const Routes = createSentryErrorRouteFixtures(navigationError);

    const { fixture, router } = await setupTestBed({
      routes: Routes,
      withSentry: true,
      sentryOptions: undefined,
      forwardNavigationErrors: true,
    });

    expect(getSentryAngularRuntime()).toBeUndefined();
    const handler = TestBed.inject(ErrorHandler);
    expect(handler).toBeInstanceOf(DecafSentryErrorHandler);
    expect(() => handler.handleError(new Error('missing runtime error'))).not.toThrow();

    expect(await navigate(fixture, router, '/orders')).toBe(true);
    expect(fixture.nativeElement.querySelector('[data-testid="sentry-orders-page"]')).toBeTruthy();
    await expect(router.navigateByUrl('/explode')).rejects.toBe(navigationError);
    await Promise.resolve();
    expect(getSentryAngularRuntime()).toBeUndefined();
    expect(observerCount(router)).toBe(1);
  });

  it('keeps the app-without-Sentry error path unchanged', async () => {
    const navigationError = new Error('plain navigation');
    const Routes = createSentryErrorRouteFixtures(navigationError);

    const { fixture, router } = await setupTestBed({
      routes: Routes,
      withSentry: false,
    });

    expect(await navigate(fixture, router, '/orders')).toBe(true);
    expect(fixture.nativeElement.querySelector('[data-testid="sentry-orders-page"]')).toBeTruthy();
    await expect(router.navigateByUrl('/explode')).rejects.toBe(navigationError);
    expect(getSentryAngularRuntime()).toBeUndefined();
    expect(observerCount(router)).toBe(0);
  });
});
