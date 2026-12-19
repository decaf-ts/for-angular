---
name: decaf-angular-providers
description: How an Angular app configures @decaf-ts/for-angular at bootstrap - every provide* function and injection token the library exports (environment, db adapter, dynamic components, routes, menu, i18n, dark mode, page transition, access rules, transaction handler), what each one does, its options, its order in app.config.ts, and the environment file (DecafEnvConfig, window.ENV). Use when the user says "app.config", "provider", "provideDecaf", "configurar a lib", "environment", "variável de ambiente", "ENV", "adapter do banco", "i18n config", "token", "DECAF_MENU_CONFIG", "ACCESS_RULES", or when a service or handler a provider needs must be injected. Do NOT use to change a component's behavior through its inputs or by extending a library class (use decaf-angular-overrides), for route/page wiring (decaf-angular-pages) or for access rules themselves (decaf-angular-route-access).
---

# decaf-angular-providers

Everything the app gives the library at bootstrap. All symbols are imported from `@decaf-ts/for-angular` (inside
this repository, from the relative path of the defining file, as `src/app/app.config.ts` does). Analog:
[`src/app/app.config.ts`](../../../../src/app/app.config.ts).

## Minimal app.config.ts (order matters where noted)

```ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideDecafEnvironment(Environment),                          // 1st: logging and window.ENV
    { provide: CPTKN, useValue: provideDecafDynamicComponents() }, // boots the rendering engine
    provideDecafDbAdapter(RamAdapter, { user: 'user', dbName: 'my-app' }),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideDecafPageTransition(),                                  // calls provideIonicAngular for you
    provideDecafDarkMode(),                                        // opt-in
    ...provideDecafI18nConfig({ fallbackLang: 'en', lang: 'en' }, [{ prefix: './assets/i18n/', suffix: '.json' }]),
    provideDecafAccessRules(appAccessRules),                       // only with *visibleWhen
    provideDecafMenu({ handlers: { filter: appMenuFilter }, footer: AppMenuFooterComponent }),
    provideDecafRoutes(AppRoutes, { reuseStrategy: IonicRouteStrategy }),
  ],
};
```

## Provider reference

| Provider | Registers | Options and notes |
| --- | --- | --- |
| `provideDecafEnvironment(env)` | app initializer writing `window.ENV` | `env: DecafEnvConfig` (below). Keys already on `window.ENV` stay; the given env wins on conflict; `NODE_ENV` is derived from `env.env` for `@decaf-ts/logging`. |
| `provideDecafDynamicComponents(...extra)` | value for `CPTKN` | Boots the engine once and always merges renderer, page, toast, empty-state and loading. Pass only app components rendered outside every route; route components go in the route model's `static ngxProviders` (`decaf-angular-pages`). |
| `provideDecafDbAdapter(Class, options?, flavour?)` | `DB_ADAPTER_PROVIDER_TOKEN` | Instantiates the `@decaf-ts/core` adapter and registers its flavour. Library exports `RamAdapter`, `SessionRamAdapter`. `getDbAdapterEnvInjector()` returns the environment injector it captured. A handler reads the adapter through `this.adapter` (`NgxEventHandler`). |
| `provideDecafRoutes(source, options?)` | `provideRouter` + reuse strategy | `source`: `@uiroutes()` class or route array. `options`: `reuseStrategy` (default `IonicRouteStrategy`, `false` omits), `features` (extra `RouterFeatures`), `menu` (same object as `provideDecafMenu`), `pageComponent` (lazy default page loader). Adds `withComponentInputBinding()`. |
| `provideDecafMenu(config?)` | `DECAF_MENU_CONFIG` (`useValue`) | `handlers: { build?, filter?, refresh? }`, `footer?: Type`. Handlers run later, outside an injection context (see "Providers that need a service"). |
| `provideDecafAccessRules(rules)` | `ACCESS_RULES` (merging factory) | Allowed at app, route or component `providers`; nearest level wins per rule name. Details: `decaf-angular-route-access`. |
| `provideDecafI18nConfig(config, resources?, versionedSuffix?, enabled?)` | `HttpClient`, translate service, loader, initializer | Returns an ARRAY: spread it. `resources`: `{ prefix, suffix }` or an array of them; app catalogs are layered over the library catalog. `enabled: false` turns the bundled library catalog off. Restores the stored language at boot. |
| `provideDecafI18nLoader(resources, versionedSuffix?)` | `I18N_CONFIG_TOKEN` | Lower level: only the loader resources, when the app builds its own translate setup. |
| `provideDecafDarkMode(defaultScheme?)` | environment initializer | Adds `has-dark-mode` to the root. `WindowColorSchemes.light` / `.dark` forces the first scheme instead of the OS preference. Without it the app never goes dark. |
| `provideDecafPageTransition()` | `provideIonicAngular` with the library animation | Use instead of `provideIonicAngular()`, not with it. |
| `provideDecafModelTransactionHandler(Class)` | `DECAF_MODEL_TRANSACTION_HANDLER` | App-wide submit/read pipeline; the class extends `NgxTransactionHandler`. Override rules: `decaf-angular-overrides`. |
| Secondary entries | e.g. `provideGenui(...)` from `@decaf-ts/for-angular/gen-ui` | Read the entry README in `node_modules/@decaf-ts/for-angular/<entry>/README.md`. |

Injection tokens the app may read or provide directly: `DB_ADAPTER_PROVIDER_TOKEN`, `CPTKN`, `I18N_CONFIG_TOKEN`,
`LOCALE_ROOT_TOKEN`, `DECAF_MENU_CONFIG`, `DECAF_MODEL_TRANSACTION_HANDLER`, `ACCESS_RULES`. Prefer the `provide*`
function; provide the token yourself only for the factory case below.

## Providers that need a service

Menu handlers and access rules are called later by the menu and the `*visibleWhen` directive, outside an
injection context: `inject()` inside them throws. When they need an app service, provide the token with
`useFactory` + `deps`, so the handlers close over the service:

```ts
{
  provide: DECAF_MENU_CONFIG,
  useFactory: (auth: AuthService): IDecafMenuConfig => ({
    handlers: { filter: (route) => auth.isAllowed({ roles: (route as { roles?: string[] }).roles }) },
    footer: AppMenuFooterComponent,
  }),
  deps: [AuthService],
},
```

Never reach for a global injector (`getDbAdapterEnvInjector()`, `NgxRenderingEngine.environment`) inside such a
handler. The same factory form works for `ACCESS_RULES` at app level; route and component levels keep
`provideDecafAccessRules`, which merges over it. Full example: `decaf-angular-route-access`,
`references/examples.md` §20a.

## Environment (`DecafEnvConfig`)

```ts
// src/environments/environment.ts
export const Environment: DecafEnvConfig = {
  app: 'my-app',
  env: 'development',                         // becomes NODE_ENV for @decaf-ts/logging
  api: { host: 'localhost:3000', protocol: 'http' },
  level: LogLevel.info,                       // optional; any LoggingConfig key is accepted
};
```

- `DecafEnvConfig = Partial<LoggingConfig> & { app; env; api?: { host; protocol }; level? }`.
- `provideDecafEnvironment` goes FIRST: other providers and `@decaf-ts/*` packages read `window.ENV` while they
  initialize.
- Per-environment values: one file per Angular configuration (`fileReplacements`) or generated from env files.
  Never commit real hosts, tokens or secrets.

## Rules

- Spread `provideDecafI18nConfig(...)`; every other `provide*` is passed as is.
- One registration per concern: never both `provideIonicAngular()` and `provideDecafPageTransition()`, never both
  `provideDecafMenu` and `provideDecafRoutes({ menu })`.
- Never register library `Dcf*` components of the main entry: importing the package registers them.
- Boot the engine only through `CPTKN` + `provideDecafDynamicComponents`; never imperatively in a component.

## Verification

Run the app (`npm start`, port 8110 in this repository) and check: no `No db adapter provided`, no
`No Component registered under <selector>`, the menu shows only the allowed routes, the language survives a reload.
