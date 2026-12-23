---
generated_at: 2026-12-23T00:40:44Z
author: claude-code/sonnet-5.5
session: b9012a37-dc91-48aa-8b38-800dd75f3101
goal: "continue from the control-size token smell survey"
resolved_by: "claude/sonnet-5.5"
resolved_session: "unknown"
resolved_at: "2026-12-23"
resolution: "obsolete"
resolution_note: "work continued and delivered in DECAF-26 commits"
---

# Handoff — 2026-12-23

> A fresh agent reads this to continue the work.
> Do not duplicate artifacts (PRDs, plans, ADRs, commits, diffs).
> Reference them by path or URL.

## Goal of next session

Continue from the control-size token smell survey. The rule (owner, repeated all day): there is ONE global
control-size token (`--dcf-control-height`, 36px, 44px under `@media (pointer: coarse)`, plus `--dcf-font-size`)
and every control derives its size from it, so changing the token to any value (the owner's example: 184px)
makes everything react. No fixed control sizes, and no sub-element that takes the full token where a fraction
is meant. **The owner will say how to continue: do NOT start fixing anything before he confirms the scope.**

## State of play

_Git context (auto-included from config)._

- Branch: `DECAF-26_newForAngular`, equal to origin. Last commit `3377a5ec` (switch fix). The only dirty
  path is the survey report, left untracked on purpose (the owner has not asked to commit it).

- Done: the switch (`ngx-decaf-checkbox` with `switcher`) now scales as fixed fractions of the token (track
  2/3 high and 11/9 wide, knob 5/9, inset 1/18: 24x44px at 36px; measured live at 36, 44 and 184px) in
  `src/lib/components/form-elements/checkbox/theme.ts`, commit `3377a5ec`. The fractions are the agent's own
  choice to reproduce the old 24x44; the owner only gave the "derive from the token" rule. The harness
  override that forced the old formula was removed in harness commit `db3cfe90` (branch `refactoring`,
  pushed). Earlier today (all closed, archived in `workdocs/ai/tasks/.history/`): TICKET-22-12-2026-03 (44px
  only on `pointer: coarse`), the select/file-input/validation/focus-contrast bugs and tickets, BUG-07/08.
- In flight: nothing. The dev server on 8110 was started by this session after a reboot (`npm start`), so
  it is not the owner's original process.
- Blocked: owner confirmation of the survey scope (see Open decisions). The survey itself is complete and
  read-only: [report](../analisys/control-size-token-smell-survey-2026-12-22.md). Its counts: bucket A (fixed
  size on a control) 186 source lines (42 `src/lib`, 65 `src/agent`, 63 `src/diagrams`) plus 12 groups of
  implicit size; B (full token where a fraction fits) 1; C (legitimately fixed) 444 lines; D (harness) 138
  slots pinned, 10 harmless, 3 token-level findings. Top findings: `filter.component.scss:137,192` (44px),
  `pagination.component.scss:23` (`--dcf-size-touch` 42px), `src/agent` buttons (`min-h-11`, `h-10`),
  checkbox box and radio circles, range thumb/track, graph `--gx-touch-target: 44px`, harness `--text-*` in
  px and `tokens.css:609` parallel scale, harness `global.scss:334,382,389-403` (selectors match the
  literal class `min-h-9`: replacing the class without changing them loses the select border/error styles).

## Open decisions

- **Exemptions.** The delivered specs `control-size-tokens` and `control-size-entry-points`
  (`workdocs/ai/specs/.history/`) list as "Out of scope" the checkbox/radio/range/textarea heights, clear and
  chevron buttons, alert/toast close buttons, the select filter input, pagination arrows, the cron stepper,
  the side menu, the whole `src/agent` entry and the 42/44px touch tokens. Does the new rule cancel all of
  them or only some? Ask the owner before touching any.
- **Fractions.** Sub-element proportions (switch 2/3, 11/9, 5/9, 1/18; the survey proposes checkbox box 5/9
  and mark 1/3, radio 4/9 and 5/9, range thumb 5/9 and tracks 1/9, 2/9, 1/3) are proposals, not owner values.
- **Two agent copies.** The harness has its own diverged `src/ui/agent`; a fix in `src/agent` does not reach
  it (harness work belongs in the harness repo, never as drafts here).
- **Harness token scale.** Whether to align harness `--text-*` and `tokens.css:609` to the library scale.
- **Scope extras.** `harness/plugins/*/src/ui` was not surveyed. `src/files`, `src/gen-ui`, `src/primitives`,
  `src/slots` and `src/harness-ui` are excluded: the owner is deleting them.

## Skills to use

- `decaf-angular-styling` — mandatory before any visual/CSS change; holds the sizing-token rules.
- `decaf-angular-component` — theme.ts contract (every size lives in the component's `theme.ts`).
- `decaf-angular-testing` — theme-contract specs must pin each changed slot; validation chain at the end.
- `skt-teams` (team `pdm`) — the owner works through the orchestrator flow; read the owner rules below first.
- `accessibility-audit` — keep WCAG 2.5.8 (24px hit area) and 1.4.11 while shrinking sub-elements.

## Artifacts

- Survey: `workdocs/ai/analisys/control-size-token-smell-survey-2026-12-22.md` (untracked).
- Rule and decision: `workdocs/ai/project/instructions.md`, Decision "Sizing tokens"; token values in
  `src/assets/theme/variables.scss`.
- Switch fix: commit `3377a5ec`; harness override removal: harness commit `db3cfe90`.
- Harness tickets opened today (harness repo): `TICKET-22-12-2026-65` (Storybook integration for the stories
  the owner will move) and `BUG-22-12-2026-63` (select chevron in dark), under its `workdocs/ai/artifacts/`.
- Owner working rules (this session): answers in Portuguese, caveman style, terse, one item at a time; never
  stop running work unless he says stop explicitly (saved in ai-memory profile
  `workflow/never-stop-running-work-without-explicit-order.md`); questions get answers, not actions; confirm
  before risky changes; implementers via claudep (opus, high), planners and reviewers via subagents; no
  screenshots committed; commit title `DECAF-26 <type>(<scope>): <summary>` with the status line; harness
  items go to the harness repo.
