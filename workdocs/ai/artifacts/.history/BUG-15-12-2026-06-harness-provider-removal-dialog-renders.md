---
author: claude-code/glm-5.3-flash
session: not available
date: 2026-12-15
---

# BUG-15-12-2026-06 - Harness provider removal dialog renders literal placeholder braces

## Context

Found 2026-12-15 while reviewing Wave 11 of the spec `workdocs/ai/specs/features/new-components-stories-and-pages/` (commit 3e30f3ef, branch `DECAF-26_newForAngular`), during the browser verification of `/harness/providers` (dev server `npm start` on port 8110, Playwright). Out-of-scope finding per the spec's REVIEWER-PROMPT.md verdict rules: the defect predates this wave, so the Wave 11 review proceeds without blocking on it.

## Symptom and evidence

The removal confirmation dialog of `ngx-decaf-harness-provider-manager` renders its translation placeholders with literal braces around the substituted values:

- Dialog title: `Remove provider “{openai}”?` — expected `Remove provider “openai”?`.
- Pinned-sessions paragraph: `{1} session(s) are pinned to this provider and will fall back to the default:` — expected `1 session(s) are pinned…`.

The values themselves ARE substituted (the demo provider id `openai`, the count `1`); only the wrapping braces are literal.

Reproduce: start the app (`npm start`, port 8110), log in, open `/harness/providers`, click the Remove action of the OpenAI record (`[data-testid="provider-remove-openai"]`) — the confirmation dialog shows the title and paragraph above.

## Root cause

The lib catalog strings for the dialog use ngx-translate-style double-brace interpolation `{{param}}`, but this repository's global `I18nParser` wraps decaf `sf()`, whose parameter convention is SINGLE braces `{param}`; with `{{provider}}` the outer braces render literally around the substituted value. Evidence:

- `src/lib/i18n/data/en.json:1579` — `"removeTitle": "Remove provider “{{provider}}”?"` (check the sibling pinned-sessions count key and the `pt.json` counterpart for the same pattern).

This is the same convention family documented as BUG-18-11-2026-01 and in the `decaf-angular-component` skill's i18n row ("params use SINGLE braces {param} — {{param}} renders with literal braces").

Pre-existing reachability: the dialog and its catalog keys were delivered with the Wave 4 component, and the Storybook story `RemovalConfirm` (`src/stories/harness-ui/harness-provider-manager.stories.ts`) already renders it, so the defect was user-visible before Wave 11.

## Suggested starting point

Change `{{param}}` to `{param}` in the affected `harness.ai.providers` dialog keys in `src/lib/i18n/data/en.json` and `pt.json`; while there, audit the neighboring `harness.ai.*` keys in both catalogs for the same double-brace pattern. Verify the rendered dialog afterwards (the Storybook `RemovalConfirm` story is the cheapest check).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
