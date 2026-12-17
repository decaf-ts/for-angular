---
name: decaf-angular
description: 'ENTRY POINT for any work with Decaf in Angular (@decaf-ts/for-angular). Use it FIRST, before anything else, whenever the user asks to create or change anything in an Angular app that uses Decaf, even in a short prompt: "create a page", "create a page for X", "new page", "new screen", "add a screen for X", "create a component", "create a directive", "create a form", "create a model", "create a CRUD", "create a service", "create a pipe", "create a handler", "add a route", "add it to the menu", "protect the route", "how do I use component X". Default for everything is the Decaf pattern (a page is a Decaf page model: model + handler + route, no page class); Ionic only when the user literally says Ionic. Holds the request → skill → folder table, where each component README lives, bootstrap providers, styles order, component map, registration, theming, i18n and verification. Do NOT use for migrating an app from the legacy API (decaf-angular-consumer-migration).'
---

# decaf-angular

## Default: everything is built the Decaf way (read first)

Short requests are complete requests. "Create a dog breeds page", "create an avatar component", "create a contact form" need NO extra words: do not ask which pattern, do not wait to be told which skill.

1. **Always load the `decaf-angular-*` skill named in the table before writing.** They teach how to use Decaf in Angular; general Angular/Ionic knowledge is the fallback, never the default.
2. **The default is Decaf for everything.** Ionic patterns only when the user literally says "Ionic" (e.g. "create an Ionic page").
3. **Find the request in this table, load the skill, put the files where it says.**

| User asks for | Build (default) | Files go in | Skill |
| --- | --- | --- | --- |
| a page / tela / screen | Decaf page model: model + route, no page class | `src/app/pages/<name>/<name>Page.ts`, behavior in `src/app/handlers/<Name>Handler.ts`, route in `src/app/AppRoutes.ts`, strings in `src/assets/i18n/en.json` + `pt.json` | `decaf-angular-pages` → `references/page-types.md` (type A) |
| an Ionic page (said explicitly, or a page with very complex logic / heavy customization) | Ionic page class | `src/app/pages/<name>/<name>.page.{ts,html,scss}` | `decaf-angular-pages` → `references/page-types.md` (type B) |
| a form / formulário | Decaf model without repository (no `pk`) | `src/app/forms/<Name>Form.ts` + submit handler in `src/app/handlers/` | `decaf-angular-pages` → `references/form-template.md` |
| a model / entity / CRUD | Decaf model (has `pk`), list + CRUD route | `src/app/models/<Name>Model.ts` | `decaf-angular-pages` → `references/model-template.md` |
| a modal / dialog / confirm | `getNgxModalCrudComponent` / `getNgxModalComponent` / `presentModalConfirm` | the handler or page that opens it | `decaf-angular-pages` → `references/modal-template.md` |
| a component | Decaf library component (`Dcf<Name>Component`, `ngx-decaf-<name>`, `theme.ts`, README, spec) | `src/lib/components/<name>/`; only-for-this-app component: `src/app/components/<name>/` (`app-<name>`) | app component: `references/app-component-template.md`; library component: `decaf-angular-component` |
| a directive | Decaf directive (`Dcf<Name>Directive`) | `src/lib/directives/<name>/` | `decaf-angular-component` → `references/directive.md` |
| a service | Decaf service (`Ngx<Name>Service` style of the folder) | `src/lib/services/<name>/`; app-only: `src/app/services/` | app service: `references/app-component-template.md`; library service: `decaf-angular-component` |
| a pipe | Decaf pipe | `src/lib/pipes/<name>/` | `decaf-angular-component` |
| a handler / action / behavior | `NgxEventHandler` subclass | `src/app/handlers/<Name>Handler.ts` | `decaf-angular-renderer` → `references/handler-driven-state.md` |
| a route / menu entry / guard | `@uipage` field / `@uiguard` | `src/app/AppRoutes.ts` | `decaf-angular-pages` → `references/route-declaration-variants.md`; guards: `decaf-angular-route-access` |
| styles / visual change | Tailwind + tokens | in the component | `decaf-angular-styling` |
| a story | Storybook story | `src/stories/` | `decaf-angular-storybook` |
| a test | Vitest spec beside the file | `<file>.spec.ts` | `decaf-angular-testing` |

Model vs form: A form is a model without a repository (no `pk`): same `@model()` and decorators, lives in `src/app/forms/`. A model has a repository and `pk`, lives in `src/app/models/`.

Every page lives in `src/app/pages/<name>/`: a Decaf page as `<name>Page.ts`, an Ionic page as `<name>.page.{ts,html,scss}`.




Terminology: **the library** is `@decaf-ts/for-angular` (this repository, built to `dist/lib`); **the consumer** is
any Angular app that depends on it. Paths written `<lib-repo>/...` are library-repository paths; every other path
is relative to the consumer root. Copy-paste templates live in the references of the sibling skills (table above): use them, never another repository's files.


## Every component has a README: read it before using the component

Each library component folder carries a `README.md` written for whoever uses the component: what it is, its inputs and outputs, behavior contracts, gotchas and examples. Before binding a component in a template, in a `@uielement('<tag>', { ...inputs })` or in a `@uimodel`, open its README and use only the inputs it documents.

| Component lives in | README (in your app: inside `node_modules/@decaf-ts/for-angular/`; in the library repo: under `src/`) |
| --- | --- |
| Core library (`ngx-decaf-button`, `ngx-decaf-section`, `ngx-decaf-crud-form`...) | `lib/components/<name>/README.md` |
| Secondary entry point (`@decaf-ts/for-angular/<entry>`: kanban, scrum, charts, calendar, gantt, math, builders...) | `<entry>/components/<name>/README.md`, plus the entry's own `<entry>/README.md` |
| A component you create in your app | `src/app/components/<name>/README.md`: write it in the same change (what it is, API, contracts, gotchas) |

The folder is usually the tag without `ngx-decaf-`, but not always (`ngx-decaf-card-title` lives in `card/`): when unsure, search the selector.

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
| `decaf-angular-pages` | **start here for any screen**: page types and where each piece lives ([`references/page-types.md`](../decaf-angular-pages/references/page-types.md), page model is the default), route keys and recipes ([`references/route-declaration-variants.md`](../decaf-angular-pages/references/route-declaration-variants.md#writing-a-route-in-approutests)), `views`, route `handlers`, registration rules, menu footer | `src/app/pages` layout, relative `../../lib/...` imports, "never import `@decaf-ts/for-angular`" (a consumer imports only from the package), `for-angular-app` commands |
| `decaf-angular-renderer` | model decorators usage ([`references/model-decorators.md`](../decaf-angular-renderer/references/model-decorators.md)), public contract, globals, `@uichild` inheritance, handler-driven state | engine internals, model-builder preview |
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
   `@uipage` entry. Find the row in `references/components.md`, then copy the template it points to.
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
