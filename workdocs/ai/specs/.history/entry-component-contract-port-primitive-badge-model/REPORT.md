# Report — entry component contract port, primitives slice: badge and model

**Base commit:** dee91418f5c6e20bacaaaa587503e409ababd522
(branch `newForAngularMigrations`, 2026-12-16; the shared `roadmap.md` and `evidence/inventory.tsv`
carry the sibling lanes' assignments in the planning tree)

## Playbook: refactoring

Route: **spec** via `spec-lean`. Roadmap rows 95 (`PrimitiveBadgeComponent`,
`ngx-decaf-primitive-badge`) and 96 (`PrimitiveModelComponent`, `ngx-decaf-primitive-model`) reach
the component contract folder with the six artifacts, `theme.ts` as palette-only Tailwind class
maps, the signals API, `IDecafComponent`, `@Dynamic()` and a spec that proves every theme slot
through the rendered DOM. No behaviour change: same selectors, same input names and defaults, the
projection functions byte-identical, the story untouched.

The classification is the spec route by the program's own rules (series roadmap, sibling specs and
the task's delivery list: plan, checks, report, prompts, frontend prompt, evidence and contract
gate), and `BUG-*.md`/`TICKET-*.md` routing is forbidden while the program has pending rows. The
playbook is `refactoring` because the structure changes and the behaviour does not.

## Trace

Read in full before planning: both components
(`src/primitives/primitive-badge.component.ts`, 97 lines; `src/primitives/primitive-model.component.ts`,
135 lines), the existing model spec (51 lines, 2 tests), the entry's shared modules
(`src/primitives/types.ts`, `src/primitives/field-projection.ts`), the sibling primitives the model
composes (`primitive-text.component.ts`, `primitive-stack.component.ts`,
`primitive-surface.component.ts`), the entry barrel `src/primitives/public-api.ts` and the entry
README, the story `src/stories/primitives/primitives.stories.ts` (141 lines), the parent roadmap and
inventory rows 94-100, the program policy, and the contract analogs
(`src/harness-ui/workspaces/harness-file-preview/` and its theme/spec,
`src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts:31-37`,
`src/lib/components/badge/theme.ts`). Importers were mapped by grep: the only importer of
`@decaf-ts/for-angular/primitives` is the story; no `src/app` file imports the entry.

## Pin

The characterization tests are the model's own spec plus the badge's absence:

`npm run test:fast -- --include='**/primitive-model.component.spec.ts'`

2 tests, green at the base commit (recorded in `evidence/index.md`): the English empty-state fallback
without a translate service and the translated label through the service. Both must stay green and
unweakened after every slice; the new projection and theme tests are added beside them. The badge
has no pin to keep; its new spec is the proof.

## Target shape

- `src/primitives/primitive-badge/`: `primitive-badge.component.ts` (signals, `@Dynamic()`,
  `IDecafComponent`, media wiring, `templateUrl`/`styleUrl`), `primitive-badge.component.html`,
  `primitive-badge.component.scss` (`:host` only), `theme.ts` (`IPrimitiveBadgeTheme` +
  `primitiveBadgeTheme`, slots `root`/`label`/`tone` over `PrimitiveTone`),
  `primitive-badge.component.spec.ts`, `README.md`.
- `src/primitives/primitive-model/`: the same six artifacts; `theme.ts` slots `root`/`divider`;
  `model` required, `title`/`subtitle`/`tone` signals; `fields`/`heading`/`emptyLabel` derived with
  `computed()`; the divider/badge/text switch and the empty-state branch preserved.
- `src/primitives/public-api.ts`: two export lines repointed; same exported symbols.
- Untouched: `types.ts`, `field-projection.ts`, the flat text/stack/surface components, the entry
  README, the story, the catalogs, the shared roadmap files.

## Subtraction list

- The two inline `template` and `styles` blocks (badge 24-77; model 33-67).
- The `@Input` decorators (badge 84/90/96; model 74-92) and the model's `ngOnChanges` handler (114).
- The off-palette hex and the `--dcf-badge-*`/`--dcf-surface-*` custom-property fallbacks in the
  two components' styles.
- The two flat component files and the flat model spec, after their move.

## Decision

One shape is fixed by the component skill, the styling decision of 2026-12-16 and the program
roadmap; no fix proposals were needed. Four sub-calls are flagged:

DECISION FLAGGED FOR REVIEW: convert both components from `@Input`/`ngOnChanges` to `input()`/`computed()` vs keep the decorators — the component skill bans `@Input` and `ngOnChanges`, the port rewrites both files anyway, and the delivered port shape (`harness-file-preview`) uses signals with the same input names and defaults.
DECISION FLAGGED FOR REVIEW: rebuild the inline CSS as palette Tailwind utilities with `dark:` pairs and drop the `--dcf-badge-*`/`--dcf-surface-*` custom-property API vs keep the variables and only replace the hex fallbacks — the styling decision makes utilities the vocabulary and the off-palette hex gap must close; no consumer outside the story imports the entry, so the custom-property API has no external user.
DECISION FLAGGED FOR REVIEW: keep the optional `TranslateService` lookup with the English `No UI properties` fallback and its two tests vs switch to `DcfTranslatePipe` with catalog keys — the key `primitives.noUiProperties` is absent from `src/lib/i18n/data/en.json` and `pt.json`, so the pipe would render the raw key; adding the catalogs is an i18n gap outside this row's contract.
DECISION FLAGGED FOR REVIEW: two rows in one spec (and one worktree) vs one row per spec — the dispatch page prefers the second row only when no file is shared, and the orchestrator bound both rows to this lane explicitly; the shared files are the entry barrel and the story, not a component file, so the two slices are sequenced S1 badge and S2 model.

## Story list (owner check)

| Component | Story file | Story title and id to open |
| --- | --- | --- |
| `PrimitiveBadgeComponent` (`ngx-decaf-primitive-badge`) | `src/stories/primitives/primitives.stories.ts` | `Libraries/Primitives/Model` → `Badge tones` (`libraries-primitives-model--badge-tones`), `Dark mode` (`libraries-primitives-model--dark-mode`) |
| `PrimitiveModelComponent` (`ngx-decaf-primitive-model`) | `src/stories/primitives/primitives.stories.ts` | `Libraries/Primitives/Model` → `Default` (`libraries-primitives-model--default`), `Empty` (`libraries-primitives-model--empty`), `Dark mode` (`libraries-primitives-model--dark-mode`) |

The story file is expected to stay untouched; both components are exercised under the shared
`Libraries/Primitives/Model` title, and the badge has no separate meta title of its own.

## Baseline gates

Measured at the planning tree, one at a time; full output in `evidence/index.md`.

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/primitive-model.component.spec.ts'` | 1 file, 2 tests passed; 739 ms |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed |
| `rtk proxy npm run lint` | `All files pass linting.` |
| `node .../check-roadmap.mjs` | `173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0 |
| `node .../check-primitive-badge-model-contract.mjs` | `rows 95-96 assigned to this spec`, exit 0 |
| `node .../check-primitive-badge-model-contract.mjs --contract` | red by design (19 errors: flat files present, folders missing, barrel on flat paths) |
| `validate_plan.py` / `validate_checks.py` | 0 errors, 0 warnings each, exit 0 |

## Complexity

**4** — two small presentational components, two folders, a behaviour-preserving move plus a
palette rebuild, one new spec and one extended spec, no shared code, no public behaviour change, no
one-way door.

## Implementation (implementer, 2026-12-16)

Worktree `.claude/worktrees/eccp-wave2`, branch `spec/entry-component-contract-port-program`.
Commits: `098955c` (S1 badge) and the closing S2 commit of this report. Two slices landed as
planned; no plan criterion was dropped.

### Structure that changed

- `src/primitives/primitive-badge/` (new): `primitive-badge.component.ts` (signals, `@Dynamic()`,
  `IDecafComponent`, media-service effect, `templateUrl`/`styleUrl`, OnPush), `.component.html`,
  `.component.scss` (`:host` only), `theme.ts` (`IPrimitiveBadgeTheme` +
  `primitiveBadgeTheme` = `root`/`label`/`tone` over `PrimitiveTone`, palette utilities with
  `dark:` pairs, shipped hooks kept inside the slots), `.component.spec.ts` (6 tests),
  `README.md`. The flat `src/primitives/primitive-badge.component.ts` is deleted.
- `src/primitives/primitive-model/` (new): the same six artifacts. `theme.ts` =
  `IPrimitiveModelTheme` + `primitiveModelTheme` (`root`, `divider`); signals `model` (required),
  `title`/`subtitle` optional, `tone` default `neutral`; `fields`, `heading`, `emptyLabel` are
  `computed()` (no `ngOnChanges`); the divider/badge/text switch and the `@empty` branch are kept;
  spec keeps the two pin tests and adds 9 (11 total), README added. The flat
  `primitive-model.component.ts` and `.component.spec.ts` are deleted.
- `src/primitives/public-api.ts`: both export lines repointed to the folder modules; exported
  symbols, selectors and input names/defaults unchanged.
- Untouched, as planned: `types.ts`, `field-projection.ts`, the flat text/stack/surface
  components, the entry README, the story, the shared roadmap files.

What got simpler: inline CSS, the off-palette hex and the `--dcf-*` fallbacks are gone (palette
utilities with `dark:` pairs); `@Input`/`ngOnChanges` state derivation became `input()`/`computed()`;
each component now has one external template and one stylesheet rule (`:host`).

### Pin and equivalence proof

- Pin command: `npm run test:fast -- --include='**/primitive-model.component.spec.ts'`; at the
  base `✓ src/primitives/primitive-model.component.spec.ts (2 tests) 47ms`, `Tests 2 passed (2)`.
- The two empty-state tests are byte-identical between
  `HEAD:src/primitives/primitive-model.component.spec.ts` and the moved spec: `diff` of each
  `it(...)` block prints `IDENTICAL` for both. They stayed green in every run.
- Projection equivalence: `field-projection.ts` is byte-identical (contract gate C10 plus the
  untouched-file rule); the new projection tests pin declaration order, the numeric `order`
  refinement, the humanized label, badge/divider/text kinds and the `@hideOn(OperationKeys.CREATE)`
  drop.

### Gates at the delivery HEAD

One heavy job at a time; real output recorded in `evidence/index.md`.

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/primitive-badge.component.spec.ts' --include='**/primitive-model.component.spec.ts'` | `Test Files 2 passed (2)` · `Tests 17 passed (17)` (badge 6, model 11) |
| `rtk proxy npm run lint` | `All files pass linting.` |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics |
| `node .../check-primitive-badge-model-contract.mjs` | `rows 95-96 assigned to this spec`, exit 0 |
| `node .../check-primitive-badge-model-contract.mjs --contract` | `rows 95-96 assigned to this spec, contract green`, exit 0 |
| `node .../check-roadmap.mjs` | `173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0 |

### Deviations from the plan

- The model template now passes `tone` to `ngx-decaf-primitive-surface` (`[tone]="tone()"`), as
  AC8 and the work order require. The flat template did not pass it, so a non-default `tone`
  input now reaches the surface where before it was ignored — a superset of the previous behavior,
  required by the criterion, not a consumer break.
- The humanized-label proof uses a `@uiprop()`-decorated fixture property instead of
  `@uielement('text')`: `@uielement` writes `name` = property name into its props, and the frozen
  `labelOf` prefers `label`/`name`/`title` before humanizing, so the humanize branch is reachable
  only through a property with no label/name decoration. No projection code changed.
- The heading fallback test asserts `/^Plain Heading Model\d*$/` because the bundler renames the
  fixture class (`PlainHeadingModel2`), per the repository's own warning against asserting raw
  class names; the humanize behavior is what is asserted.

### Difficulties

- All four lanes share one worktree. Mid-run, the charts lane's in-progress files broke the test
  builder's global compile (unresolved `apex-chart.component` and binding errors), so the scoped
  run and one probe had to be retried until the tree compiled; final gate outputs above are from a
  clean compile. `src/charts/**` and `src/files/**` were never edited by this lane.
- Proof technique: the first label probe was compiled into a temporary `probe.spec.ts` that threw
  its JSON (the Angular runner swallows `console.log`); the file was deleted after use.

### DECISION FLAGGED FOR REVIEW

DECISION FLAGGED FOR REVIEW: the S1 commit also updates the still-flat model component's one
badge import (`./primitive-badge.component` → `./primitive-badge/primitive-badge.component`) vs
leaving it and moving both components in one commit — the flat file it imported is deleted in S1,
so the pin (file-pipeline: the model renders the badge) would not compile between slices; the
file is already scheduled for its move in S2, so this is a one-line path update, not an API change.

### Frontend checklist (POLICY 2026-12-16: prose only, no screenshots)

| Item | Status |
| --- | --- |
| Badge with label and without label | verified — label gate test asserts absent/empty/rendered |
| Every badge tone | verified — six-tone DOM walk reading `primitiveBadgeTheme` |
| Model with fields, divider and empty state | verified — projection/kinds/empty-state tests |
| Dark palette for both | verified — media-service toggle tests (class flips on, off with `enableDarkMode=false`) |
| Anti-slop (pill, uppercase label, tone fills, divider preserved) | verified by contract (slot classes carry them; no gradient/glow/emoji added) |
| Accessibility (presentational, no interactive control, muted pairing `text-gray-500 dark:text-gray-400`) | verified in the theme class strings; nothing interactive added |
| Storybook visual walk | not checked — story intentionally untouched; no server started |

### Story list (owner check)

| Component | Story file | Story title and id |
| --- | --- | --- |
| `PrimitiveBadgeComponent` (`ngx-decaf-primitive-badge`) | `src/stories/primitives/primitives.stories.ts` | `Libraries/Primitives/Model` → `Badge tones` (`libraries-primitives-model--badge-tones`), `Dark mode` (`libraries-primitives-model--dark-mode`) |
| `PrimitiveModelComponent` (`ngx-decaf-primitive-model`) | `src/stories/primitives/primitives.stories.ts` | `Libraries/Primitives/Model` → `Default` (`libraries-primitives-model--default`), `Empty` (`libraries-primitives-model--empty`), `Dark mode` (`libraries-primitives-model--dark-mode`) |

## Tokens

- planner: input 156484, output 68494, cache read 9206500, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 116768, output 39346, cache read 9035256, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 99528, output 27897, cache read 4385624, cache write 0, cost_usd not available (session-usage.py)
