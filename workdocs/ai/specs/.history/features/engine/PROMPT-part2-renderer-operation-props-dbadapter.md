Respond in caveman mode (terse, full technical substance) in your own output and in the final report.

# Task — part 2: renderer operation-from-globals + single props precedence + `provideDecafDbAdapter` providers

You did part 1 (`.specs/features/engine/report-part1-page-state-cleanup-single-renderer.md`). This continues on the
same uncommitted tree. Part 1 was validated live (create/update/read/delete/back-forward all pass).

Read first: `.specs/features/engine/analisys.md` **§2 (decisions D1–D4) and §3 (part 2
scope)** — that is the behavior contract. Detail/ground truth if needed:
`workdocs/ai/analisys/renderer-contract-part2-analysis-2026-09-28.md`. Re-apply `workdocs/ai/LESSONS.md` Confirmed
entries. Skills: `decaf-angular-component`, `decaf-angular-renderer`, `decaf-angular-testing` (mandatory
validation chain); fall back to `workdocs/ai/skills/<name>/SKILL.md` if the Skill tool cannot resolve one and say so.

## Goal

1. **D2 — operation from globals.** In `DcfRendererComponent.renderTree`
   (`src/lib/components/renderer/renderer.component.ts`) resolve
   `operation = sources.operation ?? globals.operation` **before** choosing the source, and use it for the
   `useComponentSource` decision and the request. Explicit `[operation]` wins. (The engine's `renderRequest`
   already falls back to `request.globals.operation`; the renderer's source choice does not.)
2. **D3 — one props precedence.** Normalize `context = { ...globals, ...props }` once. Component sources get it as
   root props (today's merge, unchanged); model sources get it as the request `globals` — for **every** model
   source, including a lone `model` (today a lone `model` drops `props`). Remove the part-1 special case that merged
   props only when `component` was also present. Resulting precedence everywhere: decorator props < globals < props.
3. **D4 stays**: `ignoreOperation` never influences the component-vs-model choice.
4. `src/app/pages/alfred/category.page.html`: drop `[operation]="currentOperation()"` — the page's `globals()`
   already carries `operation` on CRUD views and none on the list.
5. **`provideDecafDbAdapter` → `EnvironmentProviders`** (`src/lib/engine/providers.ts`): wrap the token provider and
   the environment initializer in `makeEnvironmentProviders([...])`, change the return type, keep the call-time
   adapter instantiation and the "already registered" reuse untouched. Update every caller: drop the `...` spread
   in `src/app/app.config.ts`, and grep `provideDecafDbAdapter` for Storybook config / specs / stories. Add a JSDoc
   note that this diverges from upstream (which returns an array).
6. Renderer `README.md` (component folder) and renderer spec updated to the new contract (component skill rule).
   Do NOT edit the `decaf-angular-renderer` skill — the orchestrator consolidates it.

Required new renderer spec cases (at least):
- dual source, operation only in `globals` → model branch (`@uimodel` root, operation delivered);
- dual source, `globals` without operation → component branch;
- explicit `[operation]` beats a different `globals.operation`;
- lone `model` receives `props` at the model root, and props beat globals on the same key;
- existing single-source cases stay green (lone component always wins; definition branch untouched).

## Non-regression (must hold — verify, don't assume)

Current usages that must behave exactly as before: model-builder, builder-dashboard, login, model.page
(`model` + explicit `[operation]`, no props), modal with model (`model` + `globals`), modal with tag and list items
(`component` + `props`), layout (`definition`). Grep `<ngx-decaf-renderer` in `src` and confirm none changes branch.

## Scope

- May edit: `src/lib/components/renderer/**`, `src/lib/engine/providers.ts` (+ its spec),
  `src/app/pages/alfred/category.page.html` (+ its spec if needed), `src/app/app.config.ts` (only the
  `provideDecafDbAdapter` spread), Storybook config/stories/specs that call `provideDecafDbAdapter` or reference the
  changed renderer behavior.
- Forbidden: anything under the routes work (`src/lib/uiroutes/**`, `.specs/features/uiroutes/**` — owned by a separate
  task), `NgxRenderingEngine.ts` (not needed), directives, other components, the `ion-content` /
  i18n-title findings, skills, git commit/push or any git write, npm install / dependency changes, seed data,
  edits outside the repo. Leave changes uncommitted.
- `src/app/app.config.ts` has a pre-existing unexplained change (`provideDecafPageTransition()`): do not touch or
  revert it; only remove the spread.
- Decision gate: on ambiguity make the best call, apply it, and write
  `DECISION FLAGGED FOR REVIEW: <decided> vs <alternative> — <reasoning>` in the report.

## Verification (foreground; report results)

- `npx ng test app --watch=false` full suite green; name any pre-existing failure explicitly.
- `npx ng lint lib`, `npx tsc -p tsconfig.lib.json --noEmit`, `npx tsc -p tsconfig.app.json --noEmit` — no new errors.
- Live CRUD on `/Categories` (L-079, playwright-cli): list, create (toast + redirect + row), update (hydrated, hard
  reload keeps values, toast + redirect), read, delete (the trash opens `/Categories/delete/:id`; click its
  **Delete** button, then toast + redirect + row gone), back/forward. Before testing confirm the served bundle has
  the new code (L-046/L-083). **Before the CRUD run, clear the browser storage for the app origin**
  (`localStorage.clear()` + `sessionStorage.clear()`, or playwright-cli `localstorage-clear` /
  `sessionstorage-clear`) and reload, so the `SessionRamAdapter` re-seeds from a clean state — stale snapshots
  (e.g. old `$date` objects) break UPDATE. Screenshots `part2-*.png` at repo root; delete any test record you create.

## Final report

Write `.specs/features/engine/report-part2-renderer-operation-props-dbadapter.md` and answer in chat (under 40
lines): files changed and how, test/lint/tsc/live results, the non-regression table (usage → branch before/after),
flagged decisions, difficulties, anything needing the user's attention. Run every gate in foreground; never end
your turn waiting on a background job.
