# Bootstrap a consumer app

Analog: `<lib-repo>/src/app/app.config.ts`, `<lib-repo>/src/app/app.component.ts`, `<lib-repo>/angular.json`
(`styles`). The demo imports by relative path (`../lib/...`); a consumer imports the same symbols from
`@decaf-ts/for-angular`.

## 1. Packaging

- Peers: Angular 21, `@ionic/angular` 9, `@ngx-translate/core` 17 and the whole `@decaf-ts/*` family, at the ranges in
  the library `package.json` `peerDependencies`. Upgrade the `@decaf-ts` family together.
- Secondary entry points are separate imports (`@decaf-ts/for-angular/<entry>`); some need their own packages. Read
  the entry README (`node_modules/@decaf-ts/for-angular/<entry>/README.md`). Example: `/scanner` needs
  `@zxing/ngx-scanner`, `@zxing/library` and `@zxing/browser` installed in the app.
- Linked or vendored build (symlink to `<lib-repo>/dist/lib`, or a copied build): follow
  `decaf-angular-consumer-migration/references/packaging-wiring.md` (tsconfig `@angular/*` paths, runtime
  dependencies, production peer dedup, `npm install` replacing the link).

## 2. Providers (`app.config.ts`)

```ts
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';
import {
  CPTKN, provideDecafAccessRules, provideDecafDarkMode, provideDecafDbAdapter, provideDecafDynamicComponents,
  provideDecafEnvironment, provideDecafI18nConfig, provideDecafMenu, provideDecafRoutes, RamAdapter,
} from '@decaf-ts/for-angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideDecafEnvironment(Environment),            // { app, env, api?: { host, protocol }, level? }
    { provide: CPTKN, useValue: provideDecafDynamicComponents() }, // boots the rendering engine
    provideDecafDbAdapter(RamAdapter, { user: 'user', dbName: 'my-app' }),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideIonicAngular(),                           // or provideDecafPageTransition(), which calls it
    provideDecafDarkMode(),                          // opt-in; omit it and the app never goes dark
    ...provideDecafI18nConfig({ fallbackLang: 'en', lang: 'en' }, [{ prefix: './assets/i18n/', suffix: '.json' }]),
    provideDecafAccessRules(appAccessRules),         // only with *visibleWhen named rules
    provideDecafMenu({ handlers: { filter: appMenuFilter }, footer: AppMenuFooterComponent }),
    provideDecafRoutes(AppRoutes, { reuseStrategy: IonicRouteStrategy }),
  ],
};
```

| Provider | Notes |
| --- | --- |
| `provideDecafDynamicComponents(...extra)` | Boots the engine once and always merges the base renderer, page, toast, empty-state and loading components. Pass only app components rendered outside every route (none is fine). |
| `provideDecafDbAdapter(Class, options, flavour?)` | Any `@decaf-ts/core` adapter; the library exports `RamAdapter` and `SessionRamAdapter`. `getDbAdapterEnvInjector()` returns the environment injector it captured (pass it to `getNgxModalComponent`). |
| `provideDecafDarkMode(defaultScheme?)` | `WindowColorSchemes.light` / `.dark` forces the first scheme instead of following the OS. |
| `provideDecafRoutes(source, options)` | `source` is a `@uiroutes()` class or a route array. Options: `reuseStrategy` (default `IonicRouteStrategy`, `false` omits it), `features` (extra router features), `menu` (same as `provideDecafMenu`), `pageComponent` (lazy default page). Adds `withComponentInputBinding()`. |
| `provideDecafMenu({ handlers, footer })` | `handlers`: `build`, `filter`, `refresh`; `footer`: a component for the menu footer slot. See `decaf-angular-pages/references/menu-footer.md`. |
| `provideDecafModelTransactionHandler(Class)` | Optional app-wide submit pipeline; the class extends `NgxTransactionHandler`. Details in `decaf-angular-consumer-migration` SKILL.md. |

The demo passes `provideDecafDynamicComponents()` straight into `providers` (it returns component classes, which
Angular then registers as class providers); prefer the `CPTKN` form above.

## 3. Root component

```ts
@Component({ selector: 'app-root', imports: [DcfShellComponent], template: '<ngx-decaf-shell [model]="shell" />' })
export class AppComponent {
  shell = new ShellModel({ menu: new ShellMenu({ fixedOnly: true }), header: new ShellHeader({ mobileOnly: true }) });
}
```

`ShellModel` props: `menu` (`when` media query, `glassEffect`, `fixedOnly`, `filterHandler`), `header`
(`showSearch`, `showThemeButton`, `showLangButton: false | 'icon' | 'full'`, `searchBreakpoint`, `mobileOnly`),
`logo` (`title`, `subtitle`, `iconSrc`, `logoSrc`, `logoSrcDark`, `logoWidth`, `logoHeight`, `iconSize`, `alt`).
Without `[model]` the shell uses the defaults (demo: `<ngx-decaf-shell></ngx-decaf-shell>`). Routes with
`showMenu: false` / `showHeader: false` hide the chrome (login screens).

## 4. Styles (`angular.json` `build.options.styles`, in this order)

| Without its own Tailwind | With its own Tailwind compile |
| --- | --- |
| `node_modules/@decaf-ts/for-angular/assets/main.scss` (includes the compiled `core.css`) | `src/tailwind.css` (below), then `node_modules/@decaf-ts/for-angular/assets/main.no-core.scss` |

Then, for both: `node_modules/@decaf-ts/for-angular/assets/theme/overrides/ionic.scss` (structural Ionic rules;
`main.scss` does not import it: without it pages paint blank), then the app's global and theme files LAST so app
tokens win. The demo also loads `node_modules/flatpickr/dist/flatpickr.min.css` for the date picker.

```css
/* src/tailwind.css - needs @tailwindcss/postcss in .postcssrc.json */
@import "@decaf-ts/for-angular/assets/tailwind.consumer.css";
@source "./**/*.{html,ts}";
```

## 5. i18n

- App catalogs: `src/assets/i18n/<lang>.json`, one file per language, all languages updated together. The library
  component catalog (`en`, `pt`) is merged first as the base and the app catalogs on top: never copy library keys.
- Route `menu.label` and `title`, model labels and placeholders are i18n keys, never prose and never
  `'key | translate'` (pipe syntax is template-only).
- The selected language is stored and restored at boot by `provideDecafI18nConfig`.

## 6. Environment

`DecafEnvConfig`: `app`, `env`, optional `api: { host, protocol }`, optional `level`. Keep real hosts and secrets
out of the repository; generate the file from env files if the app needs per-environment values.
