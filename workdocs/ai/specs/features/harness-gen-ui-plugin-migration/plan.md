# Gen UI of the harness: move into the plugin and build on the library components

**Approved**: 2026-12-24 - user: "nao, ja deixa ela ok, so vamos rodar depois daqui"

**Start**: not before the work in `for-angular` is done (`TICKET-24-12-2026-01` and `TICKET-24-12-2026-02`) and the owner says so. The next step is `checks.md`, written in the harness.

**Target repository**: `/home/demerson/development/pdm/harness`, base branch `refactoring`. This file is written in `for-angular` and the owner moves it to the harness. `for-angular` is read-only for this work: no file of it changes.

## Problem

Gen UI is what the agent draws inside a conversation: charts, Gantt, schedule, map, cards, forms. In the harness its 16 components (about 15,000 lines with the runtime) live in `src/ui/gen-ui`, outside the `plugins/gen-ui` plugin that owns the capability, and the structure test does not see them because it reads only `plugins/`. They draw by hand what the library already has: a Gantt, bar, line and pie charts, cards, code, diff and progress. They also carry colours and sizes of their own (`_genui-palette.scss`, `--dcf-g-*`, `--dcf-alias-chart-*`, `--genui-plot-*`, `--decaf-*`, `text-[length:calc(...)]`), so a conversation mixes several looks. Frames are nested: the panel dock draws a frame and the block inside it draws another. Six runtime files exist in two different versions, one for the client and one for the server (`computed`, `conditions`, `limits`, `safe-math`, `schedule-data`, `schema`). There is no Storybook in the harness, so nobody can look at one component alone. Evidence: read-only survey and side-by-side prints of 2026-12-23; the request gives no usage numbers.

When this ships, everything the agent draws appears in one frame, with the look of the terminal approval card and the library components inside, and the owner opens each Gen UI component in a Storybook that runs in the harness.

## Shape

This reuses the library components of `@decaf-ts/for-angular` and its entries instead of duplicating them, and the plugin folder contract of `plugins/dummy`. The rules that change an outcome (preset to chart, task to Gantt row, value conversion, spec validation) run in pure functions of `plugins/gen-ui/src/shared` and `plugins/gen-ui/src/ui/helpers`, reached by Jest and by the frontend Vitest suite.

1. A message part with a `decaf-ui` fence enters `MessageComponent` (exists), which hands the parsed spec on.
2. `GenUiBlock` (door 3) draws the only frame and hands each item on.
3. `GenUiNode` (door 3) picks what draws the item by its `type`.
4. `GenUiRenderers` (door 3) convert the item to the inputs of a library component.
5. `LibraryComponents` (exists) draw it: card, alert, badge, button, progress, Gantt, Apex.
6. `GenuiSharedRuntime` (exists) validates the same spec for the server tools and for the client.
7. `Storybook` (door 1) reads the stories beside each component and draws it alone.

```mermaid
flowchart TD
    M["1. MessageComponent (exists)"] --> B["2. GenUiBlock (door 3)"]
    B --> N["3. GenUiNode (door 3)"]
    N --> R["4. GenUiRenderers (door 3)"]
    R --> L["5. LibraryComponents (exists)"]
    S["6. GenuiSharedRuntime (exists)"] --> M
    SB["7. Storybook (door 1)"] --> B
    SB --> R
```

**Order of the move.** Top down, because `src/ui` may not import a plugin while a plugin may import `@harness/gen-ui`: `block`, `fence`, `panel-dock` and `action-provenance` first, then `node`, then the renderers, then the services and runtime. Each component moves, changes to the library and gets its story in the same commit.

| Today (`src/ui/gen-ui/components/`) | Becomes (`plugins/gen-ui/src/ui/components/`) | Built on |
| --- | --- | --- |
| `genui-block` | `block` | classes of `terminal-approval`, `ngx-decaf-badge` |
| `genui-fence` | `fence` | no visual of its own |
| `genui-panel-dock` | `panel-dock` | `ngx-decaf-button`, `ngx-decaf-icon`, `ngx-decaf-badge`; one frame |
| `genui-action-provenance` | `action-provenance` | inner block classes of `terminal-approval`, `ngx-decaf-badge` |
| `genui-node` | `node` | the table under S4 |
| `genui-gantt` | `gantt` | `ngx-decaf-gantt` |
| `genui-echart` | `chart` | `ngx-decaf-apex-*-chart`; `genui-echart` is deleted |
| `genui-schedule`, `genui-map`, `genui-diagram`, `genui-mermaid`, `genui-plot`, `genui-scene3d`, `genui-svg`, `genui-visual`, `genui-social-post` | same name without `genui-` | no library equivalent: they move and inherit the kit; buttons, icons, images and alerts stay the library ones |

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `echart` meant "drawn by ECharts, free `option` accepted", now means "a preset drawn by Apex"; the guard, the runtime schema, the prompt and `SKILL.md` branch on it |
| stored data | nothing to migrate: old conversations keep their fences and are read with the rules of criteria 28 to 31 |
| readers | `plugins/chat` (message), `plugins/files` (`provide.ts`), `app.config.ts`, `WorkspaceService` and `HarnessFilePreviewComponent` change their import: criteria 7 to 10 |

Data: none - nothing stored is read or written by this change.

## Surface

None - no route is added or changed.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Storybook of the harness | root `.storybook/`; `stories: ['../plugins/*/src/ui/**/*.stories.ts']`; devDependencies `storybook`, `@storybook/angular-vite`, `@storybook/addon-docs`, `@storybook/addon-a11y` `^10.6.0`, plus the peers they require; scripts `storybook` (port 6007) and `storybook:build` | the setup of for-angular on port 6006: that port is taken by the owner's server of for-angular |
| 2. Place of a story | `plugins/gen-ui/src/ui/components/<name>/<name>.stories.ts`, title `Gen UI/<Name>` | one central `src/stories` folder (TICKET-22-12-2026-65): the story stays away from the component and breaks unseen |
| 3. Names in the plugin | folder `gantt`, class `DcfHarnessGenUiGanttComponent`, selector `ngx-decaf-harness-gen-ui-gantt`, exported by `plugins/gen-ui/src/ui/public-api.ts` as `@decaf-ts/harness-genui/ui` | keeping `ngx-decaf-genui-*`: the structure test refuses a selector without `ngx-decaf-harness-` |
| 4. Mermaid in the file preview | `HARNESS_MERMAID_RENDERER = new InjectionToken<() => Promise<Type<unknown>>>('HARNESS_MERMAID_RENDERER')` in `@harness/ui`, component input `code: string`, provided by the application from the plugin | importing the plugin in `src/ui`: the core UI may not import a plugin |
| 5. Accepted action event | `GenuiActionEvents` and `GenuiActionNotification` declared in `src/ui/harness/workspaces/` and exported by `@harness/ui`; the plugin imports them from there | leaving them in the plugin: `WorkspaceService` is core UI and could not read them |
| 6. ECharts leaves | type `echart` stays valid with presets `bar`, `line`, `area`, `bigline`, `pie`, `radar`, `gauge`; `option`, and the other presets, are no longer offered to the model | dropping the type `echart`: saved conversations hold it and would show an error |
| 7. One spec runtime | `plugins/gen-ui/src/shared/genui/` is the only place of `computed`, `conditions`, `limits`, `safe-math`, `schedule-data` and `schema` | keeping two copies with a comparison test: each change is still made twice |

- Nothing else in this change is hard to reverse

## Rules for every slice

- **Read first.** `AGENTS.md` of the harness, "Creating or changing a plugin"; then the skills below; then `workdocs/ai/skills/harness-plugin/references/decorators.md`. Never loosen a structure rule nor add a row to its `PENDING` table. Where the contract does not fit, stop and ask the owner.
- **Skills**, each loaded by who implements and by who reviews: `harness-plugin` (structure and wiring of the plugin), `harness-ui-components` (names, folder, reuse search), `decaf-angular` (map of the library components), `decaf-angular-component` (`theme.ts`, `@Dynamic`, README, accessibility contract), `decaf-angular-styling` (kit classes and dark mode), `decaf-angular-storybook` (stories), `decaf-angular-testing` (specs), `angular` and `typescript`, `spec-lean` (checks and verification). A skill that exists only in `for-angular` is read there.
- **Inherit from the kit.** Colour, font, border, radius and spacing come from library components and from Tailwind utilities of the kit with their `dark:` pair. No own design token, no hex or rgb, no `text-[length:...]`, no BEM class. A library component is adjusted by its inputs, `theme` included. Values computed at run time for a position (`--start`, `--length`) are geometry, not tokens.
- **Classes of the terminal look** are copied from `terminalApprovalTheme`, which the library does not export, into one file, `plugins/gen-ui/src/ui/helpers/terminal-classes.ts`. Every `theme.ts` that needs them imports that file.
- **Only Gen UI stories.** No story of another plugin is written or moved.
- **No browser validation.** Nobody opens a browser, takes a screenshot or runs an end-to-end test in this work, and the Verifier does not walk the screens. Proof is a spec, a type check, lint, the structure test or `storybook:build`. The owner looks at the Storybook.
- **Working copy.** Own worktree and branch; servers on ports 4210, 3480 and 6006 are the owner's and are never stopped; merge only when the owner says. Commit title `DECAF-895 <type>(<scope>): <summary>`, no AI attribution.

## Criteria

### S1: Storybook runs in the harness (P1)

The owner opens a Storybook of the harness and finds the Gen UI stories.

**Acceptance Criteria**

1. WHEN `npm run storybook` runs in the harness THEN the system SHALL serve Storybook on port 6007 with the harness styles in the order of `src/frontend/angular.json`, the harness translations and a light/dark selector
2. WHEN a file `plugins/<id>/src/ui/**/<name>.stories.ts` exists THEN the system SHALL list it in the Storybook index with no entry added to a configuration file
3. WHEN `npm run storybook:build` runs THEN the system SHALL exit 0 and write an `index.json` that lists the 17 Gen UI story files under titles that start with `Gen UI/`
   - before a component moves, its story imports it from `@harness/gen-ui`; no story keeps an import of `@decaf-ts/for-angular/gen-ui` or a path into `for-angular/src`
4. The application build and the plugin build SHALL exclude `*.stories.ts`
   - `plugins/gen-ui` build output and the browser type check hold no story file
5. IF a story of a plugin other than `gen-ui` is present THEN the diff of this work SHALL be rejected by review

### S2: The core UI no longer depends on Gen UI (P1)

`src/ui/harness` imports nothing of Gen UI, so the components are free to move.

**Acceptance Criteria**

6. The files under `src/ui/harness` SHALL hold no import of `@harness/gen-ui` nor of `@decaf-ts/harness-genui`
7. WHEN the server answers an action with `accepted: true` THEN `WorkspaceService` SHALL follow the session of that action through `GenuiActionEvents` of `@harness/ui`, as today
8. WHEN a previewed file has a `mermaid` code block and `HARNESS_MERMAID_RENDERER` is provided THEN the system SHALL render that component with the code of the block
9. IF `HARNESS_MERMAID_RENDERER` is not provided or fails to load THEN the file preview SHALL show the code of the block in its normal code element
10. The entry `@decaf-ts/harness-genui/ui/shell` SHALL export `provideGenui` and `GENUI_ENGINE_SOURCE` and import no component, and `app.config.ts` and `plugins/files/src/ui/provide.ts` SHALL read them from there

### S3: One frame, with the terminal look (P1)

Everything the agent draws comes in the same frame.

**Acceptance Criteria**

11. The `block` component SHALL draw its root with the root classes of `terminalApprovalTheme` (`rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-700`) and its title with the title classes of the same theme, on the elements it has today and with no added wrapper
12. WHILE a block is shown inside `panel-dock` the system SHALL draw one frame and one title, those of the dock
13. The `action-provenance` component SHALL show the sent payload with the inner block classes of `terminalApprovalTheme` (`rounded-md border bg-gray-50 px-3 py-2 font-mono`)
14. WHEN the user activates a button with an `action` inside a block THEN the system SHALL send the action with the session, block and spec ids it sends today and show its status in `action-provenance`
15. IF a fence holds text that is not a valid spec THEN the `fence` component SHALL show what it shows today: the raw text while it streams and the unresolved state after it ends

### S4: The node renderer uses the library (P1)

Each block type that has a library component is drawn by it.

| Block type | Library component |
| --- | --- |
| `card`, `entity-card` | `ngx-decaf-card` with `size="small"` and the title padding of the same step through `theme` |
| `progress` (bar) | `ngx-decaf-progress` |
| `progress` (ring) | `ngx-decaf-apex-radial-chart` |
| `chart` (`bars`, `line`, `donut`) | `ngx-decaf-apex-bar-chart`, `-line-chart`, `-pie-chart` |
| `code`, `json` | `ngx-decaf-chat-code-block` of `@decaf-ts/for-angular/agent` |
| `diff` | `ngx-decaf-chat-artifact-diff` of `@decaf-ts/for-angular/agent` |
| `callout`, `badge`, `button`, `tabs`, inputs, `image` | the library component already in use |
| `hero`, `stat`, `text` | kit utilities, no frame |
| `choices`, `quiz` | `ngx-decaf-button` rows with the option classes of `terminalApprovalTheme` |

**Acceptance Criteria**

16. WHEN a node of a type in the table above is rendered THEN the system SHALL render the library component of its row and no hand-drawn equivalent
17. WHEN a `card` node holds children THEN the system SHALL render them inside `ngx-decaf-card` with body padding `p-3` and title padding `p-3`
18. The `hero` node SHALL draw no border and no gradient
19. WHEN the user picks an option of `choices` or `quiz` THEN the system SHALL keep the state, the answer grading and the action it produces today
20. WHEN a user changes a form field THEN the system SHALL store its value under the same field id as today, and `computed`, `showWhen` conditions and submit SHALL read it
21. IF a node has an unknown type THEN the system SHALL show the fallback it shows today and render the other items of the block

### S5: The Gantt is the library one (P1)

Waits for `TICKET-24-12-2026-02-gantt-height-by-rows-read-only-help-and` of `for-angular` in the version of the library installed in the harness. Until then the current Gantt moves to the plugin as it is and the other slices go on; no internal class of the library is overridden.

**Acceptance Criteria**

22. WHEN a `gantt` node is rendered THEN the system SHALL render `ngx-decaf-gantt` read-only, with no toolbar, and with the label, group, start, end, progress, milestone and colour of each row
    - `progress: 60` → `0.6` in the library; `progress` absent → no progress; `progress: 150` → `1`
23. WHEN the axis is in clock times THEN the system SHALL use the `hour` scale on one same day; WHEN it is in dates THEN the `day` scale up to 31 days, `week` up to 182 days and `month` above
    - `08:00` to `20:00` → `hour`; `2026-11-01` to `2026-11-08` → `day`
24. The Gantt SHALL use the height by rows of the library, with its maximum and inner scroll
    - 3 tasks in 2 groups → header plus 5 rows; 40 tasks → the maximum, with scroll
25. WHEN the user selects a task that has an `action` THEN the system SHALL send that action; WHEN the task has none THEN it SHALL show its hint
26. The Gantt SHALL hide the help text from the screen through the input of the library and keep it linked for assistive technology, and that text SHALL name no editing action
27. IF no row has a valid date THEN the system SHALL show the empty state

### S6: Apex draws the charts, ECharts leaves (P1)

**Acceptance Criteria**

28. WHEN an `echart` node has preset `bar`, `line`, `area`, `bigline`, `pie`, `radar` or `gauge` THEN the system SHALL render the Apex chart of that family with its title, data, series and height
    - `area` → line chart filled; `bigline` → line chart; `gauge` → radial chart
29. IF an `echart` node has preset `scatter`, `funnel`, `sankey`, `graph`, `heatmap`, `treemap` or `wordCloud` and carries `data`, `series` or `links` THEN the system SHALL show those values in a table under the title
    - `scatter`, `funnel`, `heatmap` and `treemap` change to the Apex component of the family once the installed library exports it (`TICKET-24-12-2026-01-apex-scatter-funnel-heatmap-and-treemap` of `for-angular`); `sankey`, `graph` and `wordCloud` do not exist in ApexCharts and stay in the table
30. IF an `echart` node has only a raw `option` THEN the system SHALL show its title and a translated notice that this chart format is no longer drawn, and render the other items of the block
31. The prompt section, `SKILL.md` and the tool diagnostics SHALL offer the model only the presets of criterion 28, and SHALL direct flows and relations to `diagram` or `mermaid`
32. The harness SHALL hold no `echarts` dependency and no import of it
    - `package.json`, `src/`, `plugins/` and the copied assets of `plugins/gen-ui/scripts/build-assets.mjs`; `node_modules` is not counted
33. IF Apex fails to load THEN the system SHALL show the chart error state inside the block and keep the other items

### S7: The other renderers move and inherit the kit (P2)

**Acceptance Criteria**

34. WHEN a `schedule`, `map`, `diagram`, `mermaid`, `plot`, `scene3d`, `svg`, `visual`, `x-post` or `linkedin-post` node is rendered THEN the system SHALL render the component of the plugin with the behaviour its spec proves today
35. The files under `plugins/gen-ui/src/ui` SHALL declare and read no variable that starts with `--dcf-g-`, `--dcf-alias-`, `--dcf-static-`, `--genui-`, `--gantt-` or `--decaf-`, SHALL hold no `text-[length:` class and no hex or rgb colour, and `_genui-palette.scss` SHALL not exist
    - a colour that arrives in the spec of the agent is data and is accepted
36. The series colours of `plot`, `diagram` and `chart` SHALL come from the kit palette in light and in dark, unless the spec of the agent gives its own

### S8: A plugin in the standard, with one runtime (P1)

**Acceptance Criteria**

37. The folder `src/ui/gen-ui` and the alias `@harness/gen-ui` SHALL not exist, and no file of the repository SHALL import them
38. WHEN the structure tests run THEN the system SHALL pass them with no row for `gen-ui` in `PENDING`
39. The folder of each component of `plugins/gen-ui/src/ui/components` SHALL have `<name>.component.ts`, `.html`, `.scss`, `.component.spec.ts`, `theme.ts`, `README.md` and `<name>.stories.ts`, and one export in `public-api.ts`
40. WHEN the same spec is given to the server validator and to the client THEN both SHALL accept it or both SHALL refuse it
    - every example of `SKILL.md` and every spec of the stories → same result on both sides
41. The six runtime files of door 7 SHALL exist only in `plugins/gen-ui/src/shared/genui/`, and `shared/` SHALL import nothing of `ui/` or `backend/`
42. IF the plugin is disabled in the settings THEN a `decaf-ui` fence in the chat SHALL show what it shows today with the plugin disabled
43. The first download of the application SHALL hold no chart engine, as today

## Out of scope

| Excluded | Why |
| --- | --- |
| Any change in `for-angular` made by this work | owner: it is not touched here; what the library lacks becomes a ticket there |
| Stories of other plugins | owner: each plugin gets its stories when its turn comes; the rest of TICKET-22-12-2026-65 stays open |
| Visual validation in a browser, screenshots, end-to-end tests | owner: he validates in Storybook, and the work has to be fast |
| Look of the X and LinkedIn posts | they imitate another product; only variables and sizes change to the kit |
| New block types for the agent | this work changes what draws the blocks, not the language, except door 6 |
| Creating the Apex components of scatter, funnel, heatmap and treemap | they belong to the library: `TICKET-24-12-2026-01-apex-scatter-funnel-heatmap-and-treemap` of `for-angular`; this work does not wait for it |
| The queue of the other plugins (HANDOFF-24-12-2026-01) and the `voice` plugin | another session does them |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Place of the stories | beside each component, inside the plugin | owner accepted on 2026-12-24 | y |
| Frame of the Gen UI | the block takes the look of the terminal approval and wraps the rest; no new wrapper component | owner proposed it on 2026-12-24 | y |
| Code and diff blocks | the library ones, not the code block of `plugins/chat` nor the diff of `plugins/git` | the chat already imports Gen UI, so importing the chat back is a cycle | y |
| Common card | `ngx-decaf-card size="small"` | owner asked for the small body | y |
| Move and change together | each component goes to the plugin in the same step it changes to the library | owner, 2026-12-24 | y |
| Charts Apex cannot draw through the library | values in a table; raw `option` shows a notice | ECharts leaves; four of them get an Apex component through the ticket, the other three do not exist in Apex; nothing the agent sent is lost, except a raw `option` | y |
| `choices` and `quiz` | keep our rows with the approval classes, not `ngx-decaf-terminal-question` | that component always adds a free answer row and a Dismiss button, which these blocks do not have | y |
| Border around the grid of Gantt, schedule and map | stays | it is the outline of the grid, not a card | y |
| What the Gantt lacks (height by rows, read-only help, `theme`) | done in the library, not in the harness | owner, 2026-12-24: the component stays consolidated in one place | y |
| Story spec files (`*.stories.spec.ts`) | not brought | `storybook:build` proves the stories compile and the component spec proves behaviour | y |
| `play` functions of the stories | queries by role, text or `data-testid`; those that looked for BEM classes are rewritten | the harness removed those classes and 14 default stories fail on them | y |
| Install of the Storybook packages | allowed by the approval of this plan | the owner asked for a working Storybook; installs otherwise need his word | y |

**Open questions:** none - all resolved or logged above. The approval of the plan confirmed every row.

## Differences from the source

None - no binding visual source; the prints of 2026-12-23 show the state before the work.

## Sources

- Conversation with the owner, 2026-12-23 and 2026-12-24 - non-binding - user: "Pronto, aceito. Escreva aí a spec" - scope and rules above
- `workdocs/ai/artifacts/TICKET-22-12-2026-65-integrate-storybook-and-adapt-the-moved-stories.md` of the harness - non-binding - user: "você já coloca que o primeiro passo da spec é deixar o storybook funcional" - how for-angular sets up Storybook, helpers and import changes; its place for the stories is replaced by door 2
- Story files: `src/stories/gen-ui/*.stories.ts` (17) and the helpers `src/stories/utils/{story-meta,dark-mode,types,contants}.ts` of `for-angular` at `7065835d`. On 2026-12-24 the harness checkout (`91fc1eca`) had no `*.stories.ts`; if the owner's copy is there when the work starts, that copy is the source
- Fit test of 2026-12-24 in a temporary Storybook: `ngx-decaf-card` with `size="small"` and a `theme`, the Apex bar chart, and the terminal components without frame draw correctly; the Gantt needs the conversions of S5 and the ticket it waits for
