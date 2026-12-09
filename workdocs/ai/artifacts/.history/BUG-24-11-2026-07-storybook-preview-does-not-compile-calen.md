---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-24
resolved_by: "claude/sonnet-5.5"
resolved_session: "01RD8YPqkP3fmxcaz8onp7uV"
resolved_at: "2026-11-24"
resolution: "fixed"
resolution_note: "calendar story aligned with DcfCalendarComponent API (calendarEvents, monthNavigate); storybook:build green"
---

# Storybook preview does not compile: calendar stories fail against the installed ui-decorators

## What was being done

On 2026-11-24, the orchestrator started Storybook (`npx ng run lib:storybook`) to render the Ionic branch of the select while verifying BUG-12-11-2026-01.

## Symptom and evidence

The preview build fails and Storybook never serves. The output ends with `SB_BUILDER-WEBPACK5_0003 (WebpackCompilationError)` and "Broken build, fix the error above", after `preview compiled with 7 errors`, all in `src/stories/calendar.stories.ts`:

- 23:7, TS2322: Type 'never[]' is not assignable to type 'Record<string, UIFunctionLike>'.
- 53:25, TS2345: Argument of type 'CalendarMonthChangeEvent' is not assignable to parameter of type 'number'.
- 91:9, 92:9, 93:9, 94:9 and 95:9, TS2353: Object literal may only specify known properties, and 'id' does not exist in type 'UIFunctionLike'.

The stories file was last changed in commit e9475d02 (2026-11-21). The installed `@decaf-ts/ui-decorators` is 0.23.0 while `package.json` declares 0.20.9; the open TICKET-14-10-2026-03 covers linking the new release. Whether the errors come from the newer types or from the stories was not investigated.

Reproduce: run `npx ng run lib:storybook` and read the first error block of the output.

## Suggested fix or starting point

Align the calendar stories with the `UIFunctionLike` shape of the installed release (handler map entries, event payload type), or settle the ui-decorators version first (TICKET-14-10-2026-03) and then fix the stories. Consider a type check of the stories in the gates, so Storybook cannot break silently.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
