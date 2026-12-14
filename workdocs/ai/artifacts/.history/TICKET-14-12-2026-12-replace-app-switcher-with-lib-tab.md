---
author: claude/claude-haiku-5-5
session: unknown
date: 2026-12-14
---

# TICKET-14-12-2026-12 - replace the demo app's app-switcher with the library ngx-decaf-tab

## Context

Found 2026-12-14 while planning TICKET-14-12-2026-04 (tab empty panel and clipped focus ring). The owner decided that the right fix for the app-level switcher is to replace it with the library tab component, not to patch it.

## What is missing

The demo app has its own switcher component that is not part of the library. The library `ngx-decaf-tab` should render these layouts and tabs instead:

- `app-switcher` (`src/app/components/switcher/switcher.component.ts`, `.html`, `theme.ts`) is a demo-app component. It extends the library tab behavior and renders engine child definitions. `AppSwitcherType` is `'switcher' | 'tabs' | 'column'`.
- `type: 'column'` in `src/app/layouts/ProductGridLayout.ts:38`, used through `@uichild(SideLayout.name, 'app-switcher', ...)`, registered with `static ngxProviders = [AppSwitcherComponent]`. Route `/layouts/grid`, `src/app/AppRoutes.ts:385-390`.
- `type: 'column'` in `src/app/layouts/ProductLayout.ts:29`, used by `src/app/pages/layout-replica/layout-replica.page.ts:67`. That page also imports `AppSwitcherComponent` at lines 28 and 49. Route `/layouts/flex`, `src/app/AppRoutes.ts:391-397`.
- `src/app/components/card-title/card-title.component.html:12-24` renders `<app-switcher [mode]="'toggle'" [type]="'tabs'" [items]="tabs">` only inside `@if (tabs)`. The only pages that use `app-card-title` (`src/app/pages/graph/list/workflow-list.page.html:4-12` and `src/app/pages/graph/executions/workflow-execution-list.page.html:4-8`) never pass `tabs`. That path is dead code today.
- Specs that reference the switcher: `src/app/layouts/layout-replica.spec.ts:91,204`, `src/app/models/ngx-providers.spec.ts:35,82`, `src/app/pages/layout-replica/layout-replica.page.spec.ts:57`.
- Known defect carried by app-switcher: its own copy of a focusable empty tab panel (`switcher.component.html:56-63`, type `'tabs'`). The library tab gets its fix in TICKET-14-12-2026-04, so replacing the switcher removes this copy.

## What stands in its place

The demo app's own switcher, with its own tab panel markup and its own theme, renders the grid and flex layouts and the card-title tabs.

## Blocked by its absence

The demo app cannot use the library tab for these layouts, so the library tab fixes (TICKET-14-12-2026-04) do not reach them, and the demo app keeps a duplicate, non-library tab implementation.

## Owner rule for `type: 'column'`

Use `ngx-decaf-layout` (owner, 2026-12-14), no column mode in the tab. The layouts' stacked children render through the existing library `ngx-decaf-layout` (`src/lib/components/layout/`); `ngx-decaf-tab` gets no column mode and no engine inputs. Do not keep a local app component for it.

## Wanted (owner)

- Remove `app-switcher`: the component, its theme, its specs and its registrations.
- Render the grid and flex layouts, and the card-title tabs if they are kept, with the library `ngx-decaf-tab`. Use library components only.
- Drop the dead `tabs` path of `app-card-title` if nothing needs it.

Acceptance:

- `/layouts/grid` and `/layouts/flex` render as before (before and after screenshots).
- No reference to `app-switcher` remains in `src/`.
- The layouts render their stacked children through `ngx-decaf-layout`; no column mode is added to `ngx-decaf-tab` (owner, 2026-12-14).
- Full suite `npm run test:fast` is green.
- Lint is clean.

## Depends on

TICKET-14-12-2026-04 (library tab fixes) lands first.

## Suggested fix or starting point

- Read first: `src/app/components/switcher/` (all files), `src/app/layouts/ProductGridLayout.ts`, `src/app/layouts/ProductLayout.ts`, `src/app/pages/layout-replica/layout-replica.page.ts`, `src/app/components/card-title/card-title.component.html`, and the library tab under `src/lib/components/` (the `ngx-decaf-tab` component).
- Decide the `column` rendering question above before editing the layouts.
- Verify each page visually in the dev server before and after the change.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
