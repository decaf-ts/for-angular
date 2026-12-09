# Plan — Stories meta migration (batches of 3, user-verified)

**Profile:** light

## Problem

`src/stories` has 51 story files; 2 (list, badge) follow the new meta pattern
(`getStoryMeta` + shell + RAM seed), 49 are legacy: hand-rolled `applicationConfig`/
`moduleMetadata`, host component classes that render empty or add a fake layer between story
and contract, per-story mocks with `SessionRamAdapter` (localStorage persistence leaking between
canvases), and no canvas shell decision — so data-driven components mount outside the page
habitat and overlays outside the positioned ancestor. Anyone opening a legacy story gets a
different (and often broken) rendering contract from the two reference stories, and every new
component risks copying whichever file the author opened first.

## Flow

Single module per story file — no cross-file machinery:

1. Read the legacy file; catalogue its story set, names, gallery contents, in-canvas controls
   (theme toggle in `ThemeReactionGallery` headers), props/state wiring and edge cases (exists:
   the migration-preservation rule in `decaf-angular-storybook`).
2. Rewrite the meta through `getStoryMeta(imports, providers, extra, shell)` (exists:
   `src/stories/utils/story-meta.ts`), shell per component kind: `'page'` for data/page-shell
   components (list, table, crud surfaces, page stories), `'component'` default, `'none'` for
   stories that ARE a shell (`imenu`, `menu`).
3. Repo-driven data via `import './setup'` + `stories/ram-seed.ts` (exists, volatile `ram`
   flavour); only story-specific providers go in the helper's `providers` argument.
4. Host component classes become inline `render` templates; `fn()` wires every output.
5. Storybook HMR recompiles; the user verifies the batch live on port 6006 before the next batch
   starts.

Batches (3 files each, simple → complex, families kept together):

- B1 button, card, container
- B2 label, logo, empty-state
- B3 error-message, text-area, input-field
- B4 password-field, select, multi-select
- B5 date-picker, time-picker, checkbox
- B6 radio, file-input, tooltip
- B7 flex, grid, layout
- B8 searchbar, pagination, dropdown
- B9 icon, spinner, lang-toggle
- B10 fieldset, header, not-found
- B11 cron-selector-field, filter, image
- B12 crud-field, crud-form, crud-wizard
- B13 renderer, table, loading
- B14 toast, modal, file-upload
- B15 dashboard-builder, dashboard.page, model.page
- B16 model-builder.page, login.page, shell
- B17 imenu, menu, theme-toggle

## Impact

- 49 story files rewritten in place; no component `.ts`/`.html`/`.scss` changes — component bugs
  surfaced by a migration become findings reported to the user, not drive-by fixes.
- `src/stories/utils/story-meta.ts` / `contants.ts` / `types.ts` and `.storybook/preview.ts` are
  frozen by this spec (recently settled with the user); a migration-discovered need to touch them
  stops the batch and goes back to the user.
- Stories the user may still be editing: `git status` is checked before each batch; files with
  uncommitted user edits outside this spec's scope postpone that file to a later batch.

## Relations

None - no stored-data shape change.

## Surface

None - nothing consumed outside; the Storybook story index keeps the same story names per file
(behavior-preservation criterion C-M5), so no external signature changes.

## Landing

None - no one-way door: every file rewrite is reversible in git, no new dependency (the RAM seed
and helper already exist), and no contract leaves the repository. The pattern the next stories
will copy already exists (`list.stories.ts`, `badge.stories.ts`) and is documented in the
`decaf-angular-storybook` skill — this spec applies it, it does not introduce it.

## Criteria

- C-M1: WHEN a story file is migrated THEN its Meta SHALL be built through `getStoryMeta` and the
  file SHALL NOT hand-roll `applicationConfig`/`moduleMetadata` decorators.
- C-M2: The migrated meta SHALL set `component` to the real lib component, and the file SHALL NOT
  declare host component classes; WHERE `<ng-content>` projection is required the file SHALL use
  an inline `render` template with no host class.
- C-M3: WHEN the component is data-driven THEN the file SHALL import `./setup` (volatile RAM seed)
  and SHALL NOT import `SessionRamAdapter` nor persist to `localStorage`.
- C-M4: WHEN the file needs engine wiring THEN only story-specific providers SHALL go in the
  helper's `providers` argument; the file SHALL NOT redeclare environment, i18n or the dynamic
  components registry.
- C-M5: The migrated file SHALL preserve the original story set (exported story names), gallery
  contents, in-canvas theme toggle in theme galleries, and edge cases.
- C-M6: WHEN a migrated canvas renders THEN it SHALL contain exactly one `ion-app` (helper shell
  or preview frame, never nested), and helper `'page'` shells SHALL mount inside
  `ion-content > ngx-decaf-container`.
- C-M7: Every i18n key the migrated file renders SHALL exist in `src/lib/i18n/data/*.json`.
- C-GATE: WHEN a batch of 3 files completes and compiles cleanly THEN the orchestrator SHALL pause
  and wait for the user's live verification before the next batch starts.
- C-FINAL: WHEN all 17 batches are done THEN `npm run storybook:build` SHALL exit 0.

## Observable

| Surface | Decision | Lands on |
| --- | --- | --- |
| Storybook canvases (user's 6006) | one `ion-app` per canvas; page habitat for data components | C-M6, GATE |
| Controls panel | args-driven inputs still controllable per story | C-M2 |
| Actions panel | outputs still logged via `fn()` | C-M5 |
| Dark palette | toolbar toggle everywhere; in-canvas toggle only in theme galleries | C-M5 |
| Story index | story names preserved per file | C-M5 |

## Out of scope

- New stories for uncovered inputs — recorded per file as a finding, done only after the migration
  wave completes.
- Fixing component bugs surfaced during migration — reported per the artifacts rule.
- Storybook/preview/helper mechanics changes — settled in this session, out of scope here.

## Assumptions

| Assumption | Default | Confirmed |
| --- | --- | --- |
| Implementer | this session's orchestrator-driven flow (question pending) | n |
| Batch grouping as listed above (families together, simple → complex) | yes | n |
| `imenu`/`menu` use shell `'none'`; page stories use `'page'` | yes | n |
| Story-name changes required by the pattern (e.g. renamed hosts) are reported per batch | yes | n |

Open questions: none — batching and gates were specified by the user; the implementer choice is
the single question of this run (see checks.md `## Handoff`).

Sources: user instruction 2026-09-29 (migrate 3-by-3 with verification gates);
`workdocs/ai/skills/decaf-angular-storybook/SKILL.md` + `references/meta-pattern.md`;
reference implementations `src/stories/list.stories.ts`, `src/stories/badge.stories.ts`.
