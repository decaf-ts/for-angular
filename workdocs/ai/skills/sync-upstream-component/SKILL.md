---
name: sync-upstream-component
description: Sync ONE component (or a small group) from upstream @decaf-ts/for-angular (origin/master) into this repository, with OUR migrated code taking precedence. Use when the user says "sincroniza o componente", "pega do master", "porta do upstream", "atualiza com o master", or asks to bring upstream changes for a component into for-angular. Do NOT use for the global sync-components skill (that syncs saaskit/angular -> upstream, a different job), publishing npm packages, pulling upstream code into saaskit/angular, syncing workdocs/AGENTS/skills, or editing package.json/package-lock.json beyond asking the owner.
---

# sync-upstream-component

Sync the upstream `@decaf-ts/for-angular` changes for one component (or a small group) into this repo. We migrated earlier and diverged on purpose: **our code wins**; upstream content comes in only where it adds something we lack.

## Precedence — non-negotiable

1. **Ours wins.** Never roll back ours and never lose upstream content silently: every upstream hunk gets an explicit verdict.
2. **Reconstruction vs real file.** Where upstream replaced a file and ours was only a reconstruction (we never had the real one), take master's whole file and adapt names; where we already fixed or redesigned it, ours stays.
3. **No aliases.** Keep local names (`Dcf*`, `ngx-decaf-*`); never add upstream aliases.
4. **Find the equivalent first.** Use codegraph/graphify before grep. Name map: upstream `Decaf*` -> `Dcf*`, `src/lib/engine/Ngx*Directive.ts` -> `src/lib/directives/**`, `NgxFormService.ts` -> `src/lib/services/NgxFormService/NgxFormService.ts`, `components/model-builder` -> `components/builders/model`, upstream jasmine specs -> our `vi.*`, single quotes, 120 columns. Name maps and the D2 inventory: `references/d2-upstream-inventory-2026-12-08.md`.
5. **Per-hunk verdict** — APPLIES (port it), NOT APPLICABLE (concrete reason: no such code path, already ahead, different architecture), DIVERGENCE (deliberate local rule such as AD-024; record it, never overwrite), CONFLICT (stop and ask the owner). Examples: `references/worked-examples.md`.
6. **Tests are part of the port.** Port upstream tests converted to Vitest; keep every local test title; update a local spec that encoded OLD behavior master deliberately changed (say so in the report); reach a private upstream-public method with a typed cast in the spec.
7. **Generated/minified files are never reformatted.** `src/assets/core.css` stays minified (tests read its text); never run prettier on `.css`. Restore `src/assets/core.css` and `src/environments/environment.ts` after builds. The repo format script covers only ts/json/scss.
8. **Gates only through package.json scripts.** Scoped: ONE call `npm run test:fast -- --include='<glob rel. to src>' --include='<another>'`; types `npx tsc -p tsconfig.app.json --noEmit` and `npx tsc -p tsconfig.spec.json --noEmit`; lint `rtk proxy npm run lint`. Never `ng`/`vitest` directly; no build before testing; test server only `npm start` on port 8110 (curl first, reuse). Screenshots only under `workdocs/ai/reports/<task>-shots/`, never committed.
9. **Version/deps.** Never align a dependency downward to upstream; bump only what master raised and ours does not already exceed. A hand-edited lockfile needs the owner to run `npm install` (say so).
10. **Round close (only after approval).** Record the sync with `git merge -s ours origin/master` so git history shows how far we synced; run `git restore --staged graphify-out` first or the merge reports "Already up to date" and fails. Then push the branch (never push to master). Commit format: `DECAF-26 <type>(<scope>): <summary in English>` + body + `Status:` line (`in progress` / `in review` / `done`), no co-author or tool attribution.
11. **Coverage map.** Record upstream file -> verdict -> reason in the ticket/report so the next round does not re-litigate it.

## Process outline

1. **Fetch and bound the range:** `git fetch origin`; find `git merge-base HEAD origin/master`..`origin/master`; `git diff --stat` and `git diff --name-only` per component to see what changed upstream.
2. **Locate our equivalents:** map every upstream path/symbol to our file using codegraph/graphify and the name map; check whether our file is real code or a reconstruction.
3. **Build a hunk-by-hunk verdict table:** APPLIES / NOT APPLICABLE / DIVERGENCE / CONFLICT with the concrete reason for each upstream hunk and test.
4. **Apply:** port applicable code and tests (Vitest conversion, keep local titles), adapt names/format, update docs/barrels only when affected, fix lockfile hand edits only when master raised a version/dep.
5. **Run gates:** scoped `test:fast` in one call for all affected specs, tsc app and spec, `rtk proxy npm run lint`; restore generated files after builds.
6. **Report** to the owner: APPLIED list, NOT-APPLICABLE with reasons, DIVERGENCE list, CONFLICT items awaiting decision, gate results, and any hand-edited lockfile needing `npm install`.
7. **Close the round** (rule 10) after the owner approves.

## References

- `references/porting-rules.md` — full rules, name map, commands, gate details.
- `references/worked-examples.md` — project verdict examples, core.css prettier incident, reconstructed-file selector case.
- `references/d2-upstream-inventory-2026-12-08.md` — D2 upstream-only file inventory; read the header note first.
