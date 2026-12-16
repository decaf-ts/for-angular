---
generated_at: 2026-12-16T00:38:43Z
author: claude-code/claude-sonnet-5-5
session: fbf614b6-f81c-4495-bc0e-47c651b7d80b
goal: "next 5 items pdm queue"
---

# Handoff — 2026-12-16

> A fresh agent reads this to continue the work.
> Do not duplicate artifacts (PRDs, plans, ADRs, commits, diffs).
> Reference them by path or URL.

## Goal of next session

Team mode (skt-teams, team pdm): take the next 5 open items in queue order, planners and implementers in parallel, close handoffs before the closing commit, then list the following 5. Talk to the owner only when required or for approval.

## State of play

- Branch: `task/BUG-15-12-2026-07`, last commit `a6073c48`, dirty files: 8. Nothing pushed.
- Done, reviewed APPROVED, merged into `DECAF-26_newForAngular`, not pushed:
  - BUG-15-12-2026-07 (commits `3e8c613`, `a6073c48`): `workdocs/ai/artifacts/.history/` (archived)
  - TICKET-15-12-2026-07 (`bf07d745`)
  - BUG-15-12-2026-06 (`0cd5f8d6`), task folder not found at handoff time (check before reuse)
  - TICKET-15-12-2026-06 (`24d6ae0b`)
  - BUG-15-12-2026-05 (`d1103c78`)
- Final head gates: `npm run test:fast` 547/547 test files passed, lint exit 0.
- Queue, in order (all under `workdocs/ai/artifacts/`):
  1. `BUG-16-12-2026-01-harness-i18n-catalogs-use-double-brace-p.md`. Problem: 25 keys in `src/lib/i18n/data/en.json` and `pt.json` use `{{param}}`, but the global I18nParser substitutes single braces, so values render with literal braces. Fix: change to `{param}` in both catalogs, extend the guard in `src/harness-ui/ai/i18n.spec.ts` to the `harness` tree and `component`.
  2. `BUG-15-12-2026-04-backend-catalogue-fixture-stale-in-check.md`. Problem: `node .github/scripts/check-graph-storybook-coverage.mjs` exits 1; the checked-in backend catalogue fixture is a 132-kind snapshot, the installed `@decaf-ts/as-graph` has 143. Fix: run the script with `--write`, review and commit the diff, keep the fixture pinned consistently with the installed version.
  3. `TICKET-15-12-2026-04-plain-hidden-binding-is-swallowed-by-the.md`. Problem: `[hidden]` on `ngx-decaf-*` form-field hosts sets the model input (`src/lib/directives/form-field/form-field.directive.ts:367`), not the DOM. Fix: kit-owner decision; either rename or alias the input, or document the trap and keep `[attr.hidden]`. Nothing blocked; model builder already uses `[attr.hidden]`.
  4. `BUG-15-12-2026-02-component-class-names-get-numeric-suffix.md`. Problem: class names get numeric suffix `2` (duplicate same-name registration), failing `src/lib/components/renderer/renderer.component.spec.ts:332` and 12 cases in `src/app/models/ngx-providers.spec.ts:97`. Fix: diff boot barrel and `public-api.ts` across `f73ce139..26f0d9e0`, then decide whether dedup or identity assertions change.
  5. `TICKET-15-12-2026-02-port-add-properties-to-the-new-component.md`. Problem: upstream `add-properties` is unported (no `theme.ts`, README, spec, story, barrel export); three upstream defects: wrong args on row edit (`modifyProperty`), delete ignores `inputObject` keys, readonly enforced only in template. Fix: port per `decaf-angular-component` Migrate mode; fix the three defects with specs that fail before and pass after.

## Open decisions

- BUG-15-12-2026-02: planners saw 12 `ngx-providers.spec.ts` failures with `npm run test:fast -- app`, but the full suite passed at head. First check whether it still reproduces; if not, close it with evidence.
- TICKET-15-12-2026-04: owner chooses rename or alias (breaking) versus document-only. Lean: no lean yet.
- Flagged decisions the owner may revisit: (a) BUG-07 requires consumers to import `DswComposerSlotDirective` for dock/accessory/tools/footer slots, chosen over always-rendered wrappers with CSS hiding; (b) TICKET-07 pt label "Modelos" for `menu.features.models` and 8 one-sided legacy app catalog keys removed instead of translated; (c) BUG-05 fixed the spec expectation, not production validation.
- Unmerged worktrees, not touched: `.claude/worktrees/tsconfig-isolated-modules` (recorded decision keeps `isolatedModules` true, suggest not merging) and `.git/modules/for-angular/.sktai/worktrees/walk-c51-visual`.
- ai-memory prompt page `working/new-components-coverage-investigation.md` was left unexecuted by an earlier session. Its ai-memory handoff (id `01a27c11-7492-7ee2-80f5-421c675f94c2`) is still open. Ask the owner whether it is still wanted.
- No `README.md` in `src/agent/components/dsw-*` folders. Possible ticket, not filed.
- Operating notes: claudep answered with DeepSeek-V4.1-Flash-2 instead of neutron (route and billing correct). Haiku implementers left background wait loops. Parallel implementers share the checkout, so one half-edited spec breaks every `ng` test build; serialize spec edits.

Next five after this queue (older open items):
- TICKET-14-12-2026-01 (component outputs missing `Event` suffix; breaking rename, do not rename before owner discussion).
- TICKET-13-12-2026-03 (harness strings need consumer catalog, 141 keys).
- BUG-14-12-2026-04 stays blocked (fix belongs to decorator-validation).
- TICKET-11-12-2026-03 (playwright specs) and TICKET-11-12-2026-04 (forms): owner said not now.

## Skills to use

- `skt-teams` — orchestrate the team session and its planner, implementer, reviewer roles.
- `runner` — delegate phase runs to the configured harnesses (`references/claude-provider.md`).
- `spec-fast` — `references/orchestrated.md` for spec-classified tasks inside the team flow.
- `handoff` — close the old handoff and author the new one, plus BUG/TICKET artifacts.

## Artifacts

- `workdocs/ai/artifacts/.history/HANDOFF-15-12-2026-01-continue-for-angular-team-mode-queue-pdm.md` (closed)
- `workdocs/ai/artifacts/BUG-16-12-2026-01-harness-i18n-catalogs-use-double-brace-p.md`
- `workdocs/ai/artifacts/BUG-15-12-2026-04-backend-catalogue-fixture-stale-in-check.md`
- `workdocs/ai/artifacts/TICKET-15-12-2026-04-plain-hidden-binding-is-swallowed-by-the.md`
- `workdocs/ai/artifacts/BUG-15-12-2026-02-component-class-names-get-numeric-suffix.md`
- `workdocs/ai/artifacts/TICKET-15-12-2026-02-port-add-properties-to-the-new-component.md`
- `workdocs/ai/artifacts/TICKET-14-12-2026-01-outputs-missing-event-suffix.md`
- `workdocs/ai/artifacts/TICKET-13-12-2026-03-harness-user-visible-strings-need-the-co.md`
- `workdocs/ai/artifacts/BUG-14-12-2026-04-is-valid-date-accepts-invalid-date.md`
- `workdocs/ai/artifacts/TICKET-11-12-2026-03-playwright-specs-target-removed-feature-routes.md`
- `workdocs/ai/artifacts/TICKET-11-12-2026-04-convert-hand-written-forms-to-crud-form.md`
- `workdocs/ai/artifacts/.history/` (resolved BUG-15-12-2026-05, -06, -07, TICKET-15-12-2026-06, -07)

---

_Inspired by Matt Pocock's handoff (MIT). See README for full credit._
