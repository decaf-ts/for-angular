---
author: claude/sonnet-5.5
session: e0a3db21-07dc-4f85-9e59-1a148b9dbae0
date: 2026-10-15
resolved_by: "claude/sonnet-5.5"
resolved_session: "e0a3db21-07dc-4f85-9e59-1a148b9dbae0"
resolved_at: "2026-10-15"
resolution: "fixed"
resolution_note: "implemented by codex luna in a worktree; published FESM scan path not yet verified against a real package build"
---

# Ticket — Consumer-compilable Tailwind entry served by the lib

## Context

On 2026-10-15, while removing duplicated style files from the consumer app `dsh-angular/src-angular`, the owner asked whether the lib could also serve Tailwind for the consumer. Reference app `ew-frontend` loads only the package `main.scss` and uses no Tailwind of its own.

## What is missing, and what stands in its place

- The package ships `assets/core.css`, compiled by `npm run build:lib-css` (`tailwindcss -i src/lib/tailwind.lib.css -o src/assets/core.css`). Its `@source` scans only `src/lib/**`, so `core.css` contains only the utility classes the LIB templates use.
- A consumer that needs any other Tailwind utility has no supported way to get it.
- Today the consumer app keeps its own `tailwind.css`, a copy of the lib's `src/tailwind.theme.css` (as `tailwind.theme.css`), and its own `@tailwindcss/postcss` setup. That duplicates every utility already present in `core.css`.
- Blocked by this absence: consumer apps cannot drop their own Tailwind pipeline and theme copy.

## Suggested approach (owner decision: the lib serves Tailwind for the consumer)

- Ship a consumer-compilable entry in the package. Example: a CSS file that imports Tailwind, the lib theme tokens and the `@custom-variant dark` definition, and uses `@source` to scan the lib's compiled templates in the installed package. The consumer adds a single `@source` line for its own app. The consumer's build compiles the entry, so output contains lib classes plus app classes once, with no duplicated theme file in the consumer.
- Avoid emitting utilities twice when the consumer also loads `main.scss` (which already pulls `core.css`). Either add a `main.scss` variant without `core.css`, or document that the new entry replaces `core.css`.
- Expose the entry through the package exports / assets copy so `@decaf-ts/for-angular/assets/...` resolves.
- Document usage in the README / `usage.md` and in the `decaf-angular-consumer-migration` skill.

## Open points to decide during implementation

- How the dark variant and theme tokens stay in sync between `src/lib/tailwind.lib.css` and the shipped entry (single source vs generated copy).
- Confirm the consumer needs `@tailwindcss/postcss` in its own build (expected: yes).

## Interim

Until this is done, the consumer app keeps its own `tailwind.css` (option chosen by the owner as the interim).

## Closing instruction

**"The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it."**
