/**
 * @module lib/shared/providers
 * @description Angular provider factories for Decaf adapters, dynamic components and UI setup.
 * @summary Captures the application injector, registers database adapters and model transaction
 * handlers, and exposes environment providers for rendering, page transitions, dark mode and
 * the `window.ENV` application configuration.
 */
import {
  EnvironmentInjector,
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
  provideEnvironmentInitializer,
  Provider,
} from '@angular/core';
import { provideRouter, RouteReuseStrategy, withComponentInputBinding } from '@angular/router';
import { Adapter } from '@decaf-ts/core';
import { Constructor } from '@decaf-ts/decoration';
import type { Model } from '@decaf-ts/decorator-validation';
import type { AccumulatedEnvironment } from '@decaf-ts/logging';
import { BrowserEnvKey, Logging } from '@decaf-ts/logging';
import { AnimationController, IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';
import { IDcfRoutesOptions } from '../engine/interfaces';
import { NgxRenderingEngine } from '../engine/NgxRenderingEngine';
import { toAngularRoutes } from '../engine/routes';
import { DecafEnvConfig, UiRouteSource } from '../engine/types';
import type { NgxTransactionHandler } from '../handlers/NgxTransactionHandler';
import { NgxMediaService } from '../services/media/media.service';
import {
  DB_ADAPTER_FLAVOUR_TOKEN,
  DB_ADAPTER_PROVIDER_TOKEN,
  DECAF_ENVIRONMENT,
  DECAF_MENU_CONFIG,
  DECAF_MODEL_TRANSACTION_HANDLER,
} from './constants';
import { getWindow, getWindowDocument, setOnWindow } from './helpers';
import { IDecafMenuConfig } from './interfaces';
import { type DecafRepositoryAdapter, type KeyValue, WindowColorScheme } from './types';

const log = Logging.for('for-angular');

/**
 * @description Environment injector captured at bootstrap by {@link provideDecafDbAdapter}.
 * @summary Lets code outside an Angular injection context (plain functions, callbacks) resolve
 * the registered db adapter via its real DI token instead of a global. `undefined` before
 * bootstrap runs (e.g. Storybook's app config, which calls `provideDecafDbAdapter` outside
 * Angular's lifecycle) — callers should fall back to {@link DB_ADAPTER_FLAVOUR_TOKEN} on `window`
 * in that case.
 */
let dbAdapterInjector: EnvironmentInjector | undefined;

/**
 * @description Initializer handing the root environment injector to the rendering engine.
 * @summary Idempotent; shared by every `provideDecaf*` factory a consumer is bound to use, so the
 * engine always holds the permanent injector overlay helpers (spinner, toast, modal) create from.
 * @return {EnvironmentProviders} Environment initializer capturing the root injector.
 */
function provideEngineEnvironment(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    NgxRenderingEngine.environment = inject(EnvironmentInjector);
  });
}

/**
 * @description Returns the environment injector captured by {@link provideDecafDbAdapter}, if any.
 * @summary Exposes the injector captured during Angular bootstrap for code outside an injection context.
 * @return {EnvironmentInjector | undefined} The injector, or `undefined` before bootstrap.
 * @memberOf module:lib/shared/providers
 */
export function getDbAdapterEnvInjector(): EnvironmentInjector | undefined {
  return dbAdapterInjector;
}

/**
 * @description Returns the db adapter registered through {@link provideDecafDbAdapter}, read from the
 * `DB_ADAPTER_PROVIDER_TOKEN` DI token.
 * @summary The one way for code outside an injection context (handlers, helpers) to reach the adapter
 * the application provided, instead of asking the decaf adapter registry for the "current" flavour.
 * @param {EnvironmentInjector} [injector] - Injector to read the token from; defaults to the one captured at bootstrap.
 * @return {DecafRepositoryAdapter | undefined} The adapter, or `undefined` before bootstrap or when none was provided.
 * @memberOf module:lib/shared/providers
 */
export function getDbAdapter(injector?: EnvironmentInjector): DecafRepositoryAdapter | undefined {
  // Degrade gracefully when the captured bootstrap injector was destroyed (TestBed resets);
  // handlers read this outside injection contexts and must not surface NG0205.
  try {
    return (injector ?? dbAdapterInjector)?.get(DB_ADAPTER_PROVIDER_TOKEN, null) ?? undefined;
  } catch {
    return undefined;
  }
}

/**
 * @description Provides a database adapter for dependency injection.
 * @summary Instantiates the adapter class, registers its flavour globally, and returns the
 * environment providers registering it under `DB_ADAPTER_PROVIDER_TOKEN`. The adapter is
 * instantiated at call time and an "already registered" collision reuses `Adapter.current`
 * instead of crashing multi-bundle setups (e.g. Storybook). Diverges from upstream, whose
 * `provideDbAdapter` returns a plain `Array<Provider>` — this returns a single
 * `EnvironmentProviders` (aligned with the other `provideDecaf*` factories), so callers pass it
 * directly instead of spreading it.
 * @template DbAdapter - The database adapter class type extending {flavour: string}
 * @param {Constructor<DbAdapter>} clazz - Database adapter constructor class
 * @param {KeyValue} [options={}] - Configuration options passed to adapter constructor
 * @param {string} [flavour] - Optional flavour override; uses adapter.flavour if not provided
 * @return {EnvironmentProviders} Environment providers for DB_ADAPTER_PROVIDER_TOKEN
 * @memberOf module:lib/shared/providers
 * @example
 * // Register a SQLite adapter
 * providers: [
 *   provideDbAdapter(SqliteAdapter, { database: 'myapp.db' }, 'sqlite')
 * ]
 *
 * // Register with default flavour from adapter
 * providers: [
 *   provideDbAdapter(PostgresAdapter, { host: 'localhost', port: 5432 })
 * ]
 */
export function provideDecafDbAdapter<DbAdapter extends { flavour: string }>(
  clazz: Constructor<DbAdapter>,
  options: KeyValue = {},
  flavour?: string
): EnvironmentProviders {
  let adapter: DbAdapter;
  try {
    adapter = new clazz(options);
  } catch (e: unknown) {
    // Storybook (and other multi-bundle webpack setups) can load this module's side effects
    // more than once in the same page, re-running this constructor against the shared
    // `@decaf-ts/core` Adapter registry — reuse the already-registered instance instead of
    // crashing the whole preview.
    if (e instanceof Error && /already registered/.test(e.message) && Adapter.current) {
      adapter = Adapter.current as unknown as DbAdapter;
    } else {
      throw e;
    }
  }
  if (!flavour) {
    flavour = adapter.flavour;
  }
  log.for(provideDecafDbAdapter).info(`Using ${adapter.constructor.name} ${flavour} as Db Provider`);
  // Kept for callers that run before Angular bootstraps (e.g. Storybook's app config) and
  // therefore have no injector yet — see getDbAdapterEnvInjector()/getDbAdapterFlavour().
  setOnWindow(DB_ADAPTER_FLAVOUR_TOKEN, flavour);
  return makeEnvironmentProviders([
    { provide: DB_ADAPTER_PROVIDER_TOKEN, useValue: adapter },
    provideEnvironmentInitializer(() => {
      dbAdapterInjector = inject(EnvironmentInjector);
    }),
  ]);
}

/**
 * @description Creates the Ionic page transition animation used by the library.
 * @summary Composes entering and leaving animations that fade and translate pages with a shared easing curve.
 * @param {HTMLElement} baseEl - Base element supplied by the Ionic navigation transition contract.
 * @param {KeyValue} [opts] - Optional entering and leaving elements consumed by the animation controller.
 * @return {Animation} Composed Ionic navigation animation.
 * @function decafPageTransition
 * @memberOf module:lib/shared/providers
 */
export const decafPageTransition = (baseEl: HTMLElement, opts?: KeyValue) => {
  const animationCtrl = new AnimationController();

  const enteringAnimation = animationCtrl
    .create()
    .addElement(opts?.['enteringEl'])
    .duration(280)
    .easing('cubic-bezier(0.36,0.66,0.04,1)')
    .fromTo('opacity', '0.01', '1')
    .fromTo('transform', 'translateY(40px)', 'translateY(0)');

  const leavingAnimation = animationCtrl
    .create()
    .addElement(opts?.['leavingEl'])
    .duration(200)
    .easing('cubic-bezier(0.36,0.66,0.04,1)')
    .fromTo('opacity', '1', '0')
    .fromTo('transform', 'translateY(0)', 'translateY(20px)');

  return animationCtrl.create().addAnimation([enteringAnimation, leavingAnimation]);
};

/**
 * @description Provides Ionic configuration with the library page transition.
 * @summary Registers {@link decafPageTransition} as the navigation animation for an Angular application.
 * @return {EnvironmentProviders} Ionic environment providers configured with the page transition.
 * @function provideDecafPageTransition
 * @memberOf module:lib/shared/providers
 */
export function provideDecafPageTransition(): EnvironmentProviders {
  return provideIonicAngular({
    navAnimation: decafPageTransition,
  });
}

/**
 * @description Provides an initializer that enables the library dark-mode marker on the document and sets the default theme.
 * @summary Adds `has-dark-mode` to the document root and initializes theme resolution (storage, defaultScheme, OS preference)
 * via `NgxMediaService` when Angular initializes the application.
 * @param {WindowColorScheme} [defaultScheme] - Optional default color scheme ('light' or 'dark').
 * @function provideDecafDarkMode
 * @return {EnvironmentProviders} Environment providers containing the document and theme initializer.
 * @memberOf module:lib/shared/providers
 */
export function provideDecafDarkMode(defaultScheme?: WindowColorScheme): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    // Dark mode is opt-in: mark the theme contract as bootstrapped before the service
    // constructs, otherwise the service resolves to LIGHT for the whole session.
    NgxMediaService.allowDarkMode();
    const doc = getWindowDocument();
    doc?.documentElement.classList.add('has-dark-mode');
    const mediaService = inject(NgxMediaService);
    mediaService.initTheme(defaultScheme);
  });
}

/**
 * @description Injects the application environment into `window.ENV` before the app starts.
 * @summary `@decaf-ts` packages (notably `@decaf-ts/logging`) read the `ENV` key from
 * `globalThis` at module-evaluation time — when it is absent, `LoggedEnvironment` falls back to
 * `process.env`, which does not exist in the browser and crashes the lazy bundle. This provider
 * runs an app initializer, before the router resolves any lazy route, that publishes the Angular
 * environment under {@link BrowserEnvKey}. Keys already present on `window.ENV` that the provided
 * environment does not define are preserved; the provided environment wins on conflicts. A
 * `NODE_ENV` key is derived from the environment's `env` property, as expected by
 * `@decaf-ts/logging`. The same object is also provided under {@link DECAF_ENVIRONMENT}, for
 * library components that read the configuration by injection (the `logo` key, for one).
 * @template T - Shape of the accumulated environment object.
 * @param {AccumulatedEnvironment | KeyValue} environment - The environment object to inject,
 * typically the `Environment` exported by the application's `environments/environment.ts`.
 * @return {EnvironmentProviders} Environment providers holding the token and the injection initializer.
 * @function provideDecafEnvironment
 * @memberOf module:lib/shared/providers
 * @example
 * // main.ts
 * import { Environment } from './environments/environment';
 * import { provideDecafEnvironment } from './lib/shared/providers';
 *
 * bootstrapApplication(AppComponent, {
 *   providers: [provideDecafEnvironment(Environment)],
 * });
 */
export function provideDecafEnvironment(environment: DecafEnvConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideEngineEnvironment(),
    { provide: DECAF_ENVIRONMENT, useValue: environment },
    provideAppInitializer(() => {
      const win = getWindow();
      if (win) {
        const plain = environment as KeyValue;
        win[BrowserEnvKey] = {
          ...win[BrowserEnvKey],
          ...plain,
          NODE_ENV: plain['env'],
        };
      }
    }),
  ]);
}

/**
 * @description Provides application-wide configuration for Decaf menu components.
 * @summary Registers the {@link DECAF_MENU_CONFIG} injection token with the supplied configuration.
 * Menu `handlers.filter` is the lowest-precedence route filter; component `filterHandler` and
 * `handlers.filter` inputs override it.
 * @param {IDecafMenuConfig} [config] - Menu configuration including custom handlers.
 * @return {EnvironmentProviders} Environment providers for the menu configuration.
 * @function provideDecafMenu
 * @memberOf module:lib/shared/providers
 * @example
 * // main.ts
 * bootstrapApplication(AppComponent, {
 *   providers: [provideDecafMenu({ handlers: { filter: routeFilter } })]
 * });
 */
export function provideDecafMenu(config?: IDecafMenuConfig): EnvironmentProviders {
  return makeEnvironmentProviders(config ? [{ provide: DECAF_MENU_CONFIG, useValue: config }] : []);
}

/**
 * @description Provides an application-wide model transaction handler class.
 * @summary The type system requires this class to extend {@link NgxTransactionHandler}. Each
 * {@link DcfModelDirective} constructs it with itself as the handler host. Precedence is an
 * explicit `transactionHandler` input, then this class, then the built-in handler.
 * @param {Constructor<T>} clazz - Handler class instantiated per model directive.
 * @return {EnvironmentProviders} Environment providers for the transaction handler class.
 * @function provideDecafModelTransactionHandler
 * @memberOf module:lib/shared/providers
 * @example
 * // app.config.ts
 * providers: [provideDecafModelTransactionHandler(AppTransactionHandler)]
 */
export function provideDecafModelTransactionHandler<T extends NgxTransactionHandler<Model>>(
  clazz: Constructor<T>
): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: DECAF_MODEL_TRANSACTION_HANDLER, useValue: clazz }]);
}

/**
 * @description Builds the complete `EnvironmentProviders` for the Decaf routing system.
 * @summary Transforms the given source with {@link toAngularRoutes} and composes
 * `provideRouter(expanded, withComponentInputBinding(), ...features)` with a
 * `RouteReuseStrategy` (default `IonicRouteStrategy`; `options.reuseStrategy: false` omits it)
 * and `provideDecafMenu(options.menu)` when a menu configuration is given.
 *
 * **Never call `provideRouter` alongside this provider** — it would register a second router and
 * the two configs would race. Input binding is always enabled here (pages depend on route
 * `data` keys binding to same-named component inputs); there is no opt-out.
 * @param {UiRouteSource} routes - Class decorated with `@uiroutes()` and `@uipage` fields, or a plain route array.
 * @param {IDcfRoutesOptions} [options] - Router features, reuse strategy, menu config and the
 * default page loader.
 * @return {EnvironmentProviders} Environment providers wiring the router, the reuse strategy and
 * the menu configuration.
 * @throws {InternalError} When the transformation validation fails (see {@link toAngularRoutes}).
 * @function provideDecafRoutes
 * @memberOf module:lib/shared/providers
 * @example
 * // app.config.ts
 * bootstrapApplication(AppComponent, {
 *   providers: [
 *     provideDecafRoutes(AppRoutes, {
 *       menu: { handlers: { filter: isLogged } },
 *       features: [withPreloading(PreloadAllModules)],
 *       pageComponent: () =>
 *         import('./pages/dcf-page/dcf-page.component').then((m) => m.DcfPageComponent),
 *     }),
 *   ],
 * });
 */
export function provideDecafRoutes(routes: UiRouteSource, options: IDcfRoutesOptions = {}): EnvironmentProviders {
  const expanded = toAngularRoutes(routes, options);
  const providers: (Provider | EnvironmentProviders)[] = [
    provideRouter(expanded, withComponentInputBinding(), ...(options.features ?? [])),
    provideEngineEnvironment(),
  ];
  if (options.reuseStrategy !== false) {
    providers.push({
      provide: RouteReuseStrategy,
      useClass: options.reuseStrategy ?? IonicRouteStrategy,
    });
  }
  if (options.menu) {
    providers.push(provideDecafMenu(options.menu));
  }
  return makeEnvironmentProviders(providers);
}
