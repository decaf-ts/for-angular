# Verification — reviewer run

Spec: `entry-component-contract-port-recovery-card-genui-visual`. Branch `newForAngularMigrations`.
Reviewed HEAD: `b85fa7b5`. Reviewed range: `7c37a225..b85fa7b5` (`d22474b6` S1, `ee9a48af` S2,
`39071c4e` S3, `dc222757` cleanup, `b85fa7b5` evidence note). The rows 4-6 commits
(`b51405bf`, `f5e2881e`, `7c37a225`) landed before the implementer was dispatched and are excluded,
per `REVIEWER-PROMPT.md`.

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no screenshots produced, stored or indexed; the live scenario is prose below.

## Gates rerun at the reviewed HEAD

| # | Gate | Command | Output | Result |
| --- | --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-recovery-card*.spec.ts' --include='**/genui-visual*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 6 passed (6)`, `Tests 59 passed (59)`: recovery card 15, recovery story 3, visual 23, visual wiring 4, palette 11, visual story 3 | pass |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` | pass |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no output, exit 0 | pass (clean HEAD tree, see note) |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output, exit 0 | pass (clean HEAD tree, see note) |
| 5 | Contract state | `node workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/check-recovery-genui-contract.mjs` | `check-recovery-genui-contract: rows 7 and 8 assigned to this spec`, exit 0 | pass |
| 6 | Contract gate | `node .../check-recovery-genui-contract.mjs --contract` | `check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green`, exit 0 | pass |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 76 pending, 3 done, 9 in spec, 37 excluded`, exit 0 | pass |
| 8 | Parent roadmap (contract) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs --contract` | `check-roadmap: 173 rows, 48 ported, 76 pending, 3 done, 9 in spec, 37 excluded, contract green`, exit 0 | pass |
| 9 | Wider gate (flagged app edit) | `npm run test:fast -- --include='app/pages/harness/recovery/recovery.page.spec.ts'` | `1 passed (1)`, `Tests 6 passed (6)` | pass |

**Shared-checkout note.** The working tree is concurrently edited by the rows 9-10 and 11-12
sibling work. On the live tree, `npx tsc -p tsconfig.spec.json --noEmit` fails only on sibling
files mid-move (`src/harness-ui/chat/harness-decisions/harness-decisions.component.spec.ts`,
`src/harness-ui/evals/eval-fixtures.ts`, `src/harness-ui/public-api.ts:120`,
`src/stories/harness-ui/harness-decisions.stories.ts`). To attribute the failure, the committed
HEAD tree was extracted read-only (`git archive b85fa7b5 | tar -x -C <tmp>` plus a `node_modules`
symlink) and both typechecks rerun there: spec `exit 0`, lib `exit 0`, no output. The sibling
failures are not this delivery's files and are not judged here. Roadmap counts drift from
`evidence/index.md` (`78 pending, 7 in spec`) for the same reason: sibling rows 9-12 are now
`in spec`; the gate still exits 0.

## Checks (`checks.md`)

| Check | Result | Proof used |
| --- | --- | --- |
| C1 | pass | contract gate; both folders carry six artifacts, flat files absent, `public-api.ts` exports from the folder |
| C2 | pass | contract gate; read `harness-recovery-card.component.scss` — only `:host { display: block; }` |
| C3 | pass | recovery spec 15/15; input defaults, five outputs, computeds and unique `titleId` asserted through the DOM |
| C4 | pass | `git diff 7c37a225..HEAD` shows no change to `harness-recovery.types.ts` or its spec; component imports `../harness-recovery.types` and keeps the alias |
| C5 | pass | contract gate; spec asserts all 25 slots through the DOM from `harnessRecoveryCardTheme` (16 + crash/rowNote + rowError + more + 4 earlier + error) |
| C6 | pass | contract gate (zero off-palette hex/functional colour); independent grep over the four files finds no hex/`rgb()`/`hsl()` |
| C7 | pass | contract gate (16 original ids + `recovery-title`, `recovery-row-list`, `recovery-row-title`, `recovery-row-error`); spec queries testids/roles only (diff shows every `.rc-*` query replaced) |
| C8 | pass | recovery spec: null/empty gate, five statuses, crash-loop note, policy chip, failed diagnostic, limit cap + negative case, earlier-run ack, busy lockout |
| C9 | pass | component `@Dynamic()`, `implements IDecafComponent`, `className`/`uid`/`locale`/`refreshing`/`enableDarkMode`/`elementClass`, dark effect inside `untracked`; spec asserts the surface and the `dcf-palette-dark` toggle |
| C10 | pass | walked `src/harness-ui/recovery/harness-recovery-card/README.md`: what it is, Consumer API, row/policy rules, selection limit, testid contract, gotchas, spec command |
| C11 | pass | contract gate; `index.ts`, `genui.module.ts`, `genui-node.component.ts` import from `components/genui-visual/`; no stale import remains (repo-wide grep) |
| C12 | pass | contract gate; `.scss` starts with `@use "../genui-palette";` + `@include genui-palette.dark-palette;`; palette spec proves the 12 dark tokens |
| C13 | pass | visual spec 23/23; public surface, listener lifecycle and every bridge rule preserved (diff adds assertions only, removes none) |
| C14 | pass | `theme.ts` five hooks byte for byte; template binds each slot; spec queries each slot from the constant; root binding proved via `caller-class` on the figure |
| C15 | pass | contract gate; `#b42318` gone; colours resolve through `--dsl-g-*` → `--decaf-*` / `--dcf-color-*`; palette spec includes `GenuiVisualComponent` and asserts all 12 tokens (11/11 tests) |
| C16 | pass | component `@Dynamic()`, `implements IDecafComponent`, dark effect inside `untracked`; spec asserts surface and host `dcf-palette-dark` |
| C17 | pass | walked `src/gen-ui/components/genui-visual/README.md` (API, sandbox/CSP/bridge, bounds, class hooks, gotchas, spec command); `src/gen-ui/README.md` unchanged and its visual section remains true |
| C18 | pass | story files untouched in the range (8 recovery and 7 visual exports, both closing `Dark mode` with `darkModeTemplate` + `ngx-decaf-theme-toggle-button`); story specs and wiring spec green |
| C19 | pass | `evidence/index.md` records all seven gate commands with their output and exit status; no PNG in the spec folder |
| C20 | pass | rows 7-8 are `in spec entry-component-contract-port-recovery-card-genui-visual` in `roadmap.md` and `evidence/inventory.tsv`; roadmap and both contract modes exit 0. Row 9 moved to the sibling `entry-component-contract-port-harness-decisions-plan-table` spec in the shared working tree — sibling work, not judged |
| C21 | pass | scoped run 6 files / 59 tests (palette 11) |
| C22 | pass | lint green; both typechecks exit 0 on the clean HEAD tree |

## Live scenario (prose only, no PNG)

Storybook on `http://localhost:6006` (the repository's running server, reused; no second server).
`Components/Harness/Recovery Card`: Default renders the region with the policy chip (`policy: ask`),
six rows (`awaiting-decision` x2, `queued`, `resuming`, `resumed`, `failed`) and the actions row,
root carrying `dcf-harness-recovery-card` and the palette utilities; Crash loop shows
`previous-run="unsettled"`, the crash-loop note, the row note and `policy: resume`; Selection limit
shows `+1 more sessions need a decision` over five rendered rows; Earlier runs renders the earlier
section and `recovery-ack-run-older`; Busy has `aria-busy="true"` with all eight in-card buttons
disabled; Error renders `role="alert"` with the server text; Empty renders nothing. `Dark mode`
enters dark (`dcf-palette-dark` on `<html>` and on the host), shows the in-canvas
`ngx-decaf-theme-toggle-button`, and the card computes `rgba/oklab white 3%` background, white text
and the warning-400 border — the `dark:` pairs are live.

`Components/Gen UI/Visual`: Default renders the figure with `genui-visual`, the title figcaption and
the `allow-scripts` iframe (srcdoc ~4.4 kB, no `allow-same-origin`); No title renders no figcaption
and the iframe accessible name `Generated visual`; Invalid blank/type and Oversized render the
`role="alert"` localized rejection with no iframe; Reported error renders the relayed
`The visual reported an error: Fragment script failed` line with `role="alert"`. `Dark mode` enters
dark (`<html>` and host `dcf-palette-dark`), keeps the figure/iframe and resolves
`--decaf-surface-color` to the dark gray token (`oklch(27.8% 0.033 256.848)`), proving the compiled
`_genui-palette.scss` mixin in a real browser. The only console noise is `Unrecognized
Content-Security-Policy directive 'navigate-to'` from the unchanged `visual-document.ts` document —
matches the implementer report; no pre-move module 404s appeared on this server.

## Code-reviewer skill

Invoked `code-reviewer` (universal + TypeScript rules, `pr_analyzer.py` over `7c37a225..b85fa7b5`,
`code_quality_checker.py` on both folders). No blocking finding. Reported items were false
positives per the skill's own skip list: generated `graphify-out/*` flagged as SQL/loose-type noise,
Tailwind palette steps (`300`/`500`/`600`/`900`) flagged as magic numbers, ticket numbers in spec
JSDoc, non-null assertions in specs after `expect(...).not.toBeNull()`, and a `long_function`
mis-parse of `mediaProvider`. Structural review of the diff found no correctness, security,
resource, async or pattern regression; the sandbox/CSP/bridge code is untouched and its tests keep
every existing assertion.

## Notes (non-blocking, no run proof of failure)

- `harness-recovery-card.component.ts:14` imports `generateRandomValue` but the component uses the
  module-level sequence; the import is unused (lint passes, no runtime effect). Worth a one-line
  cleanup in the next touch of the file.
- `genui-visual.component.scss` introduces the host token `--dsl-g-muted`, used nowhere else in the
  repository; the chain falls back to `--decaf-muted-color` (dark) / `inherit` (light), so behaviour
  and palette-only hold. Keep it only if the host design system really publishes it.
- `uid` input overrides do not re-derive the recovery card's `titleId` (it is read once at
  construction, same as the previous sequence-based field). Generated ids stay unique; no user path
  is affected.
- `dc222757` is labelled `slice 1 of 3` while it is the cleanup commit; message hygiene only.
- Row 9's shared-roadmap state (now `in spec` for the sibling decisions/plan-table spec) contradicts
  C20's literal "row 9 stays pending" but is sibling work; the roadmap gate exits 0.
- The gen-ui slot assertions prove presence with the theme constants; the root slot's binding is
  additionally proved through `caller-class`. Strict binding of the other four slots is not
  separately asserted (they render, per the DOM and the live story), so this is a strictness note,
  not a defect.

## Flagged decisions

The planner's five flags (gen-ui token-SCSS theme shape, folder moves, Tailwind hook recovery,
additive test hooks, `uid` inputs) and the implementer's flag (the two `src/app` recovery page
import lines) were reviewed: all are implemented as described, the flagged edits are one import
line each, and the app recovery page spec passes (6/6). None reopens.

## Tokens

- reviewer: not available (the harness exposes no token counter for this run)

## Verdict

APPROVED
