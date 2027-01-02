# Graph workflow executions (`src/app/pages/graph/executions`)

LLM-facing guide for the workflow execution list page folder. Components are app-owned
(`src/app`), so i18n keys live in the app catalogs `src/assets/i18n/en.json` and
`pt.json`, never in `src/lib/i18n/data`.

## `WorkflowExecutionListPage` (`app-workflow-execution-list`)

### What it is

Routed page at `/features/workflows/:workflowId/runs` listing a workflow's past
executions through `ngx-decaf-list`. Built on the kit standard: Tailwind class map in
`theme.ts`, `ngx-decaf-card`, `ngx-decaf-card-title`, `ngx-decaf-card-description` and
`ngx-decaf-list`; no component stylesheet.

### Behavior contracts

- `ngOnInit` reads the `workflowId` route param and loads `listRuns`; `ionViewWillEnter`
  reloads on each page entry; `ngAfterViewInit` refreshes the list.
- `onListEvent` handles the item events: `replay` navigates to
  `/features/graph/read/:workflowId` with `replayRun=<runId>`, `delete` calls `deleteRun`
  and reloads (surfacing `deleteError` with `role="alert"`). Replay failures surface
  through `replayError`.
- Rows render through `ngx-decaf-list` (`customSource`, no searchbar, refresher on) with
  custom item tag `app-graph-run-item` from `GraphRunListModel`.
- Routes and i18n keys (`graph.executions.*`) are unchanged; test ids
  `workflow-execution-list-page`, `workflow-execution-list-title`,
  `workflow-execution-replay-error` and `workflow-execution-delete-error` are stable
  hooks.

### Styling

- Class strings live in `theme.ts` (`workflowExecutionListTheme`): `page`, `header`,
  `headerText`, `error`, `list`.
- `ngx-decaf-card` owns the page surface and vertical rhythm; the page adds only outer
  padding (`p-4 md:p-6`) inside `ion-content`.
- Light and dark palettes use `dark:` utilities driven by `html.dcf-palette-dark`.

## `GraphRunItemComponent` (`app-graph-run-item`)

### What it is

Custom `ngx-decaf-list` row renderer for a workflow execution: a thin bordered kit card
(`ngx-decaf-card size="blank" [borders]="true" [divider]="false" boxShadow="none"`) with
the tinted run glyph, the status badge (`ngx-decaf-badge`, semantic colour from the run
status), small created-at metadata and round `ngx-decaf-button` replay/delete actions.

### Behavior contracts

- `statusColor(status)` maps run statuses to badge colours: `success` for
  succeeded/completed/success, `error` for failed/error, `info` for
  running/started/in_progress, `warning` for queued/pending/cancelled/canceled/paused,
  `light` otherwise. The badge text stays the raw status string.
- Replay emits a `replay` list event with the row's `runId`; delete is offered only for
  finished runs (`succeeded`, `failed`, `cancelled`) and emits a `delete` event. Both
  call `stopImmediatePropagation()`.
- Action buttons expose translated `ariaLabel`s and `title`s; glyphs render through
  `ngx-decaf-icon` (`player-play`, `reload`, `trash`).

### Styling

- Class strings live in `theme.ts` (`graphRunItemTheme`): `row`, `iconWrap`, `iconSize`,
  `content`, `meta`, `actions`, `actionIconSize`.
- The component reads this map through `viewTheme` (never `theme`): the inherited
  `DcfListItemComponent.theme` input belongs to the default list-item renderer contract
  and must keep its `IListItemTheme` type.
- Existing DOM hooks (`graph-run-item`, `graph-run-item__status`,
  `graph-run-item__actions`, `graph-run-item__delete`) stay for tests and probes; no
  component SCSS. The status element is now an `ngx-decaf-badge` host carrying
  `graph-run-item__status`.

### Gotchas (do not regress)

- `graph-run-item.component.spec.ts` queries `ngx-decaf-button` inside
  `.graph-run-item__actions` and reads its native `button` (aria-label); the replay
  glyph assertion finds the `ngx-decaf-icon` inside the kit button. The row is no
  longer an Ionic `ion-button`, so `shadowRoot` and `button-native` no longer exist.
- In Storybook (zoneless page shell) the page stories can render the empty state because
  the list refresh runs before the `[data]` binding propagates; the routed app (zone)
  renders the rows. Unrelated to this restyle; the page logic was not changed.

### Spec and story

`workflow-execution-list.page.spec.ts`, `graph-run-item.component.spec.ts`,
`workflow-execution-list.stories.ts` and `graph-run-item.stories.ts` beside this README.
Stories: `executions`, `DarkMode`; `completed`, `failed`, `running`, `queued`,
`DarkMode`.
