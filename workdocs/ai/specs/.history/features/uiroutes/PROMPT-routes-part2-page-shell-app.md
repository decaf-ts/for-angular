Respond in caveman mode (full) for all your own output. Write every file (code, comments, docs, report) in English.

# Task — uiroutes part 2: agnostic page, parallel shell app, list row-click, i18n titles

**Batch: 1 of 4.** Do ONLY the current batch (plus the baseline run on batch 1), gate it, append its section to the
report, give the chat summary and STOP. Each run is capped at ~10 minutes; the next batch arrives in a follow-up
message in this same session.

Repo: /home/demerson/development/saaskit/angular (Angular 21 + Ionic library in `src/lib`, demo app in `src/app`).
Read first: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/LESSONS.md` (apply Confirmed entries),
`.specs/features/uiroutes/analysis-uiroutes-2026-09-28.md` (§3 items 14–18 are this task),
`.specs/features/uiroutes/report-routes-part1-decorator-provider.md`, `.specs/features/shell/analysis-shell.md`,
`.specs/features/shell/report-shell-part2-model-directive-base.md`. Reference app (read-only, never modify):
`/home/demerson/development/pdm/decaf/decaf-ts/web-page` (`src/app/app.routes.ts`, `src/app/structure/WebApp.ts`,
`src/app/components/web-app-layout/`, `src/app/components/site-page/`). Upstream (read-only):
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular`.

Skills (mandatory, invoke via the Skill tool; if one does not resolve, read `workdocs/ai/skills/<name>/SKILL.md` and say
so): `decaf-angular-renderer` (renderer contract D1–D4 — before touching any renderer input or page template),
`decaf-angular-pages` (page component, page directive, route/menu wiring), `decaf-angular-component` (theme.ts,
README.md, spec contract), `decaf-angular-testing` (validation chain). Also search your own catalog (angular, typescript).

## HARD RULE — do not break anything that works

Everything below is ADDITIVE. The current app (`src/app/app.component.*`, `src/app/app.routes.ts`,
`src/app/app.config.ts`), its pages (Category CRUD, login, model, model-builder, dashboard), the engine/renderer
contract, `DcfShellComponent` and `@UiRoute`/`provideDecafRoutes` behavior already covered by
`src/lib/engine/routes.spec.ts` must keep working exactly as today. Never edit an existing passing spec to make it pass;
never delete or rename a public export; never change an existing default. Baseline: run the full suite FIRST
(`npx ng test app --watch=false`, expected 1325/1325) and record it; the final full run must have no new failure.
If a change would alter existing behavior, do not make it — record it in the report.

## What to build (four batches, in order; finish and gate each before the next)

### Batch 1 — route transformation additions (`src/lib/engine/helpers.ts` `toAngularRoutes`, additive)

User decisions (do not re-open):
- (a) `children` may be a class decorated with `@UiRoute` fields, not only an array — read it with `recordedUiRoutes`.
- (b) `children` are just another route level (a nested menu level) with the SAME rules: any child — and the
  parent itself — may declare a `model` and expand as CRUD. The library never restricts it; the consumer decides
  (no `model`, or a fixed `operation`, when they do not want CRUD).
- (c) Record mode: `model` + `operation: 'read'` + a fixed `modelId` (or a `:modelId` segment in `path`) renders one
  record as a page (web-page style); stays a single route.
- (d) `showMenu` stays as implemented (route `data.showMenu`, read by `NgxMenuService.visible()`);
  `showHeader` independently controls the shell header through `NgxMenuService.headerVisible()`.
New cases in `routes.spec.ts` for (a)–(c), including a CRUD route nested in `children` with its menu; every existing case unchanged and green.

### Batch 2 — agnostic default page (lib)

- `DcfPageComponent` in `src/lib/components/page/` (component skill format: theme.ts, README.md, spec): the default page
  every generated route lazy-loads (`provideDecafRoutes(..., { pageComponent: () => import(...) })`). It renders its
  content through a single `ngx-decaf-renderer`, per the renderer contract.
- It reads its configuration from the route `data` keys produced by the transformation: `modelName`, `component`,
  `renderers`, `listProps`, `formProps`, `operation`, `modelId` (record mode). Precedence: page override (inputs) >
  route data > defaults. Put the data-reading in `DcfPageDirective` (`src/lib/directives/page.directive.ts`) ONLY as an
  additive path that activates when route data is present; today's pages that pin their model (Category via
  `data.modelName`) must behave exactly as now. Reuse the directive chain (L-073: no page-local mirror signals).
- Declare renderable components through `providers` per the project Decision (no imperative engine registration).
- Spec: data → inputs mapping, precedence, list vs form selection by operation, record mode.

### Batch 3 — parallel app using the shell (all new files in `src/app/shell/`)

- `src/app/shell/app.component.ts|html|scss` — `<ion-app><ion-router-outlet /></ion-app>` only.
- `src/app/shell/app.routes.ts` — class `AppRoutes` with `@UiRoute` fields reproducing EVERY route of today's
  `src/app/app.routes.ts` (same paths, redirects, guards, menu entries, route data), under ONE layout parent route whose
  component is `DcfShellComponent` (`children` = the app routes; `showMenu: false` hides the menu and
  `showHeader: false` independently hides the header). Existing page components are reused (`src/app/pages/**`, `src/app/models/**`) — do not copy or edit
  them. Routes that today use the Category-style page keep their page; new model-driven routes may use the default
  `DcfPageComponent`.
- `src/app/shell/app.config.ts` — copy of today's `src/app/app.config.ts` (keep every provider, including
  `provideDecafPageTransition()`), replacing `provideRouter(routes, ...)` with `provideDecafRoutes(AppRoutes, {...})`.
  Never call `provideRouter` alongside it.
- `src/main.ts` — switch ONLY its two imports to `./app/shell/app.component` and `./app/shell/app.config`. This is the
  only edit allowed outside `src/app/shell/`; the user reverts it by hand to go back. Do not touch `src/app/app.*`.
- Specs next to the new files: every today's path resolves, the shell is the layout, login has no menu.

### Batch 4 — two known defects (parity with upstream, minimal diffs)

- List row-body click: `src/lib/components/list/list-item/list-item.component.html:14` sends the click to
  `operations()[0]` (= create). Upstream opens READ only when allowed:
  `operations?.includes(OperationKeys.READ) ? handleAction($event, READ, component) : ''`. Port that behavior
  (L-082: remove the local divergence). Add/adjust a spec case for it.
- Page titles render raw i18n keys (e.g. `Category.title`). Find why (missing key in the i18n JSON, wrong key built by the
  page/directive, or translation not resolved) by comparing with upstream, and fix the cause with the smallest change.
  Say in the report which it was.

## Scope — hard limits

- May write: `src/lib/engine/helpers.ts` (additive), `src/lib/engine/routes.spec.ts` (new cases only),
  `src/lib/engine/types.ts` (additive), `src/lib/components/page/**` (new), `src/lib/directives/page.directive.ts` and
  its spec (additive), `src/lib/components/index.ts` (export lines), `src/lib/components/list/list-item/**`,
  i18n JSON files (add missing keys only), `src/app/shell/**` (new), `src/main.ts` (two imports only), and the report.
- Forbidden: `src/app/app.component.*`, `src/app/app.routes.ts`, `src/app/app.config.ts`, `src/app/pages/**`,
  `src/app/models/**`, `src/app/ram/seed.ts` (never add seeds), `src/lib/components/structure/shell/**`,
  `src/lib/components/renderer/**`, `src/lib/engine/NgxRenderingEngine.ts`, `ion-content`/`ion-refresher` placement
  (the user fixes it), `.specs/**` other than the report, skills, git commit/push or any git write, npm install /
  dependency changes, edits outside the repo. Leave changes uncommitted.
- Run every command in the foreground and wait for it; never background a task.
- If something outside scope is required, do not do it — record it in the report.

## Verification (foreground; report results)

- Per batch: the specs it touches (`npx ng test app --watch=false --include='**/<name>.spec.ts'` — exact spec globs,
  never folder globs).
- End: full suite (`npx ng test app --watch=false`) — no new failure vs the baseline; `npx ng lint lib`;
  `npx tsc -p tsconfig.lib.json --noEmit`; `npx tsc -p tsconfig.app.json --noEmit`; `npx ng build app` succeeds with the
  new entry point.
- Browser smoke if a browser tool is available (L-095: check the installed Playwright before installing anything):
  serve the app, open `/`, a Category list, a Category record, and login; screenshots `routes-part2-*.png` at repo root.
- `git status --short` — proves only allowed files changed.

## Worktree (if you run in one)

If your session runs in a git worktree instead of `/home/demerson/development/saaskit/angular` itself, finish with these
steps, after every gate passes and before your final summary:

1. Copy every file you created or changed (and your report file) from the worktree to the same path under
   `/home/demerson/development/saaskit/angular`. Copy only your task's files; never overwrite anything else there.
2. Confirm each copy with `diff -u --strip-trailing-cr <worktree-file> <repo-file>` (no output).
3. Discard the worktree: `cd /home/demerson/development/saaskit/angular && git worktree remove --force <worktree-path>`.
4. In the final summary, list the files landed and confirm the worktree was removed.

## Completion gate

Write `.specs/features/uiroutes/report-routes-part2-page-shell-app.md` and end with a chat summary (under 30 lines):
files created/changed per batch and how, baseline vs final test counts, lint/tsc/build/browser results, the i18n root
cause, flagged decisions, anything needing the user's attention. Mandatory, unconditional step: collect your own token
usage and cost and include it (if your tools expose no counter, say so explicitly). If you stop before finishing, say
exactly which batch and step you stopped at.

## Decision gate

On any ambiguity, do not resolve it silently. Make the best-reasoned call, apply it so the work is not blocked, and flag
it exactly as: `DECISION FLAGGED FOR REVIEW: <what was decided> vs <the alternative> — <reasoning>`
