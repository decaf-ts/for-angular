# Report — entry component contract port, builders slice: dashboard

**Base commit:** eadbf97c54600d5c4243000e17d45b72ab2cb050
(branch `newForAngularMigrations`, 2026-12-16, clean checkout)

## Playbook: refactoring

Route: **spec** via `spec-lean`. Roadmap row 15
(`DcfBuilderDashboardComponent`, `ngx-decaf-builder-dashboard`) reaches the component contract
folder: the theme moves to the contract file name with its constants consolidated, the dead
`confirmOverlay` slot goes, the palette drag hook moves into the theme, and the spec proves every
slot and every union-keyed map key through the rendered DOM. No behaviour changes: the class strings
move byte for byte and the story surface stays as delivered.

The classification is the spec route by the program's own rules (series roadmap, sibling specs and
the task's delivery list: plan, checks, report, prompts, frontend prompt, evidence and contract
gate). The playbook is `refactoring` because the structure changes and the behaviour does not.

## Trace

Read in full before planning: the component class
(`src/builders/dashboard/builder-dashboard.component.ts`, 1159 lines), the template
(`builder-dashboard.component.html`, 300 lines), the stylesheet (11 lines), the theme module
(`builder-dashboard.theme.ts`, 364 lines), the types and utils modules, the spec (655 lines,
C1-C29), the folder README (147 lines), the story (`src/stories/builders/dashboard-builder.stories.ts`),
the entry barrel (`src/builders/public-api.ts`) and the demo-app consumers
(`src/app/models/BuilderDashboardModel.ts`, `src/app/models/ngx-providers.spec.ts`,
`src/app/AppRoutes.ts`). The theme slot usage was mapped slot by slot against the template and the
class: 33 declared slots, 32 rendered, `confirmOverlay` rendered nowhere.

## Pin

The characterization test is the component's own contract spec:

`npm run test:fast -- --include='**/builder-dashboard.component.spec.ts'`

29 tests, green at the base commit (recorded in `evidence/index.md`). It captures the palette, the
insertion pipeline, the auto-pack, the settings, the restore, the save, the delete flow, the
duplicate policy and the edit/view surface. It must stay green after every slice; the new theme
walk is added to it, never in place of an existing assertion.

## Target shape

- `src/builders/dashboard/theme.ts` (renamed from `builder-dashboard.theme.ts`, module
  `builders/dashboard/theme`): `IBuilderDashboardTheme` + `builderDashboardTheme`
  (`as const satisfies`), the five union types and the constants
  `BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS`, `DASHBOARD_GAP_MARGINS`, `DASHBOARD_CELL_HEIGHTS`,
  `PALETTE_DRAG_CLASS`, `PALETTE_DRAG_SELECTOR`. Slots: the 32 rendered ones plus the new
  `paletteDrag`; `confirmOverlay` removed (33 total).
- `src/builders/dashboard/builder-dashboard.component.ts`: imports the theme and the drag selector
  from `./theme`; the palette drag constants and the duplicated selector are gone from the class;
  every public member, input, output, model, signal and handler unchanged.
- `src/builders/dashboard/builder-dashboard.component.html`: the palette drag literal becomes
  `[class]="theme.paletteDrag"`; every other binding unchanged.
- `src/builders/dashboard/builder-dashboard.component.scss`: header names `theme.ts`; the `:host`
  rule unchanged.
- `src/builders/dashboard/builder-dashboard.component.spec.ts`: imports `./theme`; adds the
  every-slot DOM walk (all 33 slots across the edit canvas, the settings panel, a placed entry, an
  empty palette, the view surface and the DELETE operation), the gap-preset walk and the full
  density walk; keeps all 29 existing tests.
- `src/builders/dashboard/README.md`: Testing section names the scoped `test:fast` command.
- `src/builders/public-api.ts`: the theme export points at `./dashboard/theme`.

## Subtraction list

- The dead `confirmOverlay` slot (interface member at line 267, value at 355).
- The `PALETTE_DRAG_CLASS` / `PALETTE_DRAG_SELECTOR` constants in the component class (they move
  into `theme.ts`, and the "keep in sync with the template" comment dies with the literal).
- The stale `builder-dashboard.theme` module path everywhere (component imports, spec imports,
  entry barrel, stylesheet header).

## Decision

One obvious shape: the change is the program's fixed contract (rename to `theme.ts`, consolidate
the theme's types/constants, prove every slot). No fix proposals were written; the planner runs as
a subagent and the shape admits no second valid answer. Three sub-calls are flagged:

DECISION FLAGGED FOR REVIEW: remove the dead `confirmOverlay` slot vs keep it exempt from the DOM proof — the program's theme decision requires every declared slot proven through the component, and no template or class renders an overlay; keeping it leaves an unprovable slot in the public interface.
DECISION FLAGGED FOR REVIEW: add a `paletteDrag` theme slot bound with `[class]` and derive `PALETTE_DRAG_SELECTOR` from it vs keep the class literal in the template and the constants in the component class — the theme is the single class-map home and the sync comment is a known duplication smell; keeping both preserves today's files but leaves a component constant outside `theme.ts`.
DECISION FLAGGED FOR REVIEW: keep `builder-dashboard.types.ts` (`DashDocument`, `DashPlacement`, `DashPaletteEntry`) and `builder-dashboard.utils.ts` as separate modules vs fold them into `theme.ts` — they are the persisted composition consumers bind to and pure helpers, not theme configuration; folding them changes a delivered public shape with no program gap demanding it.

## Baseline gates

Measured at the planning tree, one at a time; full output in `evidence/index.md`.

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/builder-dashboard.component.spec.ts'` | 1 file, 29 tests passed; 4.05 s |
| `npm run test:app` | 75 files, 439 tests passed; 19.42 s |
| `rtk proxy npm run lint` | `All files pass linting.` |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed |
| `node .../check-roadmap.mjs` | `173 rows, 48 ported, 42 pending, 45 done, 1 in spec, 37 excluded`, exit 0 |
| `node .../check-builder-dashboard-contract.mjs` | `row 15 assigned to this spec`, exit 0 |
| `node .../check-builder-dashboard-contract.mjs --contract` | red by design (3 errors: stale theme module, missing `theme.ts`) |
| `validate_plan.py` / `validate_checks.py` | 0 errors, 0 warnings each, exit 0 |

## Complexity

**4** — one component folder, behaviour-preserving rename and constant consolidation, one spec to
extend with a 33-slot DOM walk; no shared code, no public behaviour change, no one-way door.

## Tokens

- planner: input 222360, output 69995, cache read 13142676, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 172341, output 27034, cache read 11733644, cache write 0, cost_usd not available (session-usage.py)

## Implementation (implementer, 2026-12-16)

Worktree `.claude/worktrees/entry-component-contract-port-builder-dashboard`, branch
`spec/entry-component-contract-port-builder-dashboard`, base `eadbf97c`. S1 `0b90d9c2`, S2 the
commit closing this report.

### Structure that changed

- `src/builders/dashboard/builder-dashboard.theme.ts` → `src/builders/dashboard/theme.ts` (git mv),
  module `builders/dashboard/theme`; every `@module`/`@memberOf` path updated.
- `theme.ts` gained `PALETTE_DRAG_CLASS` and `PALETTE_DRAG_SELECTOR` (selector derived from the
  class) and the `paletteDrag` slot; the dead `confirmOverlay` slot and value are gone. 33 slots.
- `builder-dashboard.component.ts` imports the theme and `PALETTE_DRAG_SELECTOR` from `./theme`;
  the two local drag constants and their "keep in sync with the template" comment are deleted.
  No public member, input, output, model, signal or handler changed.
- `builder-dashboard.component.html:205` binds `[class]="theme.paletteDrag"`; the literal exists
  only in `theme.ts`.
- `builder-dashboard.component.scss` header names `theme.ts`; `:host` rule unchanged.
- `builder-dashboard.component.spec.ts` imports `./theme`, and C23 pins the five position literals;
  new C30 (all 33 slots through the DOM in the state that gates each), C31 (empty palette via a
  `DcfDashboardCatalogService.palette` spy), C32 (gap presets: engine margin + summary), C33
  (density presets: engine cell height + summary). 33 tests total, all 29 behaviour tests kept and
  unweakened.
- `src/builders/dashboard/README.md` Testing section names the scoped `test:fast` command, lists
  C30–C33, and drops the stale "C14 known pre-existing failure" note (the suite is green).
- `src/builders/public-api.ts` exports the theme from `./dashboard/theme`.

### Pin and equivalence proof

- Pin before: `npm run test:fast -- --include='**/builder-dashboard.component.spec.ts'` — 1 file,
  29 tests passed, 3.98 s.
- Pin after: same command — 1 file, 33 tests passed, 5.18 s (29 pin tests + 4 theme-contract
  tests). App suite 75 files / 439 tests; lint, both typechecks, both contract-gate modes and the
  roadmap gate exit 0. Real output lines in `evidence/index.md`.
- Equivalence: class strings moved byte for byte; the only additions are the `paletteDrag` slot
  (same hook string the template already carried) and the theme file name; the only removal is the
  dead `confirmOverlay` slot. The contract gate exits 0 in `--contract` mode and fails on any
  slot that is declared but not rendered, which is the mechanical proof of the theme contract.
- No screenshot produced, stored or indexed (`POLICY.md`, 2026-12-16). Storybook was not opened;
  no visual claim is made.

### Simpler after the change

One class-map home: the palette drag hook literal and the selector that had to be kept in sync by
a comment are now a theme slot plus a derived constant; the dead `confirmOverlay` slot is gone.

### Deviations from the plan

- None. `builder-dashboard.types.ts`, `builder-dashboard.utils.ts`,
  `dashboard-catalog.service.ts`, the story, the demo app, i18n and the shared roadmap files are
  untouched.

### Flagged decisions

- The planner's three flagged decisions (remove `confirmOverlay`; add `paletteDrag` and derive the
  selector; keep the types/utils modules separate) were implemented as decided. No new flag: the
  empty-palette state is reached with a `vi.spyOn` on the injected catalog instance instead of
  `TestBed.overrideProvider`; both satisfy the planner's `palette: () => []` intent and the spy is
  restored in `finally`.

### Difficulties

- None blocking. `git add` on the pre-rename path fails after `git mv`; the rename was already
  staged, so S1 staged the remaining paths and the commit carried the rename.

### Changed files

`src/builders/dashboard/theme.ts` (new, renamed), `builder-dashboard.component.ts`,
`builder-dashboard.component.html`, `builder-dashboard.component.scss`,
`builder-dashboard.component.spec.ts`, `README.md`, `src/builders/public-api.ts`,
`workdocs/ai/specs/features/entry-component-contract-port-builder-dashboard/REPORT.md`,
`.../evidence/index.md`.

### Documented symbols

`theme.ts`: module JSDoc, `PALETTE_DRAG_CLASS`, `PALETTE_DRAG_SELECTOR`, `IBuilderDashboardTheme`
(`paletteDrag` added, `confirmOverlay` removed), `builderDashboardTheme`. Component: the import
block and the removed local constant docs. `.scss` header, README Testing section.

### Frontend report (prompt-frontend.md)

- Reference Map: target `src/builders/dashboard/builder-dashboard.component.ts:100-130`,
  `:116-118`, `:384-386`; theme `src/builders/dashboard/theme.ts:1-8`, `:117`, `:310`;
  template binding precedent `builder-dashboard.component.html:1` and `:246-247`; slot proof
  `builder-dashboard.component.spec.ts:93-102` (helper) and `:639` (C29); analog
  `src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts:198-223`.
  Kit primitives: `ngx-decaf-button`, `ngx-decaf-icon`, `ngx-decaf-select`,
  `ngx-decaf-checkbox`, `ngx-decaf-renderer`, `ngx-decaf-tooltip` — all already composed, none
  changed. Tokens: the existing palette utilities with dark pairs; no class string changed.
  Rules applied: component skill (theme.ts contract), testing skill (slot proof through the DOM),
  styling skill (palette only), storybook skill (story untouched, already compliant).
  Gaps: none.
- Deviations from the analog: none.
- Quality checklist: decoration — not applicable, no visual change (verified by the unchanged
  class strings); states — existing empty palette, delete confirmation, disabled entries kept
  `verified`; accessibility — existing aria wiring untouched (no change to markup semantics,
  `verified` by the unchanged tests).
- Visual verification: not required — no rendered screen changes (`POLICY.md`, 2026-12-16);
  Storybook not opened, no visual claim.
- Kit findings: none.
