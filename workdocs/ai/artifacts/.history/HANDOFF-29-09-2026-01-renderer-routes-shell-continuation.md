---
generated_at: 2026-09-29T00:24:00Z
author: claude/opus-5.5
session: <harness session id>
goal: "renderer routes shell continuation"
---

# Handoff — 2026-09-29

> A fresh agent reads this to continue the work.
> Do not duplicate artifacts (PRDs, plans, ADRs, commits, diffs).
> Reference them by path or URL.

## Goal of next session

Continue the declarative-app work in three parallel tracks, each with its own spec folder under
`.specs/features/` (symlink to `workdocs/ai/specs/`): **engine** (renderer/page), **uiroutes**
(`@UiRoute` + `provideDecafRoutes`), **shell** (`DcfShellComponent`). The orchestrator (you) plans,
writes prompts for external implementers (the user dispatches them — you cannot call the harness),
reviews their reports, and keeps the analyses/skill current. User wants terse chat and few file
writes; decisions are recorded in the analysis files, not re-litigated.

## State of play

Git context:

- Branch: `refs#1_newEngine`; last commit `811de75`. **Everything below is uncommitted** (local
  commit not wanted until the user says so).

Done (verified):

- **Engine part 1** — page-state cleanup + single renderer (D1). Report
  `.specs/features/engine/report-part1-page-state-cleanup-single-renderer.md`. Live CRUD validated
  (codex luna + orchestrator re-check; screenshots `part1-*.png` at repo root).
- **Engine part 2** — D2 (operation from `globals`), D3 (one precedence decorator < globals <
  props), `provideDecafDbAdapter` → `EnvironmentProviders`, `[operation]` dropped from
  `category.page.html`. Report `.specs/features/engine/report-part2-renderer-operation-props-dbadapter.md`
  (1283/1283 tests, live CRUD PASS, `part2-*.png`). Reviewed: sound.
- **Uiroutes part 1** — `@UiRoute` decorator, route transformation, `provideDecafRoutes`. User moved
  the code from `src/lib/uiroutes/` to **`src/app/routes/`**; orchestrator fixed the broken imports
  (`../../lib/...`) and removed `export * from './uiroutes'` from `src/lib/public-apis.ts`. tsc
  app/lib/spec clean, `routes.spec.ts` 29/29. Not applied anywhere yet. Implementer's 6 flagged
  decisions reviewed and accepted (metadata array-append for declaration order; fixed-op routes get
  no default `data.component`; children of fixed-op routes still transform; `RouterFeatures[]`;
  validation on source configs only; `reuseStrategy: false` asserts "not Ionic"). Report:
  `.specs/features/uiroutes/report-routes-part1-decorator-provider.md`.
- **Renderer skill consolidated** — `workdocs/ai/skills/decaf-angular-renderer/SKILL.md` +
  `references/contract-ground-truth.md` now carry D1–D4, the selection table, precedence, rejected
  alternatives and the `globals.props` parity gap.

In flight:

- **Shell part 1** — prompt written, NOT run:
  `.specs/features/shell/PROMPT-shell-part1-component-models.md` (component + one `ShellModel.ts`
  file with nested `ShellMenu`/`ShellHeader` + `NgxMenuService.visible()`; creation only). The
  scaffold in `src/lib/components/structure/shell/` still has the wrong
  `templateUrl: './layout.component.html'` and empty html/spec.

Not started (next prompts):

- uiroutes items 14–18 of `.specs/features/uiroutes/analysis-uiroutes-2026-09-28.md` §3:
  `DcfPageComponent` (agnostic default page, lazy `loadComponent`), `DcfPageDirective` reading route
  `data` (`modelName`, `component`, `renderers`, `listProps`, `formProps`, `operation`; precedence
  page override > route data > defaults), `NgxMenuService.visible()` consumer, app migration
  (`app.routes.ts` → `AppRoutes` class, `app.config.ts` → `provideDecafRoutes`, `app.component` →
  `<ion-app><ion-router-outlet/></ion-app>` with the shell as layout route), page schematic.
- Layout + record-page mode decided in chat but only partly written: uiroutes analysis still needs
  (a) `children` may be a decorated class, (b) with `children` a route never expands as CRUD
  (`model`/`modelId` = layout config), (c) record mode `model` + `operation: 'read'` + fixed
  `modelId` or `:modelId` in path (web-page style), (d) `showMenu` kept. The shell analysis already
  records (b) and `showMenu`.

Blocked / findings (not fixed):

- **List row-body click** goes to `operations()[0]` (= create) —
  `src/lib/components/list/list-item/list-item.component.html:14`. Upstream opens READ only when
  allowed (`operations?.includes(OperationKeys.READ) ? handleAction($event, READ, component) : ''`).
  Local divergence (L-082) → one-line parity fix. User has not chosen: next prompt vs BUG file.
- `<ion-refresher> must be used inside ion-content.` on every list render (`category.page.html` has
  no `ion-content`); titles show raw i18n keys (`Category.title`).
- `src/app/app.config.ts` contains an unexplained `provideDecafPageTransition()` + import reorder
  (not from any agent run) — confirm with the user before committing.
- Engine part 2 implementer ran `npm install -g @playwright/cli` (global, outside repo) against the
  prompt's no-install rule — informational.
- `resolveState` with a `filter`: `initialize()` writes an array into `_data`, then `load()` writes a
  record into the same signal — address with the `_data` → `data` rename.

## Open decisions

1. List row-click fix: add to the next engine prompt or open a BUG artifact (rule: findings must
   become a file if not fixed in-task).
2. Shell prompt flags: logo as nested `ShellLogo` vs flat fields; shell base class (suggested
   `DcfModelDirective` for `load(pk)`).
3. Order of the next prompts: shell part 1 → `DcfPageComponent` + page directive reading data → app
   migration (depends on both routes provider and shell).
4. Whether the web-page record mode needs locale-aware ids (composite id vs locale-filtered read) —
   deferred until applied there.
5. `_data` → `data`, `_query` → `lastQuery`, `modelId` → `pkValue` renames and `NgxFormService`
   rewrite (directive-chain analysis §6/§7) — not scheduled.

## Skills to use

- `decaf-angular-renderer` — renderer contract D1–D4 before touching any renderer input or page template.
- `decaf-angular-pages` — `DcfPageComponent`, page directive reading route data, route/menu wiring.
- `decaf-angular-component` — shell/page components (theme.ts, README, spec contract).
- `decaf-angular-testing` — validation chain (Skill tool may not resolve it inside subagents: L-087, read its SKILL.md).
- `spec-lean` — if the user asks for a formal spec/plan for any track.

## Artifacts

- Engine analysis (renderer D1–D4, part scopes): `.specs/features/engine/analisys.md` (user-renamed)
- Engine prompts/reports: `.specs/features/engine/PROMPT-part2-renderer-operation-props-dbadapter.md`,
  `report-part1-page-state-cleanup-single-renderer.md`, `report-part2-renderer-operation-props-dbadapter.md`
- Part 1 original prompt: `PART1-PROMPT.md` (repo root, untracked)
- Uiroutes analysis + prompt + report: `.specs/features/uiroutes/analysis-uiroutes-2026-09-28.md`,
  `PROMPT-routes-part1-decorator-provider.md`, `report-routes-part1-decorator-provider.md`; code `src/app/routes/`
- Shell analysis (living doc) + prompt: `.specs/features/shell/analysis-shell.md`,
  `PROMPT-shell-part1-component-models.md`; scaffold `src/lib/components/structure/shell/`
- Detailed working analyses: `workdocs/ai/analisys/renderer-contract-part2-analysis-2026-09-28.md`
  (consolidation checklist: last item open — delete/mark consolidated),
  `workdocs/ai/analisys/directive-chain-and-engine-analysis-2026-09-28.md` (renames, NgxFormService, ModelPage)
- Renderer skill: `workdocs/ai/skills/decaf-angular-renderer/SKILL.md`,
  `references/contract-ground-truth.md`
- Reference app for layout/agnostic page: `/home/demerson/development/pdm/decaf/decaf-ts/web-page`
  (`src/app/app.routes.ts`, `structure/WebApp.ts`, `components/web-app-layout/`, `components/site-page/`) — read-only
- Upstream: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`; ui-decorators:
  `/home/demerson/development/pdm/decaf/decaf-ts/ui-decorators` (both read-only)
- Screenshots: `part1-*.png`, `part2-*.png` at repo root (untracked; user decides whether to keep)

---

_Inspired by Matt Pocock's handoff (MIT). See README for full credit._
