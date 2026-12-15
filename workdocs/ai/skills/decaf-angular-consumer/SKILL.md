---
name: decaf-angular-consumer
description: How an Angular application consumes `@decaf-ts/for-angular` (installed package or a vendored/linked build) - bootstrap providers (environment, db adapter, routes, menu, dynamic components, i18n, dark mode), styles order, model-driven routes and pages, forms, lists, dialogs, the "need X, use Y" component map, event handlers and bound callbacks, dynamic component registration (`@Dynamic`, `static ngxProviders`, lazy route models), route access, theming tokens and the menu, i18n keys, and browser verification. Use when starting a new consumer app, or adding or changing a screen, route, menu entry, form, list, dialog, app component or theme token in an app that depends on the library, or when a library component does not do what a screen needs. Triggers - "consumer app", "app que usa a lib", "nova tela no app", "bootstrap do app", "provideDecaf", "app.config.ts", "page model", "static ngxProviders", "No Component registered under". Do NOT use to migrate an app from the legacy library API (use decaf-angular-consumer-migration), for library source under src/lib or a secondary entry point (use decaf-angular-component, decaf-angular-renderer, decaf-angular-styling), or for Storybook.
---

# decaf-angular-consumer

Terminology: **the library** is `@decaf-ts/for-angular` (this repository, built to `dist/lib`); **the consumer** is
any Angular app that depends on it. Paths written `<lib-repo>/...` are library-repository paths; every other path
is relative to the consumer root. The library's own demo app (`<lib-repo>/src/app`) is a consumer and is the analog
source: open it before writing anything.

## Sources of truth, in order

1. The installed types: `node_modules/@decaf-ts/for-angular/types/decaf-ts-for-angular.d.ts`, and
   `decaf-ts-for-angular-<entry>.d.ts` for a secondary entry point (`/calendar`, `/camera`, `/scanner`, `/charts`,
   `/kanban`, ...). A selector or input not in these files does not exist in the version you run.
2. Each component's README: `<lib-repo>/src/lib/components/<name>/README.md` (inputs, outputs, gotchas). Entry
   points ship their README in the package (`node_modules/@decaf-ts/for-angular/<entry>/README.md`) when present.
3. The demo consumer: `<lib-repo>/src/app` (`app.config.ts`, `AppRoutes.ts`, `models/`, `forms/`, `handlers/`).
4. The sibling skills below, for the usage rules they already hold.

## Sibling skills: what applies to a consumer

| Skill | Apply | Ignore (library-internal) |
| --- | --- | --- |
| `decaf-angular-pages` | route forms, `views`, route `handlers`, registration rules, menu footer | `src/app/pages` layout, relative `../../lib/...` imports, "never import `@decaf-ts/for-angular`" (a consumer imports only from the package), `for-angular-app` commands |
| `decaf-angular-renderer` | public contract, globals, `@uichild` inheritance, handler-driven state | engine internals, model-builder preview |
| `decaf-angular-route-access` | `@uiguard`, slot decorators, app guard, `*visibleWhen`, `provideDecafAccessRules` | demo access pages |
| `decaf-angular-styling` | tokens, dark mode, `references/menu-theming.md`, text-field focus | `theme.ts` rule, `dcf-` prefix rule, Figma/refs sources, `ionic.scss` edits |
| `decaf-angular-testing` | spec style, meaningful assertions | `test:fast`, `for-angular-app` chain |
| `decaf-angular-component` | nothing for app code | all: it governs `src/lib` |
| `decaf-code-smells` | hand-rolled card surfaces, bracketed literals in templates | rules about `theme.ts` files |
| `decaf-angular-consumer-migration` | `references/packaging-wiring.md` for a linked build | the legacy API map, unless migrating |

## Hard limits

- Never edit the library from the consumer (`node_modules/@decaf-ts/for-angular`, or a vendored copy of the build).
  Fix the library in its own repository, or work around the gap in the app (smallest change, a comment naming the
  gap, a tracked ticket). Known gaps: `references/library-gaps.md`.
- Check the `.d.ts` and the component README before saying the library cannot do something.
- Never register a library `Dcf*` component of the main entry anywhere: importing the package registers them.

## Workflow

1. New app: wire it with `references/bootstrap.md` (providers, styles, shell, i18n). Run it before adding screens.
2. Every screen is a model route: a decorated model, an `NgxEventHandler` subclass for behaviour, and one
   `@uipage` entry. Find the row in `references/components.md` and open its analog before writing.
3. Library components first. An app component exists only for what a model cannot express; it carries `@Dynamic()`
   and is listed once in the `static ngxProviders` of the model that renders it (`references/components.md`,
   "Registration").
4. Functions handed to a library component (alert buttons, mappers, `valueParserFn`) must be bound.
5. Colours and dark mode: `references/theming.md`. Use tokens, never raw hex in component styles.
6. Verify with `references/verification.md`: the app's gates, then the screen in a real browser.

## References

| Read | When |
| --- | --- |
| `references/bootstrap.md` | Creating an app or changing `app.config.ts`, `angular.json` styles, the shell, i18n setup. |
| `references/components.md` | Building a page, form, list, dialog, filter, switch or tab; choosing a component; registration. |
| `references/theming.md` | Colours, light/dark, menu drawer. |
| `references/library-gaps.md` | A component misbehaves or lacks an input; removing a workaround after an upgrade. |
| `references/verification.md` | Before reporting done. |
