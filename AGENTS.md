# Overview @decaf-ts/for-angular — Web Components Library

Angular 21 + Ionic 9 standalone component library (`src/lib`), packaged with ng-packagr, plus a test/demo app (`src/app`) used to develop and exercise it. Styled with Tailwind CSS 4, documented via Storybook 10, tested with Vitest 4.

## Default: everything is built the Decaf way

Any request ("create a page", "create a component", "create a form"...) starts by invoking the `decaf-angular` skill: it holds the Decaf-by-default rule and the request → skill → folder table.

## Startup Preferences

| Preference | Value | Notes                                       |
| ---------- | ----- | ------------------------------------------- |
| ponytail   | full  | Prefer the simplest working implementation. |

## Directory Map

| Path                | Description                                                                               | Notes                          |
| ------------------- | ----------------------------------------------------------------------------------------- | ------------------------------ |
| `src/lib/`          | Library source, published as `@decaf-ts/for-angular`; `public-apis.ts` is the entry point | Primary work area              |
| `src/<entry>/`      | Secondary entry points (`barcode`, `builders`, `calendar`, `camera`, `charts`, `code-editor`, `cron`, `diagrams`, `gantt`, `kanban`, `math`, `scanner`, `scrum`, `storyboard`, `terminal`), published as `@decaf-ts/for-angular/<entry>` | Primary work area              |
| `src/app/`          | Ionic sidemenu test/demo app used to exercise the library                                 | Primary work area              |
| `src/stories/`      | Story helpers and the stories that show no single component; the others sit beside theirs      | Primary work area              |
| `src/assets/`       | Static app assets                                                                         |                                |
| `src/environments/` | Angular environment configs (dev/prod)                                                    |                                |
| `src/theme/`        | Ionic theme variables (SCSS)                                                              |                                |
| `.storybook/`       | Storybook configuration (`main.ts`, `preview.ts`)                                         |                                |
| `workdocs/ai/`      | AI agent working docs (project instructions, specs, local skills)                         |                                |
| `dist/`             | Build output                                                                              | Read-only — generated          |
| `www/`              | Web build output of the test app                                                          | Read-only — generated          |
| `node_modules/`     | Installed dependencies                                                                    | Read-only — generated          |
| `.angular/`         | Angular CLI cache                                                                         | Read-only — generated          |
| `package-lock.json` | npm lockfile                                                                              | Read-only — regenerate via npm |

## Read-Only Directories

Never modify the following directories unless the user explicitly asks:

- `dist/`
- `www/`
- `node_modules/`
- `.angular/`
- Frontend sample `~/development/saaskit/utils/src/frontend`
- For angular `~/development/@decaf-ts/for-angular`
- Alfred Core `~/development/pdm/alfred/the-alfred-ai/modules/core/core/src/shared/model`
- UI Decorators `development/@decaf-ts/ui-decorators`

## Project Instructions

This file is imported below, so it loads with this file at session start — reading it
is not optional and does not depend on the agent remembering to open it:

@./workdocs/ai/project/instructions.md

`instructions.md` holds human-authored calibration (scope boundaries, vocabulary, decisions,
gotchas, conventions).
Follow the protocols, boundaries and conventions defined there.

If an import above resolves to nothing, say so before proceeding on general knowledge.

Durable project decisions go in `instructions.md` under Decisions.

## Module Conventions

- Two Angular workspace projects share one `angular.json`: `lib` (the published library, root `src/lib`) and `app` (the demo application).
- Library components/services/directives are scaffolded under `src/lib/components`, `src/lib/services`, `src/lib/directives` per `angular.json` schematics defaults; component style is SCSS, standalone.
- Library build uses `@angular/build:ng-packagr` against `ng-package.json`; app build/serve uses the custom esbuild builder (`@angular-builders/custom-esbuild`, extended by `esbuild.config.mjs`).
- Tailwind CSS 4 runs through PostCSS (`.postcssrc.json`); global styles are the `styles` arrays in `angular.json` (`src/assets/main.scss`, `src/tailwind.css`, `src/app.scss`, `src/assets/theme/variables.scss`, the graph theme and the `src/assets/theme/overrides/` files).
- Storybook (`npm run storybook`, build with `npm run storybook:build`) documents library components; a story lives beside its component; `src/stories/` keeps the shared helpers, the story models and the stories that show no single component (`configure`, `form-elements-gallery`, `dashboard.page`, `model-builder.page`).
- Peer dependencies include the `@decaf-ts/*` family (core, decorators, ui-decorators, for-http, etc.) — treat these as the domain/data layer the library integrates with, not code to reimplement.
- Formatting via Prettier (`npm run format`, limited to ts, json and scss under src and tests), linting via `npm run lint` (ESLint 9 + angular-eslint 21).
- **Run every check through the `package.json` scripts, never through `ng`/`vitest`/`playwright` directly nor with
  extra env limits or wrappers** (owner rule 2026-12-08): unit tests `npm test` (= `npm run test:all`, Vitest through
  `ng test for-angular-app`, which covers `src/lib/**`, the secondary entry points and `tests/**`; Playwright and `src/app/**` excluded, the latter runs with `npm run test:app`), coverage
  `npm run coverage`, scoped suites `npm run test:components` / `test:services` / `test:graph`,
  e2e `npm run playwright` (dev server up via `npm start`), builds `npm run build:lib` /
  `npm run build:prod`, docs `npm run docs`.
- **Control sizing** (owner rules 2026-12-21 to 2026-12-23; full detail in the `decaf-angular-styling` skill and `DESIGN.md`):
  - ONE size token, `--dcf-control-height` (T: 36px; 42px on `pointer: coarse`). Every control and every sub-element
    derives from it as a fraction in its `theme.ts` (Tailwind calc, e.g. `size-[calc(var(--dcf-control-height)*5/9)]`) or
    in its `.scss`; no fixed control heights or sizes. At T=36 each value must equal the previous pixel value.
  - Text beside a control follows the height: `calc(var(--dcf-control-height)*7/18)` (14px at T=36); never a `text-sm`
    or fixed font size in a control theme. Interactive rows use `min-h-(--dcf-control-height)`.
  - ONE touch token, `--dcf-size-touch` (42px), is a fixed floor, never proportional. Other consumers (`--gx-touch-target`,
    coarse control height) inherit it with a fallback to the old 44px; nobody redefines it.
  - Storybook: `darkModeTemplate(..., { frame: false })` paints no surface; under an OS dark preference the palette goes
    dark on a white canvas (white-on-white text). Use the framed default unless the component paints its own background.
- **Test and build economy** (owner rule 2026-12-12):
  - Run specs with `npm run test:fast` (`bin/vite-runner.mjs`: same suite as `test:all`, with as many Vitest workers as
    memory allows), never plain `npm run test:all`. Scoped run: ONE call with every affected spec,
    `npm run test:fast -- --include='<glob relative to src>' --include='<another glob>'`; never one call per spec
    (each call boots the test builder again). `src/app` specs: `npm run test:app`. `npm test` does not forward extra args.
  - Never build before testing: `test:fast` / `test:all` already compile what the specs import.
  - Build only what the change needs. `npm run build:lib` is for a change that only the packaging catches (a new export
    in a barrel or `public-apis.ts`, a secondary entry point, `ng-package.json`), once, at the end. An internal change to
    a component or directive needs no library build, and work outside `src/lib` (the app, a page) never builds the library.
    `README.md` is generated by `npm run docs` from `workdocs/*-*.md`: edit those sections, not `README.md`.
    A failure seen only under a non-package command is not a bug.

## Relevant Skills

Global skills (`<global-ai>/skills/`) and project-local skills (`workdocs/ai/skills/`) useful in this repo, invoked via the `Skill` tool.

**Documentation leaves with the component.** A component created or changed updates, in the same change, its `README.md`, its story and its guide in `skills/decaf-angular-ui/components/`, plus any skill that names it; with no skill for it, add it to the closest one or create one. Work without this is not done, delegated work included. An internal fix that changes nothing for who uses it needs neither. Details: `decaf-angular-component`, Completion by mode.

**Project-local skills are mandatory.** Always invoke the matching one before touching its area; its rules override the global `angular`/`typescript` skills where they differ.

| Local skill (always use)           | Always use it to                                                                                                                                                                                           |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `decaf-angular-component`          | Create, migrate or edit anything under `src/lib/components/**`, `src/lib/directives/**` or a secondary entry point `src/<entry>/**` (layout, mandatory `theme.ts`, `@Dynamic`, README).                  |
| `decaf-angular-pages`              | Create, edit or wire pages under `src/app/pages/**`, routes in `src/app/AppRoutes.ts`, menu entries and page `providers`.                                                                                         |
| `decaf-angular-renderer`           | Render models or dynamic components through `ngx-decaf-renderer` (definitions, `RenderSession`, globals, operation renderers).                                                                             |
| `decaf-angular-styling`            | Make any visual change: Tailwind, SCSS/CSS, dark mode, `ionic.scss` overrides.                                                                                                                             |
| `decaf-angular-storybook`          | Write or update stories (beside their component), and whenever a component's inputs/outputs/variants change.                                                                                                 |
| `decaf-angular-testing`            | Write or update any `*.spec.ts` and run the end-of-task validation chain before closing a task.                                                                                                            |
| `decaf-angular-route-access`       | Guard routes with `@uiguard` (keys read by the app guard from `routeConfig`), gate elements with `*visibleWhen` and declare named rules with `provideDecafAccessRules`.                                    |
| `decaf-angular-providers`         | Configure the library at bootstrap: every `provide*` in `app.config.ts`, injection tokens, factory providers for handlers that need a service, the environment file. |
| `decaf-angular-overrides`         | Change a library default without editing it: `theme` input, function inputs, handlers, extending `NgxTransactionHandler` / `DcfGuard` / `DcfPageComponent`. |
| `decaf-angular-consumer-migration` | Migrate a consumer application from the legacy upstream library API to the new local API (wiring/symlink, old→new API map, base-page recipe, strictTemplates cleanup, dev-server runtime errors).          |
| `decaf-angular`           | Teach a consumer application to use the library: bootstrap providers, styles order, model routes, forms, lists, dialogs, component choice map, registration, theming, i18n, known gaps and browser checks. |
| `decaf-angular-ui`        | Choose and compose components for a screen: ready blocks, one guide per component, generated API tables (`skills/decaf-angular-ui/`). |
| `decaf-code-smells`       | Review or write templates and `theme.ts` files against the catalog of recurring smells and their preferred fixes. |

| Global skill                         | Use cases in this repo                                                                                                                                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `angular`                            | Standalone components under `src/lib`, signals, RxJS patterns, lazy routing/guards in `src/app`, Angular test authoring.                                                      |
| `typescript`                         | Type-first design for `public-apis.ts` and `src/lib/shared/types.ts`; generics, discriminated unions, branded types for `@decaf-ts/*` integrations; `import type` discipline. |
| `frontend-design`                    | Visual/aesthetic direction for new library components and Storybook stories, so they don't read as templated defaults.                                                        |
| `graphify`                           | First stop for architecture/blast-radius questions — `graphify-out/` already exists in this repo (see `## graphify` below).                                                   |
| `accessibility-audit`                | WCAG 2.2 AA checks on `src/lib` components and Ionic-based `src/app` screens; complements `qa-specialist` agent's a11y review.                                                |
| `playwright-tests`                   | Author/maintain reported e2e tests for `src/app` (per `tester` agent scope); page objects, fixtures, CI wiring.                                                               |
| `playwright-cli` / `browser-harness` | Manual browser checks of a component or demo-app screen before/after a change (e.g. verifying Storybook render).                                                              |
| `spec-lean`                          | Every spec or plan request: one reviewed `plan.md` (EARS criteria, flow, one-way doors), then proof-backed `checks.md`, build, and an independent Verifier.                   |
| `handoff`                            | Compact a session into `workdocs/ai/artifacts/` (shared with bugs/tickets) when pausing mid-feature or switching machines.                                                    |

## Relevant Agents

- `code-reviewer` agent — review diffs/PRs before merging.

### Imported decaf-company Agents (`../with-ai/agents/`)

They live in the umbrella repository; `.claude/agents/` and `.agents/agents/` are empty here.

| Agent                                | Use cases in this repo                                                                                                                                                                               |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `front-end-developer`                | Build/refactor `src/lib` standalone components and stories; apply Tailwind/Ionic styling decisions; type-safe component APIs (inputs/outputs/signals); OWASP-check any user input handling in forms. |
| `mobile-developer`                   | Capacitor-specific work in `src/app` (native plugins, platform checks, mobile layout/gestures); demo-app screens that exercise the library on device/emulator.                                       |
| `qa-specialist`                      | Review test quality/coverage for new components; verify Storybook stories and UI i18n screenshot tests are present and meaningful before merging.                                                    |
| `tester`                             | Author Vitest unit tests, Storybook interaction tests, and reported e2e (Playwright/Jest) tests for `src/lib` and `src/app`.                                                                         |
| `technical-documentation-specialist` | Write/maintain architecture notes, Storybook usage guides, and deployment docs under `workdocs/ai/`.                                                                                                 |
| `code-documentation-specialist`      | Generate/update JSDoc for library classes, decorators, constants, and functions exported via `public-apis.ts`.                                                                                       |
| `decaf-standards-curator`            | Capture recurring corrections about non-idiomatic `@decaf-ts/*` usage (ui-decorators, for-http, etc.) into durable skills instead of repeating them per session.                                     |
| `cto`                                | Architecture decisions spanning both `lib` and `app` projects (e.g. build pipeline changes, new peer-dep integration); pre-merge code review; devops/CI changes to `angular.json` targets.           |

## Architecture Mindset

The essence of the `architect` agent, applied in every session.

1. **Orient first.** Query codegraph/graphify (or grep as fallback) for existing
   patterns, symbols, and blast radius before designing anything. Reuse beats
   creation; building what exists a few files over is a defect.
2. **Trace the flow end to end** before choosing where a change goes. The right
   layer matters more than the easy layer.
3. **Design before code** for anything non-trivial: name the interface, what it
   hides, and one rejected alternative with the reason it lost.
4. **Prefer deep modules** — small interface, real behavior behind it. No
   pass-through layers, no speculative abstraction.
5. **State trade-offs.** Two plausible designs → present both with a
   recommendation, never silently pick. Say what the choice gives up.
6. **Record decisions** where they live by scope: feature-scoped → the spec
   skill's own log (`.specs/STATE.md`); cross-cutting → ADR / curator handoff
   via `/dmc-repository-wiki`. Never re-litigate a recorded decision.
7. **Think in systems, not features.** Good architecture makes the next 100
   features cheaper; bad architecture makes the next one a rewrite. Treat tech
   debt like financial debt — track it, pay it down deliberately; ignoring it
   compounds.

## Migration Protocol (porting from `for-angular`)

This repository is being populated by porting code from the upstream `for-angular`
library. Ported files routinely depend on other files that have not been ported yet.
When that happens, never silently stub the dependency away:

1. **Do not stop mid-file.** Note the missing dependency and finish porting the
   current file first.
2. **When the file is done, ask the user** whether to port the missing dependency
   right away.
3. **If yes:** port it immediately, as part of the same work.
4. **If no:** leave a `TODO` at the exact spot that needs it, containing the file
   that must be ported, the date and time the gap was found, and the ticket ID.
   Then open a ticket under `workdocs/ai/artifacts/`.

The ticket mechanics — naming, per-day sequence, authoring subagent, resolution, no sensitive
data — are the global ones in `rules/artifacts.md`. Load it before writing the file. The only
project-specific part is the sequence above: finish the file, then ask before deferring.

**Verify before deferring.** A ticket claims something is not ported yet; confirm it is actually
absent from `src/lib` first. A `TODO` inherited from an earlier session is not evidence — one
claimed `NgxFormService` was unported when it had been committed all along.

When a ported file needs a type cast because local and upstream types disagree, record it in a
`MIGRATION NOTES` comment block below that file's `@module` header, and delete each entry as the
types converge — see `src/lib/engine/NgxRenderingEngine.ts`.

TODO format:

```ts
// TODO(TICKET-17-09-2026-01): needs src/lib/services/NgxFormService.ts — not ported yet. Found 2026-09-17 15:20.
```

## Working Rules

- Confirm the working directory before creating or modifying files.
- **Test server — strict rule, no exceptions.** Start it only with `npm start` (port 8110). Never run
  `ng serve` directly and never start a second server on another port. Before running `npm start`,
  check whether port 8110 already responds (`curl -s -o /dev/null -w '%{http_code}' http://localhost:8110/`);
  if it does, reuse that server. If a restart is needed, stop the server on port 8110 first, then run
  `npm start` again. Include this rule in every delegation prompt.
- **Use live reload — never build to see a change.** The dev server (`npm start`, app pages) and the Storybook
  dev server (`npm run storybook`, stories) both compile from `src` and reload on save: check every visual or
  behavior change there, reusing a server of this repository that is already up. `npm run build:lib` and the full
  suite are for the final verification only, once; rerun them only when they fail. State this in every
  delegation prompt.
- Do not write files until the startup chain above has been completed.
- Keep changes inside the repository root unless a higher-priority instruction explicitly allows an external path.
- This file is the source of truth for repository-specific behavior such as caveman mode, command usage, and startup preferences.
  A bare file name, relative path or symbol name without its file link is not actionable for the
  user. This includes tables, bullet lists, delegate reports relayed to the user, and short
  answers. The user has repeated this in many places; treat a missing link as a contract violation.

## Graph editor (src/diagrams/components/graph)

`@decaf-ts/for-angular` also hosts the graph workflow editor under `src/diagrams/components/graph`.
Graph metadata and engine code live in `@decaf-ts/as-graph` (backend-only module).

### Import rule — `@decaf-ts/as-graph/shared` only

Angular code may import `@decaf-ts/as-graph` **only from its `/shared` export**
(`@decaf-ts/as-graph/shared` — frontend-safe graph contracts: decorators,
readers, constants, catalog/manifest and document types, persisted
`GraphRunModel`/`GraphWorkflowModel`, execution-state projections). That import
**completely replaces** the old `@decaf-ts/ui-decorators/graph` import: the
legacy surface is superseded and must not be used or extended anywhere in
`for-angular`. The `@decaf-ts/as-graph` root, `/nest`, and `/ram` entries are
backend-only and must never be imported from Angular code — the bundle wall
(`src/diagrams/components/graph/bundle-wall.spec.ts`) enforces the engine-free boundary.

### Invariant — graph code changes MUST observe the graph rules and update the technical documentation

Whenever **graph-related code is changed** (workflows, panels, nodes, ports,
connections, run/execution UI, canvas interactions, save/validation):

1. It MUST observe the relevant skills / available technical documentation for
   the rules on how workflows, panels, and nodes are supposed to work. The
   normative rule set lives in
   `workdocs/ai/project/technical-docs/design-specification/08-graph-design.md`
   (umbrella repo root — the editor UI rules in the Angular frontend section and
   the node rules in §0). Read the affected rules before changing the code.
2. Any update to the code MUST update the technical documentation in the same
   working change. A graph code change that leaves the documentation stale is
   **incomplete** — do not consider the change done until the docs reflect it.

Skill map (company skills catalog, `/company/skills/decaf-ts/`):

| Code area                                                                                                                         | Skill to read/update                                   |
| :-------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------- |
| Angular graph editor (canvas, palette, document store, parameter renderers, run bridge, node/switch modals, panels, interactions) | `/company/skills/decaf-ts/for-angular/graph/SKILL.md`  |
| Graph decorators, node property taxonomy, `@uielement` usage, locale keys                                                         | `/company/skills/decaf-ts/as-graph/nodes/SKILL.md`     |
| Module map, import surfaces, backend invariants                                                                                   | `/company/skills/decaf-ts/as-graph/SKILL.md`           |
| Workflow document format, builder/serializer, persistence                                                                         | `/company/skills/decaf-ts/as-graph/workflows/SKILL.md` |
| Engine/validation/run lifecycle (backend reference only — never imported here)                                                    | `/company/skills/decaf-ts/as-graph/engine/SKILL.md`    |

### Rules

- No hardcoded user-facing strings in graph code: every label, placeholder, and
  option label is a locale key resolved through the app's translation
  (`@ngx-translate`), with keys structured per node category (e.g.
  `core.flow.loop.for-each` shape: `graph.node.<category>.<node>.…`).
- Graph UI work stays in `for-angular`; it must never import engine, NestJS, or
  Node-only code from `@decaf-ts/as-graph` (only the `/shared` export) or from
  any backend package.
- Renderer/UI guidance for the graph belongs to the `for-angular/graph` skill;
  backend skills stay backend-only.
- If a rule is unclear, ask the board/manager — do not guess.
