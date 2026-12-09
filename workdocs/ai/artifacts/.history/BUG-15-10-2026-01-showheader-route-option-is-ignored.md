---
author: codex/gpt-6-luna
session: 01a14022-044d-7170-b222-1962a409c020
date: 2026-10-15
resolved_by: "codex/gpt-6-luna"
resolved_session: "01a14022-044d-7170-b222-1962a409c020"
resolved_at: "2026-10-15"
resolution: "fixed"
---

# `showHeader` route option is ignored

## Found

Found while addressing the route option bug on 2026-10-15. A consumer declares `@uipage({ path: 'home', ..., showHeader: false })`, but the shell still renders the header.

## Symptom and evidence

- Route configuration types expose `showMenu` but no `showHeader`: `src/lib/engine/uidecorators/types.ts:43` and `src/lib/engine/interfaces.ts:217`.
- Route conversion copies `config.showMenu` to route data, but has no corresponding `showHeader` copy: `src/lib/engine/routes.ts:319-320`.
- `NgxMenuService` resolves only the deepest defined `data.showMenu`, defaulting to `true`: `src/lib/services/menu/menu.service.ts:64-72, 86-108`.
- The shell places `<ngx-decaf-header>` under the same `menuService.visible()` condition as the menu: `src/lib/components/structure/shell/shell.component.html:33-41`.

Reproduce by configuring a route with `showMenu: true` and `showHeader: false`; the generated route data omits `showHeader`, and the shell displays the header. A route with `showMenu: false` hides the header only because the shell couples both elements to menu visibility.

## Suggested fix

Add and propagate `showHeader?: boolean` in the route option and route data. Resolve the deepest defined `data.showHeader` in `NgxMenuService`, defaulting to `true` and recomputing on `NavigationEnd`; expose that value as a signal. Gate the shell header with both `menuService.visible()` and the new header visibility signal to preserve the current behavior when the menu is hidden. Add focused service and shell specs for the option.

The agent that resolves this MUST move this file to <bugs-history-dir> in the same change that completes it.
