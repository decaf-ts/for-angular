# Entry component contract port — builders slice: dashboard

**Approved**: 2026-12-16 - user: "use o time faster e siga com o handoff 01a28156-d137-7c02-9726-943b665864af" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap row 15 of the shared `entry-component-contract-port` inventory,
`DcfBuilderDashboardComponent` (`ngx-decaf-builder-dashboard`, added 2026-12-10 in `946806ba`,
entry `builders`). It is the first `pending` row in the series; row 14 (`DcfBarcodeComponent`) and
row 16 (`DcfCalendarComponent`) are `ported` and stay outside this spec.

Today the component already lives in its own folder with five of the six contract artifacts, a
147-line LLM README, `@Dynamic()`, the `DcfFormDirective` base, `OnPush`, a story with a closing
`Dark mode` entry and palette-only classes (zero off-palette hex in the folder). The roadmap gap is
the theme file name and what that hides: the theme sits at
`src/builders/dashboard/builder-dashboard.theme.ts` (364 lines) instead of `theme.ts`, so the
program gate (and every other component contract) cannot resolve it; the theme's 33 slots are
proven only for the edit-button family (C29 at
`src/builders/dashboard/builder-dashboard.component.spec.ts:639`), leaving 28 slots unasserted; the
`confirmOverlay` slot (lines 267 and 355) is rendered by no template or class reference, so it can
never be proven; the gap preset (`handleGapChange`) has no test and the density/position maps are
walked only partially; and the README's Testing command (`npm test -- --include=...`, line 143)
does not forward arguments under this repository's owner rule.

The cost is a contract that reads as delivered but is not: the next component copies a theme file
the gate does not find, and a slot nobody renders survives as an API a consumer can reference. When
this ships, `theme.ts` is the single home of the dashboard's class map, union types and sizing
constants, every one of its slots is proven through the rendered DOM in the state that renders it,
every key of the three union-keyed maps reaches the component, and the roadmap gate resolves the
row. Nothing changes for a user of the component: the class strings move byte for byte, the markup
renders the same classes and the story keeps its surface.

## Shape

This reuses the contract folder and proof pattern already delivered in
`src/harness-ui/projects/harness-workspace-picker/` (theme.ts + every-slot DOM walk) and
`src/gen-ui/components/genui-block/` (theme.ts as the folder's only types/constants module). No new
abstraction is introduced; the component's data-shape module `builder-dashboard.types.ts`
(`DashDocument`, `DashPlacement`, `DashPaletteEntry`, the persisted composition consumers bind to)
and its helper module `builder-dashboard.utils.ts` stay where they are. The rules that change an
outcome (nothing behavioural here) stay in the component class; the proof of the theme contract
runs in the component spec, where the repository's tests can reach it.

1. `DcfBuilderDashboardComponent` (exists) imports its theme from `src/builders/dashboard/theme.ts`
   (new) and keeps every public member, selector, input, output and signal.
2. `builder-dashboard.component.html` (exists) binds each class from the `theme` property, the
   palette drag hook included, so the hook string lives only in the theme.
3. `builder-dashboard.component.spec.ts` (exists) walks every slot of `builderDashboardTheme`
   through the rendered DOM and every key of the three union-keyed maps through the component.
4. out: `src/builders/public-api.ts` (exists) re-exports the same theme symbols from
   `./dashboard/theme`; the story at `src/stories/builders/dashboard-builder.stories.ts` (exists)
   and the rendered markup keep the same class strings.

```mermaid
flowchart LR
    A["DcfBuilderDashboardComponent (exists)"] --> B["src/builders/dashboard/theme.ts (new)"]
    B --> C["builder-dashboard.component.html (exists)"]
    A --> C
    D["builder-dashboard.component.spec.ts (exists)"] --> B
    E["src/builders/public-api.ts (exists)"] --> B
    F["src/stories/builders/dashboard-builder.stories.ts (exists)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - `DcfBuilderDashboardComponent`, its inputs, outputs, models, signals and handlers keep their names, types and behavior; only the theme module path and the dead slot change |
| stored data | nothing to migrate - the persisted shape is `DashDocument` and it does not move; the theme carries class strings only |
| readers | `src/builders/public-api.ts` keeps exporting the same theme symbols from the new path; the component spec imports `./theme`; the `.scss` header names `theme.ts`; the demo app imports the component class by its deep relative path (`src/app/models/BuilderDashboardModel.ts`, `src/app/models/ngx-providers.spec.ts`) and keeps working unchanged |

Data: none - the change moves class strings, types and constants between modules; it reads and writes no stored data.

## Surface

None - nothing is consumed outside: the selector `ngx-decaf-builder-dashboard`, the inputs and
models `cols`, `rows`, `density`, `layout`, `showGrid`, `allowDuplicates`, `mode`,
`buttonEditPosition`, `document`, `gap`, the outputs `saveEvent` and `deletedEvent`, and every
public handler keep their names, types and defaults. The only public detail that moves is the
module path of the theme symbols, which `@decaf-ts/for-angular/builders` re-exports unchanged.

## Landing

None - no persisted schema, no new dependency and no external consumer binds to the deep theme
module; the secondary entry's barrel keeps the same exported symbols.

## Criteria

### S1: theme module contract (P1)

The dashboard's theme, union types and sizing constants reach the single `theme.ts` home the
component contract defines, without changing behavior.

**Acceptance Criteria**

1. The system SHALL place the dashboard theme at `src/builders/dashboard/theme.ts` with module path
   `builders/dashboard/theme`, SHALL delete
   `src/builders/dashboard/builder-dashboard.theme.ts`, and SHALL update the component, the
   component spec, `src/builders/public-api.ts` and the `.scss` header so no file under
   `src/builders` references `builder-dashboard.theme`.
2. The `theme.ts` module SHALL export `IBuilderDashboardTheme`, `builderDashboardTheme` declared
   `as const satisfies IBuilderDashboardTheme`, the union types `DashboardGap`,
   `DashboardDensity`, `DashboardLayout`, `BuilderDashboardMode` and
   `BuilderDashboardEditButtonPosition`, and the constants
   `BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS`, `DASHBOARD_GAP_MARGINS`,
   `DASHBOARD_CELL_HEIGHTS`, `PALETTE_DRAG_CLASS` and `PALETTE_DRAG_SELECTOR`; the theme SHALL
   declare exactly these 33 slots: `root`, `editor`, `palette`, `paletteHeading`, `paletteIcon`,
   `paletteItems`, `paletteItem`, `paletteDrag`, `paletteEmpty`, `paletteToggle`, `settingsGroup`,
   `settingsLabel`, `settingsHelp`, `configSummary`, `configSummaryItem`, `workspace`, `canvasWrap`,
   `canvas`, `tile`, `tileIcon`, `tileLabel`, `tileDelete`, `actions`, `closeButton`, `editButton`,
   `editButtonLabel`, `editButtonPositions`, `confirmCard`, `confirmTitle`, `confirmText`,
   `confirmActions`, `read`, `delete`.
3. The component SHALL keep its selector `ngx-decaf-builder-dashboard`, its `templateUrl`/`styleUrl`
   pair, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, the `extends DcfFormDirective` base, the
   `elementClass` member and every public member named in AC 10; the template SHALL bind the palette
   drag hook through `[class]="theme.paletteDrag"` so the `dcf-builder-dashboard-palette-drag`
   literal exists only in `theme.ts`.
4. WHERE a theme slot is declared, the system SHALL render it from at least one template or class
   reference (`theme.<slot>` or `builderDashboardTheme.<slot>`); the `confirmOverlay` slot SHALL be
   absent because no template or class renders it.
5. The component `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values,
   zero functional colour literals and zero `color-mix` literals, and no relative `src/lib` import.

### S2: proof, documentation and gates (P1)

The theme contract is proven through the rendered DOM, the union-keyed maps are walked key by key,
and the shared roadmap and gates are green at the reviewed HEAD.

**Acceptance Criteria**

6. The spec SHALL assert every one of the 33 slots through the rendered DOM with
   `expectSlotRendered`, reading each class string from `builderDashboardTheme`, and SHALL reach
   each slot in a state that renders it: the edit canvas, the open settings panel, a placed palette
   entry, an empty palette (the dashboard catalog stubbed to zero entries), the `view` surface and
   the DELETE operation.
7. The spec SHALL walk every key of the three union-keyed maps through the component - the five
   `BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS` anchors, the three `DASHBOARD_GAP_MARGINS` presets and
   the three `DASHBOARD_CELL_HEIGHTS` presets - proving the gap preset reaches the engine margin,
   the density preset the engine cell height and the position its anchor classes; an invalid
   `buttonEditPosition` SHALL resolve to `bottom-right`.
8. The spec SHALL keep the 29 existing behaviour tests (C1-C29) passing without weakening any
   assertion.
9. The component README SHALL keep its What it is, Consumer API, behavior contracts, persistence
   shape, editing-vs-read, Gotchas and Testing sections, and its Testing command SHALL read
   `npm run test:fast -- --include='**/builder-dashboard.component.spec.ts'`; the `.scss` header
   SHALL name `theme.ts`.
10. The shared roadmap row 15 SHALL read `in spec entry-component-contract-port-builder-dashboard` in
    `roadmap.md` and `evidence/inventory.tsv`, rows 14 and 16 SHALL stay outside this spec, and at
    the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-builder-dashboard/check-builder-dashboard-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
11. The scoped unit run SHALL pass `builder-dashboard.component.spec.ts`, the app run SHALL pass
    (the demo app imports the component in `src/app/models/BuilderDashboardModel.ts`,
    `src/app/models/ngx-providers.spec.ts` and `src/app/AppRoutes.spec.ts`), and
    `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit` and
    `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| Every other roadmap row (18+ charts, 46+ agent rows, the primitives/slots/terminal/files rows) | Each takes its own spec from the roadmap; row 15 is the first pending row and is a very large component on its own |
| Moving `DashDocument`, `DashPlacement` or `DashPaletteEntry` out of `builder-dashboard.types.ts` | They are the persisted composition consumers bind to and the story imports from the entry barrel; no program gap names them, and moving them changes a delivered public shape for no contract gain |
| Moving `builder-dashboard.utils.ts` or `dashboard-catalog.service.ts` | Pure helpers and the shared catalog service, not theme configuration; the contract folder keeps them |
| Moving the settings option arrays (`gapOptions`, `colsOptions`, `densityOptions`, `layoutOptions`) into `theme.ts` | They are template data bound to select inputs, not class maps; no component in the repository keeps option arrays in `theme.ts`, and the contract names class maps, types and constants |
| Changing any rendered class, spacing, colour, copy or i18n key; adding a visual state | The change is contract alignment: the class strings move byte for byte and the story surface stays as delivered |
| Adding `ChangeDetectionStrategy.OnPush` anywhere or removing it | The component already declares it; POLICY 2026-12-16 keeps an existing one and does not add one that is missing |
| Rewriting the story, adding a story spec entry, or changing the story's module JSDoc | The story already proves the surface in light and dark; the contract gate only resolves its location and dark entry |
| Moving the component into a `components/<name>/` folder | The six artifacts already live together in `src/builders/dashboard/`; only the theme file's name is a gap |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped spec, lint and the two typechecks settle this change; the change is not packaging-visible |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the gate fails if one appears in the spec folder |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rows in this spec | Only row 15 (`DcfBuilderDashboardComponent`) | The component is very large (1159-line class, 300-line template, 655-line spec, GridStack lifecycle), so it takes a spec of its own; the series rule allows two rows only for smaller components that share no file | n |
| Theme file target | `src/builders/dashboard/theme.ts`, module path `builders/dashboard/theme` | The component skill fixes `theme.ts` as the file name next to `<name>.component.ts`; every delivered contract folder uses it and the program gate resolves it | n |
| Dead slot | Remove `confirmOverlay` | No template or class reference renders it; the theme-contract decision requires every declared slot proven through the DOM, and an unrenderable slot cannot be proven. Removing it is the smallest truthful theme | n |
| Palette drag hook | Add a `paletteDrag` slot carrying `dcf-builder-dashboard-palette-drag`, bind it with `[class]` on the palette button host, and derive `PALETTE_DRAG_SELECTOR` from it | Today the class is a template literal and a component constant kept in sync by a comment; the theme is the single class-map home and the spec can prove the hook renders | n |
| Settings option arrays | Stay in the component class | They are data bound to `ngx-decaf-select` inputs, not class maps; no repository precedent keeps them in `theme.ts` (checked in `src/lib/components/*/theme.ts`) | n |
| `saaskit/angular` counterpart | Inspected; the reference holds the same component and the same old theme file name, differing only in formatting (union layout and indentation) | Owner instructed to inspect the reference for a partial migration before planning; nothing there is migrated further than this checkout, so the port is contract alignment here | y |
| Proof states for gated slots | The spec stubs `DcfDashboardCatalogService` to an empty palette for `paletteEmpty` and opens the settings panel for the settings slots; every other slot renders in the edit, view or DELETE fixtures | The catalog registry is bundle-global (`dashcomponent('ngx-decaf-card', ...)` in the spec), so an empty palette needs the stubbed service; gated slots need their state entered first | n |
| `uid` / registration surface | Not touched: the component extends `DcfFormDirective` (the base contract) and already carries `@Dynamic()` and `elementClass` | The row lists no missing base or registration; adding an `IDecafComponent` implementation would duplicate the base | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual or data source binds this change; the contract is defined by the program policy,
the component skill and the roadmap row.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "use o time faster e siga com o handoff 01a28156-d137-7c02-9726-943b665864af".
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` row 15, `evidence/inventory.tsv` row 15; rows 14 and 16 `ported`).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is not added to an existing component; the graph editor is excluded.
- Delivered slices of the same shape: `workdocs/ai/specs/.history/entry-component-contract-port-workspace-picker/` (plan, checks, contract gate, evidence index) and `workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/`.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, secondary-entry isolation), `decaf-angular-styling` (palette and dark rules), `decaf-angular-testing` (theme slot proof through the DOM), `decaf-angular-storybook` (story location and dark entry).
- Current state: `src/builders/dashboard/builder-dashboard.component.ts` (1159 lines; theme imports at 59 and 65, `@Dynamic()` at 100, `templateUrl` at 116, `styleUrl` at 117, `OnPush` at 118, class at 120 extending `DcfFormDirective`, theme getter at 128-130, `elementClass` at 389-391, palette hook constants at 76 and 79); `builder-dashboard.theme.ts` (364 lines; types at 18, 28, 38, 49, 59; interface at 117-299; `confirmOverlay` at 267 and 355; constant at 310-364); `builder-dashboard.component.html` (300 lines; `[class]="elementClass"` at 1, delete branch at 2-26, palette drag literal at 205, `#gridEl` grid at 246); `builder-dashboard.component.scss` (11 lines; stale theme name at 6, `:host` rule only); `builder-dashboard.component.spec.ts` (655 lines, 29 tests C1-C29; theme imports at 26-27; `expectSlotRendered` at 90-101; C29 at 639-654); `src/builders/public-api.ts` (theme export at 8); `README.md` (147 lines; Testing command at 143); `src/stories/builders/dashboard-builder.stories.ts` (`DarkMode` export at 133); demo app consumers `src/app/models/BuilderDashboardModel.ts:11` and `:22`, `src/app/models/ngx-providers.spec.ts:9` and `:54`, `src/app/AppRoutes.ts:297`.
- Contract analogs: `src/harness-ui/projects/harness-workspace-picker/theme.ts` and its spec's every-slot walk; `src/gen-ui/components/genui-block/theme.ts` (theme.ts as the folder's only types/constants module); the program gate `workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`.
- `saaskit/angular` reference checkout `/home/demerson/development/saaskit/angular/src/builders/dashboard/` (read-only): same component, template, stylesheet, theme, types, utils and README; `builder-dashboard.component.ts`, `builder-dashboard.theme.ts`, `builder-dashboard.utils.ts` and the spec differ from this checkout in formatting only (union member layout, indentation, one signature on one line).
- i18n: `src/lib/i18n/data/en.json` and `pt.json` hold the `component.dashboard.*` keys the template uses; no key is added, renamed or removed.
