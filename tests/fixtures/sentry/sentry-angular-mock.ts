import { NavigationEnd, NavigationStart, type Router } from '@angular/router';
import { vi } from 'vitest';
import type { SentryAngularRuntimeLike } from '@decaf-ts/integrations/sentry/angular';

type Spy = ReturnType<typeof vi.fn>;

export interface SentryAngularTestSpan {
  setAttributes: Spy;
  setAttribute: Spy;
  end: Spy;
}

export interface SentryAngularMockState {
  activeSpan?: SentryAngularTestSpan;
  startedSpans: Array<{ name?: string; op?: string; span: SentryAngularTestSpan }>;
}

export interface SentryAngularRuntimeMock {
  runtime: SentryAngularRuntimeLike;
  state: SentryAngularMockState;
  captureException: Spy;
  captureMessage: Spy;
  addBreadcrumb: Spy;
  setTags: Spy;
  setTag: Spy;
  setContext: Spy;
  getActiveSpan: Spy;
  getCurrentScope: Spy;
  startSpan: Spy;
  startInactiveSpan: Spy;
  startSpanManual: Spy;
  init: Spy;
  browserTracingIntegration: Spy;
  scope: {
    setTags: Spy;
    setTag: Spy;
    setContext: Spy;
    addBreadcrumb: Spy;
  };
  allSpies: Spy[];
}

function createSpan(): SentryAngularTestSpan {
  return {
    setAttributes: vi.fn(),
    setAttribute: vi.fn(),
    end: vi.fn(),
  };
}

export function createSentryAngularRuntimeMock(
  overrides: Record<string, unknown> = {}
): SentryAngularRuntimeMock {
  const state: SentryAngularMockState = { activeSpan: undefined, startedSpans: [] };
  const scope = {
    setTags: vi.fn(),
    setTag: vi.fn(),
    setContext: vi.fn(),
    addBreadcrumb: vi.fn(),
  };
  const captureException = vi.fn();
  const captureMessage = vi.fn();
  const addBreadcrumb = vi.fn();
  const setTags = vi.fn();
  const setTag = vi.fn();
  const setContext = vi.fn();
  const getCurrentScope = vi.fn(() => scope);
  const getActiveSpan = vi.fn(() => state.activeSpan);
  const startSpan = vi.fn();
  const startInactiveSpan = vi.fn((options: Record<string, unknown>) => {
    const span = createSpan();
    state.startedSpans.push({
      name: typeof options['name'] === 'string' ? options['name'] : undefined,
      op: typeof options['op'] === 'string' ? options['op'] : undefined,
      span,
    });
    state.activeSpan = span;
    return span;
  });
  const startSpanManual = vi.fn();
  const init = vi.fn();
  const browserTracingIntegration = vi.fn();
  const runtime = {
    captureException,
    captureMessage,
    addBreadcrumb,
    setTags,
    setTag,
    setContext,
    getCurrentScope,
    getActiveSpan,
    startSpan,
    startInactiveSpan,
    startSpanManual,
    init,
    browserTracingIntegration,
    ...overrides,
  } as unknown as SentryAngularRuntimeLike;
  const allSpies = [
    captureException,
    captureMessage,
    addBreadcrumb,
    setTags,
    setTag,
    setContext,
    getCurrentScope,
    getActiveSpan,
    startSpan,
    startInactiveSpan,
    startSpanManual,
    init,
    browserTracingIntegration,
    scope.setTags,
    scope.setTag,
    scope.setContext,
    scope.addBreadcrumb,
  ];
  return {
    runtime,
    state,
    captureException,
    captureMessage,
    addBreadcrumb,
    setTags,
    setTag,
    setContext,
    getActiveSpan,
    getCurrentScope,
    startSpan,
    startInactiveSpan,
    startSpanManual,
    init,
    browserTracingIntegration,
    scope,
    allSpies,
  };
}

export function resetSentryAngularRuntimeMock(mock: SentryAngularRuntimeMock): void {
  for (const spy of mock.allSpies) spy.mockClear();
  mock.state.activeSpan = undefined;
  mock.state.startedSpans.length = 0;
}

export interface FakeTraceServiceState {
  instances: number;
  subscriptions: number;
  unsubscribes: number;
  spansStarted: number;
  spansEnded: number;
}

export function createFakeTraceServiceState(): FakeTraceServiceState {
  return {
    instances: 0,
    subscriptions: 0,
    unsubscribes: 0,
    spansStarted: 0,
    spansEnded: 0,
  };
}

export function createFakeSentryAngularTraceService(
  runtime: SentryAngularRuntimeLike,
  state: FakeTraceServiceState
) {
  return class FakeSentryAngularTraceService {
    private readonly subscription: { unsubscribe(): void };
    private currentSpan: { end?: () => unknown } | undefined;

    constructor(router: Router) {
      state.instances += 1;
      this.subscription = router.events.subscribe((event) => {
        if (event instanceof NavigationStart) {
          state.spansStarted += 1;
          this.currentSpan = runtime.startInactiveSpan?.({
            name: `Navigation ${event.url}`,
            op: 'navigation',
          });
        } else if (event instanceof NavigationEnd) {
          state.spansEnded += 1;
          this.currentSpan?.end?.();
          this.currentSpan = undefined;
        }
      });
      state.subscriptions += 1;
    }

    ngOnDestroy(): void {
      state.subscriptions -= 1;
      state.unsubscribes += 1;
      this.subscription.unsubscribe();
    }
  };
}
