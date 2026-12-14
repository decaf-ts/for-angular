# upstream-sync-150 report

**Base commit:** 7481adc72339d6876319bb4c1733054017e74f6f

## Complexity
- Score: 8
- Justification: 120 files and about 36k upstream lines over six subsystems (exceeds one token budget), 34 checks, 4 one-way doors (license, version, dependency floor, public exports), high regression risk on diverged files.

## Changes

Seven slices, one commit each (`DECAF-26 ...`, `Spec: upstream-sync-150, slice N of 7`):

1. Catalogs: three-way merged `src/lib/i18n/data/en.json` and `pt.json` (895 `harness.*` keys, every upstream key added with its value, no existing key changed); `src/harness-ui/theme/_tokens.scss` byte-identical to upstream; five `component.storyboard_tutorial.hint_*` keys added to en/pt for the guide hints.
2. Agent/files/terminal: terminal surface normalizes a non-array `interactions` to `[]`; slash popover shows the plugin owner badge, per-command `data-testid`, list/empty test ids and the `id`/`pluginId`/`builtin` command fields; at-file composer re-emits `slashQuery`; agent chat projects `agentChatTrailing` after the thinking indicator; the DSW composer shell restores a 2px keyboard focus ring.
3. Storyboard: `SpotlightFocusStrategy` (outline, numbered badge, arrow, hint per visible target), `GuideCalloutMessageStrategy` (numbered action header), step-level `action` detected with `completion.action` winning, hint texts from the en/pt catalogs with English fallback. Styling rebuilt on the library tokens (never copied from upstream).
4. Harness foundation: full REST client (routing, scoped bindings, workflow runs, agentic runs, hierarchies), SSE readers, error messages; scoping validation, session grouping, destinations, workflow stage/live run, agentic model/SSE and workspace session rules in pure Vitest-covered modules; the spec fake covers the full API.
5. Projects/workspaces/integrations/providers/runners: workspace picker, scoped credentials/integrations panels, workspace session page, integrations page, and the upstream changes to the existing pages.
6. Board/workflow/studio/shell/chat/evals/usage: board toolbar + task drawer + agent/workflow routing, workflow live runs and stage inspector, agentic run and hierarchy pages, decisions and plan table, evals pages, cost attribution, shell mobile inspector drawer, and the complete `/harness-ui` public API.
7. License (`LICENSE.md`, `NOTICE`, `workdocs/99-Footer.md` byte-identical to upstream), version 1.5.0, `@decaf-ts/ui-decorators` and `@decaf-ts/integrations` at `^1.7.0`/installed 1.7.0, plus `ui-decorators-diff.md`.

## Deviations

- **Projects card a11y pattern.** The upstream card is an `li[role=button]` containing the edit button; the ported axe test flags `nested-interactive` + `aria-required-children`. The card is now a plain `li` with a sibling, absolutely positioned select button (`harness-projects__card-hit`) named by `aria-labelledby` and the edit button above it. Click-to-select is preserved.
- **Storyboard dark selectors.** `:host-context(.dcf-palette-dark)` is inert under `ViewEncapsulation.None` (and was already inert for the pre-existing bubble rules), so the dark rules now use `:root.dcf-palette-dark`. The spotlight layer sets its accent variable on itself and stacks above the tutorial root; without that the outline/badge/arrow had no resolved colour and the root painted over them.
- **Test porting.** Upstream Jest specs were adapted mechanically: `jest.*` → `vi.*`, `jest.Mock` → `Mock`, `it.failing` → `it.fails` (five upstream "known gap" specs), shell host writes through its signal fields (`showInspector.set(false)`), and source-reading assertions match the single quotes Prettier applies inside embedded CSS.
- **Harness spec fake.** It no longer shadows the real `Router` (that broke `provideRouter` specs and deep-link routing); it provides a routeless `ActivatedRoute` stand-in with `paramMap`/`queryParamMap` observables.
- **Board column widths.** Upstream uses `--dcf-kanban-column-*` variables, which our kanban dropped; the page keeps its own `@media (min-width: 641px)` rule with upstream's values (`0 0 16.5rem`, min 15rem, max 18rem).
- **Harness catalog.** 141 `harness.*` keys used by the ported screens are absent from upstream's own `en.json` (their harness app owns those strings); they render raw in Storybook. Not invented here.
- **Upstream title exception.** `runs the workflow, renders per-block costs, and resumes the gate` stays removed (upstream replaced it with the live-run tests); it is listed in `title-exceptions.txt`.

## DECISION FLAGGED FOR REVIEW

- `DECISION FLAGGED FOR REVIEW: sibling hit button vs li[role=button] - the upstream role=button card nests the edit button, which the ported axe test rejects.`
- `DECISION FLAGGED FOR REVIEW: :root.dcf-palette-dark vs :host-context(.dcf-palette-dark) - :host-context is inert with ViewEncapsulation.None, so the dark styles never applied.`
- `DECISION FLAGGED FOR REVIEW: leave the 141 upstream harness.* catalog keys to the consuming app vs inventing copy - upstream's own library catalog omits them.`

## Reference Map

Opened this session (all reads, no upstream edits):

- ANALOG screens: [harness-projects-page.component.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/harness-ui/projects/harness-projects-page.component.ts#L44) (screen shape, `DcfTranslatePipe` import at :17), [harness-board-page.component.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/harness-ui/board/harness-board-page.component.ts#L154) (kanban column override), [chat-slash-commands.component.html](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-slash-commands/chat-slash-commands.component.html#L5).
- FACTS: [dsw-composer-shell.component.scss](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/dsw-composer-shell/dsw-composer-shell.component.scss#L130) (focus-within ring removed by the shell), [agent-chat.component.html](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/agent-chat/agent-chat.component.html#L126) (thinking indicator), [storyboard-tutorial.component.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.ts#L489) (label resolution).
- Kit primitives: `DcfTranslatePipe`, `DcfEmptyStateComponent`, `DcfCodeEditorComponent`, `DcfKanbanBoardComponent`, `DcfChatComposerComponent`, `DcfDswComposerShellComponent`, `DcfStoryboardTutorialComponent`, `NgxMediaService`.
- Tokens/style: `src/harness-ui/theme/_tokens.scss` (`--dcf-alias-*` over `--dsw-*`), `src/tailwind.css` (`--dcf-color-primary`, `--color-gray-*`), dark palette `dcf-palette-dark`.
- Repository rules: `workdocs/ai/project/instructions.md` (theme.ts, no ported styling, harness-ui inline styles), `decaf-angular-component`, `decaf-angular-styling`, `decaf-angular-testing`, `decaf-angular-storybook`, `accessibility-audit`.

## Changed files

- Catalogs/theme: `src/lib/i18n/data/{en,pt}.json`, `src/harness-ui/theme/_tokens.scss`, `LICENSE.md`, `NOTICE`, `workdocs/99-Footer.md`, `workdocs/5-HowToUse.md`, `package.json`, `package-lock.json`.
- Agent/files/terminal/storyboard: 11 batch-2 files, 15 batch-3 files (component, specs, theme, SCSS, README).
- Harness UI: 74 files across `api/`, `ai/`, `evals/`, `graph/`, `projects/`, `workspaces/`, `integrations/`, `providers/`, `runners/`, `board/`, `workflow/`, `studio/`, `shell/`, `chat/`, `usage/`, `testing/`, `public-api.ts`.
- Spec folder: `plan.md`, `checks.md`, `port-check.py`, `upstream-files.tsv`, `title-exceptions.txt`, `ui-decorators-diff.md`, this report.

## Check results

| Check | Result | Proof |
| --- | --- | --- |
| C1 | pass | `port-check.py i18n` → OK |
| C2 | pass | `port-check.py same src/harness-ui/theme/_tokens.scss` → OK |
| C3 | pass | terminal spec 4 tests; `titles src/terminal/` OK |
| C4 | pass | at-file-composer 14 tests, title contains `slashQuery` |
| C5 | pass | slash-commands 26 tests; `titles src/agent/` OK |
| C6 | pass | agent-chat 42 tests, title contains `agentChatTrailing` |
| C7 | pass | walk: Tab into the composer shell input shows the 2px ring; `c7-composer-focus-1440-{light,dark}.png` |
| C8 | pass | completion spec 23 tests; `titles src/storyboard/` OK |
| C9 | pass | focus spec 24 tests |
| C10 | pass | message spec 13 tests |
| C11 | pass | walk: spotlight outline/badge/arrow/hint + callout, light and dark; `c11-storyboard-spotlight-1440-{light,dark}.png` |
| C12 | pass | component spec hint tests + both catalog keys |
| C13 | pass | api specs 7 tests; `titles src/harness-ui/api/` OK |
| C14 | pass | eight pure-module specs (163 tests in batch 4) |
| C15 | pass | projects specs 218 tests across batch 5; titles OK |
| C16 | pass | workspaces/session/integrations/providers/runners specs; titles OK |
| C17 | pass | board/workflow/graph specs; titles OK |
| C18 | pass | studio/shell/chat/evals/usage specs; titles OK |
| C19 | pass | `port-check.py exports` → OK |
| C20 | pass | `port-check.py renames` → OK |
| C21 | pass | walk: board, projects, workspace picker, project settings, workflow canvas, agent library, workspaces at 1440/390 light/dark (`evidence/<screen>-<width>-<theme>.png`) |
| C22 | pass | walk: every other new screen in the same evidence set |
| C23 | pass | `5-HowToUse.md` carries all eight required export names |
| C24 | pass | `port-check.py same LICENSE.md NOTICE workdocs/99-Footer.md` → OK |
| C25 | pass | `port-check.py deps` → OK (version 1.5.0, MPL-2.0, both packages installed 1.7.0) |
| C26 | pass | `ui-decorators-diff.md` written before any slice-7 code change |
| C27 | pass | `visibility.spec.ts` + `ui-decorators-contract.spec.ts` 34 tests on 1.7.0 |
| C28 | pass | `port-check.py no-test-lost` → OK |
| C29 | pass | `test:fast`: 460 files, 7156 passed, 5 expected fail, 1 skipped, 1 todo (baseline 432/6743) |
| C30 | pass | `test:app`: 58 files, 366 tests (baseline equal) |
| C31 | pass | `rtk proxy npm run lint` all files pass; `build:lib` 22 entry points, core.css restored |
| C32 | pass | `build:prod` exit 0 (8 pre-existing warnings), environment.ts and core.css restored |
| C33 | pass | `storybook:build` exit 0; no temporary story left |
| C34 | pass | `port-check.py hygiene` → OK |

## Evidence

`workdocs/ai/specs/features/upstream-sync-150/evidence/` — 100 screen shots (`<screen>-1440|390-light|dark.png`)
for the 25 temporary stories, plus `c7-composer-focus-1440-light.png`, `c7-composer-focus-1440-dark.png`,
`c11-storyboard-spotlight-1440-light.png`, `c11-storyboard-spotlight-1440-dark.png`. The temporary story
file was deleted before the final `storybook:build`; screenshots are untracked.

## Fix round 1 (2026-12-13)

Takeover of a stopped implementer. Its uncommitted tree was audited first: the `port-check.py`
rewrite had DELETED the whole script body (only the header, TITLE and an extended OFF regex
survived) — the body was restored from HEAD and the OFF extension re-applied properly; the
`relativeTime` guard referenced an invented catalog key (`harness.board.time.unknown`, absent
from en/pt) and was changed to the `—` placeholder; the integrations fix was a single
`overflow-x: auto` line and was completed.

Findings:

- **H1** — fixed. `relativeTime` guards a non-finite `updatedAt` and returns `—` (the same
  fallback `formatTime` uses); spec `renders an em dash for a non-finite updatedAt instead of a
  NaN relative time` added to `harness-board-page.component.spec.ts`. NO catalog copy was
  invented. The consumer-keys contract is filed as
  `workdocs/ai/artifacts/TICKET-13-12-2026-03-harness-user-visible-strings-need-the-co.md`
  (141 keys, dynamic prefixes included) and documented in the new `src/harness-ui/README.md`.
  The walk fixtures satisfy `TaskView` (finite `updatedAt`, defined `source`); the raw keys and
  `updated NaNd ago` from the first walk are gone in the new evidence.
- **H2** — fixed. `.integrations__topbar` wraps unconditionally (the 600px-only query made
  everything above it clip); provider row text ellipsizes (`__item-text` gets `flex: 1`,
  `__item-name`/`__item-meta` get ellipsis). Verified in the new evidence: no horizontal
  overflow at 1440, no text/pill overlap at 390.
- **H3** — fixed. The temporary story was rebuilt with populated fixtures for board,
  integrations, workspace-session, providers, runners, evals, eval run, eval results,
  agent hierarchy and the plan table; the plan-table fixture supplies `HarnessPlanStep.label`,
  so all four step rows render real labels.
- **M1** — filed as `workdocs/ai/artifacts/TICKET-13-12-2026-02-eval-loading-and-error-states-render-not.md`
  (implementing the renderers stays open there). `port-check.py` counts `it.fails`/`it.failing`
  as off markers and allows a file's count up to its reference count (base for own files,
  upstream `3a43bc5f` for ported ones), so the five faithful eval tests are visible to the gate
  without failing it.
- **Artifacts** — the takeover's `BUG-14-01-2027-01`/`TICKET-14-01-2027-01` were wrong-day
  duplicates of the same M1 finding; both deleted, replaced by the two `13-12-2026` tickets
  above (next free NN per day per type, ids fixed inside).
- **M2** — SKIPPED by owner decision ("nao precisa dos screenshots, pula isso dessa vez",
  relayed by the orchestrator 2026-12-13). No BEFORE screenshots exist for this round; the
  worktree at `7481adc7` was prepared and then removed unused.
- **L1** — rejected (the four truncated subjects are in history; new commits keep full
  subjects). **L2** — recorded: `loadSessions` still swallows its failure (upstream parity, not
  changed in a sync spec). **M3** — rejected (this harness exposes no token telemetry; nothing
  to report).
- **L3** — the `:root.dcf-palette-dark` / `ViewEncapsulation.None` exception is documented in
  `src/storyboard/components/storyboard-tutorial/README.md`.
- **L4** — recorded and corrected here: `evidence/` holds exactly 107 PNGs; 36 belong to this
  fix round (listed below); the flagged first-walk shots of board, integrations,
  workspace-session, runners, providers, evals, agent hierarchy and the plan table were
  replaced in place; `c21-board-1440-light.png` still duplicates `board-1440-light.png`
  byte-for-byte (left as found).

Visual verification (done BEFORE the owner's skip order reached this session; the AFTER walk
only): board, integrations, workspace-session, providers, runners and evals at 1440 and 390,
light and dark; eval run, eval results and the plan table at 1440, light and dark; agent
hierarchy at 1440 and 390, light and dark; keyboard walks for the board (`board-new-task`
focus) and the integrations provider list, both 1440 light — `keyboard-*.png` in `evidence/`.
Every shot was probed in-page first: zero raw `harness.*` keys (case-insensitive), zero `NaN`.
BEFORE shots and any further re-shoots were NOT done (owner decision above).

Gates re-run this round: every `port-check.py` mode (`i18n`, `titles` for all eight prefix
groups, `no-test-lost`, `exports`, `renames`, `deps`, `hygiene`) exits 0; scoped
`npm run test:fast` (board + integrations + plan-table specs) 3 files, 40 tests, exit 0;
`./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` and
`./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` exit 0. Note: bare
`npx tsc` resolves a TypeScript that rejects the repo's `ignoreDeprecations` value — use the
workspace binary. No `build:lib` (no export or packaging change); the temporary story was
deleted and the dev storybook servers this round started were stopped, so `storybook:build`
would only re-prove the untouched tree.

## Tokens
- Implementer: not available

STATUS: DONE
STATUS-R1: DONE
