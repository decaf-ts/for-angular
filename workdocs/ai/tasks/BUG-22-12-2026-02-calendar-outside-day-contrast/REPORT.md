# REPORT — BUG-22-12-2026-02 (calendar outside-day contrast)

**Base commit:** `7be48b7d439a73b8b4aab21e059aa1af6b515878`
**Route:** bug (`workdocs/ai/artifacts/BUG-22-12-2026-02-calendar-outside-day-contrast.md`)
**Playbook:** `bug-fix` (`~/.claude/skills/skt-teams/references/playbooks/bug-fix.md`)
**Task folder:** `workdocs/ai/tasks/BUG-22-12-2026-02-calendar-outside-day-contrast/`
**Date:** 2026-12-21

## Classification and playbook

The task is a fix, so it classifies as a bug artifact (not a ticket or spec). It runs on `bug-fix`
rather than `small-fix` because the change alters the default classes of the published theme contract
slot `calendarTheme.dayOutside`, exported from `@decaf-ts/for-angular/calendar`
(`src/calendar/public-api.ts:7` exports `./components/calendar/theme`) and locked by the calendar
theme contract spec; the implementer and reviewer both run. The working tree already carries a stopped
implementer's partial edit in the three calendar files; it is this task's own work and is kept and
completed, never reverted.

## Hypotheses

- **H1 — inverted muted-text pairing in `dayOutside` (kept).** `src/calendar/components/calendar/theme.ts:226`
  at HEAD is `text-gray-400 dark:text-gray-500`, which `workdocs/ai/skills/decaf-angular-styling/SKILL.md:101-104`
  forbids. Tailwind v4 `gray-400` is `#99a1af` (`node_modules/tailwindcss/theme.css:230-231`): 2.60:1 on
  `#ffffff` in light (`gray-500` `#6a7282` dark is 3.41:1 on the dark card `#181f2e`, 3.67:1 on the dark page
  `#101828`). Confirmed by the probe: the injected base colour reproduces the exact axe node
  `button[data-calendar-date="2027-01-10"] > .dcf-calendar__day-number...`, `#99a1af` on `#ffffff`,
  2.6:1, twice (`evidence/REPRO.md`, `evidence/calendar-repro-probe.log`).
- **H2 — disabled-day opacity is the cause (dropped).** The failing day 2027-01-10 is enabled
  (`minDate: CalendarHandler.todayKey()` = 2026-12-21, `src/app/models/CalendarPageModel.ts:117`); the probe
  measured `opacity: 1` on the enabled outside day. Axe skips `disabled` days; `opacity-40` on disabled
  outside days is WCAG 1.4.3-exempt and is not touched.
- **H3 — the light hover surface repaints the outside day (confirmed secondary defect).** The base `day`
  slot carries `hover:bg-gray-100` (`theme.ts:224`, `#f3f4f6`), inherited by `dayOutside`. On the partial
  edit (`text-gray-500 dark:text-gray-400`), resting contrast is 4.84:1 light / 6.34:1 dark, but light hover
  is **4.39:1** — below 4.5:1. Dark hover is 5.64:1. Axe does not exercise `:hover`, so the Playwright test
  passes while the hover state still fails AA.
- **H4 — regression scope (kept).** Master used the hand-written `calendar.component.scss:116-118`
  (`.dcf-calendar__day--outside` reading `var(--dcf-color-gray-5, #8a949e)`) on a hand-written `/calendar`
  page; the branch replaced it with the Tailwind theme slot and the model route. The branch token is the
  verified failure.

## Decision

**P1 — minimal and local** (from `evidence/PROPOSALS.md`): change only `calendarTheme.dayOutside` to
`text-gray-600 dark:text-gray-400` (`#4a5565` light). Measured against the real render:
light rest **7.56:1**, light hover on `bg-gray-100` **6.87:1**, dark rest **6.34:1**, dark hover **5.64:1** —
all pass AA; axe stays clean (`evidence/calendar-repro-probe.log`). Update the day-state assertion in
`calendar.component.spec.ts` and the `Theme and accessibility` sentence in the calendar `README.md` in the
same change. Keep the partial edit's structure and its `dark:text-gray-400` (sound); raise only the light
token from `text-gray-500` to `text-gray-600`.

Rubric: right boundary (the theme slot is the single owner of the class string; no template edit, no test
exclusion), smallest diff (one token plus its contract spec and README), blast radius one rendered state
(`dcf-calendar__day--outside`; no other consumer reads `dayOutside`), testability high (deterministic
theme slot assertion plus the existing axe test). P2 (move the hover surface out of the base `day` slot
into the owning states) fixes the class-composition leak for every state but changes the hover surface of
all day states and every state assertion; P3 (extend `src/lib/tokens.spec.ts` to enumerate all entry
theme maps and measure hover) is a wider gate change that must not ride on this bug fix. P2/P3 are
deferred.

DECISION FLAGGED FOR REVIEW: P1 (`text-gray-600` light, `dark:text-gray-400`) vs P2 (keep the standard
`text-gray-500 dark:text-gray-400` muted pair and move `hover:*` out of the base `day` slot) — P1 is the
smallest, lowest-blast-radius fix and passes every measured state; P2 preserves the standard muted pair
and removes the base-hover leak class-wide, at the cost of changing the hover surface of every day state.
P1 pairs light `gray-600` with `dark:gray-400`, which departs from the kit's default `gray-500` muted
pair (the styling skill's rule forbids the inverted `gray-400`/`dark:gray-500` pair, not `gray-600`).

## Throughput / order

Sequential, one implementer, one slice: the three product files (theme, spec, README) are interdependent
and already carry this task's uncommitted partial edits; committing them together keeps the contract
spec and README in the same change as the slot. Fix commit first, then the completion report commit on
`REPORT.md` (or the report in the same change with the fix if the implementer keeps the task paths
together; report commit must name only its own path). No parallel batches.

## Baseline gates (planner, working tree = base `7be48b7d` + this task's partial edits)

- Broken-state proof at base: recorded axe failure
  `workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/evidence/review-head-playwright.log:475-486`
  (`color-contrast`, `#99a1af` on `#ffffff`, 2.6:1, target `2027-01-10 > .dcf-calendar__day-number`);
  planner probe reproduced it 2/2 (`evidence/REPRO.md`, `evidence/calendar-repro-probe.log`).
- `npm run playwright -- tests/playwright/features/new-pages.a11y.spec.ts --grep "calendar page" --reporter=list`:
  `1 passed (5.4s)`, exit 0 on the partial edit (`evidence/calendar-axe-partial.log`);
  `test-results/feature-pages-artifacts/axe-calendar.json` -> `violations: []`, 32 passes
  (`evidence/axe-calendar-partial.json`). Expected at head after the fix: same pass; the audit must not
  be weakened.
- `npm run test:fast -- --include='calendar/components/calendar/*.spec.ts' --include='theme/entry-tokens.spec.ts'`:
  3 files, 90 tests passed (`calendar.component.spec.ts` 43, `calendar.utils.spec.ts` 23,
  `theme/entry-tokens.spec.ts` 24), 5.31s, exit 0 (`evidence/calendar-vitest.log`).
- `rtk proxy npm run lint`: exit 0, `All files pass linting.` (`evidence/calendar-lint.log`).
- Dev server `http://localhost:8110/`: HTTP 200 (owner-run; reused, never restarted; `ng serve` never
  run). Playwright webServer reused it; the graph backend it starts is its own ephemeral process.

## Complexity

- Score: 4
- Justification: 3 product files (`calendar/theme.ts`, `calendar.component.spec.ts`, `calendar/README.md`)
  plus the task `REPORT.md`; one published theme-contract slot default changes (`calendarTheme.dayOutside`,
  exported by `src/calendar/public-api.ts:7`) and its contract spec, isolated to the calendar entry and
  `/features/calendar`; one named proof (existing calendar axe test) and one hover contrast probe; well
  under the 150k-token budget.

## Regression test

not needed: the existing Playwright axe test `tests/playwright/features/new-pages.a11y.spec.ts:152`
already fails at base for the bug's reason (recorded review log `review-head-playwright.log:475-486`;
planner probe reproduced the identical violation 2/2 in `evidence/REPRO.md`) and passes once the slot is
corrected; the token change is locked by the updated calendar theme contract spec
(`calendar.component.spec.ts` day-states test), updated in the same change. No new test file is needed.

## Tokens

planner: not available
implementer: not available
