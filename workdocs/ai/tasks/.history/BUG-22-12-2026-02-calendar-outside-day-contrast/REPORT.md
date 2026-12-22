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

## Implementer completion report

### What changed and why

- `src/calendar/components/calendar/theme.ts:226` — `calendarTheme.dayOutside` light token raised
  from `text-gray-500` to `text-gray-600` (`dark:text-gray-400` unchanged), implementing P1: the
  resting light state, the light `hover:bg-gray-100` cell hover, and both dark states now clear
  WCAG AA (7.56 / 6.87 / 6.34 / 5.64:1).
- `src/calendar/components/calendar/calendar.component.spec.ts:729,737` — the day-states test expects
  `text-gray-600` for the outside state and its base-colour regex matches `gray-600`; `gray-900`,
  `white` and `dark:text-(?:white|gray-400)` unchanged.
- `src/calendar/components/calendar/README.md:83` — "Theme and accessibility" names `text-gray-600`
  (`dark:text-gray-400`) and the AA contrast in both palettes including the `hover:bg-gray-100`
  cell hover.
- No template, base `day` slot, disabled `opacity-40`, other state slot or axe test changed.
- Generated CSS: `npm run check:lib-css` passes before and after the change — `.text-gray-600` and
  `.dark\:text-gray-400` are already generated in `src/assets/core.css`, so no regeneration was
  needed and `src/assets/core.css` (which also carries another ticket's uncommitted kanban change)
  was neither staged nor modified.

### Commits

- `c20caa5b` — `DECAF-26 fix(calendar): raise outside-day text to AA contrast in light`
  (`theme.ts`, `calendar.component.spec.ts`, `README.md`; `Status: in review`; no attribution).
- Docs commit for this `REPORT.md` follows separately.

### Gates (foreground, after the implementation)

1. Calendar axe test — `npm run playwright -- tests/playwright/features/new-pages.a11y.spec.ts --grep "calendar page" --reporter=list`:
   `1 passed (5.0s)`, exit 0, elapsed 5.55s (`evidence/implementer-after-calendar-axe.log`);
   `test-results/feature-pages-artifacts/axe-calendar.json` -> `violations: []`
   (copied `evidence/axe-calendar-after.json`).
2. Calendar unit tests — `npm run test:fast -- --include='calendar/components/calendar/*.spec.ts' --include='theme/entry-tokens.spec.ts'`:
   3 files, 90 tests passed, exit 0, elapsed 30.15s
   (`evidence/implementer-after-calendar-vitest.log`).
3. Lint — `rtk proxy npm run lint`: `All files pass linting.`, exit 0, elapsed 13.24s
   (`evidence/implementer-after-lint.log`).
4. Contrast/visual probe — `node workdocs/ai/tasks/BUG-22-12-2026-02-calendar-outside-day-contrast/evidence/calendar-repro-probe.mjs`:
   real-head measurements light rest 7.56 PASS, light hover 6.87 PASS, dark rest 6.34 PASS,
   dark hover 5.64 PASS; axe `partial-working-tree` violations `[]`; exit 0, elapsed 3.57s
   (`evidence/implementer-after-contrast-probe.log`).
5. Generated CSS freshness — `npm run check:lib-css`: all three assets ok, exit 0 (after the edit).

### REPRO output before (planner baseline, `evidence/calendar-repro-probe.log`, working tree partial edit)

```
AXE[broken-head-run-1] serious/critical violations: [{"id":"color-contrast","impact":"serious","nodes":[{"target":["button[data-calendar-date=\"2027-01-10\"] > .dcf-calendar__day-number.tabular-nums.leading-tight"],"summary":"Fix any of the following:\n  Element has insufficient color contrast of 2.6 (foreground color: #99a1af, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1"}]}]
AXE[broken-head-run-2] serious/critical violations: [{"id":"color-contrast","impact":"serious","nodes":[{"target":["button[data-calendar-date=\"2027-01-10\"] > .dcf-calendar__day-number.tabular-nums.leading-tight"],"summary":"Fix any of the following:\n  Element has insufficient color contrast of 2.6 (foreground color: #99a1af, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1"}]}]
AXE[partial-working-tree] serious/critical violations: []
MEASURE[partial-light-rest] date=2027-01-01 color=oklch(0.551 0.027 264.364) bg=rgb(255, 255, 255) opacity=1 contrast=4.84 PASS
MEASURE[partial-light-hover] date=2027-01-01 color=oklch(0.551 0.027 264.364) bg=oklch(0.967 0.003 264.542) opacity=1 contrast=4.39 FAIL
MEASURE[partial-dark-rest] date=2027-01-01 color=oklch(0.707 0.022 261.325) bg=oklab(0.999994 0.0000455678 0.0000200868 / 0.03) opacity=1 contrast=6.34 PASS
MEASURE[partial-dark-hover] date=2027-01-01 color=oklch(0.707 0.022 261.325) bg=oklch(0.278 0.033 256.848) opacity=1 contrast=5.64 PASS
AXE[proposed-gray-600-light] serious/critical violations: []
MEASURE[proposed-light-rest] date=2027-01-01 color=rgb(74, 85, 101) bg=rgb(255, 255, 255) opacity=1 contrast=7.56 PASS
MEASURE[proposed-light-hover] date=2027-01-01 color=rgb(74, 85, 101) bg=oklch(0.967 0.003 264.542) opacity=1 contrast=6.87 PASS
```

### REPRO output after (real head, `evidence/implementer-after-contrast-probe.log`)

```
AXE[broken-head-run-1] serious/critical violations: [{"id":"color-contrast","impact":"serious","nodes":[{"target":["button[data-calendar-date=\"2027-01-10\"] > .dcf-calendar__day-number.tabular-nums.leading-tight"],"summary":"Fix any of the following:\n  Element has insufficient color contrast of 2.6 (foreground color: #99a1af, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1"}]}]
AXE[broken-head-run-2] serious/critical violations: [{"id":"color-contrast","impact":"serious","nodes":[{"target":["button[data-calendar-date=\"2027-01-10\"] > .dcf-calendar__day-number.tabular-nums.leading-tight"],"summary":"Fix any of the following:\n  Element has insufficient color contrast of 2.6 (foreground color: #99a1af, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1"}]}]
AXE[partial-working-tree] serious/critical violations: []
MEASURE[partial-light-rest] date=2027-01-01 color=oklch(0.446 0.03 256.802) bg=rgb(255, 255, 255) opacity=1 contrast=7.56 PASS
MEASURE[partial-light-hover] date=2027-01-01 color=oklch(0.446 0.03 256.802) bg=oklch(0.967 0.003 264.542) opacity=1 contrast=6.87 PASS
MEASURE[partial-dark-rest] date=2027-01-01 color=oklch(0.707 0.022 261.325) bg=oklab(0.999994 0.0000455678 0.0000200868 / 0.03) opacity=1 contrast=6.34 PASS
MEASURE[partial-dark-hover] date=2027-01-01 color=oklch(0.707 0.022 261.325) bg=oklch(0.278 0.033 256.848) opacity=1 contrast=5.64 PASS
AXE[proposed-gray-600-light] serious/critical violations: []
MEASURE[proposed-light-rest] date=2027-01-01 color=rgb(74, 85, 101) bg=rgb(255, 255, 255) opacity=1 contrast=7.56 PASS
MEASURE[proposed-light-hover] date=2027-01-01 color=rgb(74, 85, 101) bg=oklch(0.967 0.003 264.542) opacity=1 contrast=6.87 PASS
```

(The `broken-head-run-*` lines are the probe's injected base-state simulation and `proposed-*` its
injected `#4a5565` check; the real head is the `partial-*` run.)

### Deviations and flagged decisions

- Deviations from the prompt: none.
- New flagged decisions: none; the planner's P1-vs-P2 flag above stands and P1 was implemented as
  decided.
- Pre-existing prettier warning on `src/calendar/components/calendar/theme.ts:213` (`title` line) also
  exists at HEAD and is outside this change; left untouched.

### Documented symbols

- None: the changed interface member (`ICalendarTheme.dayOutside`, `theme.ts:196`) carries no JSDoc
  of its own, and no documentation comment changed; the component README was updated.

### Frontend report

- **Reference Map**
  - Target: `src/calendar/components/calendar/theme.ts:226` (`dayOutside` slot);
    `calendar.component.spec.ts:706-744` (day-states contract); `README.md:83` (Theme and accessibility).
  - Analog: `src/agent/components/chat-knowledge-base-selector/theme.ts:121-123` (`queueStatus`
    muted pair `text-gray-500 dark:text-gray-400`; `queueDismiss` muted light `text-gray-600` on
    `hover:bg-gray-100` with `dark:text-gray-400 dark:hover:bg-gray-800`);
    `src/calendar/components/calendar/theme.ts:223` (`weekday` pair), `:224` (base `day` with
    `hover:bg-gray-100` / `dark:hover:bg-gray-800`).
  - Kit primitives used: none (Tailwind utility token string only).
  - Styles and tokens inherited: Tailwind `gray-600` light / `dark:text-gray-400` token pair from
    the base `day` hover surface (`theme.ts:224`); no new token.
  - Repository rules applied: `workdocs/ai/skills/decaf-angular-styling/SKILL.md:89-104` (dark
    variant + muted pairing, inverted pair forbidden), `:141-143` (base `hover:*` repaints state
    variants — hover measured); `decaf-angular-component` (theme slot contract, README in same
    change); `decaf-angular-testing` (scoped spec run, contrast proven by computation/probe, not
    eyeballed); `AGENTS.md` / `workdocs/ai/project/instructions.md` (no axe exclusion, no weakened
    assertion, dev server reused on 8110, screenshots never committed).
  - Axe consumer test read-only: `tests/playwright/features/new-pages.a11y.spec.ts:152-167` (audit
    root `ngx-decaf-page`, no exclusions), untouched.
  - Gaps: none.
- **Deviations from the analog**: light outside-day token is `text-gray-600` (the analog's muted
  pair is `gray-500`; `queueDismiss` is the `gray-600` + `hover:bg-gray-100` analog), per the
  planner's decision; flagged above by the planner.
- **Quality checklist**
  - Decoration: verified — no decoration added, token swap only.
  - States: verified — light rest, light hover, dark rest, dark hover measured on the live page;
    disabled state unchanged and untouched.
  - Accessibility: verified — WCAG 2.2 AA contrast in both palettes rest+hover (probe), axe clean
    on the calendar page; keyboard/aria unchanged; axe test unmodified.
- **Screenshots** (gitignored, not committed), taken on the owner-run dev server
  `http://localhost:8110/features/calendar` at 1280x900 and 390px, light and dark, pointer off and
  over the first enabled outside day (`2027-01-01`), under
  `workdocs/ai/reports/bug-22-12-2026-02-calendar-shots/`:
  - before: `before-light-wide-rest.png`, `before-light-wide-hover.png`,
    `before-dark-wide-rest.png`, `before-dark-wide-hover.png`,
    `before-light-narrow-rest.png`, `before-light-narrow-hover.png`,
    `before-dark-narrow-rest.png`, `before-dark-narrow-hover.png`
  - after: `after-light-wide-rest.png`, `after-light-wide-hover.png`,
    `after-dark-wide-rest.png`, `after-dark-wide-hover.png`,
    `after-light-narrow-rest.png`, `after-light-narrow-hover.png`,
    `after-dark-narrow-rest.png`, `after-dark-narrow-hover.png`
  - Dark shots were opened and confirmed dark; light hover shot shows the `hover:bg-gray-100` surface.
- **Kit findings worth a ticket**: none new (P2/P3 deferred by the planner).
- **Token report**: `implementer: not available` (harness exposes none; see `## Tokens`).
