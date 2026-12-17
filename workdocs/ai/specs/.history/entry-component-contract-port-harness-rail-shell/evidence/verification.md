# Verification — entry component contract port, harness-ui slice (rail and shell)

Reviewer run: 2026-12-16, branch `newForAngularMigrations`, HEAD `20b45fa5` (delivery commits
`6c6ae49`, `0c53564`, `20b45fa` plus the rail-shell S3 files carried by `954e255b`). No
screenshots were produced, saved or indexed (`POLICY.md`, 2026-12-16). Evidence is the contract
gate, the deterministic specs, the recorded gate commands and the live browser readings below.
The reviewer changed no product code.

## Verdict

- Round 0 (HEAD `20b45fa5`): `CHANGES REQUESTED - 2 blocking finding(s)` (B1, B2); findings and notes
  follow the check table.
- Round 1 re-review (HEAD `80f277ee`, fix commit `80f277ee`): **`APPROVED`** — B1 and B2 verified
  closed on the real surface; the remaining items are notes (see "Round 1 re-review" below).

## Check table

| Check | Result |
| --- | --- |
| C1 rail folder, six artifacts, flat files gone, `public-api.ts:2` folder export | pass — folder holds `harness-rail.component.{ts,html,scss,spec.ts}`, `theme.ts`, `README.md`; flat files absent; export line 2 folder path; contract gate green |
| C2 `templateUrl`/`styleUrl`, no inline template/styles/host, `.scss` only `:host` | pass — component has none of the forbidden members; `.scss` is 4 lines (`:host { display: block; height: 100% }`); narrow rules are `max-[768px]:` in `theme.ts` |
| C3 7 rail slots, `dcf-harness-rail` hooks, `buttonActive` repeats layout, slot walk from the constant | pass — interface has exactly 7 slots; every hook prefixed; spec walks all 7 through the DOM; `buttonActive` repeats every layout/behaviour class and carries only the overridden colour set (cascade rule, deviation recorded in `REPORT.md`) |
| C4 selector, inputs/output/method, defaults, OnPush, JSDoc, 5 behavior tests | pass — selector `ngx-decaf-harness-rail`; `items`/`label`/`itemActivated`/`activate` unchanged; OnPush kept; JSDoc current; the 5 original claims survive in the 8-test spec (emission once, disabled never emits, glyph/badge/labels, custom nav label, active `aria-current` + slot) |
| C5 palette-only, no `color-mix`/alias/Canvas keywords/`is-active`/relative lib import, 44px and focus ring, reduced-motion block gone | pass — gate scans green in both modes; live computed styles confirm 44×44, brand active pair and focus ring tokens; `src/assets/theme/utils/a11y.scss:11` owns the reduced-motion guard |
| C6 labelled nav, list role, per-item button, aria wiring, 6 testids, active slot | pass — template inspected; live DOM carries `harness-rail`, `-list`, 4× `-item`, 4× `-button`, 4× `-glyph`, 1× `-badge`; `aria-current="page"` only on the active item |
| C7 `IDecafComponent`, `@Dynamic()`, dark toggle inside `untracked`, contract tests added | pass — 8-test spec includes surface (5 signal members + `elementClass` + `uid` prefix) and dark/enable tests; live dark story renders the dark palette |
| C8 spec selects testids and the active slot, story 4 exports + `Dark mode`, story spec unchanged, no flat import, README sections | pass — story and story spec byte-identical to base; README documents what it is, Consumer API, behavior, testids, English default, gotchas, scoped command |
| C9 shell folder, six artifacts, flat files gone, `public-api.ts:1` folder export, line 3 intact | pass — folder complete; flat files absent; line 1 folder path; breadcrumb line 3 untouched by this delivery (`0c53564` diff is line 1 only) |
| C10 `templateUrl`/`styleUrl`, no inline/host metadata, state on the template root, `.scss` host-only | pass — component has no `host` block; root div binds `elementClass()`, `data-testid` and the four state attributes; `.scss` holds only the `:host` block |
| C11 13 slots, hooks, geometry properties, three breakpoint variants, DOM walk + literal assertions | pass as written (literal variants present, all slots walked) — but see B1: the literals mean strictly *below* the named width |
| C12 selector, 3 visibility + 3 label inputs and defaults, projection selectors, signal/methods, OnPush, JSDoc, 13 behavior tests | pass — public surface identical; `inspectorCloseLabel` gained its JSDoc; toggle/close methods documented; the 13 original behaviors survive in the 16-test spec |
| C13 layout behavior, track collapse, composition, toggle aria, drawer close paths | **fail at the 1280 boundary — B1** and **the sidebar track does not collapse at 1280 and below — B2**; everything above 1280 and below 1280 verified live (below) |
| C14 palette-only, no forbidden keywords/fallbacks/lib imports, backdrop `bg-black/40`, focus ring + 44px toggle | pass — gate green; live toggle 44×44, backdrop 40% black |
| C15 region elements/order/aria, toggle block inside `@if (showInspector())`, 16 testids, four state attributes | pass — six regions render in order; toggle absent when `showInspector` false; 16 testids counted; root carries `data-sidebar`/`data-inspector`/`data-dock`/`data-drawer` |
| C16 `IDecafComponent` with composed `elementClass`, `@Dynamic()`, dark toggle, contract tests | pass — `elementClass` joins root + active track slots + caller classes; 16-test spec has theme/surface/dark tests; dark story verified live |
| C17 spec on testids/state attributes, no source read (`componentStyles` gone), play on `harness-shell-inspector-close`/`data-drawer`, story 7 exports, story spec unchanged, README | pass — `componentStyles` absent; play updated in `0c53564`; story spec byte-identical to base; README complete |
| C18 entry README names both components additively | pass — two added lines on top of the sibling sentences, nothing reworded or reverted (S3 diff in `954e255b` is exactly +2 lines) |
| C19 evidence index records every gate command with real output | pass — seven gates recorded; outputs re-produced below |
| C20 rows 91/92 `in spec ...` in roadmap and inventory, row 90 outside, row 93 outside, gates exit 0 both modes | pass — live rows 91/92 assigned in both files; rows 90/93 `pending` (row 90 is the command-palette/breadcrumb spec's planner assignment, never committed; this delivery does not touch it); both gates exit 0. Stale planned counts in the check, see note N3 |
| C21 scoped suite, lint, both typechecks | pass — 4 files / 30 tests; lint clean; both tsc gates exit 0 (outputs below) |

## Commands run at HEAD (exact)

1. `npm run test:fast -- --include='**/harness-rail.component.spec.ts' --include='**/harness-shell.component.spec.ts' --include='**/harness-rail.stories.spec.ts' --include='**/harness-shell.stories.spec.ts'`
   → `Test Files 4 passed (4)`; `Tests 30 passed (30)` (rail 8, shell 16, story specs 3 + 3); duration 4.47 s.
2. `rtk proxy npm run lint` → `All files pass linting.`; exit 0.
3. `npx tsc -p tsconfig.spec.json --noEmit` → `TypeScript: No errors found`; `spec types exit 0`.
4. `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → `TypeScript: No errors found`; `lib types exit 0`.
5. `node workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/check-harness-rail-shell-contract.mjs`
   → `check-harness-rail-shell-contract: rows 91-92 assigned to this spec`; exit 0.
6. same `--contract` → `check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green`; exit 0.
7. `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
   → `check-roadmap: 173 rows, 48 ported, 64 pending, 3 done, 21 in spec, 37 excluded`; exit 0.

### Gate-correction probes (read-only, same predicates)

- Anchored flat-import scan: `node -e` over the real `src/harness-ui/public-api.ts` and synthetic
  import strings yields:
  `real public-api.ts anchored flat hits: []`; `real public-api.ts unanchored hits (the old false
  positive): ["shell/harness-shell.component'"]`; the two real flat import shapes match the
  anchored patterns (`true`), and the required folder export does not (`false`). The correction
  catches real violations and no longer matches its own folder export.
- Rail aria check: real template `carries [attr.aria-current]: true`; a literal-only
  `aria-current="page"` template satisfies the check `false`; the dynamic binding satisfies it
  `true`. The value `page` and its absence on inactive items are proven by the spec (C6).
- Residual blind spots (note N4): the shared scan skips directories named `harness-rail` /
  `harness-shell` and only covers the three relative import shapes it lists.

## Live scenario (browser, no screenshots)

Driven in an isolated `playwright-cli` session against the shared Storybook dev server on
`localhost:6006` (reused, never restarted; the sibling session kept taking over the shared MCP tab,
so an isolated CLI session was used). `iframe.html` story URLs; `ion-app` adds a 16px inset, so
region coordinates include it. Compiled media conditions read from the served stylesheets:
`(width < 1280px)`, `(width < 1024px)`, `(width < 768px)` (Tailwind 4 `max-[Npx]` is strict).

- **Shell `Default` @ 1440×900 (desktop).** Root `grid-template-columns: 64px 264px 744px 336px`,
  rows `52px 783px 65px`. Regions are distinct and placed: rail x16 w64 h900 (rows 1–3); topbar x80
  w1344 h52 (columns 2–4, row 1); sidebar x80 y68 w264 h783 (column 2); main x344 w744 (column 3);
  inspector x1088 w336 (column 4, static); dock x80 y851 w1344 h65 (columns 2–4, row 3). State
  `open/open/open`, `data-drawer=closed`; toggle `display:none`. The pre-fix auto-placement defect
  does not reproduce.
- **Shell @ exactly 1280.** Columns `64px 264px 584px 336px`, inspector `position: static` — the
  four-column layout, not the overlay (B1). At **1279**: columns `64px 248px 935px`, inspector
  `position: fixed`, `z-index 1000`, width 336, topbar/dock spanning columns 2–3, toggle hidden —
  the intended overlay state.
- **1024 / 1023.** At exactly 1024 the rail is 64px; at 1023 the rail is 56px
  (`--dcf-harness-shell-rail-width: 56px`), inspector fixed in both.
- **768 / 767.** At exactly 768 the shell stays three-column (`56px 248px 432px`), sidebar visible,
  toggle `display:none`; at 767 single column `358px` (viewport 390 test) / `735px` (767 test),
  rows `52px 703px 89px`, topbar row 1, main row 2, rail row 3 at the bottom, sidebar/inspector/dock
  `display:none`, toggle `display:flex` 44×44 fixed at the topbar edge.
- **390×844 drawer, `MobileDrawer`.** Closed: `data-drawer=closed`, `aria-expanded=false`, backdrop
  absent from the DOM, inspector `display:none`. Toggle click → `data-drawer=open`,
  `aria-expanded=true`, inspector `position:fixed` 336×844 (drawer slot, no `max-[768px]:hidden`),
  backdrop present `position:fixed` 358×844, `background: oklab(0 0 0 / 0.4)`, `aria-hidden=true`;
  close button 32×32 visible, `aria-label="Close inspector"`. Close button → closed, backdrop
  removed. Reopen → open; `elementFromPoint(20,400)` is the backdrop (left of the drawer); its click
  → closed, backdrop removed. Presence gating works as reported.
- **Hidden-region stories @ 1440.** `Sidebar hidden`: column 2 collapses to `0px`, sidebar
  `display:none`, main starts at x80. `Inspector hidden`: column 4 collapses to `0px`, inspector
  `display:none`, toggle absent from the DOM. `Dock hidden`: dock `display:none`, main grows to 848.
- **Sidebar hidden @ 1200.** Columns `64px 248px 856px`; sidebar `display:none`; main starts at
  x328 — the 248px sidebar track is still reserved (B2).
- **Rail `Default` @ 1280.** Nav column, gap 4px, padding 8px 0, right border 1px, white surface,
  `aria-label="Primary"`; 4 buttons with labels Board/Projects/Files/Workspace settings; active item
  `aria-current=page`, `background` ≈ primary-50, `color: rgb(91,46,204)` (primary-500), 44×44,
  10px radius; disabled item native `disabled`, opacity 0.45, `not-allowed`; badge `3`, error red,
  white text, pill, min-width 16px; all glyphs uppercase and `aria-hidden=true`.
- **Rail @ 390.** `flex-direction: row`, `justify-content: space-around`, padding `0 8px`, no right
  border, list row.
- **Rail `Dark mode`.** `document.documentElement` carries `dcf-palette-dark`; nav surface
  white/3%, border gray-700, active 12% primary overlay with primary-400 text, muted gray-400.
- **Shell `Dark mode`.** `dcf-palette-dark` on the document; root `background` gray-950
  (`oklch(0.13 …)`), text white; topbar/sidebar/inspector white/3%, border gray-700; all six
  regions present.
- **Shell `Custom labels` @ 390.** Sidebar `Sections`, inspector/toggle `Details`, close
  `Dismiss inspector` (label and title).

## Blocking findings

**B1 — the three responsive literals switch one pixel early (new behaviour) and the shell docs
state the inclusive form that does not happen.**

- Command: `playwright-cli resize 1280 900` on `components-harness-shell--default`, then
  `getComputedStyle([data-testid=harness-shell]).gridTemplateColumns` → `64px 264px 584px 336px`
  with `inspector position: static`; at `1279` → `64px 248px 935px` with `position: fixed`. Served
  media conditions: `(width < 1280px)`, `(width < 1024px)`, `(width < 768px)`. At exactly 1024 the
  rail is 64px (56 only at 1023); at exactly 768 the shell stays three-column with the toggle
  hidden (single column only at 767).
- Required: plan AC11/AC13 and checks C11/C13 say three columns / 56px rail / single column "at
  1280px", "1024px" and "768px" and below; `src/harness-ui/shell/harness-shell/README.md:64-67`
  documents "Above 1280px … At 1280px and below: three columns … At 1024px and below: 56px rail. At
  768px and below: single column". The base used `max-width: 1280px` (inclusive), so this is a
  behavior change newly reached by the port, not a base defect. Impact: a 1280-wide viewport and an
  iPad portrait (768 CSS px) get the desktop layout and no drawer toggle.
- Fix belongs to the planner: either accept Tailwind's exclusive semantics, correct
  AC11/AC13/checks and reword the README/theme JSDoc to "below 1280/1024/768 px" (the
  `graph-canvas` precedent), or shift the literals to `max-[1281px]:`/`max-[1025px]:`/
  `max-[769px]:` (and the checks) to keep the stated inclusive behavior.

**B2 — `showSidebar=false` does not collapse the sidebar track at 1280px and below (AC13).**

- Command: `playwright-cli resize 1200 900` on `components-harness-shell--sidebar-hidden`, then
  `getComputedStyle([data-testid=harness-shell]).gridTemplateColumns` → `64px 248px 856px`; sidebar
  `display:none`; main starts at `x=328` while the rail ends at `x=80`, leaving a 248px empty band.
  Above 1280 the same story yields `64px 0px 1008px 336px` and main at `x=80` (collapsed).
- Required: plan AC13 ("`showSidebar=false` … SHALL collapse the matching track to zero and hide
  the region") and Shape §5 (the sidebar width is the literal
  `--dcf-harness-shell-sidebar-width`, zeroed by the state slot). The `max-[1280px]` column is
  hardcoded `minmax(220px, 248px)` instead of reading the property, so the zeroing has no effect
  there. The base had the same gap, but the port copies it into the new theme while claiming the
  collapse; reading `var(--dcf-harness-shell-sidebar-width, minmax(220px, 248px))` in the 1280
  column keeps the open layout identical and lets the hidden state collapse it. If the owner wants
  the base limitation preserved instead, AC13/checks C13 and the README must be corrected by the
  planner.

## Notes (non-blocking, no fix requested)

- **N1 — disabled rail item now paints the hover surface.** Base rule was
  `:hover:not(:disabled)`; the theme uses plain `hover:`. Live: hovering
  `.dcf-harness-rail__button:disabled` yields `background: oklch(0.967 0.003 264.542)` and dark
  hover text at `opacity 0.45`. The disabled emission guard and native `disabled` are intact. The
  program convention (`graph-canvas`, `board-page`) also applies hover without an `enabled:` guard;
  restore `enabled:hover:` only if exact parity is wanted.
- **N2 — `prefers-reduced-motion` now owned globally.** Verified `src/assets/theme/utils/a11y.scss:11`
  provides the guard; the rail's per-component block is gone as planned.
- **N3 — stale planned counts in checks C20.** The check's proof line records the planner-time
  roadmap output `58 pending / 27 in spec`; at HEAD the same command prints `64 pending / 21 in
  spec` (exit 0, and the evidence index records the HEAD figures). Counts move with the concurrent
  sessions' rows; the check itself only needs rows 91/92 assigned and the gate green. The planner
  owns updating the literal if desired.
- **N4 — gate scan coverage.** The shared flat-import scan skips directories named `harness-rail` /
  `harness-shell` and matches only the listed relative shapes; a two-level-up flat import would not
  be caught. No such import exists at HEAD; a future-proofing note for the planner's gate.
- **N5 — `harness-ui` marker dropped, no in-repo break.** No host sets `harness-ui` any more and no
  inline-styled harness component is mounted inside the shell in-repo (the shell story projects
  plain content; there is no app page). The `.harness-ui` / `[data-harness-ui]` token scope in
  `src/harness-ui/theme/_tokens.scss` now has no in-repo host; the other selector families
  (`.harness-board`, `.harness-projects`, …) still serve their hosts. Recorded consequence matches
  `REPORT.md`.
- **N6 — S3 landed inside a sibling commit.** The rail-shell S3 files in `954e255b` are this
  delivery's (entry README +2 lines, shell theme placement correction, shell spec update, spec
  folder, roadmap/inventory rows 91/92, gate); verified by content, and the race is documented in
  `REPORT.md`. That commit's message does not mention the rail-shell content.
- **N7 — commit message format.** `6c6ae49`/`0c53564` carry `Status:` on its own line;
  `20b45fa` has `Status: in review` at the end of its paragraph line instead of a standalone last
  line. No attribution lines in any commit.
- **N8 — row 90 is `pending` at HEAD**, not `in spec entry-component-contract-port-harness-command-palette-breadcrumb`
  as the sibling planner intended. This delivery never touches rows 89/90 (it is identical at base
  `a3a2ce23` and in `954e255b`'s context), so it is outside this delivery; noted for the program
  owner.

## Code review (code-reviewer skill)

Loaded the skill, `rules/universal.md` and `languages/typescript.md`; ran the bundled
`code_quality_checker.py` over both folders: rail 94.7/100 (A), shell 91.3/100 (A), 0 SOLID
violations; every reported "smell" is a false positive by the skill's universal rules (Tailwind
palette tokens such as `primary-500` flagged as magic numbers; one long-function attribution inside
the rail spec). No security, async, resource, exception, `any`, `var`, `==` or floating-promise
findings in the delivery files. Findings are B1, B2 and notes N1–N8.

## Contract items confirmed on the code

- Six artifacts per folder; rail 7 slots / shell 13 slots with one `dcf-` hook class each; rail
  `buttonActive` repeats base layout, carries only the overridden colour set; shell `inspectorDrawer`
  repeats `inspector` without the mobile hide and is never merged with it.
- `@Dynamic()`, `IDecafComponent` on both; dark toggle with `AngularEngineKeys.DARK_PALETTE_CLASS`
  from `NgxMediaService.isDarkModeSignal()` inside `untracked`; OnPush kept.
- Palette-only with `dark:` counterparts; no `color-mix`, `--dcf-alias-*`, Canvas/CanvasText/
  Highlight/ActiveText/GrayText/Mark/LinkText, no `is-active` in the rail, no `harness-shell--*`
  host state class in shell ts/html, no relative `src/lib` import, `.scss` holds only `:host`.
- Public contracts preserved: selectors, inputs, outputs, signals, methods and English defaults;
  16 static testids; four root state attributes; rail `aria-current`/`aria-hidden` glyph and shell
  labelled regions/`aria-controls`/`aria-expanded`/`aria-hidden` backdrop.
- Stories: rail 4 exports and shell 7 exports with the closing `Dark mode`; `MobileDrawer` play
  re-pointed to `harness-shell-inspector-close` and `data-drawer`; both story specs unchanged.
- Entry README additive; `public-api.ts` lines 1–2 folder paths, line 3 untouched; no file imports
  the flat paths or selects the old classes.

## Round 1 re-review (commit `80f277ee`)

Incremental diff reviewed: `src/harness-ui/shell/harness-rail/theme.ts` + README,
`src/harness-ui/shell/harness-shell/theme.ts` + README + spec, `plan.md`, `checks.md`,
`check-harness-rail-shell-contract.mjs`, `REPORT.md`, `evidence/index.md`. No other product file
changed; `git status` for the delivery paths is clean.

### Gates at `80f277ee` (re-run)

- `npm run test:fast -- --include='**/harness-rail.component.spec.ts' --include='**/harness-shell.component.spec.ts' --include='**/harness-rail.stories.spec.ts' --include='**/harness-shell.stories.spec.ts'`
  → `Test Files 4 passed (4)`, `Tests 30 passed (30)`; 4.10 s.
- `rtk proxy npm run lint` → `All files pass linting.`; exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit` → `TypeScript: No errors found`; exit 0.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → `TypeScript: No errors found`; exit 0.
- contract default → `check-harness-rail-shell-contract: rows 91-92 assigned to this spec`; exit 0.
- contract `--contract` → `..., contract green`; exit 0 (the gate's variant list is now
  `max-[1281px]:`/`max-[1025px]:`/`max-[769px]:`).
- roadmap → `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`;
  exit 0.

### B1 — closed (live, `components-harness-shell--default`, computed styles)

- 1440 → `64px 264px 744px 336px`, inspector `static` (four columns).
- 1281 → `64px 264px 617px 336px`, inspector `static`; 1280 → `64px 248px 968px`, inspector
  `fixed` (three columns + overlay). Root width differs from the earlier run because the story
  frame rendered without the 16px `ion-padding` inset in this reload; the column sums match the
  viewport in both cases and the boundary behavior is the subject.
- 1025 → rail 64px; 1024 → `56px 248px 688px` (rail 56).
- 769 → `56px 248px 433px`, sidebar/dock `block`, toggle `none`; 768 → single column `736px`,
  rows `52px 759px 89px`, topbar row 1, main row 2, rail row 3, sidebar/inspector/dock `none`,
  toggle `flex`.
- Rail: 769 → `flex-direction: column`, right border 1px, padding `8px 0`; 768 → `row`,
  `space-around`, `border-right: 0`, padding `0 8px`, list row.
- Drawer at 768: toggle → `data-drawer=open`, `aria-expanded=true`, inspector `fixed` 336px,
  backdrop `block` 40% black; close → `closed`, `false`, backdrop removed.
- Compiled style conditions include `(width < 1281px)`, `(width < 1025px)`, `(width < 769px)`;
  the `(width < 1280px)` / `(width < 1024px)` conditions still served belong to the sibling
  `harness-projects-page` theme (rows 86), not this delivery.

### B2 — closed (live, `components-harness-shell--sidebar-hidden`)

- 1200 → `grid-template-columns: 64px 0px 1104px`, sidebar `display:none`,
  `--dcf-harness-shell-sidebar-width: 0px`, main starts at x=80 (right after the rail).
- 1440 → `64px 0px 1008px 336px`, inspector `static`, main x=80.
- The 1280-and-below column now reads
  `var(--dcf-harness-shell-sidebar-width,minmax(220px,248px))`; the open layout is unchanged
  (248px at 1280).

### Docs/plan/checks

- Plan Shape §5, AC2, AC5, AC11 now state the inclusive-boundary literals and the sidebar
  property read; AC13 is now accurate; checks C2/C11 updated; the gate variant list matches the
  theme; both READMEs state inclusive semantics and the rail README documents the reason.
- Notes left in the fix (non-blocking): `src/harness-ui/shell/harness-shell/README.md:98` gotcha
  still names the old `max-[768px]:block` pair (now `max-[769px]:`); the shell spec test title
  "below 768px" is now "at 768px and below"; the REPORT implementation narrative keeps the
  historical `max-[1280px]` literals (superseded by its review-round block); the dispatch prompt
  files keep the historical literals; N1 (disabled rail hover), N3 (checks C20 planned counts) and
  N4 (gate scan coverage) from round 0 are unchanged and remain notes.

## Documented symbols (common rule)

- `IHarnessRailTheme`, `harnessRailTheme`: `@module`, interface JSDoc with one `@property` per slot,
  `@const`/`@type`, cascade rule documented.
- `IHarnessShellTheme`, `harnessShellTheme`: same structure, documenting the four geometry
  properties, the breakpoint variants and the grid-placement reason.
- `HarnessRailComponent`: class JSDoc updated; new members `theme`, `className`, `uid`, `locale`,
  `refreshing`, `enableDarkMode`, `elementClass` documented; `activate` kept.
- `HarnessShellComponent`: class JSDoc updated; `inspectorCloseLabel` gained its missing JSDoc;
  `theme`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`,
  `toggleMobileInspector`, `closeMobileInspector` documented.

## Decision flagged for review

`DECISION FLAGGED FOR REVIEW: reviewer token line kept in the verdict message vs written into
REPORT.md — the spec REVIEWER-PROMPT asks for a `## Tokens` line in REPORT.md, but the orchestrator
task message restricts this run to writes under evidence/; the stricter instruction wins, and the
counts ride in the verdict.`

## Tokens

- reviewer: not available (the harness exposes no token counters for this run; not estimated)
