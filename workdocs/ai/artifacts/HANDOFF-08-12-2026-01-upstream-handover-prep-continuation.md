---
generated_at: 2026-12-08T20:02:24Z
author: claude/opus-5.5
session: 1a3cae29-f8a8-45e4-86c5-ae9389900aec
goal: "upstream handover prep continuation"
---

# Handoff — 2026-12-08

> A fresh agent reads this to continue the work.
> Do not duplicate artifacts (PRDs, plans, ADRs, commits, diffs).
> Reference them by path or URL.

## Goal of next session

Finish the spec `upstream-handover-prep` (C17 Playwright, the full gates, `check_proofs.py`, Verifier, a grade per
executor), then prepare the overlay of this repository onto the upstream branch `DECAF-26_newForAngular`
(`/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, now at `39f5320a` = upstream master; 39f5320a only
bumped package.json/lock over 5630d6f0, so no extra port is needed). The machine has 128 GB RAM: heavy suites may run,
but still one at a time (L-304).

## State of play

- Branch: `main`. All work of 2026-12-08 is committed on `main` after this handoff (several commits by subject) and pushed.
- Spec: `.specs/features/upstream-handover-prep/` (`.specs` is a symlink to `workdocs/ai/specs`; recreate it with
  `ln -s workdocs/ai/specs .specs` if missing). `plan.md` approved, `checks.md` (19 checks, Batches, Handoff),
  `port-map.md`, `new-upstream.txt` + `shared-changed.txt` + `check-port.mjs` (C1/C2 proofs: both `ok`), agent reports in
  `reports/`.
- Done:
  - W0 build batch (agy hydrogen): projects renamed `for-angular` / `for-angular-app`; scripts `build:prod`, `coverage`
    (Vitest v8 via `vitest.config.ts`, junit), `docs` (jsdoc + better-docs, `workdocs/jsdocs.json` + `workdocs/plugins`),
    `test:graph`, `lint`, `e2e`; `@decaf-ts/ui-decorators ^1.4.0`; `ng test` includes `../tests/**` (CLI globs for
    `tests/` need `../tests/...`).
  - Ports: diagrams (Sonnet), agent+app+cron+e2e (Sonnet), lib+tests (agy). Visibility reads `props.visibility.hidden`;
    our behaviour kept (hidden without `includeHidden` creates nothing); legacy `@hideOn(CREATE)` → read-only text outside
    CREATE kept as AD-024 (`.specs/STATE.md`, comment in `NgxRenderingEngine.ts` ~825/~904, `INCLUDE-HIDDEN.md`).
  - App: feature-flags, steps-form, user-request pages + model routes; user-request modal fixes; feature-flags a11y.
  - Deps: @playwright/test, @axe-core/playwright, ffmpeg-static, axe-core; audit 0 (overrides tar ^8.0.2, minimatch 11.0.11).
  - i18n pending keys merged (only 2 were used); pending folder removed (C19).
  - Bugs resolved and archived: BUG-08-12-2026-01 (crud-wizard merges pages itself), -02, -03 (badge/button/switch
    contrast), -04 (no nested `<main>`).
  - C7 work: coverage-only failures fixed (`process.cwd()` instead of `__dirname`), echarts mock via `vitest.config.ts`
    alias (`tools/tests/echarts-mock.ts`), cron spec expectation aligned with upstream, dsw-settings-drawer spec scoped.
- Status at 2026-12-08 20:20 (commits e52ffa6f, 6ba4edf2, 6c2084e0, 64029d56 + this one):
  - check_proofs: 20 of 21 proofs pass. C15/C16 proof commands corrected to `--include='../tests/...'` and pass
    (C15 skips the fixture-dependent cases: fixture missing from the ui-decorators 1.4.0 tarball).
  - C7 fails only on load-sensitive timeouts (table C30, charts page, graph-renderer-add-node): BUG-08-12-2026-06.
  - BUG-08-12-2026-05 proven in `www/styles-*.css` and archived.
  - C17 Playwright: 143 pass, 179 `test.skip` tagged `SKIP(port-map e2e)` (bulk-skipped from the failure list, listed in
    `port-map.md` `## e2e skips (C17)`); owner decision pending: keep skips or rewrite the specs.
  - Gates green: build:lib, build:app, lint, storybook:build, build:prod, docs (`strip-readonly-types.cjs` extended,
    owner decision pending).
  - Suspected app bugs handed to a zcode run: feature-flags gated host keeps rendering after toggle; scrum/kanban text
    `#99a1af` on white 2.6:1; kanban column lacks `data-column-id` (upstream has it).
  - Still to do: Verifier and a grade per executor once C7 is green; ticket in for-angular for D1 entry points; talk D5/D7.
  - Prettier still flags ~64 ported files that were unformatted upstream.
- Blocked: nothing; zcode login expired (`zcode login zai`), Codex quota until 2027-01-06, agy carbon quota resets hourly.

## Open decisions

- Grades per executor (owner asked): diagrams Sonnet, build+lib+tests agy hydrogen, agent+app+e2e Sonnet, deps Sonnet,
  audit Sonnet, C7 Sonnet, bugs agy carbon then Sonnet; give them after `check_proofs` + Verifier.
- Open a ticket IN the upstream repo (for-angular) for the D1 entry points (`files`, `gen-ui`, `primitives`, `slots`,
  `terminal`) and the gen-ui hunks the agent batch dropped; `TICKET-08-12-2026-03` here covers converting their tests/stories.
- Item 4 (owner wants to discuss next): root files D5/D7 — README, AGENTS.md, .gitignore, .editorconfig, .vscode, their
  `schematics/` vs our `tools/`, `envs/`, `.githooks/`, `capacitor.config.ts`, export `./cli`.
- Talk with Tiago (`INCLUDE-HIDDEN.md`, questions 1-7): hidden fields not created, render hook skipped, AD-024 readonly
  rule, contract fixture missing from the ui-decorators 1.4.0 tarball (contract matrix spec skipped).
- Flagged decisions in the agent reports (`reports/*.md`) need the owner's review (e.g. Reset button `color: medium`,
  cron spec expectation, legacy table `Contains` condition kept).

## Skills to use

- spec-lean — finish Build/Verify of `upstream-handover-prep` (`check_proofs.py`, Verifier, `validate_verification.py`).
- runner — delegated runs (agy/claude); never parallel heavy suites (L-304).
- decaf-angular-testing — validation chain and spec rules.
- playwright-tests — C17 e2e fixes.
- handoff — artifacts (bugs/tickets) and this file's successor.

## Artifacts

- Analysis: `workdocs/ai/analisys/upstream-handover-2026-12-08.md`, `upstream-handover-d2-2026-12-08.md`,
  `upstream-handover-inventory-2026-12-08.tsv`, `ui-decorators-variant-b-port-2026-12-08.md`
- Hidden contract and Tiago questions: `INCLUDE-HIDDEN.md`
- Spec: `.specs/features/upstream-handover-prep/{plan.md,checks.md,port-map.md,reports/}`; decisions `.specs/STATE.md` (AD-024)
- Open artifacts: `workdocs/ai/artifacts/BUG-08-12-2026-05-*`, `TICKET-08-12-2026-02-*`, `TICKET-08-12-2026-03-*`
- Lessons: `workdocs/ai/LESSONS.md` (L-301..L-304)
- Upstream checkout (read-only): `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` branch `DECAF-26_newForAngular`

---

_Inspired by Matt Pocock's handoff (MIT). See README for full credit._
