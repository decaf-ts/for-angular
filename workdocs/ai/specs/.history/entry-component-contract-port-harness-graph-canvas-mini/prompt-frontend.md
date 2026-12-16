# Frontend task prompt (complement) — entry component contract port, harness-ui slice (task graph canvas)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:45`
  (`@Dynamic()`), `:51` (`templateUrl`), `:52` (`styleUrl`), `:54`
  (`implements IDecafComponent`), `:61` (`className`), `:63` (`uid` with `generateRandomValue()`),
  `:65` (`locale` model), `:67` (`refreshing` model), `:69` (`enableDarkMode` input), `:89`
  (`elementClass` computed joining the root slot with caller classes), `:91-96` (dark-palette
  effect, `:95` the `toggleClass` call inside `untracked`). Theme shape:
  `src/harness-ui/chat/session-activities/theme.ts:35` (interface), `:57` (const, slot strings
  carrying `dcf-` hooks plus palette Tailwind classes with `dark:` pairs). The smaller analog:
  `src/harness-ui/projects/harness-workspace-picker/theme.ts` and its spec
  `harness-workspace-picker.component.spec.ts:31-37` (`expectSlotRendered`), `:39-52`
  (`mediaProvider` with the `NgxMediaService` stub), `:225-251` (the `IDecafComponent` surface
  and dark-mode tests). README section shape: `src/harness-ui/chat/session-activities/README.md:1-109`
  (`What it is`, `Consumer API`, `data-testid contract`, `Gotchas`, `Spec`). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — `GraphCanvas` (`src/harness-ui/graph/graph-canvas.component.ts`, 1224 lines):**
  - Inline template to replace: `:49-386` (338 lines); inline styles: `:388-773` (383 lines, 73
    rule blocks, 3 `@media` blocks); `host: { class: 'harness-graph' }` `:48` (remove; the root
    binding comes from `elementClass()`); selector `:44`; `OnPush` already `:46`; imports
    `[DcfTranslatePipe]` `:47`; class `:776-1224` after the `eslint-disable` comment `:775`.
    Imports `:1-13`: `ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed,
    effect, inject, input, signal, untracked, viewChild` from `@angular/core`; `:14`
    `takeUntilDestroyed`; `:15` `TranslateService`; `:16` `DcfTranslatePipe` from
    `@decaf-ts/for-angular`; `:17` `HarnessUiApi`; `:18` `harnessErrorMessage`; `:19`
    `layoutGraph, subtreeOf, type GraphLayoutNode` from `./graph-layout`; `:20` `CycleReport,
    TaskGraphView` from `../api/types`.
  - Zoom constants to keep: `MIN_ZOOM = 1` `:22`, `MAX_ZOOM = 2.5` `:23`, `ZOOM_STEP = 0.25`
    `:24`, `MAX_AUTO_SCALE = 1.5` `:25`, `MAX_SCALE = 3` `:26`; `round()` helper `:1221-1223`.
  - Public surface to preserve: inputs `projectId` `:787`, `rootTaskId` `:789`, `graph` `:791`,
    `height` `:793` (420), `autoSelect` `:795`; signals `view` `:797`, `loading` `:798`, `error`
    `:799`, `cycle` `:800`, `orderOverride` `:801`, `focusedId` `:802`, `pickedId` `:803`,
    `announcement` `:804`, `zoom` `:805`, `helpOpen` `:806`, `viewportWidth` `:807`; computeds
    `effectiveView` `:809`, `layout` `:815`, `focusedNode` `:822`, `pickedNode` `:826`,
    `relations` `:830`, `autoScale` `:871`, `scale` `:883`, `scaledWidth` `:885`,
    `scaledHeight` `:887`, `zoomLabel` `:889`; methods `reload` `:922`, `load` `:930`,
    `validate` `:950`, `zoomIn` `:970`, `zoomOut` `:979`, `resetZoom` `:986`, `canZoomIn` `:994`,
    `canZoomOut` `:1002`, `toggleHelp` `:1010`, `onViewportKey` `:1021`, `nodeAriaLabel` `:1057`,
    `release` `:1068`, `focusById` `:1078`, `togglePick` `:1082`, `onKey` `:1093`. Class JSDoc
    `:28-42`; keep it current.
  - Template markers to keep: `section [attr.aria-busy]="loading()"` `:50`; title key
    `harness.graph.title` `:52`; validate button `:54`; reload/retry `:57-64`; help toggle with
    `aria-expanded`/`aria-controls` `:66-75`; `aria-live="polite"` announcement `:79`; sr-only
    help `p id="harness-graph-help"` `:80-82` (becomes `dcf-harness-graph-help`); error alert
    `:84-90`; loading `:91-94`; empty `:97-99`; cycle alert `:101-108`; legend `:112-124`;
    zoom group `:125-152`; focus-title note `:155-164`; visible help `:166-170`; stage + viewport
    `:172-182` (`role="region"`, `tabindex="0"`, `[style.height.px]="height()"`); svg `:183-269`
    with `defs marker#harness-graph-arrow` `:191-208` (becomes `dcf-harness-graph-arrow`; keep
    `marker-end`), edges `:209-219` with `is-depends`/`is-decomposes` `:212-215` (dash becomes
    `[attr.stroke-dasharray]`), nodes `:220-268` with `data-graph-node` `:226`, `data-status`
    `:227`, `data-priority` `:228`, `aria-label` `:229`, `aria-pressed` `:230`, the `<title>`
    `:237`, the accent/box/title/status rects and texts `:238-265`; inspector `:271-378`
    (head `:277-287`, meta `:288-311`, parent `:313-320`, dependsOn `:322-338`, dependents
    `:340-356`, children `:358-374`, id `:376`).
  - Styles to rebuild as palette utilities: `:host { display: block; color: … }` `:390-393` (the
    colour becomes the root slot); root `:394-399`; header `:400-406`; title `:407-411`; actions
    `:412-416`; button `:417-430`; ghost `:431-433`; focus rings `:434-438`; disabled `:439-443`;
    sr-only `:444-454`; alert/cycle `:455-471`; toolbar `:472-478`; legend `:479-490`; legend
    item/line/solid/dashed `:486-499`; zoom group/button/value `:500-512`; focus title/label
    `:513-531`; help `:532-539`; stage and `has-inspector` `:540-548`; viewport `:549-560`;
    svg `:561-565`; edge + kinds `:566-580`; arrow `:577-579`; node accent `:584-598` with the
    four priority fills `:587-598`; node box `:725-732`; status strokes `:599-610`; title
    `:733-737` (13 px, weight 600); status text `:738-741`; focused/picked `:742-750`; inspector
    `:611-719`; state `:751-756`; media 900 `:720-724`; media 480 `:757-764`; reduced motion
    `:765-771` (drop; global guard). Off-palette hex to delete: `#16a34a`, `#2563eb` (×2),
    `#6b7280`, `#d97706` (×2), `#dc2626` (×3); plus 18 `color-mix` and 72 `--dcf-alias-*`
    references with Canvas/CanvasText/Highlight fallbacks.
  - Spec to update: `graph-canvas.component.spec.ts` (511 lines, 18 tests; barrel import `:4`;
    testing helpers `:6-15`, which become `../../testing/harness-ui-testing`; the `.harness-graph__*`
    queries throughout; `componentStyles('src/harness-ui/graph/graph-canvas.component.ts')` at
    `:211` (dash), `:315` (font floor), `:404` and `:417` (viewport/mobile). Replace the class
    queries with the new testids/attributes; the dash read becomes a `stroke-dasharray` attribute
    assertion, the font floor becomes the `nodeTitle` theme slot carrying `text-[13px]`, the
    480 px read becomes a theme-variant assertion; add the theme-contract test (47 slots +
    `nodeBox` × `TASK_STATUSES` + `priorityAccent` × `TASK_PRIORITIES` through the DOM), the
    `IDecafComponent`-surface test and the dark-mode test (patterns above).
  - Story to keep current: `src/stories/harness-ui/harness-graph-canvas.stories.ts` (176 lines;
    module JSDoc `:15-22`; meta `:26-45`; `Default` `:50`; `Selection` play `:72-80` selects
    `.harness-graph__inspector` `:78`; `Keyboard` `:82-95`; `Help` play `:97-105` selects
    `.harness-graph__actions button` `:100` and `#harness-graph-help-visible` `:103`; `Dark mode`
    `:151-175`). Keep all 14 exports; re-point the two plays to
    `[data-testid="graph-canvas-inspector"]`, `[data-testid="graph-canvas-help-toggle"]` and
    `#dcf-harness-graph-help-visible`; its 3-test story spec stays unchanged.
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`: `className`,
    `elementClass`, `uid`, `locale`, `refreshing`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `isDarkModeSignal`,
    `toggleClass`); palette class constant: `src/lib/shared/constants.ts:297`
    (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`).
  - Testing harness: `src/harness-ui/testing/harness-ui-testing.ts:98` (`createFakeHarnessApi`),
    `:118` (`harnessTestProviders`), `:151` (`mountHarness`), `:168` (`harnessRoot`), `:199`
    (`normalizeText`), `:220` (`componentStyles`), `:256` (`expectNoAxeViolations`); the
    translate stub returns the key itself with `key param=value` interpolation.
  - Layout helper (read-only, byte-identical): `src/harness-ui/graph/graph-layout.ts` (301 lines;
    `GRAPH_NODE_WIDTH` 168 `:110`, `GRAPH_NODE_HEIGHT` 64 `:117`, `GRAPH_TITLE_MAX_CHARS` 18
    `:124`, `subtreeOf` `:44`, `wrapGraphTitle` `:165`, `computeLayers` `:208`, `layoutGraph`
    `:244`); the folder imports it as `../graph-layout`.
  - Types (unchanged): `src/harness-ui/api/types.ts` - `TASK_STATUSES` `:21` (7),
    `TASK_PRIORITIES` `:39` (4), `TaskEdgeKind` `:65`, `TaskGraphNode` `:184`,
    `TaskGraphEdge` `:200`, `TaskGraphView` `:215`, `CycleReport` `:229`.
  - Consumers: `src/harness-ui/public-api.ts:295` (canvas export line; 296 belongs to the mini
    and stays for the sibling spec).
  - Story utilities: `darkModeTemplate` at `src/stories/utils/dark-mode.ts:1`; `getStoryMeta` at
    `src/stories/utils/story-meta.ts:34`; `createHarnessStoryApi`, `harnessStoryProviders` and
    `harnessStoryValue` at `src/stories/utils/harness-story-data.ts`.
  - i18n (already present in both `src/lib/i18n/data/en.json` and `pt.json`, same key set, do not
    touch): `harness.graph.title|canvas|validate|cycle|loading|empty|help|helpToggle|fullTitle|
    nodeLabel|miniTitle|miniSummary`, `harness.graph.status.*` (7), `harness.graph.priority.*`
    (4), `harness.graph.legend.*` (3), `harness.graph.zoom.*` (4), `harness.graph.inspector.*`
    (10), `harness.graph.announce.*` (6) and `harness.common.retry`.
  - Entry README statement to update additively: `src/harness-ui/README.md:11-36` (rows 76-80 may
    have added their own lines - keep them).
  - The contract stays local: the canvas keeps its native SVG structure and translate pipe; no
    `src/lib`-relative import; no library primitive replaces the SVG rendering or the native
    buttons.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository
  that is already up; never start a second one) and walk `Components/Harness/Graph Canvas` in
  light and dark, plus a 390 px width layout check. Check the layered nodes with solid
  `decomposes` and dashed `depends` edges, the legend and zoom group, node selection opening the
  inspector, the keyboard pick/move/drop announcements, the cycle banner in the `Cycle` story,
  the full-title banner on a truncated node, and the `Dark mode` story rendering dark with the
  in-canvas toggle. Record the result as prose in `REPORT.md` (no screenshots, per `POLICY.md`,
  2026-12-16). A state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/graph/graph-canvas.component.spec.ts' --include='**/graph/graph-canvas/graph-canvas.component.spec.ts' --include='**/harness-graph-canvas.stories.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-graph-canvas-mini/check-harness-graph-canvas-mini-contract.mjs [--contract]`;
  `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`.
  Not yours: the full suite, the app suite, `npm run build:lib`, `storybook:build`, Playwright
  e2e, and a second dev server (the app server is only `npm start` on port 8110, reused when it
  answers).

## Prompt

### Frontend rules (mandatory)

1. **Read first.** The repository `AGENTS.md` and the files it imports (imports are not expanded for
   you: project instructions), then the known pitfalls in ai-memory (`memory_query` with the area
   terms, `path_prefix: "gotchas/"`, then `_rules/`; read the top hits and check them against the
   code), then each skill in SKILLS by path (when the Skill tool answers "Unknown skill", read its
   `SKILL.md`). `frontend-design` serves craft only: repository skills, the analog and the existing
   kit win over any aesthetic preference.
2. **Reference Map before the first edit**, printed in your report: target, analog, kit primitives
   used, styles and tokens inherited, repository rules applied, gaps. Every line is a `file:line` of
   a file you opened in this run.
3. **Copy the analog.** ANALOG is the source: mirror its structure, primitives, props, spacing and
   class conventions. Do not choose between sibling patterns. What the analog does not cover is a
   `DECISION FLAGGED FOR REVIEW`, never a silent choice.
4. **Kit first, visual overrides stay local.** Search the kit's barrel and exports by use-case name
   before composing generic primitives. The canvas keeps its native SVG markup and its native
   buttons; no library primitive replaces them, and no new host method, primitive, wrapper or
   global stylesheet is added when the analog or the kit has one. The look lives in the component
   `theme.ts` and the `.scss` host block.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no `--dcf-alias-*` fallback, no Canvas/CanvasText/Highlight keyword, no new
   colour. All project-authored hook class names and ids carry the `dcf-` prefix and the component
   name (`dcf-harness-graph-*`); Tailwind utilities are exempt. SVG colours use the
   `fill-*`/`stroke-*` utilities with their `dark:` counterpart.
6. **SVG geometry stays.** Node sizes, gaps, padding, the 18-character title wrap and the edge
   curves come from the unchanged `graph-layout.ts`; the template binds them as attributes
   (`x`, `y`, `width`, `height`, `d`, `stroke-dasharray`). Dynamic geometry bindings
   (`[style.height.px]="height()"`, the computed scaled svg size) are part of the documented
   behavior; no static `style` attribute and no host class/attribute binding is added.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML/SVG before ARIA; keep the
   canvas viewport region and its `aria-describedby`, the node `role`/name/`<title>`, the polite
   live announcement, `aria-pressed`, the help toggle `aria-expanded`/`aria-controls`, the
   `role="status"`/`role="alert"` states; every native button keeps a visible focus-visible ring
   and at least a 24x24 CSS px hit area; node text never drops below 13 px; contrast stays at
   least 4.5:1 in light and dark.
8. **Cursor.** `pointer` on the enabled buttons and graph nodes through the theme slots; disabled
   zoom buttons show the not-allowed cursor.
9. **States and feedback.** Light/dark, loading, error with retry, empty, populated, the cycle
   banner, the full-title banner, focus/pick, hover and focus-visible, the 900 px inspector
   collapse and the 480 px padding. Message copy is library-owned through the listed
   `harness.graph.*`/`harness.common.retry` keys.
10. **Localization.** Every changed string keeps its key; no new key, no invented copy, no raw enum
    on screen beyond the existing translated status/priority labels.
11. **No reflex decoration:** no tracked-out caps eyebrow, no numbering, no gradient wash. The
    layered graph and the legend are the identity.
12. **Scope.** Edit only where the task names. The selector, the five inputs, the absence of
    outputs, the signal/computed/method surface, the `data-graph-*` attributes and the i18n keys
    stay as they are; the additions are the `IDecafComponent` surface, the theme slots, the testids
    and the `dcf-` ids.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update the component README where the repository keeps it; doc comments follow the
    common rule on code documentation.
14. **Gates.** Run only GATES, in the foreground, one at a time, and report each duration. Run them
    only when the implementation is finished, not during the work. When a gate fails, fix the cause
    and run it again, repeating until it passes; a gate that cannot be made to pass is reported as
    failing with its output, never skipped or weakened. The package manager comes from the lockfile,
    never assumed. The full suite, heavy builds and the owner's dev server are not yours to run
    unless GATES lists them.
15. **Visual verification, per BROWSER.** A task that changes a screen is verified by walking it in
    the dev engine: check for a live one first and never start a second on the same data; walk a
    wide and a 390 px width, light and dark (a dark check must render dark), plus a keyboard walk;
    stop what you started, by PID only. Record the result as prose in `REPORT.md` (e.g. "checked in
    the Storybook dev server: the layered graph renders with solid and dashed edges, node selection
    opens the inspector, the cycle banner shows, and the Dark mode story renders dark"). No
    screenshots are produced, stored or indexed (`POLICY.md`, 2026-12-16). If the app cannot be run,
    stop short of claiming done: report `not visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded value, `color-mix`, a `--dcf-alias-*` fallback or a Canvas/CanvasText/Highlight keyword, a
missing state, a missing locale key, an inaccessible name, lost focus, a test that mocks instead of
rendering, a claim of visual correctness with no stated visual check, a data-testid, role, aria
attribute or `data-graph-*` attribute dropped, an input, cap or behavior changed, any leftover
`.harness-graph__*` selector or old id belonging to this component, any component class rule or
media query left in the `.scss`, and any translated copy invented for the existing keys.
