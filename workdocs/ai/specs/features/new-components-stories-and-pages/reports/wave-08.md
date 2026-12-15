# Wave 8 completion report - graph weak upgrade, files leftovers and gen-ui engine stories I

## Delivered

7 story files and 7 companion specs under `src/stories/<package>/`, flat in the package folders per the Interface contract:

| Component | Story | Companion spec |
| --- | --- | --- |
| `GraphTemplatesGalleryComponent` | `src/stories/diagrams/graph-templates-gallery.stories.ts` | `src/stories/diagrams/graph-templates-gallery.stories.spec.ts` |
| `AtFileDockComponent` | `src/stories/files/at-file-dock.stories.ts` | `src/stories/files/at-file-dock.stories.spec.ts` |
| `AtFilePickerComponent` | `src/stories/files/at-file-picker.stories.ts` | `src/stories/files/at-file-picker.stories.spec.ts` |
| `GenuiDiagramComponent` | `src/stories/gen-ui/genui-diagram.stories.ts` | `src/stories/gen-ui/genui-diagram.stories.spec.ts` |
| `GenuiEchartComponent` | `src/stories/gen-ui/genui-echart.stories.ts` | `src/stories/gen-ui/genui-echart.stories.spec.ts` |
| `GenuiMapComponent` | `src/stories/gen-ui/genui-map.stories.ts` | `src/stories/gen-ui/genui-map.stories.spec.ts` |
| `GenuiMermaidComponent` | `src/stories/gen-ui/genui-mermaid.stories.ts` | `src/stories/gen-ui/genui-mermaid.stories.spec.ts` |

Every story imports its component and types from the secondary entry alias (`@decaf-ts/for-angular/diagrams`, `/files`, `/gen-ui`), uses `getStoryMeta` and `darkModeTemplate`, covers the component inputs/outputs/states, and closes with a `Dark mode` story that enters in dark and carries the in-canvas theme toggle. Companion specs carry a `Storybook contract` describe and assert meta title/component, every exported story and the meta/per-story args.

## Coverage per component

- **Graph Templates Gallery:** open dialog with the built-in `GRAPH_WORKFLOW_TEMPLATES` list, closed state (`open: false`), custom template list, `templateSelected` / `importRequested` / `dismissed` outputs wired with `fn()` and driven by `play`, dark mode.
- **At File Dock:** draft tokens filtered against `indexed`, `remove` / `open` outputs wired with `fn()` and driven by `play`, `enabled: false` disabled state, no-mention state that hides the dock, dark mode.
- **At File Picker:** ranked `files` list, `query` filter, `loading` status, `truncated` note, `disabled` selection guard, empty list, `pick` output wired with `fn()` and driven by `play`, dark mode.
- **Gen UI Diagram:** rendered SVG with nodes, zones, labeled edge kinds and title, all node category types, `light` / `dark` / `editorial` variants, long bilingual labels, localized empty state (no nodes), dark mode.
- **Gen UI Echart:** default bar preset, all 14 presets gallery, raw sanitized `option` node, localized failure state (rejecting engine loader), instance disposal on destroy via a story toggle, dark mode.
- **Gen UI Map:** offline markers, routes and location selection through the list (writing the field on `GenuiBlockState`), pre-selected location state, localized empty state (no locations), dark mode.
- **Gen UI Mermaid:** rendered SVG state (injected engine stub), loading state (pending engine load), unsupported-kind error state, failing-engine error state, dark mode.

## Deviations / flagged decisions

- The plan calls `GraphTemplatesGalleryComponent` and `AtFileDockComponent` weak-story upgrades, but the current tree has no standalone story files for them (`graph-headerbar` and `at-file-composer` stories do not reference them either). The direct stories were created at the specified paths; there was no existing story id to preserve.
- `GenuiDiagramComponent` exposes no loading or error surface: it renders the diagram or the localized empty state (`diagram.empty`). Covered states are render, empty, variants, node types and long labels.
- `GenuiMapComponent` exposes no error surface: it renders markers/routes or the localized empty state (`map.empty`). Covered states are markers, routes, selection and empty.
- `GenuiEchartComponent` and `GenuiMermaidComponent` load their engines through `GenuiAssetLoaderService` from the harness plugin route, which Storybook does not serve. The stories inject a story-level `GenuiAssetLoaderService` provider (real `echarts` module, a deterministic SVG stub for Mermaid, rejecting/never-resolving loaders for error/loading) so states render deterministically without network assets.
- No missing locale keys found; `src/lib/i18n/data/en.json` and `pt.json` were not touched.
- No library component or public API was changed.

## Documented symbols

- Each story file carries an `@module` / `@description` / `@summary` header listing what it covers.
- No library component, directive or helper was changed, so no library JSDoc needed updating.

## Gates

- `npm run test:fast -- --include='stories/diagrams/graph-templates-gallery.stories.spec.ts' --include='stories/files/at-file-dock.stories.spec.ts' --include='stories/files/at-file-picker.stories.spec.ts' --include='stories/gen-ui/genui-diagram.stories.spec.ts' --include='stories/gen-ui/genui-echart.stories.spec.ts' --include='stories/gen-ui/genui-map.stories.spec.ts' --include='stories/gen-ui/genui-mermaid.stories.spec.ts' --filter='Storybook contract'` → 7 files, 21 tests passed.
- `npm run storybook:build` → exit 0; `dist/storybook/for-angular/index.json` has an entry per new story file (7/5/8/7/7/5/6 entries for gallery/dock/picker/diagram/echart/map/mermaid).
- `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` → exit 0.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → one error in `src/stories/harness-ui/harness-workflow-canvas.stories.ts` (Wave 7 parallel work, not a Wave 8 file); no errors in the Wave 8 files.
- `rtk proxy npm run lint` → 0 errors; 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts` (owned by `TICKET-15-12-2026-06`).

## Tokens

- implementer: not available
