import { bootstrapApplication } from '@angular/platform-browser';
import {
  FeatureFlagsService,
  provideFeatureFlags,
  type FeatureFlagRefreshReason,
  type FeatureFlagRuntimeEvent,
  type FeatureFlagStatus,
} from '@decaf-ts/for-angular/feature-flags';
import {
  ControllableFeatureFlagAdapter,
  type FakeFlagValue,
} from './fake-adapter';
import { FeatureFlagsHarnessComponent } from './harness.component';

export interface FeatureFlagsHarnessApi {
  readonly bootId: string;
  readonly adapter: ControllableFeatureFlagAdapter;
  setFlag(key: string, value: FakeFlagValue): void;
  setStatus(status: FeatureFlagStatus): void;
  emit(event: FeatureFlagRuntimeEvent): void;
  change(changedKeys: string[], reason?: FeatureFlagRefreshReason): void;
  refresh(reason?: FeatureFlagRefreshReason): Promise<void>;
  resolveReady(): void;
  rejectReady(message?: string): void;
  status(): FeatureFlagStatus;
  revision(): number;
  ready(): boolean;
  error(): string | null;
  lastEvent(): string | null;
  adapterStatus(): FeatureFlagStatus;
  refreshCount(): number;
  registerCalls(): string[][];
}

declare global {
  interface Window {
    __featureFlagsHarness?: FeatureFlagsHarnessApi;
  }
}

const params = new URLSearchParams(window.location.search);
const loadingMode = params.get('mode') === 'loading';
const bootId =
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `boot-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const adapter = new ControllableFeatureFlagAdapter({
  status: loadingMode ? 'loading' : 'ready',
  deferReady: loadingMode,
  values: {
    alpha: true,
    beta: false,
    denied: false,
    plain: false,
    live: false,
    warmOn: true,
    warmOff: false,
    warmHide: true,
    warmCustom: true,
    unknownFlag: {
      value: false,
      status: 'unknown',
      errorCode: 'FLAG_NOT_FOUND',
      errorMessage: 'Unknown feature flag: unknownFlag',
    },
  },
});

bootstrapApplication(FeatureFlagsHarnessComponent, {
  providers: [
    provideFeatureFlags({
      adapter,
      loading: {
        text: 'Checking feature flag access...',
        ariaLabel: 'Checking feature flag access',
      },
    }),
  ],
})
  .then((appRef) => {
    const service = appRef.injector.get(FeatureFlagsService);
    const api: FeatureFlagsHarnessApi = {
      bootId,
      adapter,
      setFlag: (key, value) => adapter.setFlag(key, value),
      setStatus: (status) => adapter.setStatus(status),
      emit: (event) => adapter.emit(event),
      change: (changedKeys, reason) => adapter.change(changedKeys, reason),
      refresh: async (reason = 'manual') => {
        await service.refresh(undefined, reason);
      },
      resolveReady: () => adapter.resolveReady(),
      rejectReady: (message) => adapter.rejectReady(message),
      status: () => service.status(),
      revision: () => service.revision(),
      ready: () => service.ready(),
      error: () => service.error() ?? null,
      lastEvent: () => service.lastEvent()?.type ?? null,
      adapterStatus: () => adapter.status,
      refreshCount: () => adapter.refreshCalls.length,
      registerCalls: () => adapter.registerCalls,
    };
    window.__featureFlagsHarness = api;
  })
  .catch((error: unknown) => {
    console.error('Feature flag harness bootstrap failed', error);
  });
