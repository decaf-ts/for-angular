---
author: claude/haiku-5.5
session: unknown (subagent; caller did not pass a session id)
date: 2026-12-21
---

# TICKET-21-12-2026-02 - searchbar does not translate a bound placeholder

## Context

Filed 2026-12-21 on branch `DECAF-26_control-size-tokens`. Found while reviewing i18n of library components. Task: file tickets only.

## What is missing

`ngx-decaf-searchbar` renders a bound `placeholder` verbatim. A translation key passed by the consumer (for example `app.search.placeholder`) shows as raw text. Only the component's own fallback is translated.

## What stands in its place

- `src/lib/components/searchbar/searchbar.component.ts:383` is the `resolvedPlaceholder` computed: `this.placeholder() ?? this.translatedPlaceholder()`. The comment at `:378` says the bound value is kept verbatim on purpose ("a bound literal 'Search' is kept").
- `src/lib/components/searchbar/searchbar.component.html` binds `[placeholder]="resolvedPlaceholder()"` and `aria-label` from the same value.
- The translated fallback comes from `component.searchbar.search` (`:500-533`).

## Blocked by its absence

Consumers in multi-language apps must translate the string themselves before binding. Some other components (for example `table`, `[placeholder]` at `table.component.html:19-24`) pass translated keys in their own locale. The behaviour is inconsistent.

## Decision needed

Decide first whether the searchbar should translate a bound value. Options:
1. Translate when the bound value is a known catalog key (`translate` pipe returns a different string), keep literals as-is.
2. Keep verbatim and document it in `README.md` as a consumer duty.

Option 1 changes a deliberate contract (see the comment at `:378`), so ask the owner before implementing.

Starting point: `searchbar.component.ts:238-250, 366-383, 500-533`; `searchbar.component.spec.ts`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
