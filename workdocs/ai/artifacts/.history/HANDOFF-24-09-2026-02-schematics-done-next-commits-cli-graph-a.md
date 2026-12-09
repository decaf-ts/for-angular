---
generated_at: 2026-09-24T23:52:22Z
goal: 'Schematics done; next commits, CLI, graph and tickets'
---

# Handoff — 2026-09-24

> A fresh agent reads this to continue the work.
> Do not duplicate artifacts (PRDs, plans, ADRs, commits, diffs).
> Reference them by path or URL.

## Goal of next session

Commit and close out the schematics work, then decide and execute the remaining open items (CLI, graph module, open ticket).

Context: `@decaf-ts/for-angular` is a TEMPORARY package name; this repo becomes the new "Decaf for Angular", successor of upstream `@decaf-ts/for-angular` at `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (read-only reference). Component selector prefix is `ngx-decaf` (the user edits angular.json himself; it still says `ngx-skt`).

## State of play

_Git context (auto-included from config)._

- Branch: `refs#1_newEngine`
- Last commit: `06beec9 refs #1 - update`
- Dirty files: 9

Uncommitted: the spec archive (`workdocs/ai/specs/.history/schematics/` untracked; `workdocs/ai/specs/features/schematics/*` shown as deleted because the old files were tracked), the edited ticket file, this handoff file, and the USER's own in-progress edits in `src/lib/components/menu/menu.component.ts` and `src/lib/components/modal/theme.ts` (do not touch or stage those).

- Done:
  - spec-lean feature `schematics` (Angular Devkit schematics ported from upstream and adapted; built by the `agy` harness, cleaned up by the orchestrator, verified by an independent Verifier: PASS, 23/23 checks, profile `light`). Archived under [.history/schematics](file:///home/demerson/development/saaskit/angular/workdocs/ai/specs/.history/schematics/). The validator needs the full folder path: `python3 /home/demerson/.claude/skills/spec-lean/scripts/validate_verification.py workdocs/ai/specs/.history/schematics` (the bare name `schematics` resolves to the repo's own `schematics/` directory and fails).
  - What exists: [schematics/](file:///home/demerson/development/saaskit/angular/schematics/) with `collection.json` (`component` alias `c`, and `storybook`), `src/component`, `src/storybook` (`parser.ts` reads a component's `theme.ts` via the TypeScript API), `src/util`, and `src/page` (kept UNCHANGED and NOT registered). Tests in `schematics/tests/` run by Vitest against the built collection. New helper `src/stories/utils/story-meta.ts` (`getStoryMeta(imports)`) with its spec. package.json: scripts `build:schematics`, `test:schematics`; field `"schematics": "./schematics/collection.json"`; helper `bin/build-schematics-assets.mjs`. Devkit packages (`@angular-devkit/core`, `@angular-devkit/schematics`, `@schematics/angular`) are devDependencies at ^21.2.24.
  - Generator behavior: `ng g <collection>:component <name>` writes into `src/lib/components/<name>/` (component ts/html/scss/spec, `theme.ts`, alphabetical barrel export in `src/lib/components/index.ts`) and assumes that flat depth. `ng g <collection>:storybook <name>` reads `theme.ts`; only slots whose name matches an `input()`/`model()` of `<name>.component.ts` become argTypes and galleries, other slots become `// TODO` lines, and the `interaction` slot only triggers Disabled/Dark stories. Story `title` derives from the folder category (flat layout gives just the component name; the user will adjust titles himself; decision: leave as is).
  - Primitives moved to the components root (badge, button, card, icon, image now under `src/lib/components/<name>/`; `primitives/` removed), imports/specs/barrel updated, image components added to the barrel. Committed by the user in `f04d71e` and `06beec9`. Verification then: tsc lib/spec/app/storybook clean, `npm test` 87 files / 1063 passed, `ng lint lib` passes, `build:lib` ok, `test:schematics` 23 passing.
  - Analysis: [nx-vs-angular-cli.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/analisys/nx-vs-angular-cli.md) (recommendation: stay on Angular CLI, no Nx).
- In flight: none.
- Blocked: none.

## Open decisions

For the user; do not decide silently.

1. CLI `decaf angular generate` (upstream `src/cli-module.ts` is a thin commander wrapper over `ng generate`): keep in the same package (optional peer deps for commander, `@decaf-ts/utils`, `@decaf-ts/logging`, compiled outside ng-packagr) or drop it. Recommendation given: same package, or drop if `ng g` is enough. Not started.
2. Graph module (upstream `src/graph/`, ~167 files, workflow-graph editor imported as `@decaf-ts/for-angular/graph`, needs an external backend to run/test): secondary entry point of the same package (recommended, no Nx) vs separate package vs out of scope for now. Not started.
3. Nx: analysis recommends staying on Angular CLI; the user has not made the final call (revisit only if the repo becomes a multi-package monorepo).
4. Folder name for the schematics package: currently `schematics/` (upstream name); `tools/` was floated (flowbite style, room for cli and other tooling). Unconfirmed by the user.
5. `page` schematic: excluded on purpose; the user will decide how pages work and adjust its template by hand (it imports from `@ionic/angular/standalone`, which does not exist in Ionic 9, and from app components that do not exist here). If something is needed from the upstream/Ionic schematics, bring it into this repo.
6. Component subfolders still nested (`form-elements/`, `layout/`, `structure/`, `utils/`): the component schematic's relative imports and barrel path assume flat `src/lib/components/<name>/` depth, so generating into them produces wrong paths. Decide: flatten them, or add depth-aware path computation to the schematic.

## Pending work / next steps

- Commit the archived spec and the ticket edit using exact paths only; never `git add -A` (the tree holds the user's other edits). Message style `refs #1 - <summary>`; no AI attribution or Co-Authored-By lines in any commit or PR text (user rule).
- Open ticket [TICKET-24-09-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-24-09-2026-02-tighten-schematics-test-assertions-flagg.md): strengthen weak assertions flagged by the Verifier (C10, C12, C13, C16, C18, C20, C22). The resolver must move it to `workdocs/ai/artifacts/.history/` in the same change.
- Run `npm run test:schematics` to verify nothing regressed after the user's ongoing theme work.
- Optional: record the agy findings in the runner skill's `references/agy.md` Findings log. agy respected the foreground rule and exact-path staging this time; it created `bin/build-schematics-assets.mjs` outside its allowed write list (harmless); its own REPORT claimed 23/23 PASS while real generation in nested folders had defects the fixture-based checks missed, so always run the generator against real repo files, not only fixtures.

Repository rules that bit this session: specs/plans must use `spec-lean`; local skills `decaf-angular-component`, `decaf-angular-storybook`, `decaf-angular-testing`, `decaf-angular-styling` are mandatory for their areas and override global angular/typescript skills; user answers in Portuguese while files/code stay in English; questions get answers, not actions; installing dependencies needs explicit user confirmation; any deferred or out-of-scope finding needs a ticket/bug file (authored by the `handoff-author` agent).

## Skills to use

- `spec-lean` — any new spec or plan (CLI, graph module).
- `decaf-angular-component` — any change under `src/lib/components/**` (e.g. flattening nested folders).
- `decaf-angular-storybook` — story changes and the storybook schematic.
- `decaf-angular-testing` — specs and the validation chain before closing tasks.
- `handoff` — wrapping up the next session. Add `runner` only if delegating to another harness again.

## Artifacts

- Spec (archived): [plan.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/specs/.history/schematics/plan.md), [checks.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/specs/.history/schematics/checks.md), [verification.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/specs/.history/schematics/verification.md), [REPORT.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/specs/.history/schematics/REPORT.md)
- Analysis: [nx-vs-angular-cli.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/analisys/nx-vs-angular-cli.md)
- Ticket: [TICKET-24-09-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-24-09-2026-02-tighten-schematics-test-assertions-flagg.md)
- Commit range: `653a6c1..06beec9`
- Branch: `refs#1_newEngine`

---

_Inspired by Matt Pocock's handoff (MIT). See README for full credit._
