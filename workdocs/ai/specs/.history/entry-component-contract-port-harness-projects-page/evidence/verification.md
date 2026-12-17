# Verification — entry component contract port, harness-ui slice (projects page)

Reviewer run: 2026-12-16, branch `newForAngularMigrations`, reviewed HEAD `4778beab`
(S1 `ad2a7227`, S2 `4778beab`; base `d0819848cb81ed3830c4839bfafa4199b62c395f`). The shared
checkout carries sibling work (row 85 project settings, row 81 board, row 87 implementer); only
this spec's files are judged. No code was changed by this review.

Verdict: **APPROVED** — no blocking finding. Notes N1-N5 below.

## Gates at the reviewed head

Run one heavy job at a time from the repository root.

| # | Gate | Command | Output | Result |
| --- | --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/projects/harness-projects-page.component.spec.ts' --include='**/projects/harness-projects-page/harness-projects-page.component.spec.ts' --include='**/harness-projects-page.stories.spec.ts'` | `Test Files 2 passed (2)` / `Tests 25 passed (25)`; component 23 tests, story 2 tests; 5.40 s | pass |
| 2 | App unit | `npm run test:app` | `Test Files 75 passed (75)` / `Tests 439 passed (439)`; 21.26 s | pass |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.`; exit 0 | pass |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; exit 0 | pass |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; exit 0 | pass |
| 6 | Contract state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/check-harness-projects-page-contract.mjs` | `check-harness-projects-page-contract: row 86 assigned to this spec`; exit 0 | pass |
| 7 | Contract gate | `node workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/check-harness-projects-page-contract.mjs --contract` | `check-harness-projects-page-contract: row 86 assigned to this spec, contract green`; exit 0 | pass |
| 8 | Picker gate | `node workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/check-workspace-picker-contract.mjs --contract` | `check-workspace-picker-contract: row 13 assigned to this spec, contract green`; exit 0 | pass |
| 9 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 54 pending, 3 done, 31 in spec, 37 excluded`; exit 0 | pass |

The roadmap pending/in-spec split moved from the implementer's `56 pending / 29 in spec` to
`54 pending / 31 in spec` because sibling planners progressed in the shared checkout; row 86 keeps
`in spec entry-component-contract-port-harness-projects-page` in both `roadmap.md` and
`evidence/inventory.tsv`, row 85 stays the sibling spec's, row 87 stays another spec's
(`entry-component-contract-port-harness-workspace-files-tab`).

## checks.md — one row per check

| Check | Result | Evidence |
| --- | --- | --- |
| C1 six artifacts, flat files gone, `public-api.ts` folder export | pass | folder lists component/html/scss/spec/`theme.ts`/README; flat `.ts`/`.spec.ts` absent; `public-api.ts:255` folder export; gate 7 |
| C2 `templateUrl`/`styleUrl`, no inline template/styles/host metadata, `.scss` only `:host` | pass | component `@Component`; `.scss` is the 7-line `:host` block (block, 100%, min-height 0, overflow y auto/x hidden); gate rejects inline/host/more-than-one rule |
| C3 public contract (selector, no inputs/outputs, 13 signals, 7 computeds, `form`, 21 methods incl. `projectMarkTone`, 7 private helpers, `OnPush`, current JSDoc), 19 behavior tests DOM-driven | pass | old-vs-new class diff: logic unchanged except added `IDecafComponent` members, dark effect, `healthTone` return alias, `projectMarkTone`; spec test list identical twice-prefixed with 4 new contract tests; gates 1, 7 |
| C4 `theme.ts` `IHarnessProjectsPageTheme`/`harnessProjectsPageTheme` (90 AC slots + flagged `pillBrand`), `healthDot`/`pillTone` x 3, `markTones` x 5, `EditorMode`/`ProjectHealthTone`; spec walks every slot/record/tone from the constant through the DOM | pass | interface 94 keys = 91 scalars + 3 collection slots, all documented (`@property` 94, zero missing/extra); spec lists all 91 scalars by `theme.*` reference (zero hardcoded slot strings) and spies the 3 records + 5 tones; gate 7 |
| C5 palette-only, no hex/`color-mix`/`hsl()`/Canvas-family/`--dcf-alias-*`/`[style.background]`/relative `src/lib`; dark counterparts; `max-[...]` layouts; dead rules and reduced motion gone | pass | folder scan finds zero matches for hex, `rgba?/hsla?`, `color-mix`, alias vars, Canvas keywords, `[style.`, `hsl(`; every colour-bearing slot has `dark:` tokens; live computed layouts below; `.scss` clean |
| C6 labels, aria wiring, nine `aria-label`s, picker bindings, i18n keys, 14 existing + 18 added static testids, 4 dynamic, 6 `dcf-` ids + picker `controlId` + dynamic card-name id, nav and card `aria-current` | pass | template has 32 unique static testids + 4 dynamic testid expressions; all ids and `for`/`aria-labelledby` references `dcf-`-prefixed and cross-resolve; i18n keys unchanged; live DOM checks below |
| C7 loading/error/empty/filtered-empty, summary, search, facts/KPIs/health, selection+inspector, create/edit dialog, workspace assign/clear confirmation state machine, disabled-while-saving, axe grid+dialog | pass | 19 behavior tests migrated to testids/ids with equivalent or stronger assertions (old `.harness-projects__*` queries replaced; CSS reads replaced by theme-slot DOM assertions); suite green (gate 1); live walk below |
| C8 `IDecafComponent` surface, `CommonModule`, `@Dynamic()`, dark-palette effect in `untracked` | pass | component `:74-106`, `:176`, `:297-302`; spec surface/dark tests; live dark story toggles `dcf-palette-dark` on host |
| C9 importers on folder path; app spec/story play assert `aria-current`; moved spec imports `../../testing/harness-ui-testing` and `./theme`; story 8 exports + `Dark mode`; no `.harness-projects__*` | pass | `public-api.ts`, `projects.page.ts`, `projects.page.spec.ts` folder imports; `Selection` play `aria-current`; story spec untouched; repo grep finds no `.harness-projects__` and no old flat importer; gates 1, 2, 7 |
| C10 README sections | pass | walked `README.md`: what it is, Consumer API, API flow, workspace confirmation rule, data-testid/`dcf-` id contract, i18n key groups, Gotchas, Spec command |
| C11 shared API/testing layers and picker folder unchanged; picker importer pins relaxed to folder path; picker gate green | pass | `git diff --stat d0819848..HEAD -- src/harness-ui/api src/harness-ui/testing src/harness-ui/projects/harness-workspace-picker` empty; pin paths point at existing files with the real relative import; gate 8 |
| C12 entry README names `HarnessProjectsPage` additively | pass | `src/harness-ui/README.md:35` one added line; sibling lines intact; gate 7 |
| C13 evidence index records every gate with real output, no screenshots | pass | `evidence/index.md` implementation block lists all 9 rows and command index; no PNG in the spec folder or `workdocs/ai/reports/` for this spec |
| C14 roadmap row 86 in both files, row 85 sibling, row 87 outside, gates exit 0 in both modes | pass | gates 6, 7, 9; inventory row 86 and roadmap row 86 both `in spec entry-component-contract-port-harness-projects-page` |
| C15 scoped lib, story spec, app spec, lint, both typechecks | pass | gates 1-5 |

## Contract items checked on the code

Six artifacts in `src/harness-ui/projects/harness-projects-page/`; 90 AC scalar slots plus the
flagged `pillBrand` slot, `healthDot`/`pillTone` records keyed by `ProjectHealthTone` (3 entries
each, repeating their indicator/pill base), `markTones` (5 palette backgrounds with `dark:`
pairs); `@Dynamic()`, `CommonModule`, `IDecafComponent`, `OnPush` preserved (never added), dark
toggle inside `untracked`; palette-only classes with `dark:` counterparts; no `[style.background]`,
no runtime `hsl(`, no relative `src/lib` import; `.scss` is the `:host` block only; selector,
no inputs/outputs, signal/computed/method surface unchanged apart from `projectMarkStyle` ->
`projectMarkTone` (same name hash, `hash % markTones.length`); `aria-busy`, nine `aria-label`s,
`aria-modal`, `aria-labelledby`, `aria-live`, `aria-current` on nav and card hit, `role` wiring,
`scope="col"`, `tabindex="0"` kept; 32 static + 4 dynamic testids; six `dcf-` ids, picker
`controlId="dcf-project-workspace"`, dynamic `dcf-project-card-name-<id>`; README walked; story
keeps module JSDoc, 8 exports and closing `Dark mode`, story spec unchanged; `api/*`,
`testing/*` and the picker folder unchanged.

## Code-reviewer skill (process + checklists)

Loaded `code-reviewer` (`SKILL.md`, `rules/universal.md`, `languages/typescript.md`) and ran its
scripts over the delivery:

- `code_quality_checker.py src/harness-ui/projects/harness-projects-page --language typescript`:
  findings are threshold noise — `magic_number` on Tailwind class strings in `theme.ts`, a
  `god_class` on the moved 581-line component (pre-existing class size: 27 methods vs the
  tool's 20 limit; the class already had 21 public methods before the port), a mis-parsed
  `long_function` on a spec helper. No SOLID violations. No `any`, `console.log`, `debugger`,
  `@ts-ignore`, `var`, `==`, floating promises, or new eslint suppressions (the single
  `eslint-disable-next-line` on the contentless card hit button is byte-identical to the old
  template and justified).
- `pr_analyzer.py --base d0819848 --head HEAD` covers sibling commits as well (16 commits,
  93 files); its two critical "SQL injection" hits are `graphify-out/graph.json` and a sibling
  workflow-canvas template, neither in this spec. Its "Conventional Commits" style warning does
  not apply: the repository rule is the `DECAF-26 <type>(<scope>):` prefix and both commits
  follow it with no attribution lines.
- Manual checklist over the delivery diff: no blocking or high finding. The moved spec's 19
  behavior tests assert the same claims as the pre-move spec (no assertion loosened; the two CSS
  regex checks became theme-slot DOM assertions carrying the same tokens, `grid-cols-3 /
  max-[1024px]:grid-cols-2 / max-[640px]:grid-cols-1` and `min-h-24`, plus `expectClasses` on the
  rendered element); the save/reassign pipeline is untouched; axe tests intact.

## Live scenario (Storybook reused at `http://localhost:6006`, prose only — `POLICY.md`)

No server started or stopped; no screenshot taken or indexed. `Components/Harness/Projects`:

- `Default` (1280 px): root `harness-projects-page` renders with `aria-busy="false"`; active nav
  `project-nav-project-ops` has `aria-current="true"` and the active slot classes; list computes
  three grid tracks (`193.328px x3`), 3 cards, 3 activity rows, 6 card facts; mark carries
  `tone-5` (`bg-gray-600`, computed dark gray) and the sidebar label resolves "Project navigation".
- 390 px: list 1 column (`296px`), layout 1 column, summary 2 columns (`131px x2`), sidebar row
  direction, inspector spans `1 / -1`, root padding `8px`.
- `Dark mode` story: host carries `dcf-palette-dark`; root background computes dark
  (`oklch(0.13 0.028 261.692)`), text white, card surface white at 3 % alpha, metric label gray-400,
  mark tone-5 dark.
- Edit dialog: prefilled "Operations Hub", dialog `role="dialog"` `aria-modal="true"`
  `aria-labelledby="dcf-project-dialog-title"` with the target id present; textarea min-height
  `96px`; picker `id="dcf-project-workspace"` value `ws-ops`; changing to `ws-hr` and submitting
  renders `project-workspace-confirm` (`role="alert"`, `aria-live="polite"`) with
  `This project is assigned to “ws-ops”. Move it to “ws-hr”? Confirm Cancel`; cancelling clears the
  confirmation and keeps the dialog open; Escape closes the dialog.
- Selection: clicking `project-nav-project-hr` sets `aria-current="true"` on the HR nav row
  (Ops becomes `null`), the HR card hit exposes `aria-current="true"`, and the inspector switches
  to "People Operations".
- Console: only the Storybook iframe `favicon.ico` 404; no application errors.

## Flagged decisions judged

- `pillBrand` (91st slot): accepted — the preserved brand chip needs a complete slot (modifier
  utilities stacked over the neutral pill would fight equal-specificity compiled Tailwind order);
  the AC 4 list is a required minimum, not an exclusive set, and the spec walks the slot.
- README statement in S1 instead of S2: accepted — additive, required for the S1 contract gate.
- Card-count selector narrowed to `li[data-testid^="project-card-"]`: correct and required
  (additive `project-card-name/key/visibility` spans made the old prefix match 12 nodes); still
  counts the 3 cards.
- Picker gate row-85 settings pin relaxed: justified — commit `68967914` moved the settings
  component; the new pin matches the real relative import and the picker `--contract` gate is
  green (gate 8).
- Opaque dialog surface `dark:bg-gray-900`: matches the `harness-rewind-confirm` dialog precedent
  (`theme.ts:55`) and stays legible over the dark scrim.
- `render()` writes the `className` input signal before `detectChanges`: accepted — the test
  spies `healthTone`/`projectMarkTone` and must dirty the clean `OnPush` view to re-render; the
  tone test would fail if a tone record/mark tone were dropped from the template.

## Notes

- N1: `theme.ts` `navItemActive` carries the hook `dcf-harness-projects__nav-item--active` (no
  `-page`), exactly as the plan wrote it; the README Gotchas says the hooks are
  `dcf-harness-projects-page__*`, so that sentence is approximate for this one hook. `dcf-`
  prefix and component name are present; not blocking.
- N2: the contract gate's `offPalette()` excludes `#fff/#ffffff/#000/#000000` from its hex check
  although C5 names them; the component folder was scanned independently and contains zero hex
  values, so the criterion holds. The gate script is a planner artifact (a check tightening is a
  planner follow-up, not a code fix).
- N3: `theme.ts` JSDoc documents `pillBrand` and every slot (94 `@property` entries match the 94
  interface keys).
- N4: `README.md` is 138 lines against the skill's suggested 60-120 range; content is complete and
  accurate, no invented API.
- N5: the spec folder's `plan.md`, `checks.md`, `prompt-frontend.md` and the gate script remain
  untracked in the shared checkout (planner artifacts; same as sibling specs). The delivery's two
  commits carry the product code, `REPORT.md` and `evidence/index.md`.

`DECISION FLAGGED FOR REVIEW: not editing REPORT.md's reviewer Tokens line / placing the review evidence at evidence/verification.md vs REVIEWER-PROMPT.md asking for verification.md in the spec folder and a Tokens line added to REPORT.md — the reviewer task restricts writes to evidence/, so the evidence lives at evidence/verification.md (matching the workspace-picker precedent) and REPORT.md stays untouched.`

## Tokens

- reviewer: not available (the harness exposes no token counts for this run)
