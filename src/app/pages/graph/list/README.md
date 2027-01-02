# Graph workflow list (`src/app/pages/graph/list`)

LLM-facing guide for the workflow list page folder. Components are app-owned
(`src/app`), so i18n keys live in the app catalogs `src/assets/i18n/en.json` and
`pt.json`, never in `src/lib/i18n/data`.

## `WorkflowListPage` (`app-workflow-list`)

### What it is

Routed page at `/features/workflows` listing every workflow the selected engine exposes
(`graph/engines/{engineId}/workflows` when the manifest advertises catalogue browsing,
legacy `GET /graph/workflows` otherwise). Built on the kit standard: Tailwind class map
in `theme.ts`, `ngx-decaf-card`, `ngx-decaf-card-title`, `ngx-decaf-card-description`,
`ngx-decaf-button`, `ngx-decaf-select` and `ngx-decaf-list`; no component stylesheet.

### Behavior contracts

- `ngOnInit` loads the capability manifest then the rows; `ionViewWillEnter` reloads on
  each page entry; `ngAfterViewInit` refreshes the list.
- A manifest failure renders a `role="alert"` banner (`data-testid="workflow-list-failure"`)
  with a Retry button (`onRetry`); the legacy rows still load when the engine cannot
  browse.
- The Create workflow button renders only when `canCreateWorkflow()` is true and
  navigates to `/features/graph/create` through `onCreate()`.
- The engine selector renders only when `canSelectEngine()` is true. `ngx-decaf-select`
  emits `{ value }` on `changeEvent`; `onEngineChange` accepts that payload and the
  legacy Ionic `CustomEvent` `{ detail: { value } }` shape.
- Rows render through `ngx-decaf-list` (`customSource`, no searchbar, refresher on) with
  custom item tag `app-graph-workflow-item` from `GraphWorkflowListModel`.
- Routes and i18n keys (`graph.workflows.*`) are unchanged; test ids
  `workflow-list-page`, `workflow-list-title`, `workflow-list-failure` and
  `workflow-list-engine` are stable hooks.

### Styling

- Class strings live in `theme.ts` (`workflowListTheme`): `page`, `header`, `headerText`,
  `createButton`, `failure`, `failureMessage`, `engineFilter`, `engineSelect`, `list`.
- `ngx-decaf-card` owns the page surface and vertical rhythm; the page adds only outer
  padding (`p-4 md:p-6`) inside `ion-content`.
- Light and dark palettes use `dark:` utilities driven by `html.dcf-palette-dark`.

## `GraphWorkflowItemComponent` (`app-graph-workflow-item`)

### What it is

Custom `ngx-decaf-list` row renderer for a workflow summary: a thin bordered kit card
(`ngx-decaf-card size="blank" [borders]="true" [divider]="false" boxShadow="none"`) with
the tinted workflow glyph, the name (fallback: translated `graph.workflows.untitled`),
small last-updated metadata and three round `ngx-decaf-button` actions: past executions,
run and open.

### Behavior contracts

- Clicking the row open region navigates to `/features/workflows/<workflowId>` forwarding
  the selected engine as query param.
- Run is disabled when `canRunScenario()` is false (engine blocks runs or the row carries
  `runnable: false`); `runLabelKey()` names the reason through the translated `ariaLabel`
  and `title`. Opening, running and history actions all call `stopImmediatePropagation()`
  before navigating.
- The action buttons expose translated `ariaLabel`s; glyphs render through
  `ngx-decaf-icon` (`sitemap`, `history`, `player-play`, `edit`).

### Styling

- Class strings live in `theme.ts` (`graphWorkflowItemTheme`): `row`, `open`, `iconWrap`,
  `iconSize`, `content`, `name`, `meta`, `actions`, `actionIconSize`.
- The component reads this map through `viewTheme` (never `theme`): the inherited
  `DcfListItemComponent.theme` input belongs to the default list-item renderer contract
  and must keep its `IListItemTheme` type.
- Existing DOM hooks (`graph-workflow-item`, `graph-workflow-item__open`,
  `graph-workflow-item__name`, `graph-workflow-item__actions`) stay for tests and probes;
  no component SCSS.

### Gotchas (do not regress)

- The specs query `ngx-decaf-button` inside `.graph-workflow-item__actions` and read
  its native `button` (aria-label, `disabled`); the row is no longer an Ionic
  `ion-button`, so `shadowRoot`, `aria-disabled` and `button-disabled` no longer exist.
  The page spec swaps `AppCardTitleComponent` for a test host through
  `TestBed.overrideComponent`.
- In Storybook (zoneless page shell) the page stories can render the empty state because
  the list refresh runs before the `[data]` binding propagates; the routed app (zone)
  renders the rows. Unrelated to this restyle; the page logic was not changed.

### Spec and story

`workflow-list.page.spec.ts`, `graph-workflow-item.component.spec.ts`,
`workflow-list.stories.ts` and `graph-workflow-item.stories.ts` beside this README.
Stories: `catalogue`, `legacyFallback`, `failureBanner`, `multiEngine`, `createBlocked`,
`empty`, `DarkMode`; `named`, `unnamed`, `runBlocked`, `DarkMode`.
