# Survey: documentation drifted by the last 48 hours of changes

**Date:** 2026-12-21
**Branch:** `DECAF-26_control-size-tokens`
**HEAD:** `f1662713`
**Window:** last 48 hours (`git log --since='48 hours ago'`) — 109 commits, oldest in window `622199a5`
(2026-12-20 21:44 -0300). Working tree: no tracked modifications; only untracked analysis/report/task
files, including the in-progress Gantt task detail flow (`TICKET-21-12-2026-06`).

**Documents in scope checked:** component and entry READMEs under `src/**/README.md`; skills under
`workdocs/ai/skills/decaf-angular-*` and their references; `workdocs/ai/project/instructions.md`
(Decisions, Gotchas), `workdocs/ai/project/decisions.md` and `CONTEXT.md` (absent from the
repository); generated README sections under `workdocs/*-*.md`; Storybook stories/descriptions;
contract-to-proof tables.

Nothing was changed except this report.

---

## Stale items

### 1. `workdocs/4-Description.md:31` — terminal entry peers and dependency are wrong

- **Commit / change:** `eca5c181` (`feat(terminal): add terminal emulator types and xterm peer
  metadata`) added `@xterm/xterm` (`^6.0.0`) and `@xterm/addon-fit` (`^0.11.0`) as optional peers;
  `b0e8fe14` (`fix(i18n): serve the translate fallback pipe from the primary library`) moved
  `AgentTranslateFallbackPipe` into `src/lib/i18n` and kept only a compatibility re-export in
  `src/agent/i18n`.
- **Wrong statement:**
  `| @decaf-ts/for-angular/terminal | none — reuses /agent for the translate-fallback pipe | this README |`
- **Fix (one line):** list the two optional `@xterm/*` peers and drop the `/agent` reuse claim
  (the terminal components import the pipe from the root package).

### 2. `workdocs/4-Description.md:44-48` — `/terminal → /agent` dependency no longer exists

- **Commit / change:** `b0e8fe14` moved the pipe into the root library; `src/terminal/**` imports
  `@decaf-ts/for-angular`, not `/agent`.
- **Wrong statement:** `**/terminal → /agent** (the terminal surface reuses the agent
  translate-fallback pipe)`.
- **Fix (one line):** remove the `/terminal → /agent` dependency from the feature-to-feature list.

### 3. `workdocs/5-HowToUse.md:311-358` — terminal section describes only two children and the old `/agent` dependency

- **Commit / change:** `ee65dcd6`, `f15a10dc`, `eca5c181`, `87e2c58d`, `c213d17f` added
  `TerminalEmulatorComponent` (`ngx-decaf-terminal-emulator`) and its xterm peers; `b0e8fe14` moved
  the translate-fallback pipe to the primary library.
- **Wrong statements:**
  - `:315` — `` `/terminal` secondary entry point together with the two child components `` (now
    three: surface, question, approval, plus the emulator; `src/terminal/index.ts` exports all
    four).
  - `:356-357` — ``Labels resolve `agent.terminal.*` translation keys through the agent
    translate-fallback pipe (the `/terminal → /agent` dependency)``.
  - The section has no mention of `<ngx-decaf-terminal-emulator>` (xterm-backed, lazy-loaded,
    optional peers, `write`/`reset`, `dataEvent`/`resizeEvent`).
- **Fix (one line):** say three child components, remove the `/agent` dependency note (pipe is in
  the primary library), and add a short `<ngx-decaf-terminal-emulator>` subsection linking
  `src/terminal/components/terminal-emulator/README.md` (or update the entry row link at
  `4-Description.md:31`).

### 4. `workdocs/5-HowToUse.md:488-498` — Demo pages route table still lists `/barcode`

- **Commit / change:** `a09c7185` (`refactor(app): consolidate demo routes on the model pages`)
  renamed the route `barcode` → `barcode-model` and moved feature routes under the `features`
  group (AppRoutes spec asserts `/features/...`; `cdaecfb1` retargeted Playwright specs to
  `/features/barcode-model`). `32629eee` routed `CalendarPageModel`; `0b8e90d5`/`1ac47c16`
  removed the hand-written pages and consolidated routes on the `*PageModel` routes.
- **Wrong statement:** `| /barcode | [/barcode](./barcode/README.md): renderBarcodeSvg over an
  editable payload ... |` (there is no `/barcode` route; the row also omits the `/features/`
  prefix used by every row).
- **Fix (one line):** update the row to `/features/barcode-model` and prefix the table's routes
  with `/features/`; note the model routes for `calendar`/`storyboard`/`code-editor`/`math`/`gantt`
  where the description still implies the retired hand-written page.

### 5. `workdocs/ai/project/decisions.md:63-69` — D-002 still says structured filters use regexp

- **Commit / change:** `622199a5` (`fix(list): filter by equality instead of regexp`) changed
  `Contains` to `eq`, `Not Contains` to `dif` and table filtering to `Equal`; only plain string
  search for non-numeric/non-date indexes still uses an escaped regexp
  (`src/lib/directives/list/list.directive.ts:720-784`).
- **Wrong statements:**
  - `:67` — "the term travels through the same condition pipeline as structured filters, building
    an escaped regexp or-chain over the primary key and indexed fields."
  - `:69` — "search semantics differ from upstream on real backends (regexp or-chain instead of
    the adapter's own `find`)".
- **Fix (one line):** rewrite the "Here"/"Risk" bullets: plain string search still builds the
  escaped regexp or-chain for string fields (equality for pk/numeric/date), while structured
  `Contains`/`Not Contains` now compare by equality and the table filter uses `Equal`.

### 6. `workdocs/ai/project/instructions.md:93` — Sizing-tokens decision cites only the root spec and misses the entry-point contract

- **Commit / change:** `42840b39`..`208c9ae1`, `d42d87ca`, `569025b4` closed the
  `control-size-entry-points` spec (2026-12-21 06:23): entry points now use
  `--dcf-control-height` / derived `--text-*`; `.dcf-touch-target` stays 42px for compact
  affordances; graph `--gx-*` sizing/typography aliases are re-declared per graph host and the
  consumer override surface is `--dcf-*`; apex labels read host `--text-*` through
  `IApexPalette.fontSizes`.
- **Missing statement:** the Decision row cites only `control-size-tokens` and says rules live in
  `decaf-angular-styling`/`decaf-angular-overrides`; it does not record the entry-point decision
  or the graph alias override rule.
- **Fix (one line):** append the `control-size-entry-points` spec reference and one sentence
  covering entry points, the retained 42px compact utility and the graph `--dcf-*` override surface
  (no other wrong Decisions/Gotchas statement found in this file).

### 7. `workdocs/ai/skills/decaf-angular-pages/SKILL.md:124-134` — deleted `CronSelectorPage` example

- **Commit / change:** `0b8e90d5` deleted `src/app/pages/cron-selector/cron-selector.page.*`;
  `a09c7185` routed `./models/CronSelectorPageModel`.
- **Wrong statement:** `import('./pages/cron-selector/cron-selector.page').then(({ CronSelectorPage
  }) => CronSelectorPage)` and `import { CronSelectorPage } from
  './pages/cron-selector/cron-selector.page';`.
- **Fix (one line):** replace with a current model route example
  (`import('./models/CronSelectorPageModel').then((m) => m.CronSelectorPageModel)`) or a generic
  placeholder.

### 8. `workdocs/ai/skills/decaf-angular-pages/**` — removed `models` group and deleted page files

- **Commit / change:** `a09c7185` removed the `models` route group and consolidated routes on
  `/features/...`; `0b8e90d5` and `1ac47c16` deleted the hand-written pages; `32629eee` retired
  the calendar page.
- **Wrong / stale references (exact locations):**
  - `SKILL.md:14` — "Add the route in the `models` group of `src/app/AppRoutes.ts`".
  - `SKILL.md:112` — full example named `kanban-model`.
  - `references/page-types.md:61-62,70` — `path: 'scrum-model'`, `import('./pages/scrum/scrumPage')`,
    and "page models sit in the `models` group, which has no `path`, so the URL is `/scrum-model`".
  - `references/route-declaration-variants.md:91,118-119,128,136,241-256,278` —
    `models` group, `path: 'scrum-model'`, `import('./pages/scrum/scrumPage')`,
    `import('./pages/builder-dashboard/builder-dashboardPage')`,
    `import { KanbanPageModel } from './pages/kanban/kanbanPage'`,
    `// src/app/pages/kanban/kanbanPage.ts`, `import('./pages/kanban/kanbanPage')`, and "the model
    route sits in the `models` group".
  - `references/model-version-of-a-page.md:3` — `First version done: /models/kanban-model ...`
    and `Second analog: /models/cron-selector-model`.
- **Fix (one line):** point examples at the actual `src/app/models/*PageModel.ts` files and current
  `/features/...` routes (`/features/scrum`, `/features/kanban`, `/features/cron-selector`), and
  replace the `models` group wording with the `features` group.

### 9. Page-model location wording is stale (`src/app/pages/<name>/<name>Page.ts` vs `src/app/models/*PageModel.ts`)

- **Commit / change:** `32629eee` (`feat(calendar): route CalendarPageModel and retire the
  hand-written page`), `e2917d5a` (storyboard model), `a09c7185`, `0b8e90d5`, `1ac47c16` route the
  app features from `src/app/models/*PageModel.ts`; the agent-facing skill still says page models
  live under `src/app/pages/`.
- **Wrong statements:**
  - `workdocs/ai/skills/decaf-angular/SKILL.md:18,35` — page model path
    `src/app/pages/<name>/<name>Page.ts` / "Every page lives in `src/app/pages/<name>/`".
  - `workdocs/ai/skills/decaf-angular-pages/SKILL.md:3,12` — the same default path.
  - `workdocs/ai/skills/decaf-angular-pages/references/page-types.md:20,55` and
    `references/page-model-template.md:9` — same path.
  - `references/route-declaration-variants.md:128` — `./pages/builder-dashboard/builder-dashboardPage`
    (actual model: `src/app/models/BuilderDashboardModel.ts`).
- **Fix (one line):** update the default model path to `src/app/models/<name>PageModel.ts` (or
  state the current demo convention explicitly), and fix the builder-dashboard example import.
  (The model directory move predates the window; the 48h route/pruning commits make it visible.)

### 10. `src/diagrams/README.md:177-178` — "no global stylesheet import is required" contradicts the new graph-theme loading rule

- **Commit / change:** `780742ff` (`fix(graph-e2e): load graph theme and stabilize graph test
  setup`) added `@use "./diagrams/assets/theme/graph-theme";` to `src/app.scss` with the comment
  that host apps rendering the graph editor must load it globally; `b80ab818` updated the
  `graph-theme.scss` header, and `workdocs/5-HowToUse.md:607-612` says the same.
- **Wrong statement:** "Component styles are encapsulation-scoped; no global stylesheet import is
  required for the editor to render."
- **Fix (one line):** keep "styles are scoped", but state that host apps must load
  `graph-theme.scss` globally for the `--gx-*` palette/sizing tokens (demo app loads it from
  `src/app.scss`).

### 11. `src/diagrams/README.md:174-188` — graph focus primitive/tokens missing

- **Commit / change:** `db1e1f3d` (`fix(graph): draw one focus indicator on graph text fields`)
  added `.gx-field-focus`, `--gx-focus-field-glow-width`, `--gx-focus-field-glow-color`, and
  `--gx-accent-lifted` (`graph-design.tokens.ts:118-124,198-199,232-233`; story updated).
- **Missing statement:** Styles section documents sizing/typography aliases only; no `.gx-field-focus`
  / focus-glow / lifted-accent token contract.
- **Fix (one line):** add one line: text-like graph fields use `.gx-field-focus` (accent border +
  3px glow, transparent forced-colors outline); buttons/checkboxes keep `.gx-focus-ring`; always-dark
  palette popup uses `--gx-accent-lifted`.

### 12. `src/lib/components/searchbar/README.md:48-49` — fixed "14px input text" after control-size tokens

- **Commit / change:** `d47eeced` introduced `--dcf-font-size` (14px; 16px narrow/coarse) and the
  derived `--text-*` scale; `searchbar` was touched in `eb88a5a7` without updating this line.
- **Wrong statement:** "leading find icon and clear X are both 18px, so the glyph pairs with the
  14px input text."
- **Fix (one line):** read "the base input text (`--dcf-font-size`, 14px / 16px narrow or coarse)".

### 13. Low-priority documentation gaps from the same window (optional fixes)

- `workdocs/ai/skills/decaf-angular-component/SKILL.md:108` — heavy-lazy-load analogs list
  (`src/barcode`, curve editor, cron builder) omits the new xterm-backed `terminal-emulator`
  (`ee65dcd6`/`87e2c58d`); add it as an analog if useful.
- `src/terminal` has no entry-level `src/terminal/README.md` (component READMEs exist, including the
  new `terminal-emulator/README.md`); `workdocs/4-Description.md:31` still points to "this README".

---

## Checked and fine (no update needed)

- **Searchbar placeholder translation** (`eb88a5a7`): `src/lib/components/searchbar/README.md`
  (placeholder resolution + gotcha), JSDoc and `src/stories/searchbar.stories.ts` match
  `searchbar.component.ts` (`TranslatePipe` for bound keys, unmatched literals kept,
  `translatable=false` opt-out).
- **Model-builder button names and raw-button exceptions** (`66a98f85`, `5fc6bf37`, `412df4b3`,
  `29bb8930`): `src/lib/components/builders/model/README.md` and the component skill's raw-button
  exceptions match the template (property action buttons carry `ariaLabel`; no raw `<button>` left
  in the model-builder template).
- **Gantt visual contract gate / spec archive** (`d133998c`, `6c352138`): no references to
  `workdocs/ai/specs/features/gantt-visual-alignment` outside `.history`/historical task reports;
  the gate resolves both roots.
- **Graph theme loading in app styles** (`780742ff`, `b80ab818`): `graph-theme.scss` header,
  `workdocs/5-HowToUse.md:605-613` and `src/diagrams/README.md:172` agree that the demo loads from
  `src/app.scss`; only the `README.md:177` sentence is flagged above.
- **Graph field-focus tokens** (`db1e1f3d`): token JSDoc, `graph-design.tokens.scss` comment and
  `src/stories/diagrams/graph-design-foundation.stories.ts` describe the single focus indicator and
  match the code; no contradictory statement found in `decaf-angular-styling`.
- **Control-size tokens** (`d47eeced`, `6909b228`, `76ef14ba`, `7e27bdd2`, `1efe8ab6`, `3f141901`,
  `42840b39`, `46a0c883`, `208c9ae1`, `7295b3a9`, `d42d87ca`, `569025b4`): `DESIGN.md`,
  `workdocs/5-HowToUse.md:6-9`, `decaf-angular-styling` / `decaf-angular-overrides` /
  `decaf-angular-component` token sections, entry READMEs (charts, diagrams, calendar, gantt,
  kanban, scanner, cron, math, code-editor, storyboard, builders), checkbox README and
  `src/theme/entry-tokens.spec.ts` match the code; no other stale fixed-size claim found besides
  searchbar.
- **Removed demo pages** (`1ac47c16`, `0b8e90d5`, `013d9cc5`, `a09c7185`):
  `src/charts/components/apex/apex-chart/README.md`, `src/lib/components/editable-table/README.md`
  and the app model JSDoc were updated in the same work; remaining stale page references are the
  skill/HowToUse items above.
- **Calendar / Storyboard model routes** (`32629eee`, `e2917d5a`, `ffdaf764`, `dd0fa7f7`,
  `bd3acb54`, `6682a81c`): `src/app/components/storyboard-demo/README.md`, `CalendarPageModel`,
  `StoryboardPageModel`, `CalendarHandler`, `StoryboardHandler` JSDoc and
  `src/app/AppRoutes.spec.ts` route specs are aligned; component/entry READMEs need no change.
- **Gantt visual tweaks and narrow viewport** (`2dbd58d9`, `465c8be0`, `d271aacd`, `35fcf59c`,
  `e981ba75`, `6eab9a3c`, `56a0eca6`, `020f6e09`-adjacent, `2a9ff216`, `1fdd6818`): gantt READMEs
  updated in the fixing commits; no stale sizing/focus claim found (detail work excluded — see
  below).
- **Code-editor / math / terminal / add-properties / checkbox / modal READMEs**: updated in their
  change commits (`2d758a83`, `aba27792`, `020f6e09`, `bdcf22bc`, `2af43ed4`, `de15ea57`,
  `98886865`, `981f6377`, `d551c44a`, `87e2c58d`, `c213d17f`); `src/stories/add-properties.stories.ts`,
  `src/stories/terminal/terminal-emulator.stories.ts` and `src/stories/searchbar.stories.ts`
  match the current component APIs.
- **Table filter equality** (`622199a5`): `src/lib/components/table/README.md` updated to `Equal`;
  `src/lib/components/list/README.md` has no stale regexp claim (only `decisions.md` D-002 is stale).
- **i18n catalogs** (`6e699fec`, `020f6e09`, `3c5190dc`, `18c7e7e1`): no doc enumerating catalog
  keys is stale; READMEs that quote keys match `src/lib/i18n/data/{en,pt}.json`.
- **Terminal component READMEs** (`terminal-approval/question/surface` + `terminal-emulator`):
  outputs and gotchas match current components; `terminal-surface` outputs are `selectEvent`,
  `answerEvent`, `cancelEvent`.
- **`workdocs/ai/project/CONTEXT.md`**: file does not exist (only `decisions.md`,
  `instructions.md`, `to-discuss-with-tiago.md`).

---

## Expected documentation impact of the in-progress Gantt task detail work (separate)

`TICKET-21-12-2026-06-gantt-task-detail-panel-to-model-driven` is still being changed by the
implementer and is **not final**. Its flow folder
(`workdocs/ai/tasks/TICKET-21-12-2026-06-gantt-task-detail-panel-to-model-driven/`) and the ticket
file are untracked; its code commits so far are `51c54aa7`, `73aa5474`, `63b9889e`, `f1662713`.

Expected doc impact (pending final review, do not treat as settled):

- `src/gantt/README.md:83-84` — entry summary of the model-driven `ngx-decaf-crud-form` detail
  panel (already edited in `f1662713`; re-check after handler changes).
- `src/gantt/components/gantt/README.md` — detail panel fields, `GanttTaskDetailModel` /
  `GanttTaskDetailHandler`, removal of the `fieldError` host slot, rejection error now rendered by
  `ngx-decaf-field-error` (`:57,95-98,165`; already edited in `f1662713`; re-check).
- `src/stories/gantt/gantt.stories.ts` — detail stories and descriptions (`f1662713`; re-check
  against final behavior).
- `workdocs/ai/artifacts/TICKET-21-12-2026-06-gantt-task-detail-panel-to-model-driven.md` — must
  be archived to `.history` and the task folder updated when the ticket completes; flow decisions
  flagged in `REPORT.md` (5 flags) still need owner review.
- No `workdocs/*-*.md` generated README section mentions the gantt detail panel, so no generated
  section update is expected unless the public API changes.

---

## Out-of-window drift noticed while checking (not caused by the last 48h commits)

- `workdocs/5-HowToUse.md:328-330,346-354` still uses `select`/`answer`/`cancel` and
  `answered`/`decide` for terminal outputs; components expose `selectEvent`/`answerEvent`/
  `cancelEvent`, `answeredEvent` and `decideEvent` since `8d25e1b5` (2026-12-18 22:16 -0300,
  outside the window).
- `workdocs/ai/skills/decaf-angular-pages/SKILL.md:114` and
  `references/route-declaration-variants.md:128` reference `src/app/pages/builder-dashboard/` and
  `./pages/builder-dashboard/builder-dashboardPage`; that path does not exist (`BuilderDashboardModel`
  lives in `src/app/models/`). Also covered by item 8/9.

STATUS: DONE
