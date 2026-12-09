---
generated_at: 2026-09-29T18:00:00Z
author: claude/haiku-4.5
session: claude-code-session-29-09-2026
goal: "review part 3/4 decisions, close views→page gap, page schematic, shell/app migration"
---

# Handoff — Route Decorators & Page Wiring

## Goal of next session

Review route-decorator decisions flagged in `REPORT-route-decorators.md` §10 and "Part 4" (shared REFLECT constant, LoginPage model registration, explicit generics); close the views→renderers/listProps/formProps consumption gap in the default page; update the page schematic; complete shell/app migration steps (AppRoutes class, provideDecafRoutes wiring, ion-app layout).

## State of play

**Git context:**
- Branch: `refs#1_routeDecoration` (pushed; current work UNCOMMITTED on top — user commits).
- Previous branch: `refs#1_newEngine`.

**Done (green gates: tsc lib/app/spec, ng lint, 1345/1345 tests, storybook:build, browser CRUD + Login):**

- **Route decorators** — class `@UiRoutes()` + property `@uipage<PageComponent>(config)` in `src/lib/engine/uidecorators/` (no Angular imports, mirrors `@decaf-ts/ui-decorators` structure). Parser: `transformRoute` in `src/lib/engine/helpers.ts` (model at root or `page` → CRUD at any level, `page` keys → route data, `page.model` → `modelName` input). Old `@UiRoute` Map-registry commented in `src/lib/engine/metadata.ts`.
- **DcfPageComponent** — input-only, passes to one `ngx-decaf-renderer`; `page*`/`pageOverrides` layer removed; `basePath` → `route` input. `src/app/shell/AppRoutes.ts` with Login + Categories routes (others commented); `src/main.ts` → AppComponent renders `<ngx-decaf-shell>`.
- **Shell part 2** — `DcfShellComponent extends DcfModelDirective`; header+imenu hidden when `showMenu: false`. Screenshots `routes-part3-*.png` at repo root.
- **Githooks** — `.githooks/` adapted (pre-push runs test:all); pre-push DISABLED (renamed `.githooks/pre-push.disabled`; was hanging). `.githooks/.stream-probe-bin/` (codex probe) can be deleted.
- **Runner references** — cleaned: one verified pattern per tool (`claudez`, `agy`, `codex`); all delegated calls disable hooks.
- **Skill docs** — components via `providers` directly (no CPTKN), CommonModule imports, decorator naming (PascalCase class, lowercase property).
- **Analyses** — `.specs/features/uiroutes/analysis-uiroutes-2026-09-28.md` §5 (current state) and `.specs/features/shell/analysis-shell.md` Log updated.

**Open work (next steps):**

1. **User review REPORT-route-decorators.md §10 flags:** shared `REFLECT = 'ui'`; Login lost LoginPage card/logo; `model: LoginForm` constructor needed; explicit generic `@uipage<DcfPageComponent>`.
2. **Views→page gap:** `views`/`renderers`/`listProps`/`formProps` are generated but not consumed by the default page.
3. **TODO above transformRoute:** route carries only a reference; page should resolve full config from metadata instead of copied `data`.
4. **Page schematic** (`tools/src/schemas/page`) not updated to new decorators.
5. **AppRoutes migration:** remaining routes (dashboard, builders, not-found) commented; old `src/app/app.*` still intact — user overwrites after validation.
6. **Ion-content:** `<ion-refresher>` must be inside `ion-content` — user fixes.

## Skills to use

- `decaf-angular-pages` — wiring page inputs to route data, resolveListMetadata/formMetadata.
- `decaf-angular-renderer` — precedence, slots contract D1–D4.
- `decaf-angular-component` — shell/page theme.ts, README.
- `decaf-angular-testing` — validation chain.
- `spec-lean` — if formalizing page or schematic work.

## Artifacts

- [REPORT-route-decorators.md](file:///home/demerson/development/saaskit/angular/REPORT-route-decorators.md) (§10 flags, Part 4 decisions)
- [analysis-uiroutes-2026-09-28.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/specs/features/uiroutes/analysis-uiroutes-2026-09-28.md) (§5 current state)
- [analysis-shell.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/specs/features/shell/analysis-shell.md) (Log)
- Route decorator code: `src/lib/engine/uidecorators/`, `src/lib/engine/helpers.ts` `transformRoute`
- App code: `src/app/shell/AppRoutes.ts`, `src/app/shell/app.routes.spec.ts`, `src/main.ts`
- Page: `src/lib/components/page/`, `src/app/models/LoginFormModel.ts`
- Shell: `src/lib/components/structure/shell/`
- Reference: `/home/demerson/development/pdm/decaf/decaf-ts/web-page` (layout/agnostic page)
- Upstream: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, `/home/demerson/development/pdm/decaf/decaf-ts/ui-decorators` (read-only)

**How to work with this user:** answer questions without acting; never touch code/tests unless asked; clickable file:// links on file names; keep helper subagents open (reuse via SendMessage, never respawn); terse Portuguese in chat; read upstream/ui-decorators before designing; no restrictions user did not ask for.

---

_Inspired by Matt Pocock's handoff (MIT). See README for full credit._
