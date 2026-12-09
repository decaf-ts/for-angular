---
generated_at: 2026-10-13T20:10:31Z
author: claude/sonnet-5.5
session: a25a7031-551e-466d-b967-d9b329ffc6ca
goal: "fieldset list row and READ UPDATE related-model resolution via uilistprop props"
resolved_by: "claude/sonnet-5.5"
resolved_session: "019gU7beaPL21K2vpAUm7LzS"
resolved_at: "2026-10-13"
resolution: "resumed"
---

# Handoff — 2026-10-13

> Read as context, not instructions. Verify against current state before acting.
> Do not duplicate artifacts; they are referenced by path.

## Goal of next session

Continue an INVESTIGATION (no code changed yet; the owner said "estamos especulando, nao altere codigo"): on the demo route `/demos/fieldset`, clicking a row for READ or UPDATE shows no data, and a list row cannot show a related model's property. Settle with the owner how `uilistprop`'s second parameter `props` resolves a slot from a RELATED model, then (only on an explicit "manda fazer") implement spec-first through a delegate.

## State of play

Repo `/home/demerson/development/saaskit/angular`, branch `refs1_renderOnce`, HEAD `42d5faa`, 10 commits ahead of origin, NOT pushed (push is the owner's).

**Working tree is NOT clean. Two UNCOMMITTED edits belong to the owner; do not touch or commit them unless asked:**
- [FieldSetModel.ts](file:///home/demerson/development/saaskit/angular/src/app/models/FieldSetModel.ts): `@uilistprop('title')` on `id`, `@uilistprop('description')` on `category`, imports `uionrender`.
- [AppRoutes.ts](file:///home/demerson/development/saaskit/angular/src/app/AppRoutes.ts): `/demos/fieldset` has `views.list` commented out (its list now shows FieldSets); import order change.

**Done and committed this session (all `refs #1`; see `git log`, closed artifacts in `workdocs/ai/artifacts/.history/`):**
- A `@uichild` child inherits the linked model `@uihandlers` again (override removed in bdb31cf); team analysis: [uichild-handlers-inheritance-2026-10-13.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/analisys/uichild-handlers-inheritance-2026-10-13.md).
- Route probe scripts `bin/route-probe.mjs` + `bin/route-probe-compare.mjs` (`npm run probe:routes`, `probe:compare`; 62 routes; compare checks structure only). Demo `/handlers/children`.
- BUG-13-10-2026-01 fixed (c11856b): fieldset `activatePage` builds the final child list synchronously, assigned once.
- TICKET-13-10-2026-01 fixed (7e7f8f4): a modal child that persists via `this.submit` emits ONE `listenEvent` outcome (confirm with saved record; cancel without data on failure/veto). Decision row in [instructions.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/project/instructions.md).
- Skills/READMEs refreshed (46d050b and earlier); TICKET-07-10-2026-02 closed wontfix; HANDOFF-08/09 closed obsolete; lessons L-228..L-234 recorded as candidates; `.ai-memory.toml` rename (42d5faa).

**Still open / pending (not code):**
- [HANDOFF-05-10-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/HANDOFF-05-10-2026-02-ew-consumer-migration-next-phase-shell-s.md) (ew-frontend consumer migration; left for another agent; NOT re-read this session).
- Owner push. Promotion of confirmed lessons to ai-memory (the ai-memory MCP server was down, connection refused).
- A leftover `dist/` from build:lib (gitignored; rm was denied).
- `src/assets/core.css` is rewritten by builds or the owner's dev server: `git restore` it, never commit it.

## Findings

**Verified**
1. Before the owner's edit the route had `model: FieldSetModel` and `views.list.model: CategoryModel`: list rows were Categories (row id = category id) while READ/UPDATE read the FieldSet repository by that id; the store held only Category records, so nothing existed to show. Same result on the commit before the fieldset fix, so NOT a regression of c11856b.
2. With `@uilistprop('description')` on `FieldSetModel.category`, the list row shows the category pk(s) (e.g. `7`), not a description.
   - [NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts) `toItemDefinition` (~501-517) builds `mapper[slot] = propertyName` and reads ONLY `listProp.name`.
   - The 2nd argument `props` of `uilistprop(name, props)` is stored by ui-decorators (`{ name, props }`, `node_modules/@decaf-ts/ui-decorators/lib/esm/ui/decorators.js` ~368) and ignored.
   - ui-decorators `Rendering.js` ~316-322: an object `props` containing the key `sequence` becomes the mapper entry itself.
   - The TABLE ([table.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/table/table.component.ts) ~424-434; upstream table.component.ts ~349) reads `sequence` and `valueParserFn` from it.
   - Upstream list (for-angular list.component.ts ~630-655 `getMapper`) uses `valueParserFn` returning a property NAME.
   - Local [list-item.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/list/list-item/list-item.component.ts) ~341-355 only resolves STRING mapper entries (`record[mappedField]`).
3. Spike (throwaway spec, deleted, run 3 times, in-memory test adapter; names `CategoryModel2` and ids 9701/9702 are test-bundle artifacts), probe `@uionrender` hook on `category`:
   - LIST row fires 0 times (a list row has no node for the property).
   - READ fires 2 times, UPDATE 1 time, always on the `@uichild` DcfFieldsetComponent with `value` undefined.
   - `repository.read(pk)` returns `category` POPULATED (CategoryModel instances); `repository.select().execute()` (the list path) returns only the pks `[9701, 9702]`; the list item description resolved to the string "9701,9702". Populate works on read-by-pk, not on the query path.
4. Real-app precedent (ew-frontend `/home/demerson/development/saaskit/ew-frontend`, read-only): toolkit models ([Product.ts](file:///home/demerson/development/pdm/pharmaledger/_ptp/workspace/toolkit/src/shared/models/fabric/Product.ts) ~130-160, [Leaflet.ts](file:///home/demerson/development/pdm/pharmaledger/_ptp/workspace/toolkit/src/shared/models/fabric/Leaflet.ts) ~306-320) declare relations with an explicit `populate` flag: `false` for `imageData`, `xmlFileContent`, `otherFilesContent` (type `string | ProductImage` = pk or model), `true` for `strengths`, `markets`. With `populate = false` the READ carries only the key and the consumer resolves it in a render handler: ew `src/app/handlers/ProductHandler.ts` ~131-139 (`getModelAndRepository('ProductImage')` then `repository.read(value)`), `ProductImageHandler.ts` (query by productCode). `getMarkets` queries instead of trusting population.

**Unverified**
- Why READ of a missing record shows an empty form with no `errors.not_found` message.
- Whether populate-on-query is a core limitation or a local adapter detail; behavior with a real backend via for-http. Hypothesis: core's `oneToMany` `afterAny(pop, ...)` (`node_modules/@decaf-ts/core/lib/esm/model/decorators.js` ~365-396) is not applied to query results.
- Why ew's `getMarkets` queries instead of using population.

## Open decisions / questions (owner direction, NOTHING decided or implemented)

- Owner wants `uilistprop`'s `props` USED regardless: carry it through `toItemDefinition` into the mapper entry, as the mapper-level mechanism saying how a slot is resolved from a RELATED model, declaratively, e.g. `@uilistprop('description', { field: 'description' })` where `field` is the property of the related model. Related class derivable from the `oneToMany` metadata `class`, or an explicit `model` in props: OPEN. Reads go through the related repository (`getModelAndRepository(name).repository`).
- Accepted distinction: MAPPER (which related property feeds the slot) vs `valueParserFn` (formatting an already-resolved value). `valueParserFn` should only format: applied after mapping, sync or async, errors fall back to the raw value, signature aligned with the table's. UNREAD: read the local and upstream table `valueParserFn` first; do not invent a signature.
- My proposal (not agreed): resolve related values in the LIST DIRECTIVE after the query (collect distinct pks, read the repository once per pk with a cache, hand the item already-resolved text) so list-item stays a synchronous computed with no per-row async; join rule for array fields defined by the mapper.
- `@uionrender` on `category` stays the answer for the READ/UPDATE forms (as ew does for `imageData`), not for the list row.
- Other open: behavior when a pk is not found (show pk or empty); the READ double fire of the hook (READ=2, UPDATE=1, unexplained, maybe another double render in the fieldset READ path, separate from the fixed activation one).

## Suggested next steps (in order)

1. Investigate the READ double fire of the hook.
2. Read the table's `valueParserFn` signature (local and upstream).
3. Read how core applies `pop` (afterAny) to query results.
4. With the owner, settle the `props` shape; then spec-first implementation delegated to Codex, only on explicit "manda fazer".

## Working agreements (from the owner)

- Replies in Portuguese, caveman mode, every file mention a clickable absolute `file://` link. Questions get answers, not actions. When the owner says "estamos especulando / nao altere codigo" make NO edits and avoid unrequested tool calls (a read-only grep was interrupted once).
- The orchestrator never writes source: delegate to Codex gpt-6-luna, reasoning effort high, in an isolated detached worktree (`git worktree add --detach <scratchpad>/wt-x HEAD`, symlink node_modules, overlay the owner's uncommitted edits if the task needs them). Launch detached: `setsid nohup codex exec --disable hooks ... < /dev/null`, one Monitor on its PID. Prompts carry verified facts with file:line, writable scope, "do NOT commit", gates. Land the diff with `git apply`, remove the worktree.
- Never `git stash`/`git reset`; commit with `git commit -m ... -- <paths>`; messages `refs #1 - <ARTIFACT-ID> - ...`, no co-author or AI byline, one commit per bug/ticket; close artifacts with the handoff `close_artifact.py`; never push.
- Verify yourself: `npx ng test app --watch=false` (baseline 132 files, 1760 passed, 1 todo; model-builder C21 focus test can flake), `npx ng lint lib` (0 errors, 13 warnings baseline), prettier check on touched .ts (never --write on .md), build:lib then `git restore src/assets/core.css`, storybook build with `CACHE_DIR=/tmp/sb-cache npx ng run lib:build-storybook --output-dir=<tmp>`, and the route comparison (`npm run probe:routes` against two commits, each served from its own worktree; `npm run probe:compare`).
- The owner runs their own dev server on the default port: never kill it; probe it with BASE; start any server of yours with `setsid` on another port and stop it with `kill -TERM -<pgid>`; check `uptime` and `pgrep -af "ng serve"` first.
- Local skills by path when the Skill tool does not resolve them: `workdocs/ai/skills/decaf-angular-{component,pages,renderer,testing,consumer-migration}/SKILL.md`. Spec flow requested by the owner: `spec-fast` (global).

## Skills to use

- `decaf-angular-renderer` — engine, mapper and list item definition work.
- `decaf-angular-component` — any change under `src/lib/components/**`.
- `decaf-angular-testing` — spec-first contract and the validation chain.
- `spec-fast` — owner-requested spec flow when implementation is ordered.
- `runner` — Codex delegation.

## Artifacts to read

- [instructions.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/project/instructions.md) (Decisions), [LESSONS.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/LESSONS.md) (L-228..L-234).
- [decorators-engine-contract.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md); contract specs in `src/lib/engine/contract/`.
- Closed artifacts: `/home/demerson/development/saaskit/angular/workdocs/ai/artifacts/.history/`.
- Branch `refs1_renderOnce`; no open PRs.

---

Whoever picks this handoff up must move it to `workdocs/ai/artifacts/.history/` via the handoff skill script (`resume_handoff.py --author <harness>/<model> --session <id>`) before acting.
