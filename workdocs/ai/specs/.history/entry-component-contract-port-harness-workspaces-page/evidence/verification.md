# Verification — entry component contract port, harness-ui slice (workspaces page)

Reviewer run: 2026-12-16, branch `newForAngularMigrations`, reviewed HEAD `7c13febf` (S1
`d9650857`, S2 `7c13febf`, plus the untracked spec artifacts under this folder). Base for the
implementer run `6f6cba05`; planner base `71938345d445ac9b9d65fc56e20557343d21a35e`. Evidence
policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` (2026-12-16)
— no screenshots are produced, stored or indexed by this review.

The checkout is shared with sibling slices; only this delivery's files were judged. Roadmap gate
counts moved after the implementer run because sibling planners assigned rows 89-92 and gen-ui
rows in the same files; the recorded `evidence/index.md` output was real at its HEAD.

## Gate reruns at the reviewed HEAD

One heavy job at a time, from the repository root.

| Gate | Command | Result |
| --- | --- | --- |
| Contract gate (state) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/check-harness-workspaces-page-contract.mjs` | `check-harness-workspaces-page-contract: row 88 assigned to this spec`; exit 0 |
| Contract gate (contract) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/check-harness-workspaces-page-contract.mjs --contract` | `check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green`; exit 0 |
| Scoped-credentials gate (contract) | `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs --contract` | `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green`; exit 0 |
| Scoped-credentials gate (state) | `node .../check-scoped-credentials-integrations-contract.mjs` | `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec`; exit 0 |
| Parent roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 50 pending, 3 done, 35 in spec, 37 excluded`; exit 0 |
| Parent roadmap gate (contract) | `node .../check-roadmap.mjs --contract` | same line plus `contract green`; exit 0 |
| Scoped lib unit | `npm run test:fast -- --include='**/workspaces/harness-workspaces-page.component.spec.ts' --include='**/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts' --include='**/harness-workspaces-page.stories.spec.ts'` | `2 passed (2)`, `33 passed (33)` (component 30, story 3), 5.55 s; exit 0 |
| App unit | `npm run test:app` | `75 passed (75)`, `439 passed (439)`, 21.35 s; exit 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`; exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; exit 0 |

## Check verdicts

| Check | Verdict | Evidence / finding |
| --- | --- | --- |
| C1 | pass | Flat `.ts`/`.spec.ts` absent; six artifacts present; `public-api.ts:271` exports the folder path; gate contract mode green |
| C2 | pass | `templateUrl`/`styleUrl`, no inline `template:`/`styles:`/`host:`; `.scss` is only the `:host` block (4 lines) |
| C3 | pass | Base-to-head class diff shows only the added `IDecafComponent` surface, `elementClass` and the dark effect; 39 signals, 6 computeds, 27 public methods, 7 private helpers and `OnPush` present; all 26 behaviour tests preserved |
| C4 | pass | Interface has 63 keys = 62 scalar slots + `sessionStateTone`; 4 tone entries and the `WorkspaceSessionStateTone` alias; spec walks all slots/tones from the theme constant |
| C5 | **finding 1** | Static palette scan passes (no hex, `color-mix` literal, alias fallback, CSS keyword or `is-*` class), but the rendered variant colours do not: primary buttons and the active workspace item lose their slot colours because the variant strings stack conflicting base resets |
| C6 | pass | 46 static testids, 8 dynamic patterns, 4 `dcf-` ids, roles/aria/`aria-current`/`data-state`/`data-indexing`, the 45 catalog keys and the consumer-owned state prefix preserved; verified statically and in the live dialog |
| C7 | pass | 26 behaviour tests green; live files navigation, text preview, archive/restore and 409 paths exercised by the suite; axe tests pass |
| C8 | pass | `IDecafComponent` surface test green; live dark story toggles `dcf-palette-dark` on `html` and the component host |
| C9 | **finding 2** | `public-api.ts`, the app page/spec and the three story plays are reconciled and green, but the tracked standalone suite `tests/playwright/workspaces/workspace-activity.e2e.ts` still reads the deleted flat component file and selects `.harness-workspaces__*` |
| C10 | pass | README has What it is, Consumer API, API flow, session/archive rule, testid and `dcf-` id contract, translation keys, gotchas and the scoped spec command |
| C11 | pass | `git diff 6f6cba05..HEAD` over `api/`, `testing/`, `workspace-activity-model.ts`, the three ported child folders and the session page is empty; the scoped-credentials importer pins point at the folder path and its `--contract` mode is green |
| C12 | pass | One additive line in `src/harness-ui/README.md:37`; sibling lines untouched; the remaining-inline parity sentence stays true |
| C13 | pass | `evidence/index.md` records every required gate command with output; no screenshot path; roadmap counts differ only because sibling planners edited the shared roadmap after the run |
| C14 | pass | Row 88 is `in spec entry-component-contract-port-harness-workspaces-page` in `roadmap.md` and `inventory.tsv`; row 87 stays the files-tab spec's; row 89 is another spec's, not this one; both roadmap modes exit 0 |
| C15 | pass | Scoped lib, app, lint and both typechecks pass (table above); the spec does not prove the cascade — see finding 1 |

## Code-reviewer findings

Process: `code-reviewer` skill (`rules/universal.md` + `languages/typescript.md`) over the
delivery diff; no security, async, resource-lifetime or exception-handling regressions found. The
object-URL revoke path, `takeUntilDestroyed` subscriptions, the optional Router and the archive
state machine are unchanged from the base.

| Severity | Type | Finding | File | Evidence |
| --- | --- | --- | --- | --- |
| high | code-change + test | Variant slots stack conflicting base utilities, so the compiled CSS order swallows the state colours. `buttonPrimary` carries both `bg-transparent` and `bg-primary-500` (and `bg-transparent`/`dark:bg-transparent` against the dark fill); `workspaceActive` carries both `border-transparent`/`bg-transparent`/`text-gray-900`/`dark:bg-transparent`/`dark:border-transparent`/`dark:text-white` and the matching active overrides. In `core.css`, `.bg-transparent` is compiled after `.bg-primary-50`/`.bg-primary-500`, and `.dark:bg-transparent` after `.dark:bg-primary-500/[0.12]`; the active item renders transparent background/border in both themes (dark: identical to the inactive item), and both primary buttons render transparent with white text (white-on-white in light mode). The base rendered a brand background/border. | `src/harness-ui/workspaces/harness-workspaces-page/theme.ts:185-186`, `:258-259`; template uses at `harness-workspaces-page.component.html:14`, `:174`, `:436` | See live-scenario proof below; `node` probe of `src/assets/core.css` positions: `.bg-primary-50{` 48614 < `.bg-transparent{` 51889, `.dark:bg-primary-500/[0.12]` before `.dark:bg-transparent`; the repo's own cascade proof pattern is `src/harness-ui/chat/harness-decisions/harness-decisions.component.spec.ts:379` and `theme.ts:127/129` (the chosen slot does not stack `bg-transparent`) |
| high | test/code-change | The standalone browser suite still reads the removed flat component and selects the retired classes. `componentStyles()` reads `COMPONENT_FILE = src/harness-ui/workspaces/harness-workspaces-page.component.ts` (ENOENT) and matches an inline `styles: [` block the new component no longer has; the fixture and the assertion at line 274 still use `.harness-workspaces__*` (`is-running`, `harness-workspaces__session:not(...)`). C9 requires no file to import the flat path or select those classes. | `tests/playwright/workspaces/workspace-activity.e2e.ts:40-49`, `:65-70`, `:118-204`, `:274`; `tests/playwright/workspaces/playwright.config.ts:12` (stale comment) | `node` probe prints `ENOENT` for the flat path and `inline styles match: false` for the folder file; `grep` finds 31 `harness-workspaces__` occurrences and one flat-path reference |
| medium | test | The theme contract test proves class-token membership only (`expectSlotRendered`), so it passes while the rendered state is wrong. Add a cascade assertion in the established style (variant class list must not stack the base reset, and the compiled utility exists). | `src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts:60-74`, `:859-1009` | Same live proof as finding 1 |
| low | doc | The `theme.ts` JSDoc claims repeated base classes prevent the compiled CSS order from deciding; that is the opposite of what happens when a variant repeats a conflicting reset. Rewrite the paragraph with the fix. | `src/harness-ui/workspaces/harness-workspaces-page/theme.ts:7-11` | Finding 1 |

Notes (not blocking):

- The flagged gate old-id boundary fix is correct: the regex
  `(?:^|\s)id="new-workspace-title"` does not match the mandated `data-testid="new-workspace-title"`
  (probe: current template false) and does match a real `id="new-workspace-title"` attribute
  (injected probe true). The gate remains strict; accepted.
- The flagged row-85 importer-pin relaxation matches the committed move `68967914`: the file is at
  `src/harness-ui/projects/harness-project-settings/` and imports
  `../harness-scoped-credentials/...` and `../harness-scoped-integrations/...`; the gate is green
  in `--contract` mode. The change is confined to the same importer-pin arrays; accepted.
- The `SessionOpen` story play navigates without matching routes and logs `NG04002` in Storybook;
  the play and the component navigation are unchanged from the base. Pre-existing, not introduced.
- A transient Vite `ERR_NETWORK_CHANGED` burst appeared while a sibling session was editing the
  shared checkout; a rerun of the story loaded clean with 0 console errors.
- The flagged planner decisions are implemented as written: `workspaceActive`/`entryDirectory`/
  `indexDotRunning` replace the state classes and the semantic state stays on `aria-current`/
  `data-state`/`data-indexing`; the running dot uses `animate-pulse` under the global
  `a11y.scss` reduced-motion guard. The workspaceActive visual loss is finding 1, not the decision.

## Live scenario (prose, no screenshots)

Reused the Storybook dev server already answering on `localhost:6006` (no second server).

- `Components/Harness/Workspaces`, default: `[data-testid="workspaces-page"]` renders with the
  `root` slot (`dcf-harness-workspaces ... text-gray-900 dark:text-white`); the active item has
  `aria-current="true"` and the `workspaceActive` slot; four file entries render (directory glyph
  `▸`), `docs` navigates the tree (`files-path` becomes `docs`), `runbook.md` opens the editor
  (`editor-path` `docs/runbook.md`) with the text preview; the terminal surface renders inside
  the editor; no legacy classes start with `harness-workspaces` and no `is-active`/`is-directory`/
  `is-running` class remains in the DOM.
- New-workspace dialog: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` resolves to
  `dcf-new-workspace-title`; the four authored ids exist and all three labels point at them; the
  folder browser lists directories under `/workspaces` and navigation/use work.
- Responsive: at 800 px the layout is two columns with the editor spanning `1 / -1`; at 390 px it
  is one 296 px column, the editor still spans the full row, root padding is 8 px.
- Dark mode story: `dcf-palette-dark` on `html` and the component host; root text computes white;
  panes compute the `dark:bg-white/[0.03]` surface; the closing Dark mode story renders dark.
- Loading/Error/Empty/Empty-files: `Loading workspaces…`, `Workspaces unavailable.` + Retry in a
  `role="alert"`, `No workspaces available.`, and `This folder is empty.` with the editor
  placeholder all render.
- Archive session play: the row moves to `workspace-archived-session-session-ops-1` and the
  archive notice renders. Session open play renders and calls the output; no story failure.
- **Failing rendering**: with the correct stories loaded and no console errors, the computed
  styles at the head are:
  - light default: active workspace `background-color: rgba(0, 0, 0, 0)`, `border-color:
    rgba(0, 0, 0, 0)`, `color: rgb(91, 46, 204)`; inactive item same transparent background/
    border; primary button `background-color: rgba(0, 0, 0, 0)` with `color: rgb(255, 255, 255)`.
  - dark mode: active and inactive workspace items both compute transparent background/border and
    `color: rgb(255, 255, 255)` — the active item is visually identical to the inactive one; the
    primary button still computes a transparent background.
  This contradicts the base (brand primary button background, Highlight/brand-soft active item)
  and the plan's intent to keep the visual states through theme slots.

## Findings sent back

1. Fix the `theme.ts` variant slots so each state slot is a complete class set without the
   conflicting base resets (`bg-transparent`, `border-transparent`, `text-gray-900`/`text-white`,
   and their `dark:` forms where the state overrides them), following the
   `harness-decisions` cascade precedent; update the theme JSDoc and add a cascade assertion so
   the spec fails when a state slot stacks the base reset.
2. Reconcile `tests/playwright/workspaces/workspace-activity.e2e.ts` (and its stale comment):
   it must not read the removed flat component, must render/assert the new testids/hooks or be
   replaced, and must not select `.harness-workspaces__*`; keep it runnable or remove it with a
   ticket, per C9.

No code was changed by this review; only this evidence file was written.

## Fix round 1 re-review (`a843ad0b`)

Reviewed only the incremental diff `git show a843ad0b` on top of `7c13febf`. Both blocking
findings are fixed.

### B1 - state colours restored

- `theme.ts` diff: `buttonPrimary` and `workspaceActive` no longer concatenate the base resets
  (`bg-transparent`, `border-transparent`, `text-gray-900` and the `dark:` equivalents) with the
  state colours; the base slots keep the neutral palette and the state slots are complete colour
  sets. The theme JSDoc now states the decisions/board cascade rule instead of claiming the
  repetition protects against CSS order.
- Cascade assertion added in `harness-workspaces-page.component.spec.ts` (`:873-940`): active
  workspace carries `bg-primary-50`/`text-primary-500`/`border-primary-500` and the dark state
  colours and does NOT carry the base resets; the inactive item carries the base resets and no
  state colours; the primary button carries the primary fill/text/border and no base resets; the
  quiet button keeps the base resets and no primary state; `compiledUtilityValue` reads the
  compiled `src/assets/core.css` declarations.
- The assertion genuinely fails on the previous composition: extracting the old `buttonPrimary`
  and `workspaceActive` strings from `d9650857` shows every reset the new test rejects is present
  (`bg-transparent`, `text-gray-900`, `border-gray-200`, `dark:bg-transparent`,
  `dark:border-gray-700`; active additionally `border-transparent`, `dark:text-white`,
  `dark:border-transparent`). The new theme slots return an empty reset list.
- Live browser (Storybook `localhost:6006`, atomic Playwright run):
  - Light default: active workspace `bg oklch(0.946598 0.022335 287.201)` (primary-50),
    `border rgb(91, 46, 204)` (primary-500), `color rgb(91, 46, 204)`; inactive transparent/gray;
    primary button `bg rgb(91, 46, 204)` with white text.
  - Dark mode: active workspace `bg oklab(0.466031 0.0659164 -0.212933 / 0.12)` (primary 12 %),
    `border` and `color oklch(0.62622 0.156047 287.201)` (primary-400); inactive transparent with
    white text; primary button `bg rgb(91, 46, 204)`.
  Active and inactive are distinguishable in dark; the primary button is filled in both palettes.

### B2 - activity e2e reconciled

`tests/playwright/workspaces/workspace-activity.e2e.ts` now imports
`harnessWorkspacesPageTheme` and renders the model markup through the theme slots, the compiled
`src/assets/core.css` and the stable testids; `COMPONENT_FILE`/`componentStyles()` are gone and the
active-row selector is `li[data-testid^="workspace-session-"]`; `playwright.config.ts:12` comment
updated. Grep over `tests/`: no `.harness-workspaces__*` selector and no flat
`harness-workspaces-page.component.ts` path remains (only the spec filename in the config comment).
`npx tsc --noEmit --ignoreConfig --target ES2022 --module NodeNext --moduleResolution NodeNext
--skipLibCheck --esModuleInterop --strict --types node
tests/playwright/workspaces/workspace-activity.e2e.ts` -> `TypeScript: No errors found`, exit 0;
`npx playwright test --list --config=tests/playwright/workspaces/playwright.config.ts` lists 5
tests, exit 0. Full Playwright run not executed (policy; the suite writes PNGs).

### Gates at the fix head

| Gate | Result |
| --- | --- |
| Scoped lib unit | `2 files / 34 tests passed` (component 31 = 26 behavior + 5 contract, story 3), 5.93 s; exit 0 |
| App unit | `75 files / 439 tests passed`, 21.54 s; exit 0 |
| Lint | `All files pass linting.`; exit 0 |
| Lib typecheck | `TypeScript: No errors found`; exit 0 |
| Spec typecheck | RED in the shared checkout, only from the sibling rail-shell slice: `src/harness-ui/shell/harness-shell/harness-shell.component.spec.ts` TS7053/TS2339 (the file was moved by sibling work after `a843ad0b`; no error in this delivery's files) |
| Contract gate default / `--contract` | `row 88 assigned to this spec` / `..., contract green`; exit 0 |
| Scoped-credentials gate `--contract` | `rows 11 and 12 assigned to this spec, contract green`; exit 0 |
| Roadmap gate | `check-roadmap: 173 rows, 48 ported, 48 pending, 3 done, 37 in spec, 37 excluded`; exit 0 |
| E2E compile | `TypeScript: No errors found`; exit 0 |

The spec typecheck failure is not attributable to `a843ad0b` (the fix commit touches no shell file
or `public-api.ts`; the errors name only the sibling `harness-shell` spec, and the lib typecheck,
which includes this delivery's production files, is green). Per the shared-checkout rule it is
noted, not judged.

### Round-1 verdict

APPROVED - no blocking findings in the incremental diff. Notes: the spec typecheck remains red
only on sibling rail-shell files in the shared checkout; the full Playwright suite remains
unexecuted by policy (compile and `--list` pass).
