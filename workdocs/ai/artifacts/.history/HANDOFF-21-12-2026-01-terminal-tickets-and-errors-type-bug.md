---
author: claude-code/claude-sonnet-5-5
session: f912fe38-b2d1-4903-8bc8-bb68a0a69405
date: 2026-12-21
---

# HANDOFF-21-12-2026-01 - terminal tickets and errors.type bug

## Goal of next session

Work only these three items:

1. `TICKET-21-12-2026-04`: terminal emulator component in the `terminal` entry, ported from dsh.
2. `TICKET-18-12-2026-02`: `files` and `terminal` specs fail only in multi-spec bundles.
3. `BUG-21-12-2026-05`: library i18n catalogs lack `errors.type`.

## State of play

- Branch `DECAF-26_control-size-tokens` (head `2dbd58d9`), not merged into `DECAF-26_newForAngular`; the owner validates first. See `git log origin/DECAF-26_control-size-tokens..HEAD`.
- Nothing pushed since `f95a07f9`: the push waits on the owner's uncommitted `src/app/AppRoutes.ts`. Never edit, revert or commit that file.
- None of the three items has been started (artifacts listed below). The demo app already has `errors.type` in `src/assets/i18n`; only the library catalogs lack it.
- Gantt work is approved by the owner (commits up to `2dbd58d9`).
- The owner is consolidating demo pages under `features/x`; route fixes wait until that ends.

## Open decisions

- Terminal emulator: xterm becomes a new dependency of the `terminal` entry; confirm how it is declared (peer or direct) and the transport interface before building.
- How work is dispatched: in this session the owner wanted small changes sent straight to an implementer, without planner. Ask before opening a planner.

## Skills to use

- `decaf-angular-component` (workdocs/ai/skills): layout, theme.ts and reuse rules for the new component.
- `decaf-angular-styling` (workdocs/ai/skills): control size and font tokens.
- `decaf-angular-testing` (workdocs/ai/skills): scoped `test:fast` runs and the multi-spec failure.
- `decaf-angular-storybook` (workdocs/ai/skills): story for the terminal component.

## Artifacts

- [TICKET-21-12-2026-04](TICKET-21-12-2026-04-terminal-emulator-component-based-on-dsh.md)
- [TICKET-18-12-2026-02](TICKET-18-12-2026-02-files-terminal-specs-fail-in-multi-spec-bundle.md)
- [BUG-21-12-2026-05](BUG-21-12-2026-05-library-i18n-catalogs-lack-errors-type.md)
