/**
 * @module tests/TestEngine
 * @description Shared test plumbing for specs that exercise the dynamic rendering engine.
 * @summary Centralizes what every engine-backed spec repeats — production renderer registration,
 * engine/adapter TestBed providers, toast spying, English translation bootstrap and logged-user
 * state reset — so specs keep only what is specific to them (routes, seed data, assertions).
 */
import { EnvironmentProviders, Provider } from '@angular/core';
import { Adapter } from '@decaf-ts/core';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import {
  NgxRenderingEngine,
  provideDecafDbAdapter,
  provideDecafDynamicComponents,
  provideDecafEnvironment,
  RamAdapter,
  RamFlavour,
} from '../lib/engine';
import {
  DcfCrudFieldComponent,
  DcfCrudFormComponent,
  DcfInputFieldComponent,
  DcfLayoutComponent,
  DcfPasswordFieldComponent,
  DcfRadioComponent,
  DcfTextAreaComponent,
} from '../lib/components';
import { getNgxToast } from '../lib/utils/NgxToast';
import { getWindow } from '../lib/shared/helpers';
import { Environment } from '../environments/environment';
import en from '../assets/i18n/en.json';
import libEn from '../lib/i18n/data/en.json';

// Mirrors the upstream Storybook setup (src/stories/setup.ts): register the ram-flavoured
// decorator pipeline and make 'ram' the current adapter flavour BEFORE any TestBed constructs
// repositories. Without these, repository resolution fails with
// "No Adapter registered under ram" under the @decaf-ts core 0.37 flavour registry.
try {
  RamAdapter.decoration();
  RamAdapter.setCurrent(RamFlavour);
} catch (e: unknown) {
  console.error('RamAdapter boot failed:', e);
}

/**
 * @description Worker-global RamAdapter registered under the `ram` flavour.
 * @summary Mirrors the upstream Storybook `ensureRamAdapter()` (src/stories/seed.ts): the adapter
 * is constructed ONCE per test worker so every spec resolves repositories even without a
 * per-TestBed `provideDecafDbAdapter` — core 0.37 no longer auto-registers a default adapter.
 * An adapter already registered under `ram` is reused, never constructed again.
 */
try {
  Adapter.get(RamFlavour);
} catch {
  new RamAdapter({ user: 'user' });
}

/**
 * @description Registers the production renderer components under their engine selectors.
 * @summary Overrides whatever is currently registered for the shared CRUD selectors so a spec is
 * deterministic against the same worker's registry state, whichever spec files ran before it.
 * @return {void}
 */
export function registerProductionRendererComponents(): void {
  NgxRenderingEngine.registerComponent('ngx-decaf-crud-form', DcfCrudFormComponent, true);
  NgxRenderingEngine.registerComponent('ngx-decaf-crud-field', DcfCrudFieldComponent, true);
  NgxRenderingEngine.registerComponent('ngx-decaf-layout', DcfLayoutComponent, true);
  NgxRenderingEngine.registerComponent('ngx-decaf-input', DcfInputFieldComponent, true);
  NgxRenderingEngine.registerComponent('ngx-decaf-text-area', DcfTextAreaComponent, true);
  NgxRenderingEngine.registerComponent('ngx-decaf-radio', DcfRadioComponent, true);
  NgxRenderingEngine.registerComponent('ngx-decaf-password-field', DcfPasswordFieldComponent, true);
}

/**
 * @description Provides the engine environment for a TestBed module.
 * @summary Mirrors the application config's engine chain: the ENV window contract, the explicit
 * engine boot (the local equivalent of upstream's `ForAngularCommonModule` import side effect) and,
 * when requested, the SessionRamAdapter registration. Specs persist to their own localStorage
 * entry ({@link TEST_DB_NAME}), cleared on every call so no spec hydrates another spec's snapshot.
 * @param {object} [options] - Options bag; set `withDbAdapter: true` to include the SessionRamAdapter when the flow needs a repository.
 * @return {Array<Provider | EnvironmentProviders>} TestBed providers.
 */
export function provideTestEngine(options: { withDbAdapter?: boolean } = {}): Array<Provider | EnvironmentProviders> {
  const providers: Array<Provider | EnvironmentProviders> = [
    provideDecafEnvironment(Environment),
    ...provideDecafDynamicComponents(),
    // NgxRouterService sits in the engine's DI chain and injects ActivatedRoute at construction;
    // every engine-backed spec therefore needs a router, even a route-less one.
    provideRouter([]),
  ];
  if (options.withDbAdapter) {
    localStorage.removeItem(TEST_DB_NAME);
    providers.push(provideDecafDbAdapter(RamAdapter, { user: 'user', dbName: TEST_DB_NAME }, RamFlavour));
  }
  return providers;
}

/**
 * @description localStorage entry the test SessionRamAdapter persists to.
 * @summary Kept apart from the demo app's entry so a spec run never touches developer data.
 */
export const TEST_DB_NAME = 'saaskit-test';

/**
 * @description Installs spies over the shared NgxToast singleton.
 * @summary Mocks `create` and `success` so flows that request feedback never open real toasts; the
 * returned spies let specs assert the requested feedback.
 * @return {object} The toast spies: `create` and `success` (vi.spyOn instances).
 */
export function spyTestToast(): { create: ReturnType<typeof vi.spyOn>; success: ReturnType<typeof vi.spyOn> } {
  const toast = getNgxToast();
  const create = vi.spyOn(toast, 'create').mockResolvedValue({
    present: vi.fn().mockResolvedValue(undefined),
  } as never);
  const success = vi.spyOn(toast, 'success').mockResolvedValue(undefined as never);
  return { create, success };
}

/**
 * @description Loads the English translation catalog for the current TestBed.
 * @summary Mirrors the application's i18n boot (`APP_INITIALIZER` translate use) so translated
 * labels resolve during rendering: component translations come from the bundled lib catalog,
 * app translations layer on top of it.
 * @param {TranslateService} translate - The TestBed-injected translation service.
 * @return {void}
 */
export function useEnglishTranslations(translate: TranslateService): void {
  translate.setTranslation('en', libEn, true);
  translate.setTranslation('en', en, true);
  translate.use('en');
}

/**
 * @description Clears the logged-user marker left on the window by the login flow.
 * @summary Keeps login-state assertions order-independent across spec files sharing the worker.
 * @return {void}
 */
export function resetLoggedUser(): void {
  const win = getWindow() as Record<string, unknown> | undefined;
  if (win) delete win['loggedUser'];
}
