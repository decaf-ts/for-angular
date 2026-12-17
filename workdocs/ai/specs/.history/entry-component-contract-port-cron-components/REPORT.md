# REPORT — entry component contract port, cron builder and cron selector field

**Base commit:** c7868d45 (branch `spec/wave5`, 2026-12-17; the working tree also carries the
orchestrator's rows 154/159 assignment edits in `roadmap.md` and `evidence/inventory.tsv`,
preserved unchanged by this planning run)

## Playbook

`feature` (`spec-fast` spec route). The task already carries an assigned spec folder and the
program's `POLICY.md`; the planner wrote `plan.md` and `checks.md` in the spec-lean schema, the
mechanical contract gate, the two dispatch prompts and the frontend complement, and recorded the
scoped baseline gates. Two slices, one per roadmap row, sequential: S1 `DcfCronBuilderComponent`
(row 154), S2 `DcfCronSelectorFieldComponent` (row 159).

## Lane and scope

Lane 3 of four parallel lanes in this wave. The lane owns the `cron` entry only:
`src/cron/components/cron-builder/**`, `src/cron/components/cron-selector-field/**`, the stories
under `src/stories/cron/`, and this spec folder. Lanes 1 (charts), 2 (agent) and 4
(`code-editor`+`math`) own their entries; this delivery never edits them, and both prompt files
state that rule. `src/cron/public-api.ts`, `src/cron/README.md`, `src/cron/ng-package.json`,
`package.json` and `tests/package/bundle-isolation.spec.ts` stay untouched: the `cronstrue`
optional-peer contract is kept, not relaxed. `roadmap.md` and `evidence/inventory.tsv` are not
edited; rows 154/159 already read `in spec entry-component-contract-port-cron-components` and the
orchestrator folds status at close.

## Decision

- **Route:** spec, `spec-fast`. The task has an assigned spec folder, a program policy and a
  mechanical gate convention; no `BUG-*.md`/`TICKET-*.md` is created (owner rule: stay on the spec
  program; the single allowed exception, a dependency that must become a peer, does not apply).
- **Shape:** the contract pattern of the delivered `terminal-surface`/`at-file-dock` ports, applied
  to what each row actually lacks. The builder already has the theme, template, `@Dynamic()` and
  the dark effect; it gains the declaration (`implements IDecafComponent`), the `locale`/`refreshing`
  models, the five-section README, three missing theme walks, the naming-contract/dark proofs and
  the canonical story plus story spec. The selector already extends `DcfCrudFieldComponent` with
  every member inherited; it gains the explicit declaration, the root `elementClass` join, the
  naming-contract proof, the canonical story (incl. the `alwaysOpen` → `AlwaysOpen` rename) and the
  story spec, with its UX frozen.
- **Pending selector decision honored:** `workdocs/ai/project/instructions.md` (Upstream merge row,
  2026-11-11) still says the fate of the upstream `ngx-decaf-cron-selector` is pending the owner's
  check; the memory page `gotchas/cron-selector-field-nao-substitui-cron-selector.md` repeats it.
  Row 159 is the selector-field adapter (a different, existing component), so this spec plans its
  contract work only and changes no selector UX.
- **One obvious shape, no proposals subagent:** the program fixes the artifact set and the delivered
  reference fixes the pattern; the only fork (the selector's contract surface) is settled by the
  base class and the row gap. So the planner wrote no `PROPOSALS.md` and started no subagent.
- **Kept on purpose:** both `ChangeDetectionStrategy.OnPush` declarations (POLICY 2026-12-16),
  every shipped name (selector, inputs, models, outputs, getters, methods), the lazy `cronstrue`
  import path, the i18n keys (`component.cron_builder.*` at `src/lib/i18n/data/en.json:792`,
  `component.cron_selector.*` at `:1138`, `pt.json` same lines) and the single style source
  (`theme.ts`; `.scss` holds only `:host`).

### DECISION FLAGGED FOR REVIEW

- **Builder adds `locale` and `refreshing` models** versus leaving the class with the four members
  its JSDoc implied. The interface members are optional, but every delivered port declares all six;
  adding them costs two members and changes no behavior. The alternative (declare the interface
  without them) was rejected for parity.
- **Selector root binds the inherited `elementClass`** versus keeping the inline
  `theme.field + operation() + className()`. The join is additive (`baseClassName` defaults to `''`,
  so the rendered class set is identical) and makes the inherited contract real in the DOM.
- **Story rename `alwaysOpen` → `AlwaysOpen`** versus leaving the only non-canonical export name.
  Storybook derives the same id (`--always-open`), so no link changes; the export is not product
  API.
- **No dark DOM test for the selector field** versus inventing one. The base dark effect targets a
  `#component` template ref the field template does not declare; a test would either change the
  template or prove a class that never lands. The port records this as the existing state and does
  not touch it.
- **Dispatch-page wording corrected:** the lane dispatch says the `cronstrue` allowance lives in
  `ENTRY_EXTRA_ALLOWED['./cron']`; the checkout implements it as the `./cron` entry of
  `FEATURE_SPECIFIERS` (`tests/package/bundle-isolation.spec.ts:83`) plus the optional-peer test
  (`:307-313`) and `package.json:140/213`. The plan, checks and gate cite the real code; the
  contract itself is stronger than the dispatch described and is kept intact.

## Throughput

- **Blocking first steps:** none — both rows are independent of each other; S1 and S2 touch
  disjoint files (`cron-builder/**` vs `cron-selector-field/**`), sharing only the spec folder's
  `REPORT.md`/`evidence/index.md`.
- **Independent workstreams:** S1 and S2 could run in parallel, but the session contract and the
  small size favour one implementer running them in sequence.
- **Shared mutable state:** none in product code; the stories live in the same folder but are
  separate files; no file is shared between slices.
- **Smallest safe decomposition:** one implementer, two commits (one per slice). A second
  implementer would add harness cost with no wall-clock gain at this size.

## Baseline gates (real output at the base commit)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped cron run | `npm run test:fast -- --include='**/cron-builder.component.spec.ts' --include='**/cron-builder.lazy.spec.ts' --include='**/cron-selector-field.component.spec.ts'` | `Test Files 3 passed (3)`, `Tests 79 passed (79)` (builder 47, lazy 4, selector 28), 3.37s | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no errors printed (`spec exit 0`) | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no errors printed (`lib exit 0`) | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded` | 0 |
| Contract gate, default | `node .../check-cron-components-contract.mjs` | `check-cron-components-contract: rows 154,159 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `19 error(s)` — red before implementation by design | 1 |

Plan and checks validators: `validate_plan.py` exits 0 with no warning, `validate_checks.py`
exits 0 with the expected lone-build-proof warning (`npm run storybook:build` has no test selector);
both recorded in `evidence/index.md`.

## Artifacts

- `plan.md` — 16 acceptance criteria in two slices, shape, surface, no one-way door, assumptions,
  sources.
- `checks.md` — 20 checks in 2 slices, coverage join, the nine swept dimensions, handoff with the
  baseline boundary.
- `check-cron-components-contract.mjs` — the mechanical gate (default = roadmap state,
  `--contract` = both component contracts, the entry export and the `cronstrue` peer contract).
- `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `prompt-frontend.md`.
- `evidence/index.md` — planner baseline block plus the implementation gate table to fill at HEAD.

## Stories (owner checklist — implementer confirms the final ids)

- `DcfCronBuilderComponent` — `src/stories/cron/cron-builder.stories.ts`, title
  `Libraries/Cron/Cron Builder`; exports `Default`, `MultipleExpressions`, `LimitedPresets`,
  `Disabled`, `ReadOnly`, `DarkMode`; story spec
  `src/stories/cron/cron-builder.stories.spec.ts` (new). Story ids:
  `libraries-cron-cron-builder--default`, `--multiple-expressions`, `--limited-presets`,
  `--disabled`, `--read-only`, `--dark-mode`.
- `DcfCronSelectorFieldComponent` — `src/stories/cron/cron-selector-field.stories.ts`, title
  `Libraries/Cron/Cron Selector Field`; exports `Default`, `WithValue`, `DescribeCronEnabled`,
  `Optional`, `ReadOnly`, `LimitedOptions`, `States`, `AlwaysOpen` (renamed from `alwaysOpen`),
  `DarkMode`; story spec `src/stories/cron/cron-selector-field.stories.spec.ts` (new). Story ids:
  `libraries-cron-cron-selector-field--default`, `--with-value`, `--describe-cron-enabled`,
  `--optional`, `--read-only`, `--limited-options`, `--states`, `--always-open`, `--dark-mode`.

## Complexity

**Complexity: 4/10** — a declaration-level port across two existing components with their themes,
templates, specs, READMEs and stories already in place: two class declarations, two READMEs, two
spec additions, two story rewrites plus two new story specs and a mechanical gate; no public
signature removal, no stored shape, no dependency and no shared-file contention between slices.

## Tokens

- planner: input 165750, output 78830, cache read 10357087, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 135067, output 44668, cache read 20772513, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 110929, output 40238, cache read 9778845, cache write 0, cost_usd not available (session-usage.py)

## Implementation report (implementer, 2026-12-17)

Worktree `.claude/worktrees/wave6`, branch `spec/wave6`, two commits:

- `889f109` — S1, `DECAF-26 feat(cron): declare the builder naming contract`.
- `22bf256` — S2, `DECAF-26 feat(cron): declare the selector field naming contract`.

### What was built

**S1 — `DcfCronBuilderComponent`**

- `cron-builder.component.ts`: `implements IDecafComponent, OnInit`; added `locale = model('')` and
  `refreshing = model(false)` with JSDoc; `uid` default now `dcf-cron-builder-<8 digits>`; the media
  effect computes `enabled && isDarkModeSignal()` and always toggles inside `untracked` (see flagged
  decisions); nothing else changed.
- `cron-builder.component.spec.ts`: added the `mediaDark` signal and an `NgxMediaService` stub (same
  contract as `terminal-surface.component.spec.ts`); an `IDecafComponent` surface test (`isSignal` on
  the five members, `uid` prefix, `enableDarkMode` default, `elementClass` join proved in the DOM
  through `setInput('className', ...)`); the dark on/off test; the three missing theme walks
  (`presetsGrid` on the default branch, `presetCardCompact` under `compact`, `readonlyDescription` on
  the read-only branch). The 47 existing tests are untouched; the suite is now 50.
- `README.md` rewritten to the five sections (What it is, Consumer API, Behavior contracts, Gotchas,
  Testing with the scoped include).
- `cron-builder.stories.ts`: `DarkMode` moved to `decorators: [enterDarkMode()]` plus the existing
  `darkModeTemplate` render; title, exports and args unchanged.
- `cron-builder.stories.spec.ts` (new): the three-test story-spec shape.

**S2 — `DcfCronSelectorFieldComponent`**

- `cron-selector-field.component.ts`: `implements IDecafComponent, OnInit` plus an `elementClass`
  override joining `baseClassName`/`className` (see flagged decisions).
- `cron-selector-field.component.html:4`: root binds `theme.field + ' ' + operation() + ' ' + elementClass`.
- `cron-selector-field.component.spec.ts`: added the naming-contract test (`isSignal` on the five
  inherited members, generated `uid`, `elementClass` and the root carrying `base-class` and
  `caller-class`); the 28 existing tests and the theme walk are untouched; the suite is now 29.
- `README.md`: five sections kept, updated for the declared contract, the root join and the
  `npm run test:fast` command.
- `cron-selector-field.stories.ts`: `DarkMode` moved to `enterDarkMode()`; `alwaysOpen` renamed
  `AlwaysOpen` and moved before the closing dark entry; same derived story id.
- `cron-selector-field.stories.spec.ts` (new): the three-test story-spec shape.

### Deviations from the plan

- `uid` default: the plan requires `uid()` to match `^dcf-cron-builder-`; the shipped default was a
  bare 8-digit value, so the prefix was added (the ids it seeds stay generated). The prompt's
  "change nothing else in the class" could not hold together with AC 6.
- The builder media effect now toggles the class with the enabled flag folded into the value
  (`enabled && isDark`) instead of early-returning. This is the delivered `terminal-surface` shape
  and the only way `enableDarkMode: false` removes a palette class already applied (AC 6).
- The selector `DarkMode` story moved after `AlwaysOpen` so `Dark mode` stays the closing story
  (AC 15 / story list). Story ids are unchanged.

### DECISION FLAGGED FOR REVIEW

- **Selector root joins the inherited `elementClass` (planner's flagged call) vs the selector
  declaring its own `elementClass` join.** The planner's premise was that the inherited getter is
  `DcfBaseDirective.elementClass` (`${baseClassName} ${className}`). The selector actually inherits
  `DcfFormFieldDirective.elementClass` (`src/lib/directives/form-field/form-field.directive.ts:109`),
  which prepends the input-control chrome (`w-full rounded-lg border appearance-none px-4 py-2.5
  shadow-theme-xs ... dark:bg-gray-900`). Binding it verbatim on the wrapper root would add a border,
  padding and a dark surface around the whole field — a visible UX regression the frozen-UX decision
  forbids. Chosen: the component declares `elementClass` as `${baseClassName} ${className}`.trim()
  (same formula the contract documented) and the root binds it, so caller `className` and
  `baseClassName` reach the DOM, the default rendered class set is identical, and the contract gate
  is green. This bends AC 10's "redeclares none of the inherited ... `elementClass`" to the letter;
  the alternative (literal inherited binding) repaints the field, and the alternative (inline
  `baseClassName` join without `elementClass`) leaves the mechanical gate red. Planner input wanted.
- **S2 accepts `file:line` conflict** with the planner's `## Decision`; flagged rather than resolved
  silently, per the implementer role.

### Difficulties

- The first `NgxMediaService` stub copied from `terminal-surface` broke 50 builder tests: the builder
  renders `DcfSelectComponent` and other base-directive children whose dark effect passes
  `[comp]` arrays (possibly `[undefined]`). The stub now resolves arrays and `ElementRef`s like the
  real service, ignoring non-elements.
- `DcfFormFieldDirective.elementClass` is input styling, not the base join; this is the root cause of
  the flagged decision above.

### Changed files

- `src/cron/components/cron-builder/cron-builder.component.ts`
- `src/cron/components/cron-builder/cron-builder.component.spec.ts`
- `src/cron/components/cron-builder/README.md`
- `src/cron/components/cron-selector-field/cron-selector-field.component.ts`
- `src/cron/components/cron-selector-field/cron-selector-field.component.html`
- `src/cron/components/cron-selector-field/cron-selector-field.component.spec.ts`
- `src/cron/components/cron-selector-field/README.md`
- `src/stories/cron/cron-builder.stories.ts`
- `src/stories/cron/cron-builder.stories.spec.ts` (new)
- `src/stories/cron/cron-selector-field.stories.ts`
- `src/stories/cron/cron-selector-field.stories.spec.ts` (new)
- `workdocs/ai/specs/features/entry-component-contract-port-cron-components/REPORT.md`
- `workdocs/ai/specs/features/entry-component-contract-port-cron-components/evidence/index.md`

`roadmap.md`, `evidence/inventory.tsv`, `src/cron/public-api.ts`, `src/cron/README.md`,
`package.json`, `src/ng-package.json`, `tests/package/bundle-isolation.spec.ts`, `src/lib/**` and
every other entry are untouched by this delivery.

### Owner story checklist (open these)

| Component | Story file | Title | Story ids |
| --- | --- | --- | --- |
| `DcfCronBuilderComponent` | `src/stories/cron/cron-builder.stories.ts` | `Libraries/Cron/Cron Builder` | `libraries-cron-cron-builder--default`, `--multiple-expressions`, `--limited-presets`, `--disabled`, `--read-only`, `--dark-mode` |
| `DcfCronSelectorFieldComponent` | `src/stories/cron/cron-selector-field.stories.ts` | `Libraries/Cron/Cron Selector Field` | `libraries-cron-cron-selector-field--default`, `--with-value`, `--describe-cron-enabled`, `--optional`, `--read-only`, `--limited-options`, `--states`, `--always-open`, `--dark-mode` |

No screenshot is produced, stored or indexed (POLICY 2026-12-16). No Storybook dev-server visit was
performed in this run; the stories are validated by `npm run storybook:build` and their specs.

### Proofs at HEAD (verbatim)

- Scoped run: `Test Files 5 passed (5)`, `Tests 89 passed (89)` (builder 50, lazy 4, selector 29,
  builder story 3, selector story 3), 3.98s.
- `rtk proxy npm run lint`: `All files pass linting.` (exit 0)
- `npx tsc -p tsconfig.spec.json --noEmit`: `TypeScript: No errors found` (spec exit 0)
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`: `TypeScript: No errors found` (lib exit 0)
- `node .../check-cron-components-contract.mjs`: `check-cron-components-contract: rows 154,159 reserved for this spec` (exit 0)
- `node .../check-cron-components-contract.mjs --contract`: `check-cron-components-contract: rows 154,159 reserved for this spec, contract green` (exit 0)
- `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`: `check-roadmap: 173 rows, 48 ported, 18 pending, 70 done, 0 in spec, 37 excluded` (exit 0; rows 154/159 read `pending` in this worktree, which the contract gate accepts)
- `npm run storybook:build`: `Storybook build completed successfully` (exit 0)
