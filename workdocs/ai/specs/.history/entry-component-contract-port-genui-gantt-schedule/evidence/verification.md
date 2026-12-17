# Verification — entry component contract port, gen-ui schedule and gantt

Reviewer run: 2026-12-16, branch `newForAngularMigrations`, reviewed HEAD `8d02b78c`.
Reviewed commits: `afc908f2` (S1 schedule), `954e255b` (S2 gantt), `8d02b78c` (S3 entry README,
evidence and stories fixes). Base `a4bfdd598f19ace13cb2e8500ef20e634f25ceeb`. No uncommitted change
in this spec's files at review time.

Evidence policy: `entry-component-contract-port-program/POLICY.md` (2026-12-16) — no screenshots;
the live scenario below is prose only, and no PNG was produced, stored or indexed.

## Gates at the reviewed HEAD

Run one at a time; the reviewer reran every command.

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/genui-gantt*.spec.ts' --include='**/genui-schedule*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 5 passed (5)` / `Tests 41 passed (41)` (gantt 13, schedule 11, palette 11, schedule story 3, gantt story 3) | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract.mjs` | `check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec` | 0 |
| Contract (gate) | `node .../check-genui-gantt-schedule-contract.mjs --contract` | `check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green` | 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 64 pending, 3 done, 21 in spec, 37 excluded` | 0 |
| Parent roadmap (`--contract`) | `node .../check-roadmap.mjs --contract` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded, contract green` | 0 |

The roadmap counts moved between the two runs because concurrent sessions keep advancing rows in
the shared checkout; rows 102-103 stayed `in spec entry-component-contract-port-genui-gantt-schedule`
in `roadmap.md` and `evidence/inventory.tsv` through both runs, row 101 stayed `excluded` and row
104 stayed `pending`.

## Live scenario (prose only, no screenshot)

Reused the checkout's Storybook dev server on `:6006` (no second server started). Read from the
story DOM in this run:

- `Components/Gen UI/Schedule` `Default`: week board (`data-view="week"`), title, clock ticks
  08:00-12:00, the Monday group packing three overlapping events into tracks 0/1/2 at 33.33% width
  each, the empty Tuesday group and the bare Review row; tones `success`/`accent`/`warning`/`muted`
  present; the play clicked Lab and fired `open-lab`; the hover/focus tooltip is open.
- `Schedule` `Timeline`: `data-view="timeline"`, one shared clock lane, 4 events on 3 tracks.
- `Schedule` `Empty`: `No events scheduled.`, no event controls.
- `Schedule` `Dark mode`: `<html>` and the component host carry `dcf-palette-dark`; the compiled
  palette resolves `--decaf-surface-color` to the dark gray step (shell painted `oklch(0.278 …)`);
  the in-canvas toggle reads "Switch to light mode".
- `Components/Gen UI/Gantt` `Default`: date roadmap with 8 inclusive day columns (11/01-11/08),
  9 weekend bands, milestone diamond (`GA launch`), progress bar 40%, milestone/action rows, and
  the play fired `publish-notes` then collapsed Core (`aria-expanded="false"`, summary bracket
  present, zero child rows).
- `Gantt` `Grouped axis`: per-group ruler (`group-axis-row`), no summary bracket, now line and now
  dot, toggle expanded.
- `Gantt` `Empty`: `No tasks scheduled.`, no task controls.
- `Gantt` `Dark mode`: dark as the schedule one, bars, milestone and toggle present.
- Console clean on all eight stories (the only warning is the pre-existing `useDefaultLang`
  deprecation from the i18n setup, not this change).

## Code-reviewer skill

`code-reviewer` invoked (SKILL.md + `rules/universal.md` + `languages/typescript.md`);
`pr_analyzer.py --base a4bfdd59 --head 8d02b78c` and `code_quality_checker.py
src/gen-ui/components --recursive`.

- Analyzer "critical: potential SQL injection" on `graphify-out/graph.json` — false positive: the
  hook-generated knowledge-graph JSON matches the generic string-interpolation regex; no code
  executes it. Not a finding.
- Analyzer commit-message format warnings — the repository owner rule explicitly exempts this
  repo from the Conventional Commits start-of-title validator and sets no 72-char title limit;
  the three commits follow `DECAF-26 <type>(<scope>): <summary>` with `Spec:` and `Status:` lines
  and carry no co-author line. Not findings.
- Quality: `genui-schedule.component.ts` 97/A, `genui-gantt.component.ts` 81/B (god-class and
  magic-number signals), both `theme.ts` 100/A, both specs 98/A. The gantt god-class signal is
  pre-existing (the class already exposed 41 public members; the delivery adds the contract
  members the spec requires) and the magic numbers are the required `0.179` threshold and the
  pre-existing geometry percentages. Notes, not findings.
- No `console.log`/`debugger`/`eslint-disable`/`@ts-ignore` in the changed files; the `any` uses
  are confined to test code (`argsOf`/`metaArgs` in the story specs, matching the
  `genui-visual.stories.spec.ts` precedent).

## Checks

| Check | Result | Proof used |
| --- | --- | --- |
| C1 schedule folder + six artifacts, old files gone, four wiring files, spec path, no old import | pass | contract/state gates; folder listing; `grep -rn "renderers/genui-" src tests` empty |
| C2 templateUrl/styleUrl, no inline template/styles, palette `@use`/mixin first | pass | contract gate; `head` of both stylesheets (`@use "../genui-palette";` line 1, `@include genui-palette.dark-palette;` line 3) |
| C3 public surface unchanged, no change-detection strategy, 9 behavior tests | pass | source diff vs base; scoped run 11 tests |
| C4 15 schedule slots through the DOM from the theme constant | pass | spec `renders every theme slot through the DOM` (15 slots: 13 + tooltip + empty) |
| C5 zero off-palette hex/functional literal, token chain, no `src/lib` import | pass | contract gate; `grep` on the four files (hex only in spec fixtures); token census shows `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` |
| C6 IDecafComponent, uid prefix, @Dynamic, elementClass on root figure, dark toggle inside untracked | pass | contract gate; component source; spec `exposes the IDecafComponent surface…` |
| C7 week/timeline/ticks/empty/labels/tooltip/aria/action payload/detail toggle/limits/colour/i18n hooks | pass | 9 behavior tests green; template diff vs base has only `theme.*` slot swaps; live DOM shows hooks/tone/aria |
| C8 schedule stories meta/exports/plays/3-test spec | pass | story file read; story spec 3 tests; live plays ran |
| C9 schedule README sections | pass | README read against AC 9 (What it is, Consumer API, packing, action-vs-detail, limits/i18n, hook table, gotchas, spec command) |
| C10 gantt folder + six artifacts, old files gone, wiring, spec path, no old import | pass | contract/state gates; folder listing; grep |
| C11 templateUrl/styleUrl, palette `@use`/mixin first | pass | contract gate; stylesheet head |
| C12 public surface unchanged, no change-detection strategy, 11 behavior tests | pass | source diff vs base; scoped run 13 tests |
| C13 29 gantt slots through the DOM from the theme constant | pass | spec `renders every theme slot through the DOM` (18 + 8 + tooltip + summaryBracket + empty) |
| C14 zero off-palette hex/functional literal; `readableOn` contrast tokens, `0.179` unchanged | pass | contract gate; grep; `readableOn` diff returns `var(--dcf-color-contrast-*)` |
| C15 IDecafComponent, uid prefix, @Dynamic, elementClass, dark toggle inside untracked | pass | contract gate; source; spec |
| C16 axes/day columns/weekend/ticks/now/collapse+bracket/custom axis/milestones/progress/taskStyle ink/tooltip/limits/aria/action payload/hooks | pass | 11 behavior tests green; template diff slot-only; live DOM |
| C17 gantt stories meta/exports/plays/3-test spec | pass | story file read; story spec 3 tests; live play collapsed the group and fired `publish-notes` |
| C18 gantt README sections | pass | README read against AC 18 |
| C19 entry README additive naming, theming section untouched | pass | `git diff` shows +7 lines in the additive renderers section only |
| C20 evidence index records every gate with real output, no screenshot | pass | `evidence/index.md` read; matches reruns |
| C21 roadmap rows 102-103, row 101 excluded, row 104 pending, both gate modes | pass | gates above; roadmap/inventory read at HEAD |
| C22 scoped run (11 + 13 + 3 + 3 + 11) plus lint and both typechecks | pass | gate table above |

Theme values: all 15 + 29 slot values are byte-for-byte hooks that exist in the base templates
(scripted comparison against `a4bfdd59`); no new class hook was introduced and no base `data-genui-*`
attribute or `role`/`aria-*` binding was dropped (template diff is a mechanical
`class="…"` → `[class]="theme.…"` swap).

## Flagged decisions

- Roadmap rows restored after the concurrent whole-file overwrite: verified — rows 102-103 read
  `in spec entry-component-contract-port-genui-gantt-schedule` in `roadmap.md` (status + spec) and
  `evidence/inventory.tsv`; rows 101/104 untouched. Accepted.
- Shared-index contamination in `954e255b`: confirmed and wider than the report says — see note 1.
- Hue shifts via palette tokens: confirmed in the stylesheet diff (schedule success/warning/danger,
  gantt tone mixes). Direction and ink survive; the exact hue becomes the library palette. Accepted
  as the palette-only consequence the plan names.
- Gantt `Default` data shape (single-task progress group, bare milestone and action rows): confirmed
  in the story and live; the collapse assertion only holds with that shape. Accepted.
- Schedule `Default` play without the tooltip-absent assertion: confirmed removed in `8d02b78c`;
  the unit spec still proves an action clears the open detail. Accepted.

## Notes (non-blocking)

1. **Commit `954e255b` contamination is under-reported.** The flagged decision names six
   `workdocs/.../harness-rail-shell/*` artifacts, but the commit also carries three foreign product
   files (`src/harness-ui/README.md`, `src/harness-ui/shell/harness-shell/harness-shell.component.spec.ts`,
   `src/harness-ui/shell/harness-shell/theme.ts`) and roadmap/inventory rows 91-92 (rail-shell) and
   119-120 (genui-fence-node) from concurrent sessions. None of this spec's product files are
   affected, and its own rows 102-103 are correct at HEAD; the owner/sibling may still want that
   commit split or the sibling deliveries accounted for.
2. The contract gate's row-104 assertion accepts any valid status, not strictly `pending`; the
   current tree is `pending`, so C21 holds today, but the gate would not catch a future
   reassignment of row 104. Gate-strength note for the planner.
3. The schedule spec's `resolvedFill` helper now keeps `--dcf-color-*` token names, so the fallback
   test proves the CSS wiring and a palette-token resolution rather than a concrete paint. The
   claim remains defensible (jsdom cannot evaluate `color-mix()`); the comment "concrete…
   palette value" slightly overstates what is asserted. Test-strength note only.
4. `src/gen-ui/components/genui-gantt/genui-gantt.component.ts` keeps >20 public members (the
   quality checker's god-class signal). Pre-existing and mandated by the spec's public-surface
   list; not introduced here.

## Tokens

- reviewer: not available (the harness exposes no token counter for this run)

## Verdict

APPROVED — no blocking findings; notes 1-4 above are non-blocking.
