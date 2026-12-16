# Verification — entry component contract port, harness-ui slice (task graph canvas)

Reviewer run: 2026-12-16, branch `newForAngularMigrations`. Reviewed head: `13ae716b` (slice 2 of 2)
on top of `beb761ac` (slice 1 of 2); base `55f90bc1`. Review state = the two commits plus the
delivery's uncommitted shared-roadmap files (`roadmap.md`, `evidence/inventory.tsv`, rows 83-85).
The checkout is shared with sibling slices (board page, block palette, workflow canvas,
run-graph-mini/project-settings): their in-flight files were not judged. No screenshot was
produced, stored or indexed (`POLICY.md`, 2026-12-16).

## Gates rerun at the reviewed state

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/graph/graph-canvas.component.spec.ts' --include='**/graph/graph-canvas/graph-canvas.component.spec.ts' --include='**/harness-graph-canvas.stories.spec.ts'` | `Test Files 2 passed (2)`, `Tests 24 passed (24)` — canvas spec 21 (18 behavior + theme walk + `IDecafComponent` surface + dark palette), graph story spec 3; 7.12 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 at `13ae716b` (exported tree, `node_modules` linked). At the live working tree the same command currently reports 2 errors in `src/harness-ui/graph/run-graph-mini/run-graph-mini.component.spec.ts` — the sibling rows 84-85 implementation in flight, not this delivery |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Contract state | `node .../check-harness-graph-canvas-mini-contract.mjs` | `check-harness-graph-canvas-mini-contract: row 83 assigned to this spec`, exit 0 |
| Contract | `node .../check-harness-graph-canvas-mini-contract.mjs --contract` | `check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 62 pending, 3 done, 23 in spec, 37 excluded`, exit 0 (matches the evidence index) |
| Parent roadmap contract | `node .../check-roadmap.mjs --contract` | `... 25 in spec, 37 excluded, contract green`, exit 0 (in-spec count advanced by a sibling planner while reviewing) |
| `graph-layout.ts` | `sha256sum src/harness-ui/graph/graph-layout.ts` + `git diff 55f90bc1 --stat -- src/harness-ui/graph/graph-layout.ts src/harness-ui/api/types.ts` | `b0773b4f...5439b1` = the gate constant; no diff for `graph-layout.ts` or `api/types.ts` |

## Checks

| Check | Verdict | Evidence |
| --- | --- | --- |
| C1 artifacts, flat files gone, folder export | pass | folder holds `.ts/.html/.scss/theme.ts/spec/README`; `ls src/harness-ui/graph/` shows only `graph-canvas/`, `graph-layout.ts`; `public-api.ts:295` = `./graph/graph-canvas/graph-canvas.component`; contract gate green |
| C2 `templateUrl`/`styleUrl`, no inline template/styles/host, `.scss` only `:host` | pass | component metadata read; `.scss` = 12 lines, one `:host { display: block }` block, no media/keyframes/component rule; gate green |
| C3 public contract + OnPush + 18 behavior tests | pass | class diff vs base = additions only (theme, `IDecafComponent` members, dark effect, `arrowMarkerRef`); inputs/signals/computeds/methods/JSDoc preserved; `OnPush` kept; 18 behavior tests present and green |
| C4 theme 47 slots + `nodeBox` x7 + `priorityAccent` x4, DOM walk from the constant | pass | 47 scalar keys counted; records keyed by `TaskStatus`/`TaskPriority`, entries repeat base classes; spec asserts `Object.keys` length 47, full asserted-set equality, and each entry token-by-token on the matching element; independent live-DOM walk of every rendered status/priority returned `ok` for all entries |
| C5 palette-only | pass | grep for hex/`rgba`/`hsla`/`color-mix`/`--dcf-alias-`/Canvas keywords over the four files: only the spec's `#dcf-harness-graph-arrow` selectors match (not product files); utilities are `primary/success/warning/error/gray` with `dark:` pairs; `max-[900px]:`/`max-[480px]:` present; no-op 480 px title rule and reduced-motion block gone (global `src/assets/theme/utils/a11y.scss:11` guard) |
| C6 a11y wiring, 18 testids, data attributes, 3 `dcf-` ids | pass | template read: roles/aria/describedby/live/expanded/controls/titles kept; gate asserts all testids, ids, old-id absence, `stroke-dasharray`, both i18n catalogs (44 keys); live Help story showed `aria-expanded=true`, `aria-controls=dcf-harness-graph-help-visible`, `aria-describedby=dcf-harness-graph-help` |
| C7 behaviors | pass | loading/error+retry/empty/populated, cycle banner (`validateGraph` called with edges), zoom 100-250 / auto-fit 1.5 / floor 1, large-graph scroll, pick/reorder/drop announcements, full-title banner for a truncated focused node, dashes (`6 5` depends, absent decomposes), inspector relations, axe test — all green in the moved spec |
| C8 `IDecafComponent` + `@Dynamic()` + dark toggle in `untracked` | pass | class read; dark effect first in constructor, `toggleClass(host, DARK_PALETTE_CLASS, isDark)` inside `untracked`; spec asserts surface signals and toggling on/off with `enableDarkMode` |
| C9 consumers | pass | story keeps 14 exports incl. closing `Dark mode`; plays select `graph-canvas-inspector`, `graph-canvas-help-toggle`, `#dcf-harness-graph-help-visible`; no `.harness-graph__*` or flat path anywhere in `src`; story spec unchanged; 3 tests green |
| C10 layout helper | pass | see gate row above; folder imports `../graph-layout`; layout behavior proven by the moved spec |
| C11 component README | pass | What it is / Consumer API (five inputs, no outputs, contract members) / Data flow / data-testid contract / Keyboard map / i18n / Gotchas / Spec sections read |
| C12 entry README | pass | `GraphCanvas (`graph/graph-canvas/`) follows the same contract.` added after the sibling lines; remaining-inline statement still true |
| C13 evidence index | pass | both gate tables present with real outputs; implementation numbers reproduced above; no screenshot entry |
| C14 roadmap | pass | `roadmap.md` and `inventory.tsv` row 83 = `in spec entry-component-contract-port-harness-graph-canvas-mini`, row 84 = sibling spec, row 82 = its own spec; both gates exit 0 in both modes |
| C15 scoped run, lint, typechecks | pass | see gate table |

## Live scenario (prose only, no PNG)

Reused the shared Storybook dev server already up on port 6006 (never started a second). Default:
6 layered SVG nodes, statuses across `backlog/todo/in_progress/in_review/done`, all four
priorities, 2 arrowed edges with `stroke-dasharray="6 5"` and
`marker-end="url(#dcf-harness-graph-arrow)"`, legend with solid and dashed lines, zoom group at
100%, node title computed 13 px, light palette greys. Every scalar slot reachable in that story
matched the theme string token-by-token in the live DOM; the two records matched entry by entry
(`nodeAccent` and the absent-priority path are not present in the story graph — covered by the
ALL_GRAPH spec fixture). Dark mode story: `dcf-palette-dark` on `<html>`, heading computed white,
node box the `white/[0.03]` surface, edge dark gray. Selection: inspector open with the picked
node title, `aria-pressed="true"`, stage `892px 320px`; at 390 px the stage collapses to one
column (`342px`) and the root pads to 8 px. Cycle: `role="alert"` banner with the returned path.
Help: visible help, `aria-expanded` true, controls/describedby wired. Full-title banner and the
no-priority accent are not reachable in the story graph (all ops nodes carry a priority and no
title exceeds two lines); both are proven by the deterministic spec.

## Code-reviewer findings (skill `code-reviewer`, TS rules + universal rules)

No correctness, security, regression or contract-violation finding. Severity of the items below:
low/nit, non-blocking.

| Severity | Type | Finding | Evidence |
| --- | --- | --- | --- |
| low | refactor | Unused `vi` import in the moved spec | `graph-canvas.component.spec.ts:5` imports `vi`; no `vi.` usage |
| low | doc | REPORT deviation 4 says `nodeFocused`/`nodePicked` carry "no duplicated base fill", but both repeat `fill-white ... dark:fill-white/[0.03]`; the theme interface JSDoc wording is accurate (only the overridden property is kept by the modifier) | `theme.ts:176-179`, `REPORT.md` deviation 4 |
| low | doc | REPORT says ".html module/section docs written"; the template file carries no doc comment | `graph-canvas.component.html:1` |
| low | refactor | `.harness-graph` alias-token scope in the shared token file is now unused by the canvas (canvas uses palette utilities only); file untouched by this delivery, no failure | `src/harness-ui/theme/_tokens.scss:7` |

## Flagged decisions — reviewer verdict

- `arrowMarkerRef` + `ARROW_MARKER_ID` instead of the literal `url(#...)`: justified — the gate's
  hex scanner (`#[0-9a-fA-F]{3,8}\b`) reads `#dcf` in a template literal as a colour; the rendered
  attribute is byte-identical and proven by spec and live DOM.
- `[ngClass]` + `CommonModule`: as the plan names; one binding per element; component skill
  mandates `CommonModule` over single directives.
- Absent `stroke-dasharray` for solid `decomposes` vs `none`: SVG-equivalent; the spec asserts
  absence for solid and `6 5` for dashed.
- Zoom test `viewportWidth.set(40)`: pins a deterministic viewport width; all original assertions
  (100% floor, 125% step, disabled states) are retained and the auto-fit math is unchanged
  (width 0 would yield the same floor for this fixture).
- Folder move, theme/record shape, `dcf-` ids + testids: as the plan and the component/styling
  skills require; reproduced by the gate.

## Outcome

No blocking finding at the reviewed head. All 15 checks pass, all gates exit 0, the live surface
renders light and dark as reported. The two low doc notes and the unused import are suggestions,
not holds.

## Tokens

- reviewer: not available (harness exposes no counts for this run). Written here instead of
  `REPORT.md` because this task restricts writes to `evidence/`.
