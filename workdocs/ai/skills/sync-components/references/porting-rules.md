# Porting rules — detail

## Direction and precedence

This skill syncs upstream `@decaf-ts/for-angular` (`origin/master`) INTO this repository. Our migrated library is the source of truth; upstream is brought in only where it adds something we lack. Deliberate local divergences (for example AD-024 legacy readonly, visibility/`includeHidden`, handlers ownership in `workdocs/ai/project/instructions.md`) must never be overwritten. Every upstream hunk receives one explicit verdict:

| Verdict | Meaning |
| --- | --- |
| APPLIES | Port the hunk into the local equivalent. |
| NOT APPLICABLE | Do not port; give the concrete reason (no such code path, already ahead, different architecture, noise). |
| DIVERGENCE | Deliberate local rule; record it in the coverage map, do not silently overwrite. |
| CONFLICT | Local and upstream intent cannot be reconciled; stop and ask the owner. |

Where upstream replaced a file that was only a local reconstruction (we never had the real file), take master's whole file and adapt names; where we already fixed or redesigned it, ours stays. Never lose upstream content: every upstream hunk and test gets a verdict.

## Equivalent lookup and name map

Use codegraph/graphify first (the repo has a `.codegraph/` index and `graphify-out/`).

| Upstream | Local |
| --- | --- |
| `Decaf*` names | `Dcf*` names |
| selectors `ngx-decaf-*` | same selector family; no aliases |
| `src/lib/engine/Ngx*Directive.ts` | `src/lib/directives/**` |
| `NgxFormService.ts` | `src/lib/services/NgxFormService/NgxFormService.ts` |
| `components/model-builder` | `components/builders/model` |
| jasmine specs (`jasmine`, `jest.`) | Vitest (`vi.*`) |
| double quotes / long lines | single quotes, 120 columns, local prettier |

Upstream checkout at `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` is OURS — not upstream. Upstream history is `origin/master` of this repository's remote. Never modify the upstream checkout.

The D2 inventory gives mapping hints: groups "after 11-11, absent" (new upstream work) were already ported by the owner's confirmation (2026-12-15); "after 11-11, same name here" are mapping hints; "before 11-11" is mostly the old upstream architecture we replaced.

## Tests

- Port upstream tests converted to Vitest; keep every local test title.
- Update a local spec that encoded the OLD behavior the master deliberately changed, and say so in the report.
- A private upstream-public method is reached through a typed cast in the spec.
- When upstream changed a literal (catalog copy, selector), assert against the local resolved value/catalog key instead of editing existing catalog keys.
- Port pure additions as pure additions; keep local test additions intact.

## Generated/minified files

- `src/assets/core.css` is generated/minified and read as text by tests. Never run prettier on `.css`; restore it with `git checkout -- src/assets/core.css` after a build or `npm install`.
- `build:prod` rewrites `src/environments/environment.ts`; restore with `git checkout -- src/environments/environment.ts` after a build. Never commit either file unless the source change owns the change (say so in the report).

## Gates

| Need | Command |
| --- | --- |
| Scoped tests | ONE call for all affected specs: `npm run test:fast -- --include='<glob relative to src>' --include='<another>'` |
| Whole suite | `npm run test:fast` (never plain `npm run test:all`) |
| App specs | `npm run test:app -- --include='<glob>'` |
| Type-check | `npx tsc -p tsconfig.app.json --noEmit` and `npx tsc -p tsconfig.spec.json --noEmit` |
| Lint | `rtk proxy npm run lint` |
| Dev server | `npm start` only (port 8110); `curl -s -o /dev/null -w '%{http_code}' http://localhost:8110/` first and reuse |

Never run `ng`/`vitest` directly; no build before testing; no unrelated heavy builds. `npm run build:lib` only when packaging is affected (new export in a barrel or `public-apis.ts`, secondary entry point, `ng-package.json`), once at the end. Screenshots go only under `workdocs/ai/reports/<task>-shots/` and are never committed.

## Version and dependencies

- Never align a dependency downward to upstream.
- Bump only what master raised and ours does not already exceed, in `package.json` and both `package-lock.json` root entries plus the installed package entry if hand-edited.
- A hand-edited lockfile requires the owner to run `npm install`; state that clearly in the report.

## Round close

After the content is ported and approved:

1. `git restore --staged graphify-out` (the merge reports "Already up to date" and fails if graphify changes are staged).
2. `git merge -s ours origin/master` — records the upstream tip as merged while the tree stays ours.
3. Push the branch (never push to master).

Commit messages: `DECAF-26 <type>(<scope>): <summary in English>` + body + `Status:` line (`in progress`, `in review`, `done`). No co-author or tool attribution.

## Coverage map

List upstream file -> verdict -> reason in the ticket/report so the next round does not re-litigate it. Include tests and docs alongside source files.
