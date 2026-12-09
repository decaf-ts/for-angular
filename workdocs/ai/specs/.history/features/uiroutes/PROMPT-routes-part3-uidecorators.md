Respond in caveman mode (full) for all your own output. Write every file (code, comments, docs, report) in English.

# Task — uiroutes part 3: `@UiRoutes` / `@uipage` decorators read from metadata; finish Login and Categories

Repo: /home/demerson/development/saaskit/angular, branch `refs#1_routeDecoration` (stay on it; no git writes).
Read first: `AGENTS.md`, `workdocs/ai/project/instructions.md` (Decisions), `workdocs/ai/LESSONS.md` (Confirmed),
`.specs/features/uiroutes/analysis-uiroutes-2026-09-28.md`, `src/lib/engine/helpers.ts` (`toAngularRoutes`,
`transformRoute` + the TODO above it), `src/lib/engine/decorators.ts` (`UiRoute`), `src/lib/engine/providers.ts`
(`provideDecafRoutes`), `src/lib/engine/types.ts`, `src/lib/engine/uiroute-metadata.ts` (a first draft with a Map
registry — NOT the target), `src/lib/directives/page.directive.ts`, `src/lib/components/page/*`,
`src/app/shell/AppRoutes.ts`, `src/app/shell/app.config.ts`.

Skills (invoke via the Skill tool; if one does not resolve, read `workdocs/ai/skills/<name>/SKILL.md`):
`decaf-angular-renderer`, `decaf-angular-pages`, `decaf-angular-component`, `decaf-angular-testing`.

## The user's design (decided — do not re-open)

1. **Decorators follow `@decaf-ts/ui-decorators` exactly.** How it works there (read it:
   `/home/demerson/development/pdm/decaf/decaf-ts/ui-decorators/src/model/decorators.ts` `uimodel`,
   `src/ui/decorators.ts` `uielement`, `src/ui/utils.ts` `getUIAttributeKey`, `src/model/overrides.ts` `uiPropertiesOf` /
   `uiDecorationOf` / `uiModelOf`):
   - class decorator: `metadata(Metadata.key(<REFLECT>, <CLASS_KEY>), meta)(original)`;
   - property decorator: `propMetadata(Metadata.key(<REFLECT>, DecorationKeys.PROPERTIES, prop, <KEY>), meta)` —
     `propMetadata` = `apply(metadata(key, value), prop())`, and `prop()` also records the field's `design:type` under
     `Metadata.key(DecorationKeys.PROPERTIES, prop)` (see `node_modules/@decaf-ts/decoration/lib/esm/shared/core.js`);
   - readers: `Metadata.get(cls, Metadata.key(<REFLECT>, DecorationKeys.PROPERTIES))` → property names;
     `Metadata.get(cls, Metadata.key(<REFLECT>, DecorationKeys.PROPERTIES, prop))` → all decorations of one property.
   This is what makes decorators ACCUMULATE: every future property decorator (`@uiguard`, ...) writes its own `<KEY>`
   under the same property and the class-level reader collects them. No parallel registry, no `Map`.
2. **Names:** class decorator PascalCase `@UiRoutes()`; property decorators all-lowercase `@uipage(config)` (future
   `@uiguard`, ...). `@uipage` replaces `@UiRoute` on fields; its config is today's `UiRouteConfig` (path, model,
   menu, page, views, operation, handlers, showMenu, children, loadComponent, ...).
3. **Folder:** everything of these decorators lives in `src/lib/engine/uidecorators/` (`constants.ts` keys,
   `decorators.ts`, `types.ts`, `readers.ts`, `index.ts`), mirroring ui-decorators' layout, because it will move into
   `@decaf-ts/ui-decorators` later: NO Angular imports inside that folder. The Angular side (turning configs into
   `Route`s, loaders, `provideDecafRoutes`) stays in the engine and only consumes the folder's readers.
4. **The field type is the page.** `categories!: DcfPageComponent;` / `reports!: ReportPage;` — read the field's
   `design:type`: an Angular component class → it is the route component (generate the loader from it); `Object`
   (type-only import) or absent → use `loadComponent` from the config if given, else the default lazy
   `DcfPageComponent`. `page` props are typed by that class (`Partial` of it).
5. **Properties reach the page through the router, not by reading the route in the page.** The parser maps the
   decorator config to route `data` keys named exactly like the page inputs (`withComponentInputBinding` binds them):
   `route` (absolute path, overridable by `page.route`), `modelName` (from `model` at the root OR inside `page`),
   `operation`, `modelId`, `handlers`, and every other `page` key (title, size, fullscreen, ...) except `page.model`
   (it becomes `modelName`; the page's `model` input holds the loaded record). `model` at the root or in `page`
   drives CRUD expansion at any level, with or without `children` — the library never restricts it.
6. **The page is dumb:** `DcfPageComponent` only receives inputs and passes them to its single
   `ngx-decaf-renderer`; the renderer/engine picks list vs form by operation. No reading `ActivatedRoute` data in the
   page, no mirror signals, no `pageOverrides` (already removed — keep it that way).

## What to build

1. `src/lib/engine/uidecorators/` with `@UiRoutes()`, `@uipage(config)`, keys, types and readers as above (plus a
   reader that returns, per field in declaration order, `{ prop, config, type }`).
2. Rename `src/lib/engine/uiroute-metadata.ts` → `src/lib/engine/metadata.ts`; keep only what the new design still
   needs (or nothing), COMMENTING OUT unused code instead of deleting it.
3. Switch the engine to the readers: `toAngularRoutes` / `provideDecafRoutes` accept a class decorated with
   `@UiRoutes` (`children` may also be such a class). The old `@UiRoute` path and any code that becomes unused:
   COMMENT IT OUT (with a one-line `// replaced by uidecorators/@uipage (2026-09-29)` note), do not delete.
   Update the TODO above `transformRoute` to what remains.
4. Migrate `src/app/shell/AppRoutes.ts` to `@UiRoutes` + `@uipage`, and FINISH the two pages:
   - **Categories**: default `DcfPageComponent` (field typed `DcfPageComponent`), `model: 'CategoryModel'`, the
     user's `page: { title: 'Opa!', size: 'small' }`, the menu entry. List, create, read, update, delete and the list
     row-click → READ must all work.
   - **Login**: `LoginForm` model with a fixed `operation: 'create'` (or the operation the existing login flow uses —
     read `src/app/pages/login/**`, `src/app/forms/LoginForm*`, `src/app/handlers/LoginHandler*` first), `showMenu:
     false`, rendered by the default page; the login submit must still work exactly as the current `LoginPage` does
     (handlers). If the default page cannot reproduce it, keep `LoginPage` via the field type and say why.
   Keep the other commented routes in `AppRoutes.ts` as they are.

## Hard limits

- Do not break anything that works: the old app (`src/app/app.*`), `CategoryPage` (`src/app/pages/categories/**`),
  model-builder, dashboard, renderer/engine contract. Never delete or rename a public export — comment it out only if
  it becomes unused inside the lib, and say so.
- Tests: do NOT edit or delete any existing spec. You MAY add a NEW spec only for `src/lib/engine/uidecorators/**`.
  List every existing spec that fails after your change (name + one-line cause) in the report — do not "fix" them.
- No seeds (`src/app/ram/seed.ts`), no git writes, no installs, no edits outside the repo. Write every file in English.
- Run every command in the foreground and wait for it; never background a task.

## Verification (foreground)

- `npx tsc -p tsconfig.lib.json --noEmit`, `npx tsc -p tsconfig.app.json --noEmit`, `npx ng lint lib`.
- `npx ng test app --watch=false` — record totals and the failing specs (not fixed).
- **Browser (mandatory):** a dev server may already run on http://localhost:4200 — reuse it (if not, start one; if the
  served bundle lacks your change, clear `.angular/cache` and restart it — L-083). Use the installed Playwright
  (`node_modules/.bin/playwright`, L-095). Check, with a MutationObserver on `[role=status]` for toasts: `/Categories`
  list renders rows; row click opens READ; create a category (redirect + toast + row in list); update it (form hydrated,
  toast, list refreshed); delete it (complete the confirmation, row gone); `/login` renders the login form without
  menu/header and a submit behaves like the current login. Screenshots `routes-part3-*.png` at repo root. Report
  console errors (ignore `<ion-refresher> must be used inside ion-content`).

## Worktree (if you run in one)

If your session runs in a git worktree instead of `/home/demerson/development/saaskit/angular`, after every gate passes
and before your final summary: copy every file you created/changed (and the report) to the same path under the main
checkout (only your task's files), confirm each with `diff -u --strip-trailing-cr`, then
`cd /home/demerson/development/saaskit/angular && git worktree remove --force <worktree-path>`. Run the browser checks
against the main checkout.

## Report (mandatory)

Write `/home/demerson/development/saaskit/angular/REPORT-route-decorators.md` for the user (English): how
ui-decorators records/reads decoration and how `@UiRoutes`/`@uipage` mirror it (with the exact keys), why decorators
accumulate this way (how a future `@uiguard` plugs in), how the field type selects the page and the lazy-load
trade-off (type import = eager; `import type` + `loadComponent` = lazy), how the properties reach the page, what was
commented out and why, the Login and Categories results (browser checks with screenshots), tsc/lint/test totals, the
list of failing specs with causes, and every `DECISION FLAGGED FOR REVIEW: <decided> vs <alternative> — <reasoning>`.
Finish the run only after the report file is written.
