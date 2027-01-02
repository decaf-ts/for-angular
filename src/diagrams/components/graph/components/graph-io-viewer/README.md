# `ngx-decaf-graph-io-viewer`

Read-only node I/O viewer for the inspection split view: JSON (default), table, schema, raw
and binary views with byte/line cap, search, pagination, full-payload download and binary
file previews. When an `error` input is present it replaces the value rendering with the kit
danger `ngx-decaf-alert`: error name as header, message as body and the full stack projected
preformatted. Built on the kit standard: `ngx-decaf-alert`, `ngx-decaf-button`, `ngx-decaf-icon`,
`ngx-decaf-input` and `ngx-decaf-select`, with the Tailwind class map in `theme.ts` and no
component stylesheet.

## Consumer API

```html
<ngx-decaf-graph-io-viewer
  [title]="'Run inputs'"
  [value]="value()"
  [error]="error()"
  [runId]="runId()"
  [nodeId]="nodeId()"
  [field]="'inputs'"
/>
```

Inputs: `title`, `value`, `error` (`{ name?, message?, stack? } | null`), `runId`,
`nodeId`, `field` (`inputs` | `outputs`). Mode/state signals: `mode`, `searchQuery`,
`page`, `pageSize`, `downloadFallback`, `downloadError`; methods `setMode`, `setSearch`,
`clearSearch`, `setPage`, `nextPage`, `previousPage`, `download`, `paginationSummary`,
`onSearchInput`, `onPageSizeChange`, plus the kit value handlers `handleSearchValue` and
`handlePageSizeValue`. Exported helpers (`graphIoCapText`, `graphIoSchemaRowsOf`,
`graphIoBinariesOf`, `graphIoWithoutBinaries`, `isNetworkClassError`, etc.) are unchanged.

## Behaviour contracts

- Error presentation: `error` renders a `color="danger"` `ngx-decaf-alert` (`role="alert"`,
  non-closable, `translatable=false`, no animation) with `error.name || 'Error'` as header,
  `errorMessage()` as message and `error.stack`, when present, as a `<pre>` projected into the
  alert content slot (`data-testid="graph-io-error-stack"`). The `<pre>` keeps line breaks
  (`whitespace-pre-wrap`), wraps (`break-words`), is selectable (`select-text`) and scrolls when
  long (`max-h-96 overflow-auto`). The alert host carries `data-testid="graph-io-error"`. It binds
  the shared `graphIoErrorAlertTheme` (`theme.ts`) through `[theme]`: the icon sits at the top of
  the row (`items-start`), the surface has no border and no shadow, and the content drops the
  vertical divider line; the icon badge, the danger colors and the dark palette stay the alert
  defaults.
- Caps (bytes/lines), schema flattening/depth bounds, aggregate table byte budget, binary
  collapse/listing, download fetch/fallback/error classification and pagination math are
  unchanged.
- Mode tabs are `role="tablist"`/`role="tab"` (underline strip, uppercase labels) with
  roving `tabindex` and ArrowLeft/ArrowRight/Home/End keyboard switching; the body is the
  `role="tabpanel"`.
- Search is a kit input with an `sr-only` linked label; the clear action is a round kit
  button with `x`; `data-testid` attributes (`graph-io-toolbar`, `graph-io-search`,
  `graph-io-search-clear`, `graph-io-match-count`, `graph-io-search-empty`,
  `graph-io-pagination`, `graph-io-pagination-summary`, `graph-io-page-prev`,
  `graph-io-page-next`, `graph-io-page-status`, `graph-io-page-size`) are preserved.
- Previous/next are round kit buttons (`chevron-left`/`chevron-right`) bound `[disabled]`;
  binary View/Download are kit anchor buttons (`href`, `target="_blank"`, `download`).
- Page-size select maps `[10, 25, 50, 100]` through `pageSizeSelectOptions` and
  `handlePageSizeValue`; `[disableClear]="true"` keeps no clear affordance.

## Styling

- Class strings live in `theme.ts` (`graphIoViewerTheme`, 49 slots from `root`/`panel`/
  `header` through table, schema, error stack, binary files and pagination); every colour utility
  carries its `dark:` counterpart. No component SCSS. The error block style slots (`error`,
  `errorTitle`, `errorCode`) were removed when the block moved into `ngx-decaf-alert`; only
  `errorStack` remains.
- The result surface is a bordered rounded panel with a sticky-header table; JSON/raw blocks
  are monospaced; status banners are tinted (error/warning) surfaces.

## Gotchas (do not regress)

- `data-testid` sits on the kit host element (search input, select): it is a host-query hook,
  not directly on the native input. Tests that type must target the inner `input`.
- The two panes (inputs/outputs) mount the viewer twice: tab/panel ids derive from the
  per-instance `viewerId` counter, never static ids.
- Deferred to the pending spec round: `graph-io-viewer.component.spec.ts` and
  `tests/playwright/graph/graph-node-inspection.spec.ts` select removed `.graph-io__*` hooks
  (`.graph-io__title`, `.graph-io__json`, `.graph-io__truncated`, `.graph-io__table*`);
  `src/theme/entry-tokens.spec.ts` still lists the removed SCSS file.

## Spec and story

`graph-io-viewer.stories.ts` beside this file: `objectValue`, `arrayValue`, `primitiveValue`,
`errorValue`, `errorWithoutStack`, `empty`, `tableMode`, `tableModeArrayOfRecords`, `rawMode`, `emptyObject`,
`emptyArray`, `downloadEnabled`, `truncatedPayload`, `darkMode`. Spec:
`graph-io-viewer.component.spec.ts` (includes the `error alert` suite: danger alert header/
message/projected preformatted stack, fallback title and no stack block without a stack).
