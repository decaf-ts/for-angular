# Verification — entry component contract port, harness-ui slice (workspace picker)

Reviewer run: 2026-12-16, branch `newForAngularMigrations`, reviewed HEAD `3d352191`
(S1 `51c5e402`, S2 `3d352191`; base `b85fa7b5`). The checkout is shared: sibling slices
progressed during the run (rows 11-12 review-round docs and the rows 76-77 agent-editor port
landed as `7e6c379c`, `a8956549`). Only the workspace-picker files are judged here; the diff,
contract gate and roadmap gate confirm this spec's files were unchanged by those sibling commits
(`git diff --stat 3d352191..HEAD -- <this spec's files>` shows only sibling `public-api.ts`/
roadmap/inventory lines).

Verdict: **APPROVED** — no blocking finding. Notes N1-N6 below.

## Gates at the reviewed head

Run one heavy job at a time from the repository root.

| # | Gate | Command | Output | Result |
| --- | --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-workspace-picker*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-projects-page*.spec.ts'` | `Test Files 6 passed (6)` / `Tests 58 passed (58)`; 6.40 s | pass |
| 2 | App unit | `npm run test:app` | `Test Files 75 passed (75)` / `Tests 439 passed (439)`; 22.10 s | pass |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.` | pass |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics | pass |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics (see N1 for one transient sibling-caused failure) | pass |
| 6 | Contract state | `node .../check-workspace-picker-contract.mjs` | `check-workspace-picker-contract: row 13 assigned to this spec`; exit 0 | pass |
| 7 | Contract gate | `node .../check-workspace-picker-contract.mjs --contract` | `check-workspace-picker-contract: row 13 assigned to this spec, contract green`; exit 0 | pass |
| 8 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`; exit 0 | pass |

The roadmap pending/in-spec split moved from the implementer's `71 pending / 14 in spec` to
`70 pending / 15 in spec` because sibling specs progressed in the shared checkout; the gate is
green and row 13 keeps `in spec entry-component-contract-port-workspace-picker` in both
`roadmap.md` and `evidence/inventory.tsv` while row 14 stays `ported` (outside this spec).

## checks.md — one row per check

| Check | Result | Evidence |
| --- | --- | --- |
| C1 six artifacts, flat files gone, `public-api.ts` folder export | pass | folder listing; `ls` shows the flat `.ts`/`.spec.ts` missing; contract gate |
| C2 `templateUrl`/`styleUrl`, no inline template/styles/host metadata, `.scss` host rule only | pass | component read; gate rejects inline/host/old rules; `.scss` is 3 lines `:host { display: block; }` |
| C3 public contract, OnPush, signals, computeds, CVA members; spec drives DOM | pass | old-vs-new diff of the class: only the contract additions; 10 behavior tests unchanged and green; DOM-driven |
| C4 `theme.ts` interface + const with the seven frozen slots; every slot asserted from the constant through the DOM | pass | `theme.ts:25-47`; spec `expectSlotRendered` reads `harnessWorkspacePickerTheme`; 14th slot-walk test green |
| C5 palette-only, no `color-mix`/functional colour, no relative `src/lib` import; `.sr-only` utility | pass | gate `offPalette` clean; theme uses `gray-*`/`white`/`primary-*`/`warning-*` with `dark:` pairs; live computed `sr-only` = absolute/1px/clip inset(50%) |
| C6 four testid hooks, aria-label/invalid/describedby, `role="status"` hints | pass | template; live: root `workspace-picker-story`, `-search`, `-select`, `-invalid`, `aria-invalid=true`, `aria-describedby` = hint id; see N2 |
| C7 option projection, search keeping selection, unknown invalid option + hint, no-registered hint, `writeValue` no emit, select emit + touch, blank unassign, disabled, parent ids | pass | 10 behavior tests unchanged; live Empty/Selected/Unknown/Disabled stories |
| C8 `IDecafComponent` (`className`, generated `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), `@Dynamic()`, dark effect in `untracked` | pass | component; spec surface test; live dark story toggles `dcf-palette-dark` on the host |
| C9 README sections | pass | walked `README.md`: what it is, Consumer API, CVA behavior, search/unknown rules, 5 i18n keys, testid contract, Gotchas, spec command |
| C10 three importers, no flat import; story seven exports, toggle, closing `Dark mode`, module JSDoc; 3-test story spec | pass | grep finds no flat import; story untouched by the diff, `DarkMode` last; story spec untouched, 3 tests green |
| C11 entry README names the picker additively; parity statement true | pass | `src/harness-ui/README.md` adds one sentence; the "remaining screens keep inline component styles" statement stays |
| C12 roadmap row 13 in both files, row 14 outside, both gates green in both modes | pass | gate outputs above; inventory row 13 `in spec ...`, row 14 `ported` |
| C13 scoped lib + app runs | pass | gates 1-2 above |
| C14 lint + both typechecks | pass | gates 3-5 above |

## Contract items checked on the code

Six artifacts in `src/harness-ui/projects/harness-workspace-picker/` (component, html, scss,
`theme.ts`, spec, README); seven slots `root`, `search`, `searchLabel`, `input`, `select`,
`hint`, `hintWarn` frozen; `@Dynamic()` present; `OnPush` kept (never added by this port);
`IDecafComponent` implemented with the analog's exact member set; palette-only classes with
`dark:` counterparts (the focus glow `focus:ring-primary-500/20` stays palette-invariant, which
is the styling skill's canonical field pattern, line 92); no relative `src/lib` import; selector,
three inputs and defaults, no outputs, `value`/`disabled`/`search`, `options`/`isUnknown`,
`onTouchedFn`, six CVA methods preserved; four dynamic testid hooks and the aria wiring
preserved; five i18n keys present in `src/lib/i18n/data/en.json` (2054-2100) and unchanged;
README current; story and its module JSDoc unchanged, closing `Dark mode` with the in-canvas
toggle.

## Live scenario (prose only, no PNG — `POLICY.md`, 2026-12-16)

Reused the Storybook dev server answering on port 6006; opened
`Components/Harness/Workspace Picker` stories. Light: Default renders the search box plus the
select with the empty option and three workspaces; Empty shows one option and the
`No workspaces are registered yet.` hint (`role="status"`, muted pairing); Selected renders
`ws-2` through a real `FormControl`; Unknown shows `ws-missing` selected, the explicit invalid
option, `aria-invalid="true"`, `aria-describedby` pointing at the `-invalid` hint (warning
pairing, `role="status"`, localized text). Disabled: both controls disabled, computed
`cursor: not-allowed` and `opacity: 0.5`. Long content at a 390 px viewport: stacked search over
select, 358 px wide, no horizontal overflow. Dark mode: document and host carry
`dcf-palette-dark`, input/select compute dark surfaces (`oklch(0.21 …)`), white text, the
in-canvas toggle renders. Zero console errors on every story; the only warning is the global
`@ngx-translate` deprecation notice.

## code-reviewer findings

Skill `code-reviewer` (universal + TypeScript rules) over the delivery diff; quality checker on
the picker folder: average 97.3/100, 0 SOLID violations. No blocking finding. Notes:

- **N1 (note, environment).** The first lib typecheck run failed with
  `src/harness-ui/studio/harness-agent-library.component.ts(8,36): error TS2307: Cannot find module './harness-agent-editor.component'`.
  Attribution: that file is untouched by this spec (absent from both commit stats), and the flat
  `harness-agent-editor.component.ts` was staged-deleted plus an untracked folder created by the
  sibling rows 76-77 implementer mid-move. At the reviewed HEAD the flat file exists
  (`git ls-tree -r 3d352191 -- src/harness-ui/studio`). After the sibling committed its move
  (`a8956549`) the same command exits 0 with no diagnostics (C14 pass). Not attributable to this
  delivery.
- **N2 (note, test wording).** Criterion 6 says the spec queries "testids and the theme constant
  only"; the spec also reads the host element (required by AC 8's dark-palette assertion) and the
  root text content for the no-registered hint (pre-existing in the base spec, and that hint has
  no testid by contract). No false proof; wording mismatch only.
- **N3 (note, maintenance).** The `IDecafComponent` surface test hardcodes
  `'dcf-harness-workspace-picker'` instead of `harnessWorkspacePickerTheme.root`; a rename would
  fail red, not pass silently. Cosmetic.
- **N4 (note).** The focus glow `focus:ring-primary-500/20` has no `dark:focus:ring-*` token; the
  styling skill prescribes exactly this field pattern (light `primary-500` border, dark
  `primary-300` border, invariant glow) and the two delivered sibling themes carry it identically.
  Not a defect.
- **N5 (note, report completeness).** `REPORT.md` omits the common-rule "documented symbols" list;
  the doc comments themselves are current (component module/class JSDoc updated for the theme and
  media service, `theme.ts` documents the interface, const and every slot). Process note only.
- **N6 (note, tokens/artifacts).** The planner and implementer token lines read `not available`
  (the harness exposes no counters for those runs); that is the required format, not an estimate.

## Flagged decisions — reviewer judgement

- Focus treatment (`outline` -> `focus:border-*` + `focus:ring-3` + `focus:outline-hidden`):
  accepted; it is the styling skill's canonical text-field pattern and matches the converted
  siblings. Alternative (keep the old 2 px outline) was reasonably rejected.
- `cursor-pointer` on the select only: accepted (clickable dropdown vs text input); disabled gets
  `cursor-not-allowed` on both.
- `graphify-out/` in both slice commits: accepted; the global graphify rule requires staging the
  refreshed snapshot into the same commit.
- Planner artifacts (plan/checks/prompts/gate script) committed in S2 and the README authored in
  S1: accepted as recorded deviations; the contract gate requires the README from S1.
- One row (13) in this spec: accepted; row 14 is barcode and out of program scope, row 76 pairs
  with 77.

## Findings closed by a commit

None — no blocking finding was raised, so no fix round is needed. N1 is environment/sibling
attribution, closed by the sibling commit `a8956549` settling the move.

## Tokens

- reviewer: not available (the harness exposes no input/output token counters for this run)

Reviewer-token line is recorded here instead of `REPORT.md` because this review run is read-only
outside `evidence/` (the orchestrator's instruction supersedes the reviewer prompt's step 7
wording for `REPORT.md`).
