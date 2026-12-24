# Stories beside their component, all with the same frame

**Approved**: 2026-12-24 - user: "Tá aprovado sim, mas eu vou deletar primeiro as pastas que vão sair aqui do For Angular logo"

**Start**: the code and the stories of `harness-ui`, `gen-ui`, `files`, `slots` and `primitives` left the repository on 2026-12-24, and the baseline was taken again without them.

## Problem

The generator already writes the story of a new component beside its spec, with the common frame. The stories that exist do not follow it: 244 story files live in `src/stories`, far from the component they show, and each one draws its own outside. In the 180 files that belong to this repository there were 106 different outer containers and nine maximum widths (measured on 2026-12-24). Whoever changes a component does not see its story, and whoever opens Storybook sees a different page for each component. Evidence: survey of 2026-12-24 in `TICKET-24-12-2026-03-stories-beside-the-component-and-story-i.md`; the request gives no usage numbers.

When this ships, a component folder holds its story, every story has the look the owner approved on 2026-12-24, and no Storybook address changes.

## Shape

This reuses the frame, the helpers and the generator of step 1 (`story-frame.ts`, `story-meta.ts`, `dark-mode.ts`, `tools/`) and adds no new frame helper. The rule that keeps the result in place (where a story lives and which frame it has) runs in one Vitest spec beside the helpers.

1. `StoryFile` (exists) leaves `src/stories` with `git mv` and enters the folder that [moves.md](moves.md) gives it, with the same file name.
2. `getStoryMeta` (exists) receives the frame width of that table and draws the outside; the story loses its own container.
3. `StorybookIndex` (exists) finds the file by `src/**/*.stories.*` and gives the same ids, because every file has an explicit title.
4. `StoriesContractSpec` (door 2) fails when a story is out of place or without the frame.
5. `LibraryBuild` (exists) and `AppBuild` (exists) leave the story out.

```mermaid
flowchart LR
    A["1. StoryFile (exists) in src/stories"] -->|git mv| B["1. StoryFile (exists) beside the component"]
    B --> C["2. getStoryMeta (exists)"]
    C --> D["3. StorybookIndex (exists)"]
    B --> E["4. StoriesContractSpec (door 2)"]
    B -. excluded .-> F["5. LibraryBuild (exists), AppBuild (exists)"]
```

**What moves.** 176 files, each with its destination and frame in [moves.md](moves.md): 64 of the library, 50 of `agent`, 21 of the smaller entries, 31 of `diagrams` and 10 that show pages or parts of `src/app`. The 60 `*.stories.spec.ts` of `agent`, `code-editor`, `cron`, `diagrams`, `math` and `terminal` move with their story.

**What stays in `src/stories`.** `utils/`, `models/` (door 3), `setup.ts`, `ram-seed.ts`, `layout-demo.model.ts`; the four stories that show no single component (`configure`, `form-elements-gallery`, `dashboard.page`, `model-builder.page`).

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | "a story" meant a file of `src/stories`, now means a file beside the component; `AGENTS.md`, the skills and the decision of 2026-12-15 branch on it |
| stored data | nothing to migrate |
| readers | the scanners and configurations that read `src/lib`, `src/<entry>` or `src/app` start to see stories: criteria 3 to 6; the files that name the old path: criteria 19 to 21 |

Data: none - only source files move.

## Surface

None - nothing consumed outside. The code and the types of the package do not change; its stylesheet loses the classes that only stories use (criterion 6).

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Place of a story | `<component folder>/<name>.stories.ts`, beside `<name>.component.spec.ts`; helpers imported as `src/stories/utils/...` | `src/stories/<package>/`: the story stays away from the component and breaks unseen |
| 2. Guard | `src/stories/utils/stories-contract.spec.ts`: a story outside `src/stories` has `dcfFrame: 'small' \| 'default' \| 'full'` or is in the list `NO_FRAME` of the spec; a file in `src/stories` that is not in the list `STAYS` fails | a rule only in the skill: the 106 containers appeared with a rule written |
| 3. Models of the stories | `src/stories/models/<Name>.ts`, class `Story<Name>` (`StoryCategoryModel`, `StoryListOnlyModel`, `StoryDemoModel`), seeded by `ram-seed.ts`; a story outside `src/app` imports nothing of `src/app` | importing the model of the demo application from `src/lib`: the library would depend on its consumer; a copy with the same class name: both fight for the same registry and table |

- Nothing else in this change is hard to reverse

## Rules for every slice

- **Skills**, loaded by who implements and by who reviews: `decaf-angular-storybook` (frame, helpers, canonical set), `decaf-angular-component` (folders and import rules), `decaf-angular-testing` (which command runs what), `angular` and `typescript`, `spec-lean` (checks and verification).
- **Move, then dress.** `git mv` and the fix of the imports first, the frame after, in the same commit of the area. Titles, export names, `name:` values, `play` functions, args and the content shown do not change.
- **How to dress a story.** `parameters: { dcfFrame: ... }` goes in the `extra` of `getStoryMeta`. The outer container goes away: maximum width, centring, outer padding, border, title and theme button. What the example itself needs (a grid between items, a height for a canvas) stays. A gallery of variations uses `storySections`. The dark story uses `darkStory`. No JSDoc right above `meta`.
- **The guard follows the move.** `STAYS` starts with every area that did not move yet, and the commit of an area takes its files out of the list. The suite is green in every commit.
- **A frame that does not fit.** One story that needs another width takes it in its own `parameters`. A component that loses behaviour inside the frame (the infinite table did) keeps `ion-content` by the page shell. If neither works, the file goes to `NO_FRAME` with the reason beside it and in the report.
- **Host classes stay.** A story that shows its component through a class declared in the file keeps it. Removing them is another work.
- **One area per commit**, title `DECAF-26 refactor(stories): <area>`, no AI attribution. `lefthook.yml` is not part of this work. `src/assets/core.css` is built by `npm run build:lib-css` and never edited by hand.
- **Servers.** Storybook of the owner runs on port 6006 and reloads by itself: use it, never stop it, never open another. After each area, open its stories there, the story page and the Docs page.
- **Before the first commit**, the work of step 1 (generator, frame, configuration), which is approved and not committed, has to be committed on the order of the owner.

## Criteria

### S1: The ground accepts a story anywhere (P1)

A story can sit in any source folder without reaching a build or breaking a scanner.

**Acceptance Criteria**

1. WHEN `stories-contract.spec.ts` runs THEN the system SHALL fail for a story outside `src/stories` that has no `dcfFrame` and is not in `NO_FRAME`, and for a story in `src/stories` that is not in `STAYS`
   - `STAYS` ends with the files named in "What stays in `src/stories`"
   - a fixture path of each kind is given to the function of the spec → one finding each
2. IF a story outside `src/stories` calls `darkModeTemplate(` directly, enters `src/lib` from an entry by a relative path, or imports `src/app` from outside `src/app` THEN the same spec SHALL report the file
3. The configuration `tsconfig.app.json` SHALL exclude `**/*.stories.ts`, and Storybook SHALL go on type checking the stories
   - `.storybook/tsconfig.json` has its own `include` and `exclude`, so it does not inherit this one
4. The static import wall of `bundle-wall.spec.ts` and the source scan of `src/theme/entry-tokens.spec.ts` SHALL skip `*.stories.ts`, as they skip or do not need a spec, and SHALL still report a violation in a production file
5. WHEN `npm run build:lib` runs after the last move THEN `dist/lib`, without the folder `tools` of the generator, SHALL hold no story: no file with `.stories` in the name and no text `dcfFrame`
6. WHEN `src/assets/core.css` is built THEN it SHALL hold no class that only a story uses, whatever the folder of the story
   - done on 2026-12-24, before the move: `tailwind.lib.css` ignores `../**/*.stories.ts` and `../stories`; 52 classes left the file (236651 to 229455 bytes). Storybook has its own sheet, `src/tailwind.css`, which is not published
   - a marker class written only in a story of `src/lib`, of `src/agent` and of `src/stories` → absent in the three; a class of a component → present
   - `node bin/check-lib-css.mjs` passes with the new file

### S2: The library stories (P1)

The 64 files of the table `lib` are beside their component.

**Acceptance Criteria**

7. WHEN the area is done THEN each file of the table `lib` of [moves.md](moves.md) SHALL exist in its new folder and not in `src/stories`, and `git log --follow` SHALL show its history
8. WHEN a story with a frame is opened THEN the system SHALL show one frame, with the component as title and the story as subtitle, at 448 px (`small`), 1200 px (`default`) or the whole width (`full`)
9. WHILE the window is 1280 px or 390 px wide, in light and in dark, the story page SHALL have no horizontal scroll and SHALL scroll to its last element
10. WHEN the infinite list or the infinite table reaches the end of the page THEN the system SHALL load the next records, as before the move
11. WHEN the user opens the overlay of a `modal`, `offcanvas`, `toast` or `loading` story and uses its close control THEN the system SHALL open and close it, as before the move

### S3: The stories of the entries (P1)

The 50 files of `agent`, the 21 of the smaller entries and their specs are beside their component.

**Acceptance Criteria**

12. WHEN the area is done THEN each file of the tables `agent`, `barcode`, `builders`, `calendar`, `camera`, `charts`, `code-editor`, `cron`, `gantt`, `kanban`, `math`, `scanner`, `scrum`, `storyboard` and `terminal` SHALL be in its new folder, with its `.stories.spec.ts` where the table says `yes`
13. The story of an entry SHALL import the library by `@decaf-ts/for-angular` and its own component by a relative path or by the name of its entry
14. WHEN the library suite runs THEN the 60 moved story specs SHALL run and pass, with no assertion removed; one that checks the old outer container changes to the new frame and is listed in the report
    - the number of story specs found before and after is the same
15. The helper `gantt-story-range.ts` and its spec SHALL live in `src/stories/utils`, since two stories use it and it is not production code

### S4: Diagrams and the pages of the application (P1)

**Acceptance Criteria**

16. WHEN the area is done THEN each file of the tables `diagrams` and `app` SHALL be in its new folder
17. WHEN `node .github/scripts/check-graph-storybook-coverage.mjs` runs THEN the system SHALL exit 0, reading `src/app/pages/graph/graph-node-workflows.stories.ts`
18. The specs `GraphNodeBackendCatalogueCoverage.spec.ts` and `GraphNodeStoryCatalogueCoverage.spec.ts` SHALL pass with the new import paths and the same assertions

### S5: Nothing points to the old place (P1)

**Acceptance Criteria**

19. The files `AGENTS.md`, the skills `decaf-angular-storybook` (with `references/meta-pattern.md` and `references/template.md`), `decaf-angular-component`, `decaf-angular-testing` and `decaf-angular`, `workdocs/ai/skills/index.md` and `workdocs/tutorials/For Developers.md` SHALL say that a story lives beside its component and which stories stay in `src/stories`
20. The decision "Stories: lib stories loose in `src/stories/`" of 2026-12-15 in `workdocs/ai/project/instructions.md` SHALL be replaced by the one of this plan, with its date and reason
21. WHEN `git grep "src/stories/"` runs outside `workdocs/ai/specs`, `workdocs/ai/tasks`, `workdocs/ai/artifacts`, `workdocs/ai/analisys`, `workdocs/ai/reports` and `graphify-out` THEN the system SHALL find only paths that exist
    - the component READMEs and `COMPONENTS-TO-CHECK.md` name the new path; a history record keeps the old one

### S6: No address changed (P1)

**Acceptance Criteria**

22. WHEN `npm run storybook:build` runs after the last move THEN its `index.json` SHALL hold the same ids, titles and names as [baseline-ids.txt](baseline-ids.txt), 1809 entries (1629 stories and 180 docs pages)
23. WHEN each moved story and its Docs page is opened in the built Storybook THEN the browser console SHALL show no error that was not there before the move
    - a check of all of them by a script, not by hand; the list of errors of the build before the first move is the comparison
24. WHEN the final gates run once at the end THEN the system SHALL exit 0 in all five
    - `npm run test:fast`, `npm run test:app`, `npm run test:tools`, `rtk proxy npm run lint`, `npm run build:lib`

## Out of scope

| Excluded | Why |
| --- | --- |
| Stories of `harness-ui`, `gen-ui`, `files`, `slots` and `primitives` | deleted on 2026-12-24; the harness plan of Gen UI reads its 17 from the git history |
| New stories, new galleries, coverage of missing inputs | this work changes place and outside, not content |
| Removing the host classes of old stories | it changes how the story is written, not where it is nor how it looks outside |
| A frame without border for components that already are cards | suggested on 2026-12-24 and not decided; today the component keeps its own border inside the frame |
| The theme button of a dark story in the Docs page | known open point of the ticket, it exists before this work |
| `lefthook.yml` and the change that `core.css` has today | made by someone else, still uncommitted; the owner says what to do with them before the first commit |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Place of a story | beside the component, helpers in `src/stories/utils` | owner, 2026-12-24 | y |
| Look | one frame with three widths, `default` with 1200 px; old stories take it when they move | owner, 2026-12-24 | y |
| Entries that leave the repository | their stories do not move | owner, 2026-12-24 | y |
| Stories that use models of `src/app` | the six of the library use small models of their own in `src/stories/models` (door 3); `graph-sticky-note` declares its small graph in the file; the example data shown stays the same | the ticket gave two ways out, a small model or staying in `src/stories`; staying would leave list, page, modal and renderer out of their folders | n |
| Stories of application pages | the ten go beside the page or part they show, in `src/app` | same rule for every story; `tsconfig.app.json` leaves them out | n |
| Stylesheet of the package | no class of a story goes in it | owner, 2026-12-24: story CSS does not belong in what the consumer receives | y |
| Frame of each file | the one of [moves.md](moves.md): 19 `small`, 111 `default`, 23 `full`, 23 `none` | fields are small; tables, boards, charts and the graph canvas are full; pages and what opens over the page have none | n |
| File names | they do not change, even where the component has another name | the history and the links stay simple | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no binding visual source; the frame approved by the owner is already in the code.

## Sources

- `workdocs/ai/artifacts/TICKET-24-12-2026-03-stories-beside-the-component-and-story-i.md`, step 2 - settles what moves, what stays and the acceptance
- [moves.md](moves.md) - inventory of 2026-12-24, one row per file
- [baseline-ids.txt](baseline-ids.txt) - index of the running Storybook on 2026-12-24
