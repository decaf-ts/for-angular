---
name: angular
description: Generates Angular 21+ standalone components, configures advanced routing with lazy loading and guards, implements NgRx state management, applies RxJS patterns, and optimizes bundle performance. Covers both scaffolding a brand-new Angular app and developing/maintaining features inside an existing one. Use when building Angular 21+ applications with standalone components or signals, setting up NgRx stores, establishing RxJS reactive patterns, performance tuning, writing Angular tests, or creating a new Angular project. Do NOT use for NestJS/backend APIs, plain vanilla JavaScript with no Angular involved, or other frontend frameworks (React, Vue) — use the matching specialist skill instead.
license: MIT
metadata:
  author: Demerson Carvalho
  version: "2.1.0"
  domain: frontend
  triggers: Angular, Angular 21, standalone components, signals, RxJS, NgRx, Angular performance, Angular routing, Angular testing, new Angular app
  role: specialist
  scope: implementation
  output-format: code
  related-skills: typescript, playwright-tests, baseline-ui, improve-ui, fixing-accessibility, fixing-motion-performance
  upstream-references: <global-ai>/boosters/saaskit/skills/angular/skills/angular-developer, <global-ai>/boosters/saaskit/skills/angular/skills/angular-new-app
---

# Angular

Angular 21+ standalone components, signals, and enterprise-grade application development. Reference material lives upstream in the official Google Angular skills at `<global-ai>/boosters/saaskit/skills/angular/skills/` — this skill wraps them with our own project conventions (NgRx, RxJS, page templates) and does not duplicate what they already cover.

Once a component/page exists, these `<global-ai>/boosters/ui-skills/` skills cover framework-agnostic follow-up passes when applicable: `baseline-ui` for a fast spacing/hierarchy/typography cleanup, `improve-ui` to audit an existing surface and write an implementation plan without touching source, `fixing-accessibility` for ARIA/keyboard/contrast fixes, and `fixing-motion-performance` for animation jank.

## Scenario: New App

Scaffolding a brand-new Angular application (no existing project, or starting a new workspace/app inside a monorepo). Follow `angular-new-app` upstream: [../../boosters/saaskit/skills/angular/skills/angular-new-app/SKILL.md](../../boosters/saaskit/skills/angular/skills/angular-new-app/SKILL.md) — CLI presence check, `ng new` flags, generator commands (`ng generate component/service/pipe/...`), Tailwind setup via `ng add tailwindcss`.

## Scenario: Developer (existing app / feature work)

Building or maintaining features inside an existing Angular app. Follow `angular-developer` upstream: [../../boosters/saaskit/skills/angular/skills/angular-developer/SKILL.md](../../boosters/saaskit/skills/angular/skills/angular-developer/SKILL.md) for the full topic map (components, signals, forms, DI, routing, styling, testing, tooling) and load its `references/*.md` files on demand per its own table.

## Pre-flight Repository Check

Run this once, before any other section, but only when the current repo is
actually Angular or Ionic+Angular: `angular.json` exists at repo root, OR
`package.json` dependencies/devDependencies list `@angular/core` or
`@ionic/angular`. If neither holds (e.g. a conceptual question, or code that
doesn't belong to a repo), skip this whole section and go to `Procedure`.

1. **ESLint config present?** Look for `eslint.config.{mjs,js,cjs,ts}` (flat) or
   legacy `.eslintrc*` / an `eslintConfig` key in `package.json`.
2. **Prettier config present?** Look for `.prettierrc*`, `prettier.config.*`, or
   a `"prettier"` key in `package.json`.
3. **Angular CLI MCP registered?** `claude mcp list` and check for a server
   running `@angular/cli mcp` (or an `.mcp.json` entry for it).
4. **ESLint MCP registered?** Same check for `@eslint/mcp`.

### Missing lint/format config → generate from template

Templates live in `templates/` next to this file, generalized from
`saaskit/angular/eslint.config.mjs` (project-specific selector prefixes and
`no-restricted-imports` dropped; selector prefixes are `app` plus the user's
prefix):

- `templates/eslint.config.mjs.template`
- `templates/prettierrc.template`
- `templates/prettierignore.template`

Before writing the ESLint config, **ask for the selector prefix**. Read the
default from `angular.json` (`projects.<name>.prefix`); if absent, there is no
default. Use `AskUserQuestion` with the detected value as the first option
(marked Recommended), and let the user type another via Other. The prefix must
be lowercase kebab-case. Replace `__PREFIX__` in the template (both
`component-selector` and `directive-selector`) with it, giving
`prefix: ['app', '<user-prefix>']`. If the answer is `app`, write
`prefix: ['app']` instead. Never write the file with `__PREFIX__` left in it.

Then check the target `package.json`: no
`"type": "module"` → write `eslint.config.mjs`; `"type": "module"` present →
write `eslint.config.js` (same ESM content either way — a bare `.js` file
without that field would be parsed as CommonJS and the `import` statements
would break). Write `.prettierrc` and `.prettierignore` unchanged from their
templates when missing.

After writing, check whether the referenced packages already resolve (repo
`node_modules`, including a hoisted monorepo root — don't rely on
`package.json` alone): `eslint`, `@eslint/js`, `typescript-eslint`,
`angular-eslint`, `eslint-plugin-unused-imports`, and `typescript` (peer dep
of `typescript-eslint`, normally already present) for ESLint; `prettier` for
Prettier. `angular-eslint` and `typescript-eslint` each pull in their own
`@angular-eslint/*` / `@typescript-eslint/*` sub-packages as real
dependencies — do not add those separately. No `@types/*` package is needed
for the lint config itself (plain `.mjs`, no Node globals used). If any of
the six packages above are missing, start the install in the background
(non-blocking `npm install -D eslint @eslint/js typescript-eslint
angular-eslint eslint-plugin-unused-imports prettier`) and tell the user it's
running rather than waiting on it before continuing with the rest of the task.

### MCP registration → ask, then act

Only ask about servers not already registered (steps 3/4 above). Use
`AskUserQuestion` with exactly these options: **Both**, **Angular**,
**ESLint**, **Nenhum**. Then run, per selection — see
`references/mcp-setup.md` for the full command reference and sources:

- Angular: `claude mcp add angular-cli -- npx -y @angular/cli mcp`
- ESLint: `claude mcp add eslint -- npx @eslint/mcp@latest`

## Procedure

1. Identify components, state needs, routing architecture.
2. Plan standalone components, signal usage, state flow.
3. Build components with OnPush strategy and reactive patterns.
4. Set up NgRx store, effects, selectors as needed; verify store hydration and action flow with Redux DevTools before proceeding.
5. Apply performance best practices and bundle optimization; run `ng build --configuration production` to verify bundle size and flag regressions.
6. Write unit and integration tests with TestBed; verify >85% coverage threshold is met.

## Reference Guide

Everything not listed here (components, inputs/outputs, DI, forms, routing, styling, testing, CLI, MCP, migrations) is covered upstream — see `angular-developer`'s own reference table above. This skill only keeps references for topics the upstream Angular skill does not cover:

| Topic | Reference | Load When |
|-------|-----------|-----------|
| Form Architecture & Directives | `references/forms-and-directives.md` | Base form directives, concrete controls, standard event contracts, signal inheritance, NG01052 safe binding |
| RxJS | `references/rxjs.md` | Observables, operators, subjects, error handling |
| NgRx | `references/ngrx.md` | Store, effects, selectors, entity adapter |
| i18n | `references/i18n.md` | Any user-visible text: labels, titles, placeholders, buttons, messages, errors — translation key naming and usage |
| MCP setup | `references/mcp-setup.md` | Registering the Angular CLI or ESLint MCP server (pre-flight check) |

## Key Patterns

### Standalone Component with OnPush and Signals

```typescript
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-user-card',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-card.component.html',
})
export class UserCardComponent {
  firstName = input.required<string>();
  lastName = input.required<string>();
  selectedEvent = output<string>();

  fullName = computed(() => `${this.firstName()} ${this.lastName()}`);

  handleSelect(): void {
    this.selectedEvent.emit(this.fullName());
  }
}
```

### RxJS Subscription Management with `takeUntilDestroyed`

```typescript
import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UserService } from './user.service';

@Component({ selector: 'app-users', standalone: true, templateUrl: './users.component.html' })
export class UsersComponent implements OnInit {
  private userService = inject(UserService);
  // DestroyRef is captured at construction time for use in ngOnInit
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.userService.getUsers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (users) => { /* handle */ },
        error: (err) => console.error('Failed to load users', err),
      });
  }
}
```

### NgRx Action / Reducer / Selector

```typescript
// actions
export const loadUsers = createAction('[Users] Load Users');
export const loadUsersSuccess = createAction('[Users] Load Users Success', props<{ users: User[] }>());
export const loadUsersFailure = createAction('[Users] Load Users Failure', props<{ error: string }>());

// reducer
export interface UsersState { users: User[]; loading: boolean; error: string | null; }
const initialState: UsersState = { users: [], loading: false, error: null };

export const usersReducer = createReducer(
  initialState,
  on(loadUsers, (state) => ({ ...state, loading: true, error: null })),
  on(loadUsersSuccess, (state, { users }) => ({ ...state, users, loading: false })),
  on(loadUsersFailure, (state, { error }) => ({ ...state, error, loading: false })),
);

// selectors
export const selectUsersState = createFeatureSelector<UsersState>('users');
export const selectAllUsers = createSelector(selectUsersState, (s) => s.users);
export const selectUsersLoading = createSelector(selectUsersState, (s) => s.loading);
```

## Constraints

### MUST DO
- Put every user-visible string behind a translation key named `<namespace>.<owner>.<element>` (prefer camelCase segments for new keys; keys outside our control keep their spelling), added to every locale file in the same change; see `references/i18n.md`
- Use standalone components (Angular 21+ default)
- Prefix event capture/handling methods with `handle` (e.g. `handleInput`, `handleChange`, `handleSelect`, `handleToggle`), never `on`
- Suffix component outputs (`output()`) with `Event` (e.g. `changeEvent`, `inputEvent`, `dismissEvent`, `selectionChangeEvent`)
- Align component and directive selector prefixes strictly with the project's ESLint config (`@angular-eslint/component-selector`, `@angular-eslint/directive-selector`) according to the target project type (e.g. app prefix for applications, library prefix for libraries)
- Explicitly include the native Angular artifact type in all filenames (`*.component.ts`, `*.directive.ts`, `*.service.ts`, `*.pipe.ts`, `*.guard.ts`, `*.interceptor.ts`, `*.page.ts` for Ionic/routing)
- Use `templateUrl: './<name>.component.html'` as the single source of truth when a separate HTML file exists in the component directory
- Use the `override` modifier when redeclaring inherited signal inputs (`input()`), models (`model()`), or properties from a base class/directive in TypeScript strict mode (`TS4114`)
- Keep abstract base form directives focused strictly on universal validation constraints, reactive form control bindings, and layout; keep control-specific properties in concrete components
- Use signals for reactive state where appropriate
- Register dynamic rendering-engine elements as providers: boot via `provideDecafDynamicComponents(...)` in `app.config.ts`, passing app-local dynamic components as arguments — the engine registry must be wired through DI
- Use OnPush change detection strategy
- Use strict TypeScript configuration
- Implement proper error handling in RxJS streams
- Use `trackBy` functions in `*ngFor` loops / `@for (item of items; track item.id)`
- Write tests with >85% coverage
- Follow Angular style guide
- Put component and page styles in a dedicated stylesheet (`*.component.scss` / `*.page.scss`, or `.css` when the project has no Sass) referenced by `styleUrl`, and style through classes defined there
- Key dark-palette CSS overrides to the `.dcf-palette-dark` class (or `.dark`), never to a `prefers-color-scheme` media query — the class is the single source of truth, toggled by `NgxMediaService` (app) and the Storybook theme toolbar (canvas)
- Style Ionic component state backgrounds (hover/focus/pressed) through the native `--background-hover`/`--background-focused`/`--background-activated` custom properties plus their `-opacity` pairs (Ionic paints them as an `::after` overlay over the inner native element) in the shared override stylesheet; note md's `--background-activated` also drives the ripple and `ion-color` items paint their contrast color instead
- Make routed page components embeddable: resolve state from component inputs (`input()`/`model()` signals) as a fallback when the route paramMap carries no identity, so Storybook stories and modals can drive the same component without a router

### MUST NOT DO
- Call `NgxRenderingEngine.registerComponent(...)` from a constructor (worse with the force-override flag) to register dynamic elements — registration races route activation and is the wrong engine behavior; dynamic elements MUST be served as providers via `provideDecafDynamicComponents(...)` (pages pin nothing: DI boots the registry)
- Write a user-visible string inline in a template or component (labels, placeholders, buttons, messages, `aria-label`); use a translation key per `references/i18n.md`
- Use NgModule-based components (except when required for compatibility)
- Prefix event handling methods with `on` (e.g. `onInput`, `onChange`, `onSelect`)
- Declare component outputs without the `Event` suffix (e.g. `change = output()`, `dismiss = output()`)
- Mix inline `template: ...` with an external `*.component.html` file in the same component directory
- Declare redundant or ad-hoc custom event outputs when standardized directive outputs exist (`changeEvent`, `inputEvent`, `blurEvent`, `focusEvent`)
- Pass `undefined` or `null` directly to `[formGroup]` (always guard with `@if (resolvedFormGroup)` to prevent `NG01052`)
- Pollute abstract base form directives with component-specific properties or methods
- Forget to unsubscribe from observables (use `takeUntilDestroyed` or `async` pipe)
- Use async operations without proper error handling
- Skip accessibility attributes
- Expose sensitive data in client-side code
- Use `any` type without justification
- Mutate state directly in NgRx
- Write styles inline in a component or page: no `styles:` metadata, no `style="..."` attributes, no `[style.*]` bindings for static styling
- Add a second `TranslateModule.forRoot()` in a story's or feature module's `moduleMetadata` — it shadows the `applicationConfig`-configured `TranslateService` and every pipe renders raw keys
- Skip unit tests for critical logic

### Page template pattern (authenticated pages)

```html
<ion-content [fullscreen]="true">
  <main class="page-container p-4 md:p-6">
    <h1 class="text-2xl font-bold mb-4">Page Title</h1>
    <!-- page content -->
  </main>
</ion-content>
```

## Output Templates

When implementing Angular features, provide:
1. Component file with standalone configuration
2. Service file if business logic is involved
3. State management files if using NgRx
4. Test file with comprehensive test cases
5. Brief explanation of architectural decisions

