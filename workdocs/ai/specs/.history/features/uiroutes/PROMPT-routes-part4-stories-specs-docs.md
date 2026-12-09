Respond in caveman mode (full) for all your own output. Write every file in English.

# Task — uiroutes part 4: stories, specs and documentation with zero errors

Repo: /home/demerson/development/saaskit/angular, branch `refs#1_routeDecoration` (stay on it; no git writes).
Read first: `AGENTS.md`, `workdocs/ai/project/instructions.md` (Decisions), `workdocs/ai/LESSONS.md` (Confirmed),
`REPORT-route-decorators.md` (repo root — what part 3 changed and which specs it left failing),
`.specs/features/uiroutes/analysis-uiroutes-2026-09-28.md`.

Skills (invoke via the Skill tool; if one does not resolve, read `workdocs/ai/skills/<name>/SKILL.md`):
`decaf-angular-testing` (validation chain), `decaf-angular-storybook`, `decaf-angular-component` (README + theme
contract spec), `decaf-angular-pages`, `decaf-angular-renderer`.

## Goal

The user wants EVERY story, spec and doc of the route/page/shell work error-free, and whatever is missing created.
The production code from part 3 is the source of truth: adapt specs/stories/docs to it; do NOT change production code
to make a test pass. If a spec exposes a real production bug, do not fix it — record it in the report.

1. **Specs:** make the full suite green. Update specs that fail because of the intended part-3 changes (the removed
   `pageOverrides`/`page*` layer, `route` replacing `basePath`, `@UiRoutes`/`@uipage` replacing `@UiRoute`, the
   default page loader, `page.model` → `modelName`). Never weaken an assertion to hide a real regression. Create the
   missing specs: `src/lib/engine/uidecorators/**` (decorator recording, accumulation of several property decorators on
   one field, readers, `design:type` page selection), `src/lib/components/page/**` (inputs → renderer, list vs form by
   operation, theme contract), `src/app/shell/**` (AppRoutes → routes shape), `NgxMenuService.visible()`.
2. **Stories:** `npm run storybook:build` must succeed with no errors. Fix broken stories and create the missing ones:
   `DcfPageComponent`, `DcfShellComponent` (if missing or broken), and any other component touched in parts 1–3
   without a story.
3. **Docs:** every touched component folder has an up-to-date LLM-facing `README.md` (component skill format):
   `src/lib/components/page/`, `src/lib/components/structure/shell/`, `src/lib/components/list/list-item/` (row click
   → READ), and a `README.md` in `src/lib/engine/uidecorators/` (what `@UiRoutes`/`@uipage` do, the metadata keys, how a
   new decorator plugs in). JSDoc on every new/changed exported symbol. Update `workdocs/ai/skills/decaf-angular-pages`
   and `decaf-angular-renderer` where they describe routing/page wiring that changed.

## Known starting state (from part 3 report §9)

- `src/lib/engine/routes.spec.ts` does not compile: it imports `UiRoute`/`recordedUiRoutes`, now commented out —
  migrate it to `@UiRoutes`/`@uipage` (keep every behavioral case; the user's rules for `children`/CRUD are in the
  analysis and part-3 report).
- `src/lib/directives/page.directive.spec.ts` does not compile: it uses the removed `page*`/`pageOverrides` layer —
  rewrite those cases against the input-driven page (inputs → globals/renderer).
- `src/app/shell/app.routes.spec.ts` asserts a shell layout route and dashboard/model-builder routes that `AppRoutes`
  no longer has (the shell is rendered by `AppComponent`) — align it to the current `AppRoutes`.
- These two compile errors block the whole `ng test app` run; fix them first.
- `src/lib/components/page/README.md` still describes the removed `pageOverrides`/route-data reading — rewrite it.

## Hard limits

- Do not change production behavior (`src/lib/**` non-spec, `src/app/**` non-spec). Allowed non-spec edits: JSDoc /
  comments / README / story files / skill docs.
- No seeds, no git writes, no installs, no edits outside the repo. Run every command in the foreground.

## Verification (foreground; all must pass)

`npx tsc -p tsconfig.lib.json --noEmit`, `npx tsc -p tsconfig.app.json --noEmit`, `npx tsc -p tsconfig.spec.json
--noEmit`, `npx ng lint lib`, `npx ng test app --watch=false` (0 failures), `npm run storybook:build` (0 errors).

## Worktree (if you run in one)

If your session runs in a git worktree instead of `/home/demerson/development/saaskit/angular`, after every gate passes
and before your final summary: copy every file you created/changed (and the report) to the same path under the main
checkout (only your task's files), confirm each with `diff -u --strip-trailing-cr`, then
`cd /home/demerson/development/saaskit/angular && git worktree remove --force <worktree-path>`.

## Report

Append a `## Part 4 — stories, specs, docs` section to `REPORT-route-decorators.md`: specs updated (file + why) and
created, stories fixed/created, READMEs/skills updated, every gate's final result, production bugs found (not fixed),
token usage (say if unavailable), and every `DECISION FLAGGED FOR REVIEW: <decided> vs <alternative> — <reasoning>`.
