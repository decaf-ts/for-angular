# Entry component contract port — cron builder and cron selector field checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit: `npm run test:fast -- --include='**/cron-builder.component.spec.ts' --include='**/cron-builder.lazy.spec.ts' --include='**/cron-selector-field.component.spec.ts' --include='**/cron-builder.stories.spec.ts' --include='**/cron-selector-field.stories.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-cron-components/check-cron-components-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-cron-components/check-cron-components-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-cron-components/plan.md`

20 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic
specs and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

No neighbouring gate is relaxed: `check-roadmap.mjs` audits rows and filesystem state only at
`ported` status, the archived gates of the series name other rows and folders, and
`tests/package/bundle-isolation.spec.ts` audits the `cronstrue` peer wiring this delivery must keep.

## Checks

### S1 - DcfCronBuilderComponent

**C1** - The builder keeps its folder, component, template, stylesheet, `theme.ts`, spec, lazy spec and `@Dynamic()`, declares `implements IDecafComponent`, adds the `locale` and `refreshing` models beside `className`/`uid`/`enableDarkMode`/`elementClass`, and its class JSDoc describes the declared contract (AC 1)
Proof: run unit | ✓ for-angular-app src/cron/components/cron-builder/cron-builder.component.spec.ts
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green

**C2** - The selector, the 18 signal inputs, the four models (`value`, `displayedSchedule`, `handlers`, `events`), the `changeEvent` output, the `currentCron` computed, the `accumulatedCrons`/`copied` signals and every named method are preserved with their defaults, and the added models do not alter the generated value, the displayed schedule or the emitted events (AC 2)
Proof: run unit | ✓ for-angular-app src/cron/components/cron-builder/cron-builder.component.spec.ts
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green

**C3** - `theme.ts` keeps `ICronBuilderTheme` and `cronBuilderTheme` (`as const satisfies`) with exactly the 28 named slots, every slot stays bound as `theme.<slot>` in the template, and the spec walks every slot through the rendered DOM from `cronBuilderTheme`, including `presetsGrid`, `presetCardCompact` and `readonlyDescription` (AC 3)
Proof: run unit | ✓ for-angular-app src/cron/components/cron-builder/cron-builder.component.spec.ts
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green

**C4** - The builder `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero `rgba(`/`hsl(`/`color-mix(` literals, zero `--dsw-*`/`--ds-*`/`--dcf-alias-*`/`--gx-*` tokens and zero relative `src/lib` imports, and every colour stays a palette utility with its `dark:` counterpart (AC 4)
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green

**C5** - The component keeps `ChangeDetectionStrategy.OnPush` and the media effect keeps toggling `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside `untracked` (AC 5)
Proof: run unit | ✓ for-angular-app src/cron/components/cron-builder/cron-builder.component.spec.ts
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green

**C6** - The spec proves the `IDecafComponent` surface through the rendered DOM (`isSignal` on `className`, `uid`, `locale`, `refreshing` and `enableDarkMode`, `uid()` matching `^dcf-cron-builder-`, `enableDarkMode()` defaulting to `true`, `elementClass` joining `theme.root` with caller classes) and the dark reaction (media signal on adds `dcf-palette-dark`, `enableDarkMode: false` removes it), keeping every existing test of the suite (AC 6)
Proof: run unit | ✓ for-angular-app src/cron/components/cron-builder/cron-builder.component.spec.ts

**C7** - The builder README documents what it is, the Consumer API (inputs, models, `changeEvent`, the `IDecafComponent` members, the `handlers`/`events` registries), the behavior contracts, gotchas and the scoped spec command (AC 7)
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green
Proof: walk - open `src/cron/components/cron-builder/README.md` and read its sections against AC 7

**C8** - `Libraries/Cron/Cron Builder` keeps its title and the exports `Default`, `MultipleExpressions`, `LimitedPresets`, `Disabled`, `ReadOnly` and the closing `DarkMode`, builds the meta through `getStoryMeta`, keeps `changeEvent` wired with `fn()`, and its `DarkMode` uses `enterDarkMode()` plus `darkModeTemplate`; `cron-builder.stories.spec.ts` asserts the meta title, the component class, every story, the meta args (spy included) and the per-story args (AC 8)
Proof: run unit | ✓ for-angular-app src/stories/cron/cron-builder.stories.spec.ts
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green

**C9** - `cronstrue` stays an optional peer of `./cron` only (no `package.json`, `src/ng-package.json` or bundle-isolation change), `src/cron/public-api.ts` keeps its builder export line, and `src/cron/README.md` stays accurate for both classes (AC 9)
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green
Proof: walk - open `src/cron/public-api.ts` and `src/cron/README.md` against AC 9

**C10** - The S1 scoped unit run passes the builder spec, its lazy spec and its story spec (AC 9)
Proof: run unit | ✓ for-angular-app src/cron/components/cron-builder/cron-builder.component.spec.ts
Proof: run unit | ✓ for-angular-app src/cron/components/cron-builder/cron-builder.lazy.spec.ts
Proof: run unit | ✓ for-angular-app src/stories/cron/cron-builder.stories.spec.ts

### S2 - DcfCronSelectorFieldComponent

**C11** - The selector keeps its folder, artifacts, `@Dynamic()` and `ChangeDetectionStrategy.OnPush`, extends `DcfCrudFieldComponent`, declares `implements IDecafComponent`, and redeclares none of the inherited `className`/`uid`/`locale`/`refreshing`/`elementClass` members (AC 10)
Proof: run unit | ✓ for-angular-app src/cron/components/cron-selector-field/cron-selector-field.component.spec.ts
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green

**C12** - The root joins the inherited `elementClass` with `theme.field` and the active operation, so `className` and `baseClassName` reach the rendered class string, and with default inputs the rendered class set is the one the component renders today (AC 11)
Proof: run unit | ✓ for-angular-app src/cron/components/cron-selector-field/cron-selector-field.component.spec.ts
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green

**C13** - The selector's public contract is preserved (selector, the own inputs with their defaults, the inherited form-field inputs, the five getters, the three methods) and the default-cron seeding, eye toggle, clear action and read-only suppression behave as today, including the form submit accept/block cases (AC 12)
Proof: run unit | ✓ for-angular-app src/cron/components/cron-selector-field/cron-selector-field.component.spec.ts

**C14** - The selector spec keeps its theme walk of all 6 slots and adds the naming-contract proof (`isSignal` on the inherited `className`, `uid`, `locale`, `refreshing` and `enableDarkMode`, a generated `uid`, and `elementClass` joining `baseClassName` and `className` on the root), keeping every existing test (AC 13)
Proof: run unit | ✓ for-angular-app src/cron/components/cron-selector-field/cron-selector-field.component.spec.ts

**C15** - The selector README keeps its five sections accurate to the declared contract, including the inherited `IDecafComponent` members and the scoped spec command (AC 14)
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green
Proof: walk - open `src/cron/components/cron-selector-field/README.md` against AC 14

**C16** - `Libraries/Cron/Cron Selector Field` keeps its title and the exports `Default`, `WithValue`, `DescribeCronEnabled`, `Optional`, `ReadOnly`, `LimitedOptions`, `States`, `DarkMode` and the renamed `AlwaysOpen` (same derived story id), builds the meta through `getStoryMeta`, and its `DarkMode` uses `enterDarkMode()` plus `darkModeTemplate`; `cron-selector-field.stories.spec.ts` asserts the meta title, the component class, every story including `AlwaysOpen`, and the args (AC 15)
Proof: run unit | ✓ for-angular-app src/stories/cron/cron-selector-field.stories.spec.ts
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green

**C17** - `cronstrue` stays an optional peer of `./cron` only, the i18n keys `component.cron_builder.*` and `component.cron_selector.*` stay in `src/lib/i18n/data/en.json` and `pt.json` with no key added and no literal introduced, and `src/cron/public-api.ts` keeps its selector export line (AC 16)
Proof: run contract | check-cron-components-contract: rows 154,159 reserved for this spec, contract green

**C18** - The S2 scoped unit run passes the selector spec and the selector story spec (AC 16)
Proof: run unit | ✓ for-angular-app src/cron/components/cron-selector-field/cron-selector-field.component.spec.ts
Proof: run unit | ✓ for-angular-app src/stories/cron/cron-selector-field.stories.spec.ts

**C19** - Lint, the spec typecheck, the lib typecheck and `npm run storybook:build` exit 0 with both slices landed (AC 9, AC 16)
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0
Proof: `npm run storybook:build`

**C20** - `evidence/index.md` records every gate command with its real output; roadmap rows 154 and 159 read `in spec entry-component-contract-port-cron-components`, and neither `roadmap.md` nor `evidence/inventory.tsv` is edited by the delivery (AC 16)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-cron-components-contract: rows 154,159 reserved for this spec
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-cron-components/evidence/index.md` and read the implementation block

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts builder (6) | `.ts` C1 · `.html` C3 · `.scss` C4 · `theme.ts` C3 · `README.md` C7 · spec C6 | - |
| contract artifacts selector (6) | `.ts` C11 · `.html` C12 · `.scss` C4 · `theme.ts` C14 · `README.md` C15 · spec C14 | - |
| theme slots (34) | builder 28 C3 · selector 6 C14 · table-driven over all 34 slots by the two component specs and the contract gate | - |
| builder members (23) | `className` C1 · `uid` C1 · `enableDarkMode` C1 · `locale` C1 · `refreshing` C1 · `cron` C2 · `label` C2 · `isReadOnlyOperation` C2 · `fields` C2 · `formControl` C2 · `describeCron` C2 · `disabled` C2 · `hideDaily` C2 · `hideInterval` C2 · `hideWeekly` C2 · `multiple` C2 · `hideFields` C2 · `compact` C2 · `value` C2 · `displayedSchedule` C2 · `handlers` C2 · `events` C2 · `changeEvent` C2 | - |
| selector members (17) | `allowEmpty` C13 · `collapsable` C13 · `hideDaily` C13 · `hideInterval` C13 · `hideWeekly` C13 · `hideFields` C13 · `compact` C13 · `describeCron` C13 · `multiple` C13 · `isReadOnlyOperation` C13 · `hasCronValue` C13 · `cronValue` C13 · `showSelector` C13 · `toggleLabel` C13 · `handleToggleVisibility` C13 · `clearValue` C13 · `handleCronChange` C13 | - |
| naming contract members (12) | builder `className` C6 · `uid` C6 · `locale` C6 · `refreshing` C6 · `enableDarkMode` C6 · `elementClass` C6; selector `className` C14 · `uid` C14 · `locale` C14 · `refreshing` C14 · `enableDarkMode` C14 · `elementClass` C12 | - |
| stories (15) | builder `Default` C8 · `MultipleExpressions` C8 · `LimitedPresets` C8 · `Disabled` C8 · `ReadOnly` C8 · `DarkMode` C8; selector `Default` C16 · `WithValue` C16 · `DescribeCronEnabled` C16 · `Optional` C16 · `ReadOnly` C16 · `LimitedOptions` C16 · `States` C16 · `AlwaysOpen` C16 · `DarkMode` C16 | - |
| story specs (2) | `cron-builder.stories.spec.ts` C8 · `cron-selector-field.stories.spec.ts` C16 | - |
| locale keys (2) | `component.cron_builder` C17 · `component.cron_selector` C17 | - |
| entry importers (2) | builder export C9 · selector export C17 | - |
| dependency contract (3) | `./cron` specifier C9 · optional-peer test C17 · peer plus optional meta C17 | - |
| gates (8) | unit group C10 · lint C19 · spec typecheck C19 · lib typecheck C19 · contract default C20 · contract `--contract` C11 · roadmap C20 · storybook build C19 | - |

- Claims naming a theme slot, an input, a model, an importer line or a locale key each have a unit or contract-gate proof that fails if the name or path is lost

## Swept

- validation: C4, C17 - the palette and locale-data contracts are scanned, and no hardcoded label is introduced
- failure modes: existing - a rejected `cronstrue` import clears the shared promise and retries, proven by `cron-builder.lazy.spec.ts` and kept by C10
- idempotency: existing - `handleAddAnother` collapses a duplicate expression, proven by the builder suite kept by C2
- authorization: n/a - no route, guard or credential is added
- concurrency: existing - stale description requests are discarded through the request id, proven by `cron-builder.lazy.spec.ts` kept by C10
- data lifecycle: C13 - the clear action recreates the builder through `builderKey`; the value round-trip and the submit accept/block cases are unchanged
- dependency failure: existing - the lazy locale module degrades to the raw expression when the import fails, proven by the lazy spec and kept by C6
- state transitions: C6 - the dark palette follows the media signal and `enableDarkMode`; C13 - the required/optional toggle, the read-only suppression and the default-cron seeding keep their transitions
- observability: existing - the builder a11y assertions (`role="group"`, `aria-live="polite"`, translated aria labels, no unnamed focusable controls inside aria-hidden content) are kept by C6

## Handoff

- **Base commit:** `c7868d45` (branch `spec/wave5`; the working tree also carries the orchestrator's rows 154/159 assignment edits in `roadmap.md` and `evidence/inventory.tsv`, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped cron run green (3 files, 79 tests: builder 47, lazy 4, selector 28); spec typecheck exit 0; lib typecheck exit 0; lint green; roadmap gate green (`check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded`); the new contract gate is green in default mode and red in `--contract` mode before implementation by design
- **Relaxed:** none - no neighbouring gate pins rows 154/159 or a cron importer path; the `cronstrue` peer contract is kept, not relaxed
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a Storybook dev-server check of `Libraries/Cron/Cron Builder` and `Libraries/Cron/Cron Selector Field` in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
