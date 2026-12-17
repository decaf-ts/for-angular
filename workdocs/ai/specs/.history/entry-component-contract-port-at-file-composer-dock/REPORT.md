# Report — entry component contract port, files slice: at-file composer and dock

**Base commit:** dee91418f5c6e20bacaaaa587503e409ababd522
(branch `newForAngularMigrations`, 2026-12-16; the checkout carries sibling lanes' uncommitted
`roadmap.md`/`evidence/inventory.tsv` edits, which this delivery never touches)

## Playbook: feature

Route: **spec** via `spec-lean`. The task already has a spec (the `entry-component-contract-port`
program) and the orchestrator assigned roadmap rows 123 (`AtFileComposerComponent`,
`ngx-decaf-at-file-composer`) and 124 (`AtFileDockComponent`, `ngx-decaf-at-file-dock`) to this lane
as two slices of one spec. Both `files` components reach the repository component contract: a
`theme.ts` with palette-only slot classes (their legacy hook classes preserved), `@Dynamic()`,
`IDecafComponent`, the `NgxMediaService` dark-palette reaction, a component README, the composer's
missing dark story and output spies plus a story spec, and the dock story's dark decorator moved to
the shared `enterDarkMode()`.

The playbook is `feature`, not `refactoring`: the change adds contract behaviour (the
`IDecafComponent` inputs, `@Dynamic()` registration, the dark-palette reaction) and two new spec
families, not only a structural move. The classification is the spec route by the program's own
rules; the spec folder is
`workdocs/ai/specs/features/entry-component-contract-port-at-file-composer-dock/`.

## Trace

Read in full before planning: the dock class (61 lines), template (29), stylesheet (48), spec (90
lines / 5 tests), story (84) and story spec (34 / 3 tests); the composer class (262 lines), template
(56), stylesheet (27), spec (324 lines / 14 tests) and story (57 lines, no dark, no `fn()`); the
entry barrel `src/files/index.ts` and `public-api.ts`; `src/files/types.ts`, `locales.ts`,
`utils.ts` and `services/AtFileService.ts` (to confirm the components' data flow is untouched); the
picker component (read-only consumer relationship); the delivered contract analogs
`src/harness-ui/workspaces/harness-file-preview/` (component + spec) and
`src/harness-ui/providers/harness-provider-manager/` (theme + template); the story helpers
`src/stories/utils/dark-mode.ts` and `story-meta.ts`; `IDecafComponent` in
`src/lib/shared/interfaces.ts`; the program's `POLICY.md` and `check-roadmap.mjs`; the previously
delivered two-row spec
`workdocs/ai/specs/.history/entry-component-contract-port-scoped-credentials-integrations/`.
No `src/app` file imports the `files` entry (grep over `src/app` returns none), so the app run is
not a gate for this delivery.

## Decision

One obvious shape; the fix-proposals step is skipped. The component contract fixes every decision
here (theme file name and slot shape, `IDecafComponent` members, the media-service effect, the story
dark entry), and the delivered slices in the history folder provide the exact pattern
(`harness-file-preview`, `harness-provider-manager`, `scoped-credentials-integrations`). The
residual choices (keep the legacy hook classes inside the slots, drop the mermaid colour init line,
switch to `styleUrl`, wire the composer outputs with `fn()`) are recorded as Assumptions in
`plan.md` with their precedents; none admits a competing defensible shape worth an option set.

## Throughput

- **Blocking first steps:** S1 (`AtFileDockComponent`) must land before S2: the composer template
  renders `<ngx-decaf-at-file-dock>` and the composer spec selects the dock's hook classes, so the
  dock's rendered DOM contract is the dependency.
- **Independent workstreams:** n/a - one implementer; the two slices are sequential commits, and the
  four affected spec files run together in ONE `test:fast` call (one builder boot).
- **Shared mutable state:** none on disk between the two folders; the only coupling is the read-only
  import of `AtFileDockComponent` in the composer template, which is why the slices are ordered
  instead of parallel.
- **Smallest safe decomposition:** one implementer, two commits (S1 dock, S2 composer), because the
  pattern is the same in both folders and splitting it across agents would duplicate the analog
  reading and the gate runs.

## Baseline gates (real output, planning tree at the base commit)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped files run | `npm run test:fast -- --include='**/files/**/*.spec.ts'` | 8 spec files, 78 tests passed, 4.03s | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded` | 0 |
| Contract gate, default | `node .../check-at-file-composer-dock-contract.mjs` | `rows 123,124 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | 52 errors - red before implementation by design | 1 |
| Plan validator | `validate_plan.py <feature> --root .` | `0 error(s), 0 warning(s)` | 0 |
| Checks validator | `validate_checks.py <feature> --root . --execute` | `0 error(s), 0 warning(s)`, Build line green | 0 |

The baseline scoped run covers the whole `files` area (the two rows' specs plus the picker and
settings siblings and the three existing story specs); this delivery's own gates narrow to the four
spec files it changes. Full evidence: `evidence/index.md`.

## Stories for the owner

Both stories stay in `src/stories/files/` (the `<package>` folder for the `files` entry), with the
closing `Dark mode` entry required by the storybook contract:

| Component | Story file | Storybook title | Story ids |
| --- | --- | --- | --- |
| `AtFileDockComponent` (`ngx-decaf-at-file-dock`) | `src/stories/files/at-file-dock.stories.ts` | `Libraries/Files/At File Dock` | `libraries-files-at-file-dock--default`, `--disabled`, `--no-mentions`, `--dark-mode` |
| `AtFileComposerComponent` (`ngx-decaf-at-file-composer`) | `src/stories/files/at-file-composer.stories.ts` | `Libraries/Files/At File Composer` | `libraries-files-at-file-composer--default`, `--running`, `--disabled`, `--backend-unavailable`, `--settings-panel`, `--dark-mode` (new) |

The composer's `Dark mode` story is the row-123 gap; the dock's dark story exists and only switches
its decorator to `enterDarkMode()`. No screenshot is produced (POLICY 2026-12-16); a Storybook
dev-server visit may be noted as prose by the implementer/reviewer.

## Files to change

15 product/story files (8 non-test, non-doc), plus this spec's `REPORT.md` and `evidence/index.md`:

- `src/files/components/at-file-dock/theme.ts` (new)
- `src/files/components/at-file-dock/at-file-dock.component.ts`
- `src/files/components/at-file-dock/at-file-dock.component.html`
- `src/files/components/at-file-dock/at-file-dock.component.scss`
- `src/files/components/at-file-dock/at-file-dock.component.spec.ts`
- `src/files/components/at-file-dock/README.md` (new)
- `src/stories/files/at-file-dock.stories.ts`
- `src/files/components/at-file-composer/theme.ts` (new)
- `src/files/components/at-file-composer/at-file-composer.component.ts`
- `src/files/components/at-file-composer/at-file-composer.component.html`
- `src/files/components/at-file-composer/at-file-composer.component.scss`
- `src/files/components/at-file-composer/at-file-composer.component.spec.ts`
- `src/files/components/at-file-composer/README.md` (new)
- `src/stories/files/at-file-composer.stories.ts`
- `src/stories/files/at-file-composer.stories.spec.ts` (new)

Untouched by design: the picker and settings folders (rows 125-126), the entry's shared modules
(`types.ts`, `utils.ts`, `locales.ts`, `services/`), the barrel files (paths unchanged), and the
shared `roadmap.md`/`evidence/inventory.tsv`.

## Roadmap deltas for the orchestrator

This run never edits `roadmap.md` or `evidence/inventory.tsv`. The state the orchestrator must fold:

- Rows 123 and 124: already recorded as `in spec entry-component-contract-port-at-file-composer-dock`
  in the checkout's working tree. At close, after the delivery lands, set both to
  `done <commit sha>` (S2's commit) in `roadmap.md` (status column) and `evidence/inventory.tsv`
  (status column), and replace their gap notes with the resolved summary: `theme.ts, README,
  @Dynamic(), IDecafComponent/base, dark palette and dark story green` (row 123) and `theme.ts,
  README, @Dynamic(), IDecafComponent/base and dark palette green` (row 124).
- Row 125 (`AtFilePickerComponent`, `ngx-decaf-at-file-picker`) stays `pending`; row 126
  (`AtFileSettingsComponent`) stays `pending`. Neither is part of this spec.
- The program gate `check-at-file-composer-dock-contract.mjs` accepts rows 123/124 as `pending` or
  as the assignment, so it stays green in a clean worktree born from the base commit; the fold above
  is the orchestrator's, not the gate's.
- Findings outside the task's scope found during planning: none.

## Complexity

**4 / 10** — two small presentational components (61 and 262 lines), 15 files but 8 non-test/docs,
no data-shape change, and the whole pattern is already delivered twice in the sibling history
folders; the only cross-file dependency is the composer template's read-only import of the dock,
handled by ordering the slices.

## Implementation

### Reference Map (files opened in this run, `file:line`)

- **Target dock**: `src/files/components/at-file-dock/at-file-dock.component.ts:26-33` (selector,
  template pair), `.html:1-29` (root, rows, buttons), `.scss:5-48` (the moved rules),
  `.spec.ts:30-89` (the five behaviour tests), `src/stories/files/at-file-dock.stories.ts:66-76`
  (the hand-rolled dark decorator).
- **Target composer**: `src/files/components/at-file-composer/at-file-composer.component.ts:35-63`
  (selector, inputs, outputs), `:113-135` (`@mermaid` block), `.html:1-56`, `.scss:5-27`,
  `.spec.ts:112-323` (the fourteen behaviour tests), `src/stories/files/at-file-composer.stories.ts:15-57`.
- **Analog (contract wiring)**: `src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.ts:346-391`
  (`@Dynamic()`, `implements IDecafComponent`, `theme`, host/media injects, `className`/`uid`/
  `locale`/`refreshing`/`enableDarkMode`, `elementClass`, media effect inside `untracked`); its
  spec `:69-82` (`NgxMediaService` stub) and `:299-307` (dark on/off test).
- **Analog (slot shape + root binding)**: `src/harness-ui/providers/harness-provider-manager/theme.ts:129-158`
  (hook class riding Tailwind utilities with `dark:` pairs), `harness-provider-manager.component.html:1`
  (`[class]="elementClass()"`), `:5` (`[class]="theme.header"`).
- **Kit/tokens**: `src/lib/shared/interfaces.ts:194-228` (`IDecafComponent`); the global
  `decaf-angular-styling` pairs (surface `bg-white dark:bg-white/[0.03]`, border
  `border-gray-200 dark:border-gray-700`, strong text `text-gray-900 dark:text-white`, error
  `text-error-600 dark:text-error-400`) and the outline focus pattern for outline-only controls.
- **Story helpers**: `src/stories/utils/dark-mode.ts:31-73` (`darkModeTemplate`, `enterDarkMode`),
  `src/stories/utils/story-meta.ts:36-60` (`getStoryMeta`).
- **README reference**: `src/builders/dashboard/README.md:1-80`.

### S1 - `AtFileDockComponent` (commit `e7f8bfd9`)

- New `theme.ts` (`IAtFileDockTheme`, `atFileDockTheme`, four slots: `root`, `row`, `path`,
  `remove`) keeping every legacy hook class inside the slot string and translating the `.scss`
  rules into palette utilities (`flex flex-wrap gap-[0.35rem]`, pill
  `rounded-full border border-gray-200 bg-white dark:border-gray-700 dark:bg-white/[0.03]`,
  truncating `max-w-72 text-ellipsis whitespace-nowrap text-gray-900 dark:text-white`,
  `text-error-600 dark:text-error-400`, outline focus indicators kept on both buttons).
- Component converted to `styleUrl`, `@Dynamic()`, `implements IDecafComponent`, the six contract
  members (`uid` prefixed `dcf-at-file-dock-`) and the `NgxMediaService` effect toggling
  `AngularEngineKeys.DARK_PALETTE_CLASS` inside `untracked`. No `ChangeDetectionStrategy`.
- Template binds `[class]="elementClass()"` / `theme.row` / `theme.path` / `theme.remove` and keeps
  `role="group"`, the translated `aria-label`, `data-at-file-dock` and `data-at-file-row`.
  `.scss` reduced to `:host { display: block }`.
- Spec: `NgxMediaService` stub, `expectSlotRendered` walk over all four slots, empty-state check,
  `IDecafComponent` surface (signals, `uid` prefix, `elementClass` joining caller classes) and the
  dark on/off test; the five original tests unchanged. 9 tests green.
- New README (What it is, Consumer API, DOM and selector contract, behavior contracts, Gotchas,
  Testing). Dock story's dark decorator replaced by `enterDarkMode()`; story spec unchanged and
  green.

### S2 - `AtFileComposerComponent` (this delivery's second commit, `Status: in review`)

- New `theme.ts` (`IAtFileComposerTheme`, `atFileComposerTheme`, four slots: `root`, `surface`,
  `picker`, `error`) with the legacy hooks preserved and the `.scss` translated (`flex flex-col
  gap-[0.15rem]`, `relative`, `absolute bottom-[calc(100%+0.35rem)] left-0 right-0 z-20`,
  `text-error-600 dark:text-error-400 text-[0.72rem]`).
- Component converted to `styleUrl`, `@Dynamic()`, `implements IDecafComponent, OnInit`, the six
  contract members (`uid` prefixed `dcf-at-file-composer-`) and the same media effect; the
  `%%{init: ... themeVariables ...}%%` line removed from the `@mermaid` block, the `sequenceDiagram`
  content kept. Every input, output, signal, computed and method body untouched.
- Template binds `[class]="elementClass()"` (keeping `(paste)="onPaste($event)"`) plus
  `theme.surface`, `theme.picker`, `theme.error`; children and `role="alert"` kept. `.scss`
  reduced to `:host`.
- Spec: `NgxMediaService` stub (also in the two re-configured error-branch suites),
  `expectSlotRendered` for root/surface on mount, picker with an active `@` query and error with a
  failing `GET /files/settings`; `IDecafComponent` surface and dark on/off tests; the fourteen
  original tests unchanged. 19 tests green.
- New README (What it is, Consumer API, behavior contracts, DOM and selector contract, Gotchas,
  Testing).
- Composer story: five `fn()` output spies in the meta args, closing `Dark mode` story through
  `enterDarkMode()` + `darkModeTemplate(..., { frame: false })` (the composer paints its own
  surface, so a framed card would double-frame it), plus the new `at-file-composer.stories.spec.ts`
  (meta, every story, the spies, the dark entry). `npm run storybook:build` green.

## Data shape

None - no stored or fetched shape changed. The composer keeps issuing `GET /files/settings` and
`GET /files/search` through `AtFileService`; the dock still renders only the caller-supplied draft
and index. The change moves class strings from `.scss` into the two `theme.ts` files and adds the
`IDecafComponent` members.

## Gates (real output at HEAD)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped run | `npm run test:fast -- --include='**/at-file-dock.component.spec.ts' --include='**/at-file-composer.component.spec.ts' --include='**/at-file-dock.stories.spec.ts' --include='**/at-file-composer.stories.spec.ts'` | 4 spec files, 34 tests passed (dock 9, composer 19, dock story 3, composer story 3), 3.87s | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Contract gate, default | `node .../check-at-file-composer-dock-contract.mjs` | `rows 123,124 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `rows 123,124 reserved for this spec, contract green` | 0 |
| Program roadmap gate | `node .../entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded` | 0 |
| Storybook build | `npm run storybook:build` | `Storybook build completed successfully`, Vite built in 27.91s | 0 |

## Deviations from the plan

- None on behaviour or API. Two implementation notes: the composer class implements
  `IDecafComponent, OnInit` in that order (the contract gate matches the literal
  `implements IDecafComponent`); the composer dark story uses `darkModeTemplate(..., { frame: false })`
  because the component paints its own surface (storybook skill: no double frame).

## Flagged decisions

- **DECISION FLAGGED FOR REVIEW: composer `Dark mode` story frame** - `frame: false`
  (full-bleed, one card) vs the framed card the dock story uses. Reason: the composer wraps the
  chat composer, which paints its own surface; the storybook skill forbids a second card around a
  component with its own surface/border/radius. The dock story keeps its framed layout (unchanged
  by this spec, only its dark decorator moved to `enterDarkMode()`).

## Quality checklist (frontend)

- Decoration: no reflex decoration, no new component, no new colour, palette utilities only - verified (contract gate scans off-palette literals, contract green).
- States: dock empty/disabled/no-mentions and composer loading/truncated/disabled/error - verified (existing tests unchanged, green).
- Accessibility: `role="group"` + translated name, per-row remove label, path `title`, `role="alert"`, outline focus indicators on both dock buttons - verified (spec assertions + unchanged tests).
- Visual verification: prose - Storybook dev server check of `Libraries/Files/At File Dock` and `Libraries/Files/At File Composer` in light and dark is left to the reviewer/owner checklist; `npm run storybook:build` is green (POLICY 2026-12-16, no screenshot).
- Kit findings worth a ticket: none.

## Tokens

- planner: input 185203, output 83069, cache read 14997661, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 115612, output 29881, cache read 7807625, cache write 0, cost_usd not available (session-usage.py)
