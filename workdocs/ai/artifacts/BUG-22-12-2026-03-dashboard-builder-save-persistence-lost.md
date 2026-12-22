---
author: claude-code/deepseek-v4.1-flash-2
session: f2608031-6d68-4730-aad0-3b50a58854de
date: 2026-12-21
---

# BUG-22-12-2026-03: Dashboard builder save persistence lost on the model route

Found while planning fix round 1 of `TICKET-21-12-2026-07` from `REVIEW-21-12-2026.md` (non-refusing
note on the dashboard-builder test title), on 2026-12-21. Compared the branch with the read-only
`master` checkout at `/home/demerson/development/_outros/for-angular` (HEAD `eb5ed532`).

## Symptom

On the branch model route `/builders/dashboard` (`BuilderDashboardModel`,
`src/app/AppRoutes.ts:245-250`) saving a dashboard composition does not persist it, and a saved
composition cannot be read back:

- `DcfBuilderDashboardComponent.handleSave()` serializes the composition and only emits:
  `this.saveEvent.emit(saved)` and `this.submitEventEmit(saved, 'DcfBuilderDashboardComponent')`
  (`src/builders/dashboard/builder-dashboard.component.ts:907-916`).
- `BuilderDashboardModel` declares no `@uihandlers` and no handler
  (`src/app/models/BuilderDashboardModel.ts:25-31`); the route (`AppRoutes.ts:245-250`) wires no
  save consumer and no repository/adapter. `DcfRenderableDirective`/`NgxTransactionHandler` run
  the submit event, but the model has no handler to persist the `DashDocument`.
- The editor's Close button only switches the display to view mode
  (`handleExitEditMode`, `builder-dashboard.component.ts:743-745`); there is no persistence
  path and no master Create/Read/Update/Delete toolbar.

Master had working persistence in the hand-written page that the model route replaced:

- `master:src/app/pages/dashboard-builder/dashboard-builder.page.ts:20` — storage key
  `dashboard-builder:composition`; `:85-86` — `persist()` writes
  `localStorage.setItem(STORAGE_KEY, JSON.stringify(this.document))`; `:108-112` — `onSave` stores
  the document and calls `persist()`; `:72-79` — `load()` reads it back; `:94-97` —
  `setOperation('read' | 'update' | 'delete')` restores the saved document; `:129` — delete clears
  the stored key.
- `master:tests/playwright/dashboard-builder.spec.ts:27-45` —
  `compose a dashboard from the palette and persist it (create -> read)`; `:63-69` — read mode
  test clicks the `Read` toolbar button, which reloaded the saved composition.

Reproduce: open `/builders/dashboard` logged in, place a palette tile, click Save dashboard,
reload the route or check `localStorage.getItem('dashboard-builder:composition')` — nothing is
stored (key absent), and there is no control that reads a saved composition back. The branch
Playwright test `tests/playwright/dashboard-builder.spec.ts:32` only enters view mode through
Close; its committed title still claimed "persist it (create -> read)" (fix round 1 renames it).

## Root cause

The route consolidation (`a09c7185 refactor(app): consolidate demo routes on the model pages`)
replaced the hand-written `DashboardBuilderPage` with `BuilderDashboardModel` + the library
`ngx-decaf-builder-dashboard`. The persistence lived only in the removed page component
(`persist`/`load` over `localStorage`); the library builder intentionally delegates storage to the
consumer (`src/builders/dashboard/README.md`, "Persistence shape": "storage belongs to the
consumer (repository/adapter)"), and the new model route never replaced that consumer.

## Suggested fix / starting point

Add the missing route-level consumer for the builder save/delete events, for example a
`BuilderDashboardHandler` referenced from `BuilderDashboardModel` through `@uihandlers`/`@uionrender`:

- subscribe to the builder's `saveEvent` (or handle the `submit` event) and persist the
  `DashDocument` (`src/builders/dashboard/builder-dashboard.types.ts`) to `localStorage` under
  `dashboard-builder:composition` (or a decaf repository/adapter);
- restore a saved document on render through the component's `document` input and show it in view
  mode (`modeInput = 'view'`); expose the master Create / Read / Update / Delete transitions the
  route needs;
- clear the stored document on whole-dashboard delete (`deletedEvent`);
- then prove it in `tests/playwright/dashboard-builder.spec.ts` by restoring the persistence/read-back
  assertion (save -> reload/read -> placed tile composition still rendered), not only the view-mode
  switch.

Also check with the owner whether the palette shrinking from 3 entries on master to 2
(`src/app/dashboard-palette.ts`) is intentional; it is part of the same route parity difference
(`workdocs/ai/analisys/playwright-master-vs-branch-21-12-2026.md`, sub-legs #7).

Related: `TICKET-21-12-2026-07` fix round 1 keeps the honest Playwright title
(`compose a dashboard from the palette and switch to read mode (create -> view)`) and flags the
lost persistence rather than hiding it.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
