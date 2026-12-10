---
name: decaf-angular-consumer-migration
description: Project rules for migrating a consumer application from the legacy upstream library API to the new local library API. Use when the user says "migrar o app consumidor", "ajustar o app para a lib nova", "consumer migration", "legacy consumer app", "fazer o app compilar com a lib nova", or after wiring a consumer to the locally built library and needing the build/serve green. Covers the API map (old→new), consumer packaging/wiring, base-page adaptation, strictTemplates cleanup and runtime-only (dev-server) errors. Do NOT use for porting files INTO the library itself (see the Migration Protocol in AGENTS.md) or for general Angular authoring.
---

# decaf-angular-consumer-migration

Terminology: **the library** is this repository's Angular components package (built to `dist/lib`);
**the consumer** is any application that depends on it — its own repo, its own git, wired to the
library build through a `node_modules` symlink. Consumer-specific names are deliberately kept out
of this skill; every path below is relative to `<consumer-root>` or `<lib-repo>`.

## Required context before starting

The references reflect the CURRENT lib state (consolidated after the second full migration,
browser-verified): the lib ships its compiled tailwind utilities and the structural `.ion-page`
rules (the consumer needs neither), dark mode is opt-in (`provideDecafDarkMode` — never enabled
without it), a `submit` handler owns persistence and calls `this.submit(event, repository?, redirect)` (local
parameter order, not upstream's), tables derive columns from `@uitablecol` on
their own, and the production build needs a peer-dedup esbuild plugin when the lib is consumed
through a symlink. Register a shared submit pipeline once with
`provideDecafModelTransactionHandler(HandlerClass)` in app providers; the class must extend
`NgxTransactionHandler`. The library creates one handler per model directive with that directive
as host. The handler owns direct and layout-wrapper reads, before/after transaction hooks and model
construction as well as submit persistence. A per-component `transactionHandler` input overrides
the app-wide class.

For custom event handlers, extend `NgxEventHandler<Adapter, FormModel>` to type the token-backed
`this.adapter` getter and `event.data`; both parameters default to the existing broad library types.
`ICrudFormEvent<FormModel>` types the event payload as the model or a partial model. `NgxToast.create`
returns a typed toast lifecycle API and presents the toast itself, so consumers should not call
`present()` again on its result.

| Read | Why |
| --- | --- |
| `references/api-map.md` | The old→new API map. Every compile error in the consumer is a row of this table. |
| `references/packaging-wiring.md` | How the consumer must be wired (symlink, tsconfig paths, runtime deps, optional peers). Most "impossible" errors are wiring errors. |
| `references/recipe-base-page.md` | The consumer base-page adaptation recipe — fixes ~15 page files at once. |
| `references/recipe-templates.md` | strictTemplates error patterns and their minimal fixes. |
| `references/runtime-and-tooling.md` | The build/verification ladder and dev-server-only failure classes. |

## Workflow — in this order

### 0. Wiring check (before touching consumer code)

Run through `references/packaging-wiring.md`:
1. `node_modules/<lib-pkg>` is a **symlink** to the library build output, and it points at the
   CURRENT build (rebuild the library first; a stale `dist` poisons every later error message).
2. Consumer `tsconfig.json` maps `"@angular/*"` to the consumer's own `node_modules` — without it,
   every template binding to a library signal input fails with nominal-brand errors (TS2551).
3. Consumer has the library's runtime dependencies installed (the symlink does not pull them).
4. A `postinstall` relink guard exists so `npm install` cannot silently replace the symlink.

### 1. Measure, then fix in dependency order

Save the full build log to a file and group errors by file. Fix order — each layer unblocks the next:
1. **Library-side fatal errors** ("Could not resolve" pointing INTO the library build): path-alias
   imports in library source must become relative imports before anything else can compile.
2. **Consumer base classes** (`utils/`-style base page/directives) — see recipe-base-page.
3. **Shell** (root component, menu, header) and shared types.
4. **Component clusters** — delegate 2–4 parallel agents with disjoint file lists (they exist).
5. **Handlers/forms/models** — give them the transaction-hook contract from api-map.
6. **Pages and their templates** — mostly mechanical once the base is right.

Rules for delegated agents: disjoint file ownership, agents never run builds (orchestrator builds
centrally), agents self-check with `npx ngc -p tsconfig.app.json --noEmit` filtered to their files,
repo-local skills may not resolve inside subagents (pass file paths, not skill names).

### 2. Build green ≠ done — run the runtime ladder

`references/runtime-and-tooling.md`. Short version: `tsc` (types) → `ngc` (templates) →
`ng build` (bundling) → **dev server** (module resolution, missing runtime deps, Ionic major) →
**browser** (rendered proof of the entry page). Each rung finds a class of error the previous
one cannot. Restart the dev server after any library rebuild or `node_modules` change. Also: the dev watch STALLS in a failed
   state without retrying — touch any watched file to force a rebuild and re-verify before
   theorizing that a fix "did not apply".

### 3. strictTemplates last

Enable `strictTemplates: true` only after the build is green — it measures real template debt, and
its error list is meaningless while module resolution is broken. Fix with
`references/recipe-templates.md`. Keep `ngc --noEmit` as the iteration gate (it checks templates;
`tsc` does not).

### 4. Prove the entry flow in the browser

Do not report done from green builds alone. Reload the consumer's entry route in a real browser,
read the rendered DOM (not just HTTP 200), and capture runtime errors with a temporary error
collector in the consumer's `index.html` if the page renders blank (remove it afterwards). Login happens by navigating to the
   backend auth gateway URL directly (the Login button opens a popup, which automation blocks);
   after a dev server restart the session drops and needs re-login.

## Consumer bootstrap and routing

When a migration explicitly includes consumer bootstrap, inventory the current providers and route declarations against the library APIs: `provideDecafRoutes`, `@uiroutes` / `@uipage`, route `views`, `provideDecafEnvironment`, `provideDecafDbAdapter`, `provideDecafMenu`, `provideDecafPageTransition`, `provideDecafDynamicComponents`, and `provideDecafAccessRules` / `@uiguard`. The bootstrap providers are in `src/lib/shared/providers.ts`, except `provideDecafDynamicComponents`, which lives in `src/lib/shared/dynamic-components.ts` (same public barrel). Registration target: `app.config.ts` keeps `{ provide: CPTKN, useValue: provideDecafDynamicComponents(...) }` listing only components rendered outside every route (none is fine; the library base components are always merged in); library `Dcf*` components are never listed anywhere; each app component rendered by tag is listed once, in the `static ngxProviders` of its route model; always prefer lazy route models and pages (the route lists nothing); the eager form `model: XPageModel` plus `providers: [...XPageModel.ngxProviders]` stays valid when the route needs the class at declaration. `provideDecafAccessRules` is in `src/lib/directives/visible-when/visible-when.directive.ts`; route decorators are in `src/lib/engine/uidecorators/decorators.ts`. For route declarations and access rules, follow the `decaf-angular-pages` and `decaf-angular-route-access` skills.

The routing iron rule still applies: do not edit the consumer's route table or root providers unless the owner explicitly opens that work. Otherwise report the required provider and route changes for the owner.

## Consumer styling setup

For consumers compiling Tailwind, install `@tailwindcss/postcss`, configure `.postcssrc.json` with `{ "plugins": { "@tailwindcss/postcss": {} } }`, and register `src/tailwind.css` in `angular.json` `build.options.styles`. Its contents:

```css
@import "@decaf-ts/for-angular/assets/tailwind.consumer.css";
@source "./**/*.{html,ts}";
```

Also register `node_modules/@decaf-ts/for-angular/assets/main.no-core.scss` to keep library Sass utilities and theme variables without duplicating `core.css`. The package entry scans compiled templates in `fesm2022`. Consumers without a Tailwind pipeline use `assets/main.scss` instead.

## Consumer impact list — 2026-10-06 → 2026-10-14 (ew reactivation)

Consolidated re-audit checklist for a consumer last validated against the 2026-10-06 lib. Every
item was re-verified against a real consumer on 2026-10-14 (build green, headless smoke of
dashboard / products list / product create / product READ / leaflets / batches). Verify, don't assume.

- **Submit ownership inverted (TICKET-07-10-2026-03)**: the dispatch runs a `submit`-mapped handler
  and RETURNS — nothing bubbles. The handler prepares (loading, model bootstrap, payload
  flattening) then persists with `this.submit(event)` (`this` is the bound model directive; the
  third arg `redirect` navigates back on success). A handler that only prepares persists NOTHING.
- **Unified list/table row mapper (TICKET-14-10-2026-01)**: the engine derives columns from
  `@uilistmodel`/`@uitablecol` via `NgxRenderingEngine.toItemDefinition` — entries are
  `string | { property, sequence, valueParserFn }`; `valueParserFn` is awaited as
  `(component, propName, value, record)`. A consumer `[mapper]` is only needed for non-model
  column sets.
- **READ/DELETE have no form group (BUG-13-10-2026-02)**: those operations render readonly display
  fields; code reading `session.formGroup` must tolerate its absence (`isFormOperation` is the
  one predicate).
- **NgxFormService public surface trimmed**: grep the consumer for `NgxFormService` usages and
  check each against the current class (the reactivated consumer used none).
- **@uichild handler inheritance (final state, 2026-10-13)**: a child inherits the `@uihandlers`
  of the model class it links to; declared `@uichild` `handlers` replace that object wholesale;
  the parent never propagates its handlers to children.
- **Render-once / `_data`**: render hooks run once when the node is created; a cached Ionic page
  re-entered through the menu does NOT rerun them (wontfix, TICKET-07-10-2026-02). Writable page
  members are `locale`, `route`, `model`, `_data`, `modelId`, `modelName`; `refresh()` is the
  supported re-read path.
- **Route `handlers` merge like `@uihandlers`**: route-level handlers merge after model handlers
  and win per key; decorator-only keys survive the merge.
- **`ngx-decaf-tab` exists** (`src/lib/components/tab/tab.component.ts`): consumer templates
  referencing a tab component must target this selector.
- **Per-slot `@uican*` and `@uiguard` inheritance (5b02db0)**: operation permissions are declared
  per slot with `@uican*` decorators and `@uiguard` inherits `(props, inheritKeys)`; re-audit consumer
  slots that relied on page-level permission propagation.
- **Base-class members are now declared**: `DcfBaseDirective` declares `borders`
  (`InputSignal<boolean>`, default `false`), `pk`, `item`, `localeRoot`. Consumer subclasses
  redeclaring any of them need `override` (TS4114/TS4115); a plain-boolean `borders` must become
  `input()` read as `borders()` in templates (TS2416).
- **Structural styles entry (found in this reactivation)**: the `.ion-page` / split-pane /
  imenu-rail structural rules live in `assets/theme/overrides/ionic.scss` and are NOT imported by
  `assets/main.scss`. The consumer's `angular.json` styles array must include
  `node_modules/@decaf-ts/for-angular/assets/theme/overrides/ionic.scss`, ordered BEFORE the
  consumer's own theme variables so consumer tokens (`--dcf-color-primary` etc.) win. Without it
  the app compiles and routes but renders as an unstyled inline flow: `ion-app` collapses to
  0x0/inline, pages paint blank, the header sits below the fold, the menu rail is invisible.

## Consumer impact list — 2026-12-07 (`@decaf-ts` 1.x)

- **Upgrade the whole `@decaf-ts` family to 1.x together**, matching the library's `package.json`,
  including the server-side packages its entries import (see that file's devDependencies).
- **Boolean `hidden`**: `props.hidden` may be `true`. Such a field creates no component, control or
  `render` hook; add `includeHidden: true` to keep it hidden but submitted (the hook still does not
  run). Custom code calling `hidden.includes(...)` must check `Array.isArray` first.
- **crud-form submit label** is translated under `locale` (default `component.crud_form`) and is no
  longer uppercased in TypeScript; an explicit `action` renders as written.

## Upstream merge and graph imports (2026-12-09/10)

- Angular code may import `@decaf-ts/as-graph` ONLY from its `/shared` export; `@decaf-ts/as-graph/workflows` pulls backend code (`xml2js`) and broke 3 specs and `storybook:build` until `xml2js` was added as a devDependency. `src/stories/utils/graph-backend-mock.ts` still imports `/workflows`: known deviation — snapshotting the fixtures is the clean alternative.
- Upstream `package.json` rule during the merge: ADD ONLY, never remove. `npm install` reorders keys alphabetically and may dedupe lock entries — check `diff` against a saved copy before committing.
- Delegated agents cannot write into the upstream repository (the permission classifier blocks it and AGENTS.md marks it read-only): the orchestrator does the copying.

## Iron rules

- **Never touch the consumer's routing config** (route tables, root providers) unless the owner
  explicitly opens that work — it is the highest-risk surface and is deliberately migrated last.
- Revert library divergences instead of working around them in the consumer **only** when the
  divergence has no upstream parity argument; when in doubt, store state on the consumer/handler
  side and keep the library surface stock (upstream fidelity wins).
- Mechanical adaptation only: keep behavior, comments and style; new comments in English.
- Nothing gets committed by the migration session — the consumer owner commits.
- Every consumer `npm install` re-resolves the library dependency from the registry and destroys
  the symlink; the postinstall guard must be in place before any install happens.
