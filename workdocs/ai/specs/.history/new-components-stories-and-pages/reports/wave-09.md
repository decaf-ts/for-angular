# Wave 9 completion report - gen-ui engine, fence and panel-dock stories II

## Delivered

6 story files and 6 companion specs under `src/stories/gen-ui/`, flat in the package folder per the Interface contract:

| Component | Story | Companion spec |
| --- | --- | --- |
| `GenuiPlotComponent` | `src/stories/gen-ui/genui-plot.stories.ts` | `src/stories/gen-ui/genui-plot.stories.spec.ts` |
| `GenuiScene3dComponent` | `src/stories/gen-ui/genui-scene3d.stories.ts` | `src/stories/gen-ui/genui-scene3d.stories.spec.ts` |
| `GenuiSvgComponent` | `src/stories/gen-ui/genui-svg.stories.ts` | `src/stories/gen-ui/genui-svg.stories.spec.ts` |
| `GenuiVisualComponent` | `src/stories/gen-ui/genui-visual.stories.ts` | `src/stories/gen-ui/genui-visual.stories.spec.ts` |
| `GenuiFenceComponent` | `src/stories/gen-ui/genui-fence.stories.ts` | `src/stories/gen-ui/genui-fence.stories.spec.ts` |
| `GenuiPanelDockComponent` | `src/stories/gen-ui/genui-panel-dock.stories.ts` | `src/stories/gen-ui/genui-panel-dock.stories.spec.ts` |

Every story imports its component and types from the secondary entry alias (`@decaf-ts/for-angular/gen-ui`), uses `getStoryMeta` and `darkModeTemplate`, covers the component inputs/outputs/states, and closes with a `Dark mode` story that enters in dark and carries the in-canvas theme toggle. Companion specs carry a `Storybook contract` describe and assert meta title/component, every exported story and the meta/per-story args.

## Coverage per component

- **Gen UI Plot:** sampled multi-series plot with default x bounds (`line`, `area`, `scatter`), a `Series kinds` gallery showing each kind twice-paired, custom `xMin`/`xMax`/`yMin`/`yMax` axes, series `params`, long/bilingual legend labels, the localized `plot.failed` fallback for an empty series list and for an expression that fails to compile, dark mode.
- **Gen UI Scene 3D:** rendered scene with all five mesh shapes (`box`, `sphere`, `cone`, `cylinder`, `torus`), explicit `position`/`rotation`/`scale`/`size`, `background` and `ambient`, a `Minimal scene` relying on mesh defaults and omitting the optional title, the localized `scene3d.failed` error state from a failing engine loader, renderer disposal on destroy through a toggle plus `play`, dark mode.
- **Gen UI Svg:** allowlisted SVG with gradient and same-document `#` references, the sanitizer stripping `<script>`, `<foreignObject>`, `<a>`, `onload`/`onclick`, inline `style` and `javascript:` links while keeping the safe circle (asserted in `play`), a title-less state with custom `height`, the localized `image.failed` fallback for empty, malformed and non-SVG-root markup, dark mode.
- **Gen UI Visual:** sandboxed visual document with a title (`play` asserts `sandbox="allow-scripts"` and the composed `srcdoc`), the localized default iframe title when the heading is omitted, structured invalid alerts for blank, non-string and oversized HTML, the child error report relayed over the `postMessage` bridge (driven by `play`), dark mode.
- **Gen UI Fence:** prose around an inline `dsh-ui` fence with `action` and `openLink` wired with `fn()` and driven by `play` (link click default prevented), a plain message that keeps a non-GenUI `json` fence as text, multiple inline fences in document order, a `panel: true` fence showing the panel hint, an unresolved fence falling back to a `<pre>` block, dark mode.
- **Gen UI Panel Dock:** open dock rendering a pre-published session panel with `action` and `openLink` wired with `fn()` and driven by `play`, the localized `panel.empty` empty state, a tabbed panel switching tabs in `play`, the close button clearing the panel and emitting `closed` (asserted in `play`), dark mode. Each story gets a fresh `GenuiPanelService` through a `useFactory` provider so panel state never leaks between stories.

## Deviations / flagged decisions

- `GenuiScene3dComponent` exposes no loading surface (it renders the canvas host until the engine resolves or `scene3d.failed` on rejection), matching the Wave 8 notes for `GenuiDiagramComponent`/`GenuiMapComponent`. The stories inject a story-level `GenuiAssetLoaderService` stub for the Three.js engine (no network asset, deterministic canvas), and a rejecting loader for the error state.
- `GenuiPlotComponent` renders no error surface of its own beyond the `plot.failed` fallback, which is covered by both the empty-series and the invalid-expression stories.
- `GenuiFenceComponent` and `GenuiPanelDockComponent` stories provide `provideHttpClient()` and `provideGenui({ autoRelay: false })` so action clicks in `play` never hit the network.
- No missing locale keys found; `src/lib/i18n/data/en.json` and `pt.json` were not touched. The GenUI components resolve their chrome keys through `GenuiI18nService`, whose dictionaries are internal to `src/gen-ui`.
- No library component or public API was changed.

## Documented symbols

- Each story file carries an `@module` / `@description` / `@summary` header listing what it covers.
- No library component, directive or helper was changed, so no library JSDoc needed updating.

## Gates

- `npm run test:fast -- --include='stories/gen-ui/genui-plot.stories.spec.ts' --include='stories/gen-ui/genui-scene3d.stories.spec.ts' --include='stories/gen-ui/genui-svg.stories.spec.ts' --include='stories/gen-ui/genui-visual.stories.spec.ts' --include='stories/gen-ui/genui-fence.stories.spec.ts' --include='stories/gen-ui/genui-panel-dock.stories.spec.ts' --filter='Storybook contract'` → 6 files, 18 tests passed.
- `npm run storybook:build` → exit 0; `dist/storybook/for-angular/index.json` has an entry per new story file (9/6/8/8/7/6 entries for plot/scene-3d/svg/visual/fence/panel-dock, docs entries included).
- `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` → exit 0.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0.
- `rtk proxy npm run lint` → 0 errors; 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts` (owned by `TICKET-15-12-2026-06`).

## Tokens

- implementer: not available
