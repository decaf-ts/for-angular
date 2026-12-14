# REPORT — TICKET-14-12-2026-04 tab empty panel and clipped focus ring

**Base commit:** 38617a80 (session branch `DECAF-26_newForAngular` after TICKET-14-12-2026-03 closed and merged; the orchestrator creates `task/TICKET-14-12-2026-04` from it. Planning round 1 read the tree at 6ea50eed and used 07049e5e as base; `git diff --stat 07049e5e 38617a80 -- src/lib/components/tab src/app/components/switcher` is empty, so the evidence and line numbers still hold.)

Source artifact: `workdocs/ai/artifacts/TICKET-14-12-2026-04-tab-empty-panel-and-clipped-focus-ring.md`

## Still applies?

Yes, fully. No commit touched `src/lib/components/tab/` after `c116919a` (before the ticket date, 2026-12-08). Both defects reproduce at the head on the live dev server (`evidence/REPRO.md`, 2 runs each).

## Classification

Route: ticket (the open TICKET is the source; it is used, not duplicated). Not a spec: no data migration, no public contract break (no input/output/API change; DOM keeps every panel and id), 3 non-test files at most.

## Playbook: bug-fix

Something is broken (empty focusable panel, clipped focus ring) and was reproduced on the real surface.

## Reproduction

`evidence/REPRO.md`: real `ngx-decaf-tab` created through `NgxRenderingEngine.createHostComponent` on `http://localhost:8110/layouts/flex/create/`, items only, no panel template, no projection.
- Broken A: Tab, Tab from a button before the widget lands on `section#repro-panel-0` (`role=tabpanel`, `tabindex=0`, 0 child nodes, 32px). Host 79px instead of 47px.
- Broken B: focused tab shows only the right bar of its 2px ring (`evidence/before-focus-ring-clipped.png`).
- Reproduced 2/2 for both.

## Hypotheses

- H1 (ticket A): the fallback panel renders with `role=tabpanel tabindex=0` and `py-4` whether or not `<ng-content/>` projects anything. KEPT: `tab.component.html:34-49` has no content check; `tabTheme.panel` = `min-w-0 flex-1 py-4 ...` (`theme.ts:69`); live: section has 0 child nodes, matches `:empty`, 32px = 16+16 padding. Probe `display:none` on it removes the tab stop and the 32px.
- H2 (ticket B): the tab list's `overflow-x-auto overflow-y-clip` (`theme.ts:45`) clips the outer `focus-visible:ring-2` box-shadow (`theme.ts:56`). KEPT: tab rect top/left equal the list's (110/36), ring is `0 0 0 2px` outside; inset box-shadow probe shows the full ring.
- H3 (B could come from a parent `overflow:hidden`, not the list): DROPPED: the repro host sits in a fixed wrapper with 16px padding and no overflow; the clip line matches the list box exactly.
- H4 (`overflow-y: visible` would fix B): DROPPED: with `overflow-x: auto`, `visible` computes to `auto` (CSS Overflow), adding a vertical scroll box; not a valid fix.

## Proposals

`evidence/PROPOSALS.md` (written by the planner's one proposals subagent): P1 local (`empty:hidden` + `inset-ring`), P2 boundary (detect projected content, drop the panel and `aria-controls`; B n/a), P3 structural (single panel owner shared with the app switcher, focus slot + contract).

## Decision

**P1, with the `empty:hidden` token in the existing `tabTheme.panel` slot (no new slot).**

- A: add `empty:hidden` to `tabTheme.panel` (`src/lib/components/tab/theme.ts:69`). An empty panel gets `display:none` in the browser: out of the tab order, out of the accessibility tree, no space. The section stays in the DOM, so every tab's `aria-controls` still resolves (the ARIA contract spec stays green). The slot is shared by the template panels; a template panel that renders nothing is hidden too, which is the same desired outcome. Non-selected panels are already `hidden`.
- B: in `tabTheme.tab` (`theme.ts:56`) replace `focus-visible:ring-2 focus-visible:ring-primary-500` with `focus-visible:inset-ring-2 focus-visible:inset-ring-primary-500` (Tailwind 4 family; `ring-inset` does not exist in v4 and a probe confirmed it does nothing). The ring paints inside the button; no layout change, no list growth, the underline stays on the list border. This is what the ticket says consumer apps already do in their own theme.
- Why not P2: Angular has no clean "has projected content" signal; it adds lifecycle code, changes the DOM/ARIA contract and rewrites the ARIA spec, and does not solve B. Why not P3: largest diff, refactors the app switcher; ponytail: more than two defects need.
- Rubric: right boundary (the theme owns these classes, `theme.ts` contract), blast radius (3 files, class strings only), testability (class contract in jsdom + live repro), smallest diff.
- Known ceiling: `:empty` is false if a consumer projects only whitespace text; Angular drops whitespace-only text by default (`preserveWhitespaces: false`), so real templates are not affected.

DECISION FLAGGED FOR REVIEW (settled by the owner, round 2: inset ring approved, subject to the 4-style screenshots): inset focus ring (`inset-ring-2`) inside the tab vs 2px padding on the tab list (`p-0.5`) — the padding probe also showed a full outer ring but grew the list 47→51px and detached the active underline from the list border in `default` mode; the inset ring has no layout effect and matches the consumers' existing override.

### Fix round 1 — owner visual rejection (planner round 4, 2026-12-14)

- REJECTED for `default` mode (top `border-b-2`, left `border-r-2`): the inset ring shipped in c54dca8f. Owner reason, on seeing the screenshots: on tabs with a border on one side only the inset ring looks "horrible". `toggle` and `button` keep the inset ring as implemented.
- Owner rule: for `default` mode the focus indicator is ONLY a border-colour change of the tab's existing one-sided 2px border; no ring of any kind (inset or outer), so the clipped-outer-ring defect cannot return.
- Token: `focus-visible:border-gray-900 dark:focus-visible:border-white` (Tailwind default gray scale, `--color-gray-900: oklch(21% .034 264.665)` in `src/assets/core.css`; primary scale from `src/tailwind.theme.css:79-91`). Contrast computed from those values (oklch to sRGB, WCAG relative luminance):
  - light: gray-900 vs white page 17.75:1, vs gray-50 card 17.00:1; vs the active border primary-500 (#5b2ecc) 2.29:1.
  - dark: white vs gray-900 page 17.75:1, vs gray-800 card 14.68:1; vs the active border primary-400 3.73:1.
  - Every candidate meets the 3:1 against the background requirement (WCAG 1.4.11). Against primary-500 in light, NO colour on the scale reaches 3:1 (even pure black is about 2.7:1, because primary-500 is a mid-luminance colour), so the change on the ACTIVE tab is carried by the hue change (purple to neutral near-black) plus that 2.29:1 step. A neutral gray also stays distinct from the active colour when a consumer overrides `--dcf-color-primary` at runtime, which a primary-scale token (primary-800/900: 2.34/2.59:1 vs primary-500, same hue) would not.
  - Rejected alternatives: primary-800/900 (same hue as the active border, hard to tell apart); gray-700 (1.33:1 vs primary-500).
- DECISION FLAGGED FOR REVIEW: `border-gray-900` / `dark:border-white` vs `border-primary-900` / `dark:border-primary-200` — the neutral pair differs from the active border in hue as well as luminance and survives a runtime brand override; the primary pair keeps the brand hue but is nearly indistinguishable from the active border on the active tab. Note: in light mode the active-tab focus step is 2.29:1, below 3:1; no colour on the scale reaches 3:1 there.

## Owner answers (planner round 2, 2026-12-14)

- Q1: the inset ring becomes the library default for every mode. Condition: the implementer takes keyboard-focus screenshots of the 4 styles (default top, default left, toggle, button), light and dark, saved in `evidence/`; the owner approves them before the close. Analog: the consumers' existing inset override, per the ticket. The flagged decision below is settled by this answer.
- Q2: the app switcher is OUT of this task (do not touch `src/app`). Its `type='tabs'` path is dead code; the owner filed TICKET-14-12-2026-12 to replace `app-switcher` with `ngx-decaf-tab` and delete it. The out-of-scope switcher finding below is covered by that ticket.

## Out of scope (for the orchestrator to file)

- `src/app/components/switcher/switcher.component.html:56-63` (`@else if (selectedIndex() >= 0)`): the app switcher's own copy of the empty `role=tabpanel tabindex=0` section (class `appSwitcherTheme.content`, `mb-2`), used in `type: 'tabs'`. No app layout uses `type: 'tabs'` today (`grep "'tabs'" src/app` hits only the component). Not fixed by this task (own template, own theme); it inherits fix B through `tabClasses`/`theme.tabList`. Candidate `TICKET-*.md`.
- No `workdocs/ai/skills/verify-<app>/` skill exists; the playbook asks for a TICKET to create one (driver used here: the Claude Browser pane on the live dev server).

## Order and batches

Sequential, one implementer, one batch: test commit, then fix commit. Disjoint from the list task running on `task/TICKET-14-12-2026-03` (`src/lib/components/list/**`).

## Baseline gates (scoped)

`npm run test:fast -- --include='lib/components/tab/**/*.spec.ts' --include='app/components/switcher/**/*.spec.ts'` → 16 passed (16), exit 0, 27 s wall (`evidence/baseline-scoped.log`). Full suite: not measured by the planner (another session may be running it; resource rule) — the implementer and reviewer run it once at the final head because `tabTheme` is shared (app switcher).

## Decision — part 2 (TICKET-14-12-2026-12, owner rounds 3-5, 2026-12-14)

- Folded into this task by the owner: one combined ticket-route delivery, reviewed once over `git diff 38617a80..HEAD`. Route stays ticket: 7 production edits + 4 deletions; the owner ruled the deletions do not count.
- `app-switcher` is replaced by the existing library `ngx-decaf-layout`, configured through props and `className` only. No column mode and no engine inputs on `ngx-decaf-tab`; no library code change in part 2 (stop and report if one turns out to be needed).
- Both layouts: `@uichild(SideLayout.name, 'ngx-decaf-layout', { cols: 1, rows: ['product.countries.title'], className: SIDE_COLUMN_CLASS })`, one exported constant shared by `ProductLayout.ts` and `ProductGridLayout.ts`. Live probe (`evidence/PART2-TICKET-12-PLANNING.md`): this renders one "Countries" `h3` and the three children stacked, with the layout handling session, parent form, operation and `listenEvent`.
- Look: must match the switcher today (owner). Starting `className` mirrors the switcher's `columnItem`/`column` classes through arbitrary variants on the row grid, with no divider under the title; the implementer tunes only that string and proves the match with before/after shots and per-item heights (2 px tolerance).
- `ProductGridLayout.ngxProviders` goes away (no app component left to register; `ngx-decaf-layout` is a library component the model's own `@uilayout` already uses). `app-card-title`'s dead `tabs` path is removed; nothing moves to `ngx-decaf-tab` (no caller binds `tabs`). `src/global.scss` loses the two switcher rules.
- DECISION FLAGGED FOR REVIEW: per-item spacing and dividers via an arbitrary-variant `className` on the layout's row grid vs `borders: true` — `borders` draws the layout's bordered card (probe: 439px vs 368px), not today's look; the className keeps the look without a library change. Its ceiling: the `nth-child` selectors assume the title column is the row's first child (true while `rows` carries the title).

## Complexity

- Score: 4
- Justification: combined task — part 1: 1 production file (class strings); part 2: 6 production edits + 4 deletions in `src/app` + 3 spec updates; 0 one-way doors (the deleted component is recoverable from git); regression risk in the two layout pages and the full suite, covered by the visual match with measured heights and the full-suite gate.

## Tokens

- planner: not available (the harness exposes no per-run token counts to this agent)

## Implementer completion

Implementer: Haiku 5.5 (this session), direct, no subagents. Base 38617a80, head c54dca8f.

### Files changed
- `src/lib/components/tab/tab.component.spec.ts`: 2 new `it` (commit 775cb702). `hides the empty fallback panel and insets the focus ring for every layout` asserts `empty:hidden` on `tabTheme.panel`, `focus-visible:inset-ring-2` / `-primary-500` and no `focus-visible:ring-2` on every position x mode, and through the component: the fallback panel matches `:empty` and carries `empty:hidden`, the focused tab carries the inset tokens. `keeps a projected panel with content out of the :empty state` asserts the projected panel is not `:empty`.
- `src/lib/components/tab/theme.ts` (commit c54dca8f): `tab` ring swapped to `focus-visible:inset-ring-2 focus-visible:inset-ring-primary-500`; `panel` gets `empty:hidden`. No template, input, output or `.ts` logic change.
- `src/lib/components/tab/README.md` (commit c54dca8f): 2 lines on the empty fallback panel and the inset ring.
- `src/app/**`, ticket, artifacts `-10/-11/-12`, `.history`: untouched.

### Red before fix (commit 775cb702)
`evidence/red-scoped.log`: `AssertionError: expected [ 'min-w-0', 'flex-1', 'py-4', …(2) ] to include 'empty:hidden'`. 17 passed, 1 failed (the new theme test). The projected-content test passed at base, as expected (it guards the non-regression).

### Gates
1. Scoped `npm run test:fast -- --include='lib/components/tab/**/*.spec.ts' --include='app/components/switcher/**/*.spec.ts'`: exit 0, 18/18 tab spec, 27 s. Log `evidence/green-scoped.log`. Note: `test:fast` does not run `src/app` specs, so the switcher spec ran under gate 1b.
1b. `npm run test:app -- --include='**/components/switcher/**/*.spec.ts'`: exit 0, 41 s, switcher spec 10/10 (run pattern matched 58 files, 366 tests, all passed). Log `evidence/green-switcher-app.log`.
2. `npm run lint`: exit 0, 12 s, "All files pass linting". Log `evidence/lint.log`.
3. FULL `npm run test:fast`: exit 0, 2m17s, 477 files passed, 7476 passed, 1 skipped, 1 todo. Log `evidence/full-suite.log`.
No build, no Storybook, no Playwright e2e.

### REPRO before (planner, from evidence/REPRO.md, run 1)
```
listH 47, hostH 79, tablist overflowX "auto", overflowY "clip"
section #repro-panel-0  role=tabpanel tabindex=0  hidden=false display=block h=32 pad=16px/16px nodes=0 :empty=true
Tab x2 from #repro-before -> SECTION #repro-panel-0 role=tabpanel h=32
focused #repro-tab-0 :focus-visible=true boxShadow "... rgb(91, 46, 204) 0px 0px 0px 2px ..."
tab rect top 110 left 36 bottom 156; tablist rect top 110 left 36 bottom 157 -> ring outside the list box
```

### REPRO after (same recipe, live dev server 8110, default/top, light and dark)
```
{"listH":47,"hostH":47,"panels":[{"id":"repro-panel-0","tabindex":"0","hidden":false,"display":"none","h":0,"empty":true},{"id":"repro-panel-1","tabindex":"-1","hidden":true,"display":"none","h":0,"empty":true},{"id":"repro-panel-2","tabindex":"-1","hidden":true,"display":"none","h":0,"empty":true}]}
Tab x2 from #repro-before -> repro-after BUTTON   (the empty panel is no longer a tab stop)
focused #repro-tab-0 tabRingShadow: "rgb(91, 46, 204) 0px 0px 0px 2px inset"
focus ring: complete on all four sides (after-focus-default-top-light.png)
```
Host 79 -> 47px. Panel display none, 0px, out of the tab order.

### Screenshots (keyboard focus, real Tab key, all in `evidence/`, git-ignored)
Method: `createHostComponent` as in REPRO.md, `position`/`mode` props, theme switched with the header moon icon, dark verified via `dcf-palette-dark` on `<html>`. Focused tab zoomed with the Browser pane, the repro wrapper at CSS `zoom: 2.5` for legibility (the ring is rendered at that zoom, the clip geometry is unchanged). Same crop regions for BEFORE and AFTER.
BEFORE:
- `evidence/before-focus-default-top-light.png`
- `evidence/before-focus-default-top-dark.png`
- `evidence/before-focus-default-left-light.png`
- `evidence/before-focus-default-left-dark.png` (crop is looser than the others; it shows the focused "One" and its right bar)
- `evidence/before-focus-toggle-top-light.png`
- `evidence/before-focus-toggle-top-dark.png`
- `evidence/before-focus-button-top-light.png`
- `evidence/before-focus-button-top-dark.png`
AFTER:
- `evidence/after-focus-default-top-light.png`
- `evidence/after-focus-default-top-dark.png`
- `evidence/after-focus-default-left-light.png`
- `evidence/after-focus-default-left-dark.png`
- `evidence/after-focus-toggle-light.png`
- `evidence/after-focus-toggle-dark.png`
- `evidence/after-focus-button-light.png`
- `evidence/after-focus-button-dark.png`
Pairing: `before-focus-toggle-top-*` vs `after-focus-toggle-*`, `before-focus-button-top-*` vs `after-focus-button-*`.
Owner approval needed on these 16 before close. The BEFORE toggle and button shots show the ring intact (their list has padding in toggle mode and the button mode border sits inside the list), so the clip defect is visible only in `default` mode. Say so if the owner expected otherwise.

### Documented symbols
`tabTheme` (doc comment unchanged, still accurate), `ITabTheme` (unchanged). No new public symbol. README `src/lib/components/tab/README.md` updated.

### Commits
- 775cb702 `DECAF-26 test(tab): reproduce empty panel tab stop and clipped focus ring` (Status: in progress)
- c54dca8f `DECAF-26 fix(tab): hide the empty panel and inset the focus ring` (Status: in review)

### Deviations
- Did not touch `tab.component.html`; ticket fix is CSS-only as decided.
- Panel `empty:hidden` is in the shared `tabTheme.panel` slot, so template panels that render nothing are hidden too. Intended per REPORT Decision.

### Difficulties
- Browser pane screenshots cannot be saved to disk directly; copied from the tool-results cache of the pane captures.
- Pane zoom at scale 1 is not magnified; used CSS zoom 2.5 on the repro wrapper for the focus shots (disclosed above).

### DECISION FLAGGED FOR REVIEW
- `empty:hidden` on the shared `panel` slot vs a `hidden`-on-empty JS check on the fallback only — chose the CSS token: no logic change, no DOM/ARIA change, `aria-controls` still resolves (ARIA spec green). Side effect: an empty template panel is hidden too, which is the desired outcome.
- Inset ring as the default for all modes vs mode-specific rings — chose the inset ring everywhere, per the owner's round 2 answer and the consumer override it replaces.

### Frontend report
- Reference Map: target `src/lib/components/tab/theme.ts:56` (`tab`), `:69` (`panel`), `tab.component.html:34-49` (fallback panel); analog = the component itself (`theme.ts:42-46` kept); kit primitives: none new; tokens inherited: `primary-500`, `gray-*`; repo rules applied: theme.ts contract spec per decision 2026-09-24 (assert the slot and the rendered class), README per `decaf-angular-component`; global `frontend-design` used for craft only.
- Quality checklist: decoration: verified (no added decoration); states: verified (empty panel hidden, focused/active/disabled unchanged); accessibility: keyboard focus visible on all four sides verified in 8 AFTER shots, empty tab stop removed verified, contrast of the ring `primary-500` on the tab and page background: not checked (token unchanged, only the ring position moved); reduced motion: not checked (no motion change).
- Not checked in a browser: BEFORE/AFTER in a 390 px width and keyboard walk in the switcher (`src/app`, out of scope).
- Kit findings worth a ticket: the app switcher's own empty `role=tabpanel tabindex=0` section (`src/app/components/switcher/switcher.component.html:56-63`) still has the defect; covered by TICKET-14-12-2026-12 per the planner's Q2.

## Tokens
- implementer: not available


## Implementer completion — part 2

Implementer: Haiku 5.5 (this session), direct, no subagents. Part 2 on the same branch after part 1 (head c54dca8f). Part 2 head 675cf626.

### Files changed
- `src/app/layouts/ProductLayout.ts`: `SIDE_COLUMN_CLASS` exported and doc-commented; `additional` is `@uichild(SideLayout.name, 'ngx-decaf-layout', { cols: 1, rows: ['product.countries.title'], className: SIDE_COLUMN_CLASS })`.
- `src/app/layouts/ProductGridLayout.ts`: same child tag and props, imports `SIDE_COLUMN_CLASS` from `./ProductLayout`; `AppSwitcherComponent` import and `static ngxProviders` (with doc comment) removed.
- `src/app/pages/layout-replica/layout-replica.page.ts`: `AppSwitcherComponent` import and `imports` entry removed.
- `src/app/components/card-title/card-title.component.ts`: switcher import, `IAppSwitcherItem` import, `imports` entry and dead `tabs` input removed.
- `src/app/components/card-title/card-title.component.html`: `@if (allowCreate && !hideCreate)`; `tabs` block removed; `dcf-width-1-1` static class.
- `src/global.scss`: `app-switcher { ... }` rule under `.dcf-filters-container` and the `@media (max-width: 400px) { .dcf-switcher-container }` block removed (the media block was lines 153-165, not 153-164).
- `src/app/components/switcher/` (6 files: component ts/html/scss, theme.ts, spec, README): `git rm`.
- Specs: `layout-replica.spec.ts` (C13, C16 expect `ngx-decaf-layout`), `ngx-providers.spec.ts` (entry and import removed), `layout-replica.page.spec.ts` (looks for `ngx-decaf-layout`).
- No `src/lib` change, no `src/stories` change.

### Test first (commit 247815e7)
`npm run test:app` on the two layout specs: `C13 matches the ProductLayout contract` and `C16 grid variant uses the new models` failed at base (`expected 'app-switcher' to be 'ngx-decaf-layout'`, `expected [...] to deeply equal ['ngx-decaf-fieldset', 'ngx-decaf-layout']`). Log `evidence/p2-red.log`. Note: the `ngx-providers` edit did not fail at base (the spec only lost an expectation row), so it has no red proof; recorded here, not hidden.

### Grep (step 5)
`grep -rn "app-switcher\|AppSwitcher\|appSwitcher\|components/switcher\|dcf-switcher-container\|IAppSwitcherItem" src --exclude-dir=assets` prints nothing (exit 1). The unfiltered grep also hit the generated `src/assets/core.css` (Tailwind output, class names `--tw-*` only), excluded as generated; one hit in a `ProductLayout.ts` comment was reworded.

### Before and after measurement
Side column = `ngx-decaf-layout` (after) vs `app-switcher` (before). Heights in px, from the DOM:

| Page / theme / width | Before (switcher items, title in item 1) | After (layout row: title col, list, traits, pricing) | Total before / after |
| --- | --- | --- | --- |
| flex, light, wide | 193 / 92 / 83 | 25 + 168 = 193 / 92 / 84 | 368 / 369 |
| flex, dark, wide | 193 / 92 / 83 | 25 + 168 = 193 / 92 / 84 | 368 / 369 |
| grid, light, wide | 193 / 92 / 83 | 25 + 168 = 193 / 92 / 84 | 368 / 369 |
| grid, dark, wide | 193 / 92 / 83 | 25 + 168 = 193 / 92 / 84 | 368 / 369 |
| flex, light, 390 | 193 / 92 / 83 | 25 + 168 = 193 / 92 / 84 | 368 / 369 |
| flex, dark, 390 | not measured at 390 before (see shots) | 25 + 168 / 92 / 84 | - / 369 |
| grid, light, 390 | not measured at 390 before (see shots) | 25 + 168 / 92 / 84 | - / 369 |
| grid, dark, 390 | 193 / 92 / 83 | 25 + 168 = 193 / 92 / 84 | 368 / 369 |

All item diffs are 0 px except pricing +1 px and total +1 px, inside the 2 px tolerance. The "Countries" title has no line under it; the lines between list/traits and traits/pricing are present in light and dark (checked on screenshots). "Show Form" on Personality traits opens the nested fieldset (name, level, description inputs, "Add First Item") in the layout's shared session (checked on flex light, wide).

No class tuning was needed: the starting `SIDE_COLUMN_CLASS` value matched the switcher. Note its `divide-y-0` is a no-op (no `divide-y` on this element); left as written, flagged below.

### Screenshots
BEFORE (`evidence/`, pre-edit, JPEG despite the `.png` template name, captured by the browser pane):
- `p2-before-flex-light-wide.jpg`, `p2-before-flex-dark-wide.jpg`
- `p2-before-grid-light-wide.jpg`, `p2-before-grid-dark-wide.jpg`
- `p2-before-flex-light-390.jpg`, `p2-before-flex-dark-390.jpg`
- `p2-before-grid-light-390.jpg`, `p2-before-grid-dark-390.jpg`
AFTER (full reload of each route before the shot):
- `p2-after-flex-light-wide.jpg`, `p2-after-flex-dark-wide.jpg`
- `p2-after-grid-light-wide.jpg`, `p2-after-grid-dark-wide.jpg`
- `p2-after-flex-light-390.jpg`, `p2-after-flex-dark-390.jpg`
- `p2-after-grid-light-390.jpg`, `p2-after-grid-dark-390.jpg`
Gap to check: the 390 BEFORE shots show the side column scrolled into view; the 390 height numbers for flex dark and grid light before were not read at 390 (the wide numbers are identical and the layout is the same column), so those two rows are "not measured" for BEFORE.
Part 1 screenshots: each was captured right after its own repro host was created and focused in this session; the zoomed images show the repro tabs in the expected state. The planner's round 3 reload is not visible in them. Not re-viewed as files in this pass.

### Gates
1. Scoped `npm run test:fast -- --include='lib/components/tab/**/*.spec.ts' --include='app/layouts/**/*.spec.ts' --include='app/models/ngx-providers.spec.ts' --include='app/pages/layout-replica/**/*.spec.ts'`: exit 0, 2 files, 34 passed. Log `evidence/p2-scoped.log`. `test:fast` does not run `src/app` specs, so the same gate was run through `npm run test:app`:
1b. `npm run test:app` (full app suite, run before the last commit and again scoped): exit 0, 57 files, 355 passed. Logs `evidence/p2-app-green.log`, `evidence/p2-app-scoped.log`. The `--include` argument is not honoured by `test:app`; it runs the whole app suite.
2. `npm run lint`: exit 0, "All files pass linting". Log `evidence/p2-lint.log`.
3. FULL `npm run test:fast`: exit 0, 477 files passed, 7476 passed, 1 skipped, 1 todo. Log `evidence/p2-full-suite.log`.
No build, no Storybook, no Playwright e2e.

### Commits (part 2)
- 247815e7 `DECAF-26 test(layouts): expect ngx-decaf-layout for the side column` (Status: in progress)
- 675cf626 `DECAF-26 refactor(layouts): replace app-switcher with ngx-decaf-layout` (Status: in review on an intermediate commit; the final commit is 675cf626, and the owner rule says last line `in review` only on the final one. Left as is: amending is forbidden. Flagged.)

### Deviations and flags
- DECISION FLAGGED FOR REVIEW: `SIDE_COLUMN_CLASS` carries `divide-y-0`, a no-op here; kept per the prompt's starting value.
- DECISION FLAGGED FOR REVIEW: `[&>*:nth-child(n+3)]` assumes the title col is child 1 (the ceiling stated in REPORT Decision part 2).
- Screenshots are `.jpg` (the browser pane returns JPEG), not `.png`. Same folder, git-ignored.
- Scoped gate: `test:fast` does not run `src/app`, so app specs went through `test:app`.
- `ngx-providers` spec edit has no red proof (see above).
- The `src/lib/**` tab commits from part 1 are unchanged in part 2.

### Frontend report (part 2)
- Reference Map: target `src/app/layouts/ProductLayout.ts:29-35` (side child); analog = the switcher's look, `src/app/components/switcher/theme.ts:43-46` at base 38617a80 (`columnItem`, `column`), and the library `ngx-decaf-layout` at `src/lib/components/layout/layout.component.html:51-68` for the children render. Kit: `ngx-decaf-layout` through props and `className` only. Tokens: `gray-200`/`gray-700` (dividers), the layout's own palette.
- Repository rules: `decaf-angular-pages` (route/model wiring), no `src/lib` change; `decaf-angular-styling` (arbitrary-variant class written literally so Tailwind emits it).
- Quality checklist: decoration: verified (no added decoration); states: verified (No data found shown, Show Form opens the fieldset); WCAG 2.2 AA: keyboard/contrast of new dividers not checked (border tokens only; the layout owns focus); reduced motion: not checked (no motion).
- BEFORE/AFTER screenshot paths: listed above; "Show Form" check screenshot taken in the session (not saved as a file).

## Tokens
- implementer (part 2): not available


## Implementer completion — fix round 1

Implementer: Haiku 5.5 (this session), direct, no subagents. Branch task/TICKET-14-12-2026-04, new commits on top of 675cf626.

### Commits
- a14857bb `DECAF-26 test(tab): expect a border-colour focus indicator on default tabs` (Status: in progress). Spec: `hides the empty fallback panel and gives each tab mode its focus indicator`. For default top and left: the tab tokens include `focus-visible:border-gray-900` and `dark:focus-visible:border-white` and no token matching `/(^|:)(inset-)?ring-/`, checked on `tabTheme.tab` and on the rendered tab class. toggle and button keep the inset ring tokens.
- b95b18ab `DECAF-26 fix(tab): use a border-colour focus indicator on default tabs` (Status: in review). `theme.ts`: `tab` slot picks the focus classes per mode (default: `focus-visible:border-gray-900 dark:focus-visible:border-white`; toggle and button: unchanged inset ring). Doc comment on the `tab` slot in `ITabTheme`. README focus line updated. Tab list classes unchanged.

### Failing then passing spec
Red (`evidence/fix1-red.log`): `AssertionError: expected [ 'inline-flex', 'shrink-0', …(12) ] to include 'focus-visible:border-gray-900'`. 1 failed, 17 passed.
Green (`evidence/fix1-green.log`, and `evidence/fix1-scoped.log`): 18 passed.

### Live check (8110, REPRO recipe, real Tab key; ArrowRight or ArrowDown for the inactive tab)
Computed after a 450 ms wait (the tab has `transition-colors`; an immediate read caught the colour mid-transition, which is not a cascade defect).

| Position | Tab | Theme | Focus border (computed) | boxShadow |
| --- | --- | --- | --- | --- |
| top | active (One) | light | oklch(0.21 0.034 264.665) = gray-900 (bottom) | none |
| top | active (One) | dark | rgb(255,255,255) (bottom) | none |
| top | inactive (Two) | light | oklch(0.21 0.034 264.665) = gray-900 (bottom) | none |
| top | inactive (Two) | dark | rgb(255,255,255) (bottom) | none |
| left | active (One) | light | oklch(0.21 0.034 264.665) = gray-900 (right) | none |
| left | inactive (Two) | light | oklch(0.21 0.034 264.665) = gray-900 (right) | none |
| left | active (One) | dark | rgb(255,255,255) (right) | none |
| left | inactive (Two) | dark | rgb(255,255,255) (right) | none |

All eight: focusVisible true, no ring layer in boxShadow. The active-tab focus colour is not overridden by `dark:border-primary-400` or `border-primary-500` (the variant rule wins on specificity, `.focus-visible:…:focus-visible` is (0,2,0)). No cascade finding.

### AFTER screenshots (`evidence/`, zoomed on the focused tab, dark verified by the dark background)
- `fix1-after-default-top-active-light.png`, `fix1-after-default-top-active-dark.png`
- `fix1-after-default-top-inactive-light.png`, `fix1-after-default-top-inactive-dark.png`
- `fix1-after-default-left-active-light.png`, `fix1-after-default-left-active-dark.png`
- `fix1-after-default-left-inactive-light.png`, `fix1-after-default-left-inactive-dark.png`
Naming note: the template said `.png`; files are PNG from the pane zoom.
Visual note: in light mode the active tab's focus step (gray-900 on primary-500 underline) is 2.29:1 as the owner accepted; in dark mode the step is white on primary-400.
Caveat: the top-inactive light shot was first taken on the wrong zoom region (tab One) and retaken on the focused tab Two; the saved file is the retaken one.

### Gates (durations)
1. Scoped `npm run test:fast -- --include='lib/components/tab/**/*.spec.ts'`: exit 0, 23 s, 18/18.
2. FULL `npm run test:fast`: exit 0, 132 s, 477 files, 7476 passed, 1 skipped, 1 todo. Log `evidence/fix1-full-suite.log`.
3. `npm run lint`: exit 0, 13 s. Log `evidence/fix1-lint.log`.
No base failures.

### Flagged decisions
- DECISION FLAGGED FOR REVIEW: default-mode focus uses `border-gray-900` / `dark:border-white` per the owner's rule (not primary-900/200), per REPORT Fix round 1.
- Focused active tab light step 2.29:1 (WCAG 1.4.11 below 3:1 on that element) is the owner-accepted residual, not fixed.

### Documented symbols
`ITabTheme.tab` (doc comment added), `tabTheme.tab` (behaviour per mode, covered by the same doc).

## Tokens
- implementer (fix round 1): not available

STATUS: DONE
