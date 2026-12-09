---
author: claude-code/claude-sonnet-5-5
session: unknown
date: 2026-10-21
resolved_by: "claude-code/claude-sonnet-5-5"
resolved_session: "unknown"
resolved_at: "2026-10-21"
resolution: "fixed"
---

# TICKET: menu route filter: filterHandler replaces auth handler; shell passes global menu config

## Context
Recorded while committing an already-implemented change to the menu and shell components (branch `refs1_renderOnce`, 2026-10-21).

## Problem
- The menu auth handler was handed to the build handler, so every custom build handler had to remember to apply it.
- Three overlapping ways (input, `handlers` bundle, global DI config) existed to supply each handler.
- Dead `??` chains in handler resolution.
- The shell had no way to forward a filter to the menu.

## Done
- Renamed `handleAuth` / `MenuAuthHandler` / `handlers.auth` to `filterHandler` / `MenuFilterHandler` / `handlers.filter`.
- The menu component now filters routes (exported `filterRoutes`; recursive; a denied route drops its subtree; no mutation) BEFORE calling the build handler.
- `MenuBuildHandler = (routes) => items`; `buildMenuFromRoutes` renamed `builMenu` by the owner and only builds.
- Menu inputs reduced to `filterHandler` / `buildHandler` / `refreshHandler` (+ `items`); the `handlers` input was removed.
- The global config (`DECAF_MENU_CONFIG` / `provideDecafMenu`) is now read by the SHELL component and bound to the imenu inputs.
- Added `ShellMenu.filterHandler` to `ShellModel` (runtime function: works only for model instances, not repository records).
- READMEs updated; specs rewritten.

## Breaking changes
- A standalone menu no longer reads `provideDecafMenu`.
- The `handlers` input is removed.
- Renamed API as listed above.

## Known follow-up (out of scope)
- Shell `ngOnDestroy` override with a signal flag should become `DestroyRef` + a plain boolean (the owner will rewrite the shell).

## Status
Resolved.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.
