---
author: claude-code/deepseek-v4.1-flash-2
session: 4d26140c-f4f5-496e-be71-fbdbb8e55bc4
date: 2026-12-21
---

# BUG-22-12-2026-02: Calendar outside-month day text fails WCAG AA contrast

Found while planning the calendar `color-contrast` axe failure reported in
`workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/REVIEW-21-12-2026.md`
finding 2, on 2026-12-21, on branch `DECAF-26_newForAngular` (base `7be48b7d`). Compared with the
read-only master checkout at `/home/demerson/development/_outros/for-angular` (HEAD `eb5ed532`).

## Symptom

`tests/playwright/features/new-pages.a11y.spec.ts:152` (`calendar page: named grid, labelled
controls, and a keyboard day grid`, route `/features/calendar`, audit root `ngx-decaf-page`) fails
axe `color-contrast` on an enabled adjacent-month day:

```
button[data-calendar-date="2027-01-10"] > .dcf-calendar__day-number.tabular-nums.leading-tight
Element has insufficient color contrast of 2.6 (foreground color: #99a1af, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
```

Recorded in `workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/evidence/review-head-playwright.log:475-486`.
Reproduced 2/2 on the live page by the planner probe
(`workdocs/ai/tasks/BUG-22-12-2026-02-calendar-outside-day-contrast/evidence/REPRO.md`,
`calendar-repro-probe.log`).

Root cause: `src/calendar/components/calendar/theme.ts:226` declares the outside-day slot with the
inverted muted-text pairing `text-gray-400 dark:text-gray-500`:

```ts
dayOutside: 'dcf-calendar__day--outside border border-transparent bg-transparent text-gray-400 dark:text-gray-500',
```

Tailwind v4 `gray-400` is `#99a1af` (`oklch(70.7% 0.022 261.325)`) — 2.60:1 on white; `dark:text-gray-500`
is `#6a7282` — 3.41:1 on the dark card (`#181f2e`) and 3.67:1 on the dark page (`#101828`). Both fail
AA for 14px normal text. This pairing is explicitly forbidden by
`workdocs/ai/skills/decaf-angular-styling/SKILL.md:101-104`; `src/lib/tokens.spec.ts` locks the
corrected `text-gray-500 dark:text-gray-400` pairing for two lib templates but does not enumerate
the calendar theme.

Master used a hand-written stylesheet (`src/calendar/components/calendar.component.scss:116-118`,
`.dcf-calendar__day--outside { color: var(--dcf-color-gray-5, #8a949e); }`) and a hand-written
`/calendar` page; the branch replaced it with the Tailwind theme slot and the model route
(`src/app/models/CalendarPageModel.ts:114-117`, `minDate: CalendarHandler.todayKey()`), which
enables trailing adjacent-month days (for example 2027-01-10 in the December 2026 grid).

The stopped implementer left an uncommitted partial edit (`text-gray-400` -> `text-gray-500` light,
`dark:text-gray-400`). It fixes the resting state in both palettes (4.84:1 light, 6.34:1 dark) and
dark hover (5.64:1), but the light hover state is still 4.39:1: the base `day` slot applies
`hover:bg-gray-100` (`#f3f4f6`) behind the outside day, and `gray-500` on `gray-100` is below the
4.5:1 floor. Axe does not exercise `:hover`, so the Playwright test passes on the partial edit.

## Suggested fix / starting point

Fix the product in `calendarTheme` (`src/calendar/components/calendar/theme.ts`), not the test:
keep `dark:text-gray-400` and use a light text token that clears AA in both resting and hover
states — `text-gray-600` (`#4a5565`: 7.56:1 on white, 6.87:1 on `hover:bg-gray-100`; dark `gray-400`
stays 6.34:1 resting / 5.64:1 hovering). Then update the theme contract spec
(`src/calendar/components/calendar/calendar.component.spec.ts`, the day-state colour assertions)
and the component README (`src/calendar/components/calendar/README.md`, "Theme and accessibility")
in the same change. Keep the uncommitted partial edits' structure (both spec and README already
describe the outside-day token); only the light token changes to `text-gray-600` and the hover
state is stated in the README. Do not weaken or exclude the axe test, and do not touch the disabled
state's `opacity-40` (WCAG 1.4.3 exempts inactive controls; axe skips disabled days).

Verify with the scoped calendar axe test
(`npm run playwright -- tests/playwright/features/new-pages.a11y.spec.ts --grep "calendar page" --reporter=list`),
the scoped calendar Vitest run (`npm run test:fast -- --include='calendar/components/calendar/*.spec.ts' --include='theme/entry-tokens.spec.ts'`)
and `rtk proxy npm run lint`; the dev server on port 8110 is owner-run and must be reused, never
restarted.

Task folder: `workdocs/ai/tasks/BUG-22-12-2026-02-calendar-outside-day-contrast/`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
