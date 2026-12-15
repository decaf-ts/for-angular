---
name: sync-components
description: "Two-way component sync with the upstream for-angular repo, with our code always winning: Mode A carries our component changes from saaskit/angular into this repo (branch DECAF-26_newForAngular) by classifying each candidate as NEW-FILE / ALREADY-THERE / SAFE / SAFE-DELETE / UP-HAS-NEW-CODE, copying only safe ones, never deciding conflicts alone, running scoped tests; Mode B brings Tiago's origin/master into this repo with per-hunk verdicts (APPLIES / NOT APPLICABLE / DIVERGENCE / CONFLICT). Use when the user says \"/sync-components\", \"sync-components\", \"leva os componentes pro upstream\", \"sincroniza com o upstream\", \"manda o que mudei pro for-angular\", \"sincroniza o componente\", \"pega do master\", \"porta do upstream\", or \"atualiza com o master\". Do NOT use for publishing npm packages, for pulling upstream code into saaskit/angular (the owner decides that), for syncing workdocs/ai, AGENTS.md, LESSONS or any skill folder, or for touching package.json / package-lock.json beyond asking."
metadata:
  author: Demerson Carvalho
  version: 2.0
---

# sync-components — component sync between saaskit/angular, this repo and origin/master

One skill, two modes, one principle: **this repository is the publication target and ours
wins** — nothing is lost from either source and nothing of ours is rolled back. This skill lives
here, at `workdocs/ai/skills/sync-components/`. (The global copy under
`/home/demerson/development/saaskit/utils/ai/skills/sync-components/` still exists; do not edit it.)

Pick the mode from the user's request:

- **Mode A** — carry our component changes FROM `saaskit/angular` INTO this repo. Triggers:
  "sincroniza o componente", "leva pro upstream", "sincroniza com o upstream", "/sync-components",
  "manda o que mudei pro for-angular". Exact commands:
  `references/procedure-saaskit.md` — **load it before running anything**.
- **Mode B** — bring Tiago's `origin/master` INTO this repo. Triggers: "pega do master", "porta do
  upstream", "atualiza com o master", "sincroniza o componente" from master. Exact rules:
  `references/procedure-master.md` plus `references/porting-rules.md`
  (`references/worked-examples.md` for verdict examples,
  `references/d2-upstream-inventory-2026-12-08.md` for the name map / inventory header first).

## Shared rules (both modes)

- **Ours wins.** Every difference gets an explicit verdict; never overwrite a deliberate local
  divergence silently and never lose content from either side. Conflicts → STOP and ask the owner.
- **Equivalents before grep.** Use codegraph/graphify and the name map (`Decaf*` -> `Dcf*`,
  `engine/Ngx*Directive.ts` -> `directives/**`, `NgxFormService.ts` ->
  `services/NgxFormService/NgxFormService.ts`, `components/model-builder` -> `components/builders/model`,
  upstream jasmine specs -> Vitest `vi.*`, single quotes, 120 columns). Only one set of names, no
  upstream aliases.
- **Never bring upstream code into saaskit/angular.** A new upstream commit or a conflict is the
  owner's decision.
- **Never sync `workdocs/ai/**`, `AGENTS.md`, `LESSONS*` or any skill folder** as candidates; a
  candidate list containing one refuses the whole run.
- **Never edit `package.json` / `package-lock.json` silently** (report and ask). Never align a
  dependency downward. Never run `npm install` in either repo during a sync.
- **Generated/minified files are never reformatted:** never run prettier on `.css`;
  `src/assets/core.css` stays minified (copied last, in the final overlay, not by the sync);
  restore `src/assets/core.css` and `src/environments/environment.ts` after builds.
- **Gates only through package.json scripts, one at a time** (OOM rule: never full suite + Playwright
  + dev server together): scoped `npm run test:fast -- --include='<glob rel. to src>' ...` in ONE
  call, `npx tsc -p tsconfig.spec.json --noEmit`, `rtk proxy npm run lint`. Never `ng`/`vitest`
  directly; no build before testing; test server only `npm start` on port 8110 (curl first, reuse).
- **Screenshots** only under `workdocs/ai/reports/<task>-shots/`, never committed.
- **Coverage map**: record file -> verdict -> reason in the ticket/report so the next round does
  not re-litigate it.
- **Commit format** when the session itself commits in this repo:
  `DECAF-26 <type>(<scope>): <summary in English>` + body + `Status:` line (`in progress` /
  `in review` / `done`), no co-author or tool attribution.

## Mode A summary (full procedure in `references/procedure-saaskit.md`)

- **OURS** = `/home/demerson/development/saaskit/angular`; **UP** = this repo,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF-26_newForAngular`
  (a git submodule — its `.git` is a file). Guard first: cwd/OURS exists, UP exists, UP is on
  the branch.
- Candidates from OURS (`git status --porcelain -- src` + `git diff --name-status <oursBase>..HEAD -- src`)
  classified NEW-FILE / ALREADY-THERE / SAFE / SAFE-DELETE / UP-HAS-NEW-CODE. State file
  `/home/demerson/upstream-merge-notes/sync-components-state.json` (`oursBase`, `upBase`; defaults
  `8a2e80e9` / `c116919a`).
- UP-HAS-NEW-CODE and unknown upstream commits STOP and ask the owner. Apply only SAFE / NEW-FILE /
  SAFE-DELETE. Scoped specs of touched dirs + `npx tsc -p tsconfig.spec.json --noEmit`.
- Commits: a delegate running Mode A from saaskit never `git commit`/`push`/`add` in UP (the owner
  or orchestrator commits, state file moves only after that commit). When the session itself runs
  in this repo on the owner's task, commits follow this repo's commit format above and the
  orchestrator/implementer rules. State file still updates only after the owner confirms the UP
  commit.

## Mode B summary (full procedure in `references/procedure-master.md`)

- Fetch `origin`, bound the range with `git merge-base HEAD origin/master`..`origin/master`, locate
  our equivalents, build a hunk-by-hunk verdict table (APPLIES / NOT APPLICABLE / DIVERGENCE /
  CONFLICT), apply code + Vitest tests (keep local test titles), run the gates, report, close the
  round after approval.
- **Round close, Mode B:** `git restore --staged graphify-out` then
  `git merge -s ours origin/master` (records the upstream tip as merged; tree stays ours) then push
  the branch (never master).

## References

- `references/procedure-saaskit.md` — Mode A: roles, guard, never-touch list, exact git/cmp/diff
  commands, classification rules, gates, gotchas.
- `references/procedure-master.md` — Mode B: precedence, process outline, round close.
- `references/porting-rules.md` — Mode B detail: verdicts, name map, tests, generated files, gates,
  versions, coverage map.
- `references/worked-examples.md` — project verdict examples and incidents (core.css/prettier,
  reconstructed-file selector case).
- `references/d2-upstream-inventory-2026-12-08.md` — D2 upstream-only file inventory; read the
  header note first.
