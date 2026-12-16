# Verification — entry component contract port, harness-ui slice (board page)

Reviewer run: 2026-12-16. Reviewed head: `71938345` (S1 `9d1c4b6d` + S2 `71938345`), branch
`newForAngularMigrations`. Base `0d0581db`. The shared checkout also carries the rows 78-81
siblings (committed) and the row 83 `GraphCanvas` move staged in the index by its own implementer;
that sibling state is outside this review and was not touched.

Policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no screenshots produced, stored or indexed; the live check is prose below.

## Gate reruns at this head (one heavy job at a time)

| Gate | Command | Output |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-board-page*.spec.ts'` | `Test Files 2 passed (2)` / `Tests 31 passed (31)` (board spec 28, story spec 3), 5.37 s, exit 0 |
| App unit | `npm run test:app` | `Test Files 75 passed (75)` / `Tests 439 passed (439)`, 20.58 s, exit 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"` | exit 2 — **14 errors, all in `src/harness-ui/graph/graph-canvas/**` and `src/stories/harness-ui/harness-graph-canvas.stories.ts`**; zero errors in this slice's files. Cause: row 83's staged rename (`git status`: `R src/harness-ui/graph/graph-canvas.component.spec.ts -> ...`, `RM ...component.ts -> ...`), while `public-api.ts:295` still exports the flat path; HEAD still has the flat file (`git cat-file -e HEAD:src/harness-ui/graph/graph-canvas.component.ts` succeeds). Not this delivery's change |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"` | exit 2 — 1 error, `src/harness-ui/public-api.ts(295,29): error TS2307: Cannot find module './graph/graph-canvas.component'` — the same row 83 staged move (the delivery's only `public-api.ts` change is the board export line, `9d1c4b6d`: 1 insertion, 1 deletion) |
| Contract state | `node workdocs/.../check-harness-board-page-contract.mjs` | `check-harness-board-page-contract: row 82 assigned to this spec`, exit 0 |
| Contract gate | `node workdocs/.../check-harness-board-page-contract.mjs --contract` | `check-harness-board-page-contract: row 82 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node workdocs/.../check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 63 pending, 3 done, 22 in spec, 37 excluded`, exit 0 (counts drifted from the implementer record — `64 pending / 21 in spec` — because sibling specs were assigned rows meanwhile; this slice edited no roadmap line) |

Both typechecks were green at the implementer's own delivery head (`evidence/index.md`,
`REPORT.md`); the current working tree is red only on the row 83 staged move, so C17 is recorded as
`pass at the delivery head / red at the current shared tree from sibling files`, not a finding
against this slice.

## Live scenario (prose, no screenshot — POLICY 2026-12-16)

- **Storybook (`Components/Harness/Board`) could not be walked at this working tree.** The shared
  server on :6006 answers, but the iframe renders the `sb-preparing-story` placeholder and the
  console shows `Failed to load resource: 404 ... /src/harness-ui/graph/graph-canvas.component.ts`
  followed by `TypeError: Failed to fetch dynamically imported module:
  .../harness-board-page.stories.ts`. The board story imports the entry barrel, which still exports
  the flat graph path that row 83 has staged away. Cause and files are the sibling's; nothing here
  is started, stopped or edited. The implementer's earlier Storybook walk is in `REPORT.md`.
- **Walked the same component in the demo app instead** (reused `npm start` on :8110, no server
  started or stopped): `/harness/board` renders the moved component with
  `dcf-harness-board-page` over `bg-gray-50 dark:bg-gray-950`, no `.harness-board` class anywhere,
  9 cards in 6 columns, kanban columns computed at 264 px / min 240 px / max 288 px (= the former
  16.5/15/18 rem rule above 641 px), `role="toolbar"` and `role="group"` present, 26 static testids
  visible. Clicking `board-card-task-ops-1` opens the drawer (`role="region"`, `aria-label="Selected
  task"`) with the 340 px width, assignee row, the subtask graph (`data-node-status` todo/todo and
  done/done, both tones), the activity timeline with `data-tone` run/done entries, three budget
  rows, both pickers populated with the run buttons disabled until a selection, the chat action, the
  `board-action-in_progress` transition and close/dismiss. At 390 px the workarea stacks
  (`flex-direction: column`), the drawer is `w-full` with `max-height: 46%`, the root padding is
  8 px and the kanban columns drop the fixed width. Dark (`dcf-palette-dark` on the document)
  repaints the ground `oklch(0.13 …)` (gray-950), the cards/drawer at `white/[0.03]`, text white.
  No console errors on the walked page.
- States not reachable live in the demo app (the demo API succeeds): the action alert and the error
  state — both are proven by the component spec (`actionError` set in `mountRich`, `board-error`
  test); the Storybook `Intake error` play could not run for the sibling-broken module graph.
- The drawer's subtask graph is visible live in the demo app because the demo tasks carry
  `parentId`; the story fixture does not (implementer-flagged, accepted — the spec proves it).

## Checks

| Check | Result |
| --- | --- |
| C1 artifacts, flat files gone, folder export | pass — `src/harness-ui/board/` holds only `harness-board-page/` with the six files; `public-api.ts` exports the folder path; no flat import repo-wide |
| C2 `templateUrl`/`styleUrl`, no inline/host, `:host`-only scss | pass — decorator has `templateUrl`/`styleUrl`; `.scss` is the 4-declaration `:host` block; contract gate green |
| C3 public 55 members, `OnPush`, spec drives DOM/fake/router | pass — MEMBERS list = 55; signal/computed/method diffs against the old class are additions only (IDecafComponent surface, helpers, dark effect); the 24 tests are verbatim apart from imports, providers and the two selector substitutions |
| C4 65 scalar slots + 7 records (17 entries), modifier repetition, DOM walk | pass with the B1 caveat — interface counts 65/7, theme 72 keys, 17 entries; nine modifiers repeat their base layout classes (they override only tone/size tokens); the spec walks every slot and entry through the DOM from the constant — but presence is asserted, not effective style, which is why B1 escaped |
| C5 palette only, breakpoints, dead rules, disabled/focus utilities | pass — no hex/`color-mix`/`--dcf-alias-*`/Canvas keywords/`:host-context`/relative `src/lib` in the four files; `dark:` counterpart on every colour class; `min-[641px]:`, `max-[900px]:`, `max-[480px]:` exact; kanban widths on `[&_ngx-decaf-kanban-column]`; dead rules and the no-op reduced-motion block gone; `disabled:cursor-not-allowed disabled:opacity-50` and focus-visible rings present |
| C6 26+3 testids, roles, aria, i18n | pass — 26 unique static testids incl. `board-alert`/`board-error`, 3 dynamic expressions; roles toolbar/group/alert(×3)/status/region; `aria-busy`, translated `aria-label`s, `aria-hidden` markers; the 59-key text is unchanged (template key diff empty) |
| C7 behavior + 24 tests + axe | pass, with note N3 — the class-body diff is additions only; payloads and `/chat/<sessionId>` untouched; 24 tests pass; axe test runs in jsdom (no CSS, so colour contrast is not exercised) |
| C8 `IDecafComponent`, `@Dynamic`, dark toggle in `untracked` | pass — matches the session-activities analog line for line; dark spec flips the class and honours `enableDarkMode` |
| C9 consumers re-pointed | pass — public-api, app page import, app page spec `board-alert`; no flat path anywhere; app run green |
| C10 component README | pass — what it is, consumer API (selector/input/signals/computeds/methods/shared members), data flow, `/chat` navigation, i18n ownership, testid contract, gotchas (kanban width override, duplicate `board-page` testid, no localStorage), spec command |
| C11 story | pass — 9 exports, closing `Dark mode` with the in-canvas toggle, module JSDoc kept, both plays select `board-alert`; story spec untouched (no commit in range) and its 3 tests pass |
| C12 entry README | pass — one additive line naming `HarnessBoardPage`; the inline-parity statement and every sibling line kept |
| C13 evidence index | pass — every gate recorded with real output; no image; roadmap drift explained. The typecheck lines reflect the implementer's head (later sibling move breaks the shared tree, N2) |
| C14 roadmap state | pass — row 82 `in spec entry-component-contract-port-harness-board-page` in `roadmap.md` and `inventory.tsv`; rows 81 and 83 are `in spec <their own>`; both gates exit 0 in both modes |
| C15 scoped run | pass — 2 files, 31 tests |
| C16 app run | pass — 75 files, 439 tests |
| C17 lint + typechecks | lint pass; typechecks pass at the delivery head, red at the current tree only on the row 83 staged move (N2) |

## Blocker

**B1 (high, code-change) — the keyed tone records are dead where the base slot's colour class wins
the cascade; danger/critical render neutral and every dark tone background is lost.**

`theme.ts` composes the tone record with a base slot that already carries a colour
(`pill: bg-gray-100 text-gray-500 …`, `priority: bg-gray-100 text-gray-500 …`,
`routeChip: … dark:bg-white/10 …`, `graphIcon: … dark:bg-white/10 …`,
`graphNode: … dark:bg-white/[0.03] …`) and the template applies both on one element
(`harness-board-page.component.html:89`, `:95`, `:115`, `:138`, `:190`, `:208`, `:213`, `:234` via
`compose(...)`/`toneClass(...)`). Both are single-class utilities of equal specificity, so Tailwind's
generated order decides, not the class attribute order:

- light: `error` sorts before `gray`, so `pillTone.danger` and `priorityTone.critical` lose to the
  base gray (`success`/`warning`/`primary`/`secondary-light` sort after `gray` and win);
- dark: `white` sorts last, so every `dark:bg-*-500/15` tone background loses to `dark:bg-white/10`
  (pills, route chips, graph icons) or `dark:bg-white/[0.03]` (graph nodes); only the text tone
  survives (and `dark:text-error-400` also loses to `dark:text-gray-400`).

Proof at this head (Playwright evaluate against the reused dev server, board files committed at
`71938345`; classes are the theme's own strings):

```
light:
  mk('bg-error-100 text-error-700')                                  -> bg oklch(0.915417 0.0430753 27.326)  color oklch(0.37512 0.139865 27.326)   [tone works alone]
  mk('bg-gray-100 text-gray-500')                                    -> bg oklch(0.967 0.003 264.542)       color oklch(0.551 0.027 264.364)       [base]
  mk('bg-gray-100 text-gray-500 bg-error-100 text-error-700')        -> bg oklch(0.967 0.003 264.542)       color oklch(0.551 0.027 264.364)       [composed = base]
  mk('bg-error-100 text-error-700 bg-gray-100 text-gray-500')        -> bg oklch(0.967 0.003 264.542)       color oklch(0.551 0.027 264.364)       [attribute order irrelevant]
  mk('bg-gray-100 text-gray-500 bg-warning-100 text-warning-700')    -> bg oklch(0.958325 0.0332382 68.5236)                                       [warning wins]
dark:
  mk('dark:bg-white/10 dark:text-gray-400')                          -> bg white/0.10  color gray-400
  mk('dark:bg-error-500/15 dark:text-error-400')                     -> bg error-500/0.15  color error-400
  mk('dark:bg-white/10 dark:text-gray-400 dark:bg-error-500/15 dark:text-error-400')  -> bg white/0.10  color gray-400   [both lost]
  mk('dark:bg-white/10 dark:text-gray-400 dark:bg-success-500/15 dark:text-success-400') -> bg white/0.10  color success-400 [bg lost, text wins]
```

Rendered component at `/harness/board`, light: the `Blocked` status pill and the P0 (`critical`)
priority pill compute **exactly the neutral pill's** background/colour
(`bg oklch(0.967 0.003 264.542)`, `color oklch(0.551 0.027 264.364)`, same as the `To do` pill),
while `running` computes `primary-100/primary-700`, `In review` `secondary-light-100/700` and `Done`
`success-100/700`. Dark: `Blocked`, P0 and the rest compute the neutral `white/10` background.
Required: `priorityTone.critical` and `pillTone.danger` render distinct from the neutral pill in
both palettes and every tone background survives the dark variant (the old component rendered the
danger/critical tones distinctly through its `data-tone` rules, and C7 requires the
priority/source/route/node tone variants preserved).

The theme-record spec cannot catch this: `expectSlotRendered` asserts `classList.contains` only
(`harness-board-page.component.spec.ts:38-44, 816-850`), so a tone that never wins the cascade still
passes. Fix belongs to the implementer (the keyed-record composition is the implementer's flagged
decision, not the planner's theme shape): make the tone replace the base colour classes on the
element (e.g. the record entry carrying the full slot string, or splitting layout from colour), or
give the tone a guaranteed later/specific order. The theme walk should also assert the tone
effectively (computed style, or a replacement rule) once the mechanism changes. Doc comments of
`theme.ts`/README must then state how tones are applied.

## Notes (reported, not blocking)

- **N1 (low, doc)** — `REPORT.md` "Deviations" says `data-priority`, `data-source`, `data-tone`,
  `data-route`, `data-node-status` are all kept. The status pill's `[attr.data-tone]` was dropped
  (the timeline `<li>` keeps its `data-tone`); nothing selects it and the template no longer styles
  by it, but the report line is inaccurate.
- **N2 (low, doc/tooling)** — the spec and lib typecheck proofs are red at the current shared tree
  solely on the row 83 staged graph move (see the table); the delivery's files produce zero errors
  and the implementer recorded green at its own head. Re-run C17 once row 83 lands.
- **N3 (medium, test)** — the axe test runs in jsdom, where no stylesheet is loaded, so the
  "axe-clean render" proof covers structure only; C5/C7's contrast floor was measured live instead:
  light neutral pill/priority `gray-500` on `gray-100` = 4.39:1 (AA needs 4.5:1 for 10 px text), dark
  `running` pill `primary-400` on `white/10` = 3.26:1. The muted pairing is the plan's own choice
  (`text-gray-500 dark:text-gray-400`), so the residual 4.39 is a planner-level palette call; the
  dark running-pill 3.26 rides the B1 fix.
- **N4 (low, check)** — C4/C5's contract-gate proofs do not mechanically cover most of their text
  (breakpoints, `dark:` pairing, modifier repetition, dead-rule absence, disabled/focus utilities
  are not in `check-harness-board-page-contract.mjs`); I verified them by inspection here and they
  hold. The gate also whitelists `#fff`/`#000` in `offPalette` while C5 says zero off-palette hex;
  no such hex remains in the four files.
- **N5 (low, data)** — the live demo shows `harness.board.drawer.unassigned` as raw text; that key
  is consumer-owned per the entry README catalog contract and is absent from
  `src/assets/i18n/en.json` (pre-existing, unchanged by this slice).
- **N6 (low, live)** — Storybook could not be walked at this tree (row 83's staged move 404s the
  module graph); the equivalent surface was walked in the demo app and the spec covers the rest.
  Re-run the Storybook walk once row 83 settles.
- **N7 (low, process)** — the row 82 roadmap/inventory assignment is present in the working tree
  but uncommitted (planner/sibling state), as with the sibling slices; confirmed, not judged.

## code-reviewer skill pass (universal + typescript)

| Severity | Finding | File | Type | Evidence | Recommendation |
| --- | --- | --- | --- | --- | --- |
| high | Tone record composed with a colour-bearing base slot; danger/critical and every dark tone background lose the cascade | `src/harness-ui/board/harness-board-page/theme.ts:228-300`, `harness-board-page.component.html:89-234` | code-change | probe above | replace base colour in the tone path; prove effective style |
| medium | Theme-record spec asserts class presence only | `harness-board-page.component.spec.ts:38-44, 816-850` | test | B1 passed 31/31 tests | assert effective computed style or a replacement rule |
| medium | Contrast below the AA floor for 10 px pill text (light 4.39:1, dark running 3.26:1) | `theme.ts:229-233` | code-change/doc | live measurement above | darker text token on tinted pills; revisit the plan's muted pairing |
| low | Report says `data-tone` kept on the pill; it was dropped | `REPORT.md` deviations | doc | template diff | correct the report |
| low | C5/C4 gate proofs weaker than their text | `check-harness-board-page-contract.mjs` | test | gate source read | planner may tighten |

No security/async/resource/exception issues in the diff (subscriptions stay `takeUntilDestroyed`;
no new secrets, `innerHTML`, floating promise or empty catch; imports stay on package boundaries).

## Flagged decisions

- ring vs border+shadow: accepted — the old `border-color` had no border width; `ring-2
  ring-primary-500/25` reproduces the 2 px / 26% shadow without a layout shift.
- keyed records tone-only composed with the base: the shape is acceptable, **the cascade effect is
  B1** — the decision needs the fix above.
- protected helpers (`compose`, `toneClass`, `cardClass`): accepted — the plan allows a class-joining
  helper and the public surface is unchanged.
- story data without child tasks: accepted — the live demo app and the component spec prove the
  graph; the story gap is stated.
- planner flags (one-component scope, folder move, theme shape, dead-rule drop, exact breakpoints,
  violet → `secondary-light-*`, additive testids): all verified in code and accepted.

## Tokens

- reviewer: `not available` (this harness exposes no per-run input/output counters).

Note: `REPORT.md` was not edited (this run writes only `evidence/`); the reviewer token line is
recorded here and in the verdict instead.

## Verdict (round 0)

`CHANGES REQUESTED` — 1 blocking finding (B1), 7 notes.

## Review round 1 — fix commit `373599a2` ("make the board tone slots exclusive of the base colours")

Incremental diff reviewed: `git show 373599a2` (theme.ts, template, spec, README, REPORT, evidence;
graphify auto-update). Scope: B1 only, as instructed.

### Fix assessment

- `priorityTone`, `sourceTone`, `pillTone`, `nodeTone`, `nodeIcon` entries are now complete class
  sets (layout + tone); the template binds `toneClass(...) || theme.<base>`, so a toned element
  carries no base colour at all.
- `routeChip` lost its colour utilities entirely (`colourTokens(routeChip) = []`) and `tl` lost its
  `before:bg-*`; `routeTone`/`tlTone` stay colour-only over those colourless bases — safe because
  the only other paint on those elements comes from the base that no longer declares that family.
- Neutral states unchanged: `priority`/`source`/`pill` bases and the `theme.graphNode`/`graphIcon`
  bases keep their previous strings; a new `todo` child task was added to the rich fixture so the
  neutral graph node/icon bases render (they were previously proven only through the stacked tone
  classes).
- Doc comments updated (`theme.ts` module and `@property` entries, README gotcha, REPORT round-1
  table) — the changed behaviour is documented.

### Exclusivity assertion is genuine (not presence theater)

`expectToneExclusive(tone, base)` finds the rendered element carrying every tone token and then
asserts it carries none of the base's colour utilities that the tone does not itself declare. I
replayed the helper logic over the pre-fix strings (`71938345` theme entries, base+tone binding)
and over the current entries:

```
CURRENT head 373599a2 (binding = tone only): every pair violations: []
OLD head 71938345 (binding = base + old tone-only record):
  priorityTone.high     violations: ["bg-gray-100","text-gray-500","dark:bg-white/10","dark:text-gray-400"]
  priorityTone.critical violations: [same four]
  sourceTone.jira/github violations: ["text-gray-500","dark:text-gray-400"]
  pillTone.success/brand/danger/violet violations: [same four]
  nodeTone.done/in_progress violations: ["border-gray-200","bg-white","text-gray-900","dark:border-gray-700","dark:bg-white/[0.03]","dark:text-white"]
  nodeIcon.done/in_progress violations: [same four]
routeChip colour tokens now: []
```

So the assertion fails on the pre-fix composition and passes on the fix — it would catch the
regression it was written for. The `tl` assertion checks the base carries no `before:bg-*`.

### Live browser proof (fix head, reused dev server :8110, no screenshot — POLICY)

Storybook `Components/Harness/Board` is still blocked by a sibling in-flight move
(`run-graph-mini`, 404 on the flat module; console: `Failed to fetch dynamically imported module:
.../harness-board-page.stories.ts`), so the component was probed in `/harness/board`, whose served
board code is this commit (the DOM carries the new full tone class sets).

Light (rendered component):

```
neutral pill "To do"  cls bg-gray-100 dark:bg-white/10 ... text-gray-500   bg oklch(0.967 0.003 264.542)  color oklch(0.551 0.027 264.364)   [unchanged]
"Blocked" pill        cls bg-error-100 dark:bg-error-500/15 ... text-error-700  bg oklch(0.915417 0.0430753 27.326)  color oklch(0.37512 0.139865 27.326)
P0 critical           cls bg-error-100 ... text-error-700                  bg error-100  color error-700        [differs from neutral P3]
P1 high               bg warning-100 / warning-700                          [tone]
"running" pill        bg primary-100 / primary-700                          bg oklch(0.893201 ...)  color oklch(0.30292 ...)
"In review" pill      bg secondary-light-100 / -700 ; "Done" pill bg success-100 / -700
```

Dark (`dcf-palette-dark` on the document):

```
neutral pill "To do"  bg oklab(white / 0.10)  color gray-400                [unchanged]
"Blocked" pill        cls bg-error-100 dark:bg-error-500/15 dark:text-error-400  bg error-500/0.15  color error-400
P0 critical           bg error-500/0.15  color error-400                    [differs from neutral P3 = white/0.10]
"running" pill        cls dark:bg-primary-500/15 dark:text-primary-400      bg primary-500/0.15  color primary-400
"In review" pill      bg secondary-light-500/0.15 ; "Done" pill bg success-500/0.15
```

No dark tone element carries `dark:bg-white/10` any more (class lists and computed values above);
the only `white/[0.03]` left is the `nodeTone.done` entry's own declared surface, not a base leak.
Drawer, dark: graph node `done` border `success-600`, graph icon `done` bg `success-500/0.15`,
neutral `todo` node/icon on the base strings, activity dots `success-400` (done) / `primary-400`
(run). The demo data has no routed task, so the route chip was probed through its exact composed
strings (`routeChip + routeTone.*`): agent/chat `secondary-light-500/0.15`, workflow
`success-500/0.15` — the colourless base composes safely.

Contrast re-measured (WCAG AA floor for 10 px text = 4.5:1): dark neutral 4.66, blocked 5.33,
review 6.93, done 7.22, running 4.09 (was 3.26 before the fix); light neutral still 4.39. The
running-pill and light-neutral shortfall stays note N3 (palette choice in the plan) — it is not a
regression of this fix and does not block B1.

### Gates at this tree (one heavy job at a time)

| Gate | Output |
| --- | --- |
| Scoped lib unit | `Test Files 2 passed (2)` / `Tests 31 passed (31)`, exit 0 |
| Lint (`rtk proxy npm run lint`) | `All files pass linting.`, exit 0 |
| Spec typecheck | exit 2 — 2 errors, both in `src/harness-ui/graph/run-graph-mini/run-graph-mini.component.spec.ts` (`byTestId<SVGSVGElement>` vs `<T extends HTMLElement>`), a sibling's **unstaged** rewrite (`git status` `RM` holds the old 105-line file in the index, 231 lines in the worktree); zero errors in this delivery's files |
| Lib typecheck | `TypeScript: No errors found`, exit 0 |
| Contract state / gate | `row 82 assigned to this spec` / `..., contract green`, exit 0 |
| Parent roadmap | `check-roadmap: 173 rows, 48 ported, 62 pending, 3 done, 23 in spec, 37 excluded`, exit 0 |

The two tsc gates are green for this delivery (lib fully green; the spec run is red only on the
sibling's in-flight file, outside this spec). Storybook remains unwalkable for the same sibling
reason; the app walk above covers the component.

### Round-1 result

B1 closed by `373599a2`; the fix is correct, the assertion genuinely discriminates the pre-fix
composition, the neutral states are unchanged, and the documented gates are green for this slice.
Notes N1-N7 stand (N3 contrast updated: dark running 4.09, still below the AA floor by the plan's
palette choice; owner/planner call, not a B1 regression).

## Verdict (final)

`APPROVED` — 0 blocking findings; B1 fixed in `373599a2`, notes N1-N7 stand. `STATUS: DONE`.
