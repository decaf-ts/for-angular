# Verification — entry component contract port, cron builder and cron selector field

Reviewed branch `spec/wave6`. Base `c7868d45`. Lane 3 head `d11d59da` (S1 `889f109d`, S2
`22bf2560`, spec docs `d11d59da`); the branch HEAD moved to `3a28f77a` while this review ran because
other lanes committed (`f9e1d457`, `4ca55bae`, `61c5e3d6`, `a64bfe2b`, `4d46fe0e`, `3a28f77a`) —
`git diff d11d59da..HEAD -- src/cron src/stories/cron <this folder>` is empty, so the lane-3
surface under review is identical at both heads and every gate below was re-run at `3a28f77a`.

Reviewer wrote only this file and the reviewer row of `## Tokens` in `REPORT.md`. No code edited,
no commit, no push. No screenshot produced, stored or indexed (POLICY 2026-12-16).

Worktree note: the working tree carries other lanes' uncommitted artifacts and the orchestrator's
uncommitted row assignments in `roadmap.md` / `evidence/inventory.tsv` (rows 24/25, 94/105, 136,
154/159, ...). Lane 3's commits touch neither parent-spec file (`git diff --stat c7868d45..HEAD --
workdocs/ai/specs/features/entry-component-contract-port-program/` empty).

## Lane boundary

`git show --name-status` of the three lane commits: `src/cron/components/cron-builder/**`,
`src/cron/components/cron-selector-field/**`, `src/stories/cron/**` and this spec folder only.
`src/cron/public-api.ts`, `src/cron/README.md`, `package.json`, `src/ng-package.json`,
`tests/package/bundle-isolation.spec.ts`, `src/lib/**` and every other entry are untouched by the
lane. `src/assets/core.css` changed in `c7868d45..HEAD` only through `569488ba` (agent lane), not
this delivery.

## Live scenario

POLICY override: no `review-head-*` image. The live scenario is the scoped lib run below plus a
Storybook check. A Storybook server answers on `:6006` and its index lists the full cron story set
(title `Libraries/Cron/Cron Builder`, `Libraries/Cron/Cron Selector Field`); the server's checkout
identity was not verified, so the authoritative id proof is the index built from this worktree
(`dist/storybook/for-angular/index.json`): 15 cron entries, `--always-open` derived from the
renamed `AlwaysOpen`, `--dark-mode` closing both groups in light and dark. No second server was
started.

## Checks at HEAD

Every row was judged by opening the named proof's test or artifact, not by the exit code alone.

| Check | Proof at HEAD | Result |
| --- | --- | --- |
| C1 builder keeps folder/artifacts/`@Dynamic`, adds `implements IDecafComponent` + `locale`/`refreshing`, JSDoc describes the contract | scoped run (builder spec), contract gate `--contract`; read of `cron-builder.component.ts:54-73,107-121` | pass — class JSDoc already claimed the interface and now matches; both models carry JSDoc; gate green |
| C2 builder public contract preserved, added models change nothing | read of the component diff (only the import, the class clause, the `uid` default, the two models and the effect body changed) + 47 carried tests green | pass — the `uid` default gained the plan-mandated `dcf-cron-builder-` prefix (AC 6), see notes |
| C3 28 theme slots, all bound, three missing walks through the DOM | read of `theme.ts`/template; `expectSlotRendered` reads each class string from `cronBuilderTheme` and queries the rendered DOM; `presetsGrid` walk added to the default branch, `presetCardCompact` under `compact()` (the template only emits it there), `readonlyDescription` on the read-only branch (`describeCron` default `true`, value seeded by the fixture) | pass — a missing slot fails `elementWithClasses` |
| C4 zero off-palette colour / `src/lib` relative import | contract gate `--contract` (`offPalette` over `.ts`/`.html`/`.scss`/`theme.ts`) | pass |
| C5 `OnPush` kept, media effect toggles inside `untracked` | read of `cron-builder.component.ts:355-359` + gate | pass — the effect reads `enableDarkMode` then folds it into the boolean; `toggleClass` stays inside `untracked` |
| C6 `IDecafComponent` surface + dark reaction through the DOM | new builder tests: `isSignal` on the five members, `uid()` regex, `enableDarkMode` default, `elementClass` tokens and a DOM token loop over `cronBuilderTheme.root`, then `mediaDark.set(true)` adds `dcf-palette-dark` and `enableDarkMode: false` removes it | pass — each assertion fails if the claim is false; the media stub mirrors the real `toggleClass` contract (`unknown[]`, `ElementRef` resolution, `media.service.ts:812`) |
| C7 builder README five sections + scoped command | read of `cron-builder/README.md` (What it is, Consumer API, Behavior contracts, Gotchas, Testing with the exact include pair) + gate | pass |
| C8 builder story contract | read of `cron-builder.stories.ts` (title, six exports, `getStoryMeta`, `fn()`, `enterDarkMode()` + `darkModeTemplate`) and the new story spec (meta, component class, every story, meta args, per-story args) + storybook build | pass |
| C9 `cronstrue` optional peer of `./cron` only; entry files unchanged | gate (`bundle-isolation` specifier map, optional-peer test string, `package.json` peer/meta/absence as hard dep, `ng-package.json`) + `--name-status` of the lane commits | pass |
| C10 S1 scoped run | builder spec 50, lazy spec 4, builder story spec 3 | pass |
| C11 selector keeps artifacts, extends `DcfCrudFieldComponent`, declares `implements IDecafComponent`, redeclares no inherited member | gate `forbiddenText` (`locale = model`, `refreshing = model`, `className = input`, `uid = input`) + read of the component | pass for the four forbidden members; `elementClass` IS overridden — judged sound in "The `elementClass` override" below; the AC 10 / C11 wording owes a planner correction |
| C12 root joins `theme.field` + `operation()` + `elementClass`, caller classes in the DOM, default class set unchanged | new selector test binds `className`/`baseClassName` and asserts both on `component.elementClass` and on the rendered root; the 6-slot theme walk stays green | pass — with default inputs `baseClassName`/`className` are `''`, so the produced string equals the previous `theme.field + ' ' + operation() + ' ' + className()` output |
| C13 selector public contract preserved | 28 carried selector tests green (README C11-C13 scope: seeding, toggle, clear, read-only, submit accept/block) | pass |
| C14 selector theme walk + naming-contract proof | read of the spec diff: pure addition (`+21 -0`), `isSignal` on the five inherited members, non-empty `uid()`, class join asserted in the DOM | pass |
| C15 selector README | read of `cron-selector-field/README.md` (five sections, inherited contract, `test:fast` command) + gate | pass |
| C16 selector story contract + rename | read of the story and its new spec; built index lists `--always-open` (same id Storybook derived from `alwaysOpen`), all nine exports, dark closing | pass |
| C17 entry contract, i18n keys, no literal | gate (`cron_builder`/`cron_selector` in `en.json`/`pt.json`, public-api export lines, peer wiring) | pass |
| C18 S2 scoped run | selector spec 29, selector story spec 3 | pass |
| C19 lint, both typechecks, storybook build | see gates table | pass |
| C20 evidence records the gate commands; parent rows untouched by the delivery | read of `evidence/index.md`; my reruns match its implementation table except the roadmap counts (see notes); lane commits leave `roadmap.md`/`inventory.tsv` untouched | pass |

Carried-test proof: `git diff c7868d45..HEAD` over the two component specs removes exactly two lines
in the builder `beforeEach` (the `@decaf-ts/for-angular` import line and `providers: [provideRouter([])]`,
both replaced) and nothing in the selector spec. All 47 builder and 28 selector tests are carried
unchanged; the suites grew to 50 and 29 by additions only.

## Gates at HEAD (`3a28f77a`; lane paths identical to `d11d59da`)

| Gate | Command | Real output |
| --- | --- | --- |
| scoped unit | `npm run test:fast -- --include='**/cron-builder.component.spec.ts' --include='**/cron-builder.lazy.spec.ts' --include='**/cron-selector-field.component.spec.ts' --include='**/cron-builder.stories.spec.ts' --include='**/cron-selector-field.stories.spec.ts'` | `Test Files 5 passed (5)` / `Tests 89 passed (89)` (builder 50, lazy 4, selector 29, builder story 3, selector story 3), `Duration 3.51s`, exit 0 |
| lint | `rtk proxy npm run lint` | `Linting "for-angular"...` / `All files pass linting.`, exit 0 |
| spec types | `npx tsc -p tsconfig.spec.json --noEmit` | no diagnostics, `spec types exit 0` |
| lib types | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no diagnostics, `lib types exit 0` |
| contract state | `node .../check-cron-components-contract.mjs` | `check-cron-components-contract: rows 154,159 reserved for this spec`, exit 0 |
| contract | same, `--contract` | `check-cron-components-contract: rows 154,159 reserved for this spec, contract green`, exit 0 |
| roadmap | `node .../entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded`, exit 0 |
| storybook build | `npm run storybook:build` | `Storybook build completed successfully`, exit 0 |
| generated CSS freshness | `npm run check:lib-css` | `ok src/assets/core.css` / `ok src/assets/tailwind.consumer.css` / `ok src/assets/tailwind.theme.css` / `All committed generated CSS matches its sources.`, exit 0 |
| plan validator | `python3 .../spec-lean/scripts/validate_plan.py <folder>` | `validate_plan: 0 error(s), 0 warning(s)`, exit 0 |
| checks validator | `python3 .../spec-lean/scripts/validate_checks.py <folder>` | `validate_checks: 0 error(s), 1 warning(s)` (the expected `npm run storybook:build` selector warning), exit 0 |

`check:lib-css` is fully green: lane 3 changes no class string (no `theme.ts` edit), so the cron
surface introduces nothing for the committed sheets to miss.

## The `elementClass` override (flagged decision, crux)

**Judged SOUND as delivered; the planner's premise in `## Decision` is factually wrong and owes a
text correction at archive — non-blocking.**

Reproduction (`src/lib/directives/form-field/form-field.directive.ts:109-122`, at this head):

```ts
override get elementClass(): string {
  let classes = `${formFieldTheme.base} ${this.className()}`;
  // then appends formFieldTheme.disabled | error | success | default
```

`formFieldTheme.base` (`src/lib/directives/form-field/config.ts:42`) is the input-control chrome:
`w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-500
focus:outline-hidden focus:ring-3 dark:text-white/90 dark:placeholder:text-white/50`; the default
state adds `bg-transparent text-gray-800 border-gray-300 focus:border-primary-500
focus:ring-primary-500/20 dark:bg-gray-900 dark:border-gray-700 dark:text-white/90 ...`.

Two facts follow, both fatal to the literal reading of plan AC 11 ("bind the inherited
`elementClass`"):

1. Binding it on the wrapper root would put a border, rounded corners, `px-4 py-2.5`, `w-full`,
   a focus ring and a dark surface around the whole field (header + body + error) — a visible
   repaint that AC 11's own "same set the component renders today" and AC 12's frozen UX forbid.
2. The getter ignores `baseClassName` entirely (it starts from `formFieldTheme.base`, not
   `base.directive.ts:583-585`), so the inherited binding cannot satisfy AC 11's "caller
   `baseClassName` reaches the rendered class string" either.

The delivered override is exactly `DcfBaseDirective.elementClass`'s formula
(`${baseClassName()} ${className()}`.trim(), `base.directive.ts:584`), bound on the root beside
`theme.field` and `operation()`. With default inputs both parts are `''`, so the produced class
string equals the previous `theme.field + ' ' + operation() + ' ' + className()` output; with
inputs set, both caller classes reach the DOM (proved by the new DOM test) and the 6-slot theme
walk stays green. Overriding `elementClass` on a composite control is the established pattern in
this library (`input-field`, `range`, `crud-form`, `model-builder`, `list`, charts, math all
override it). AC 10's "redeclares none of the inherited ... `elementClass`" and AC 11 cannot both
hold against the real base; the local override keeps AC 11's intent and the gate's
`forbiddenText` deliberately does not forbid `elementClass`. The planner corrects AC 10 / C11 / C12
wording at archive (the reviewer does not edit `checks.md`).

## Other flagged decisions judged

1. **`uid` default gains the `dcf-cron-builder-` prefix** — accepted. Plan AC 6 requires
   `uid()` matching `^dcf-cron-builder-`; the shipped bare 8-digit default could not satisfy it.
   The ids the value seeds stay generated; no test, template or consumer keyed on the old shape
   (the 47 carried tests are unchanged and green), and the README documents the new shape.
2. **Builder media effect folds `enabled` into the value (`enabled && isDark`) instead of an early
   return** — accepted. The early return could never remove a palette class already applied when
   `enableDarkMode` flipped to `false`; AC 6 requires exactly that removal, and the new DOM test
   proves both directions. While disabled the signal is not read (short-circuit), so no extra
   re-runs; default behavior (`true`) unchanged.
3. **`alwaysOpen` → `AlwaysOpen`** — accepted. The built index derives the same id
   `libraries-cron-cron-selector-field--always-open`; no link changes; the export is not product
   API.
4. **No dark DOM test for the selector field** — accepted. The base dark effect targets
   `viewChild('component')` (`base.directive.ts:124`) and `checkDarkMode` only toggles a class when
   a component ref exists (`:1059-1065`); the field template declares `#container`, not
   `#component`, so a dark DOM assertion would need a template change (frozen UX). The delivered
   spec proves what exists; nothing was weakened.

## Code-reviewer skill

Applied `workdocs/ai/skills/code-reviewer` (SKILL.md + `rules/universal.md` +
`languages/typescript.md`) over the lane diff. No blocking finding.

- Security: no secret, no injection surface, no user input reaching a dangerous API; the diff adds
  two class getters, two models and tests.
- Async / resources: nothing added; the lazy `cronstrue` path is untouched and its lazy spec is
  green.
- Exceptions: untouched.
- TypeScript: no `console.*`, no `eslint-disable`, no non-null assertion, no `==`; the only `any`
  occurrences are `argsOf`/`metaArgs` in the two new story specs, which follow the delivered
  story-spec convention (`terminal-question.stories.spec.ts:5-7` verbatim shape).
- Decaf paradigm: decoration-first untouched; behaviour has tests; no test weakened or skipped.
- Doc comments of every touched symbol match the new behaviour (builder `locale`/`refreshing`,
  selector class JSDoc + `elementClass` override, both READMEs, story docs).

## Notes (non-blocking)

- `evidence/index.md` records the implementer's roadmap output (`18 pending, 0 in spec`); this
  rerun prints `10 pending, 8 in spec` because the orchestrator's uncommitted row assignments
  (other lanes' rows plus 154/159) are now present in the worktree. The gate accepts `in spec` and
  `pending` by design; both runs are green and the lanes' rows 154/159 read
  `in spec entry-component-contract-port-cron-components` in the current working tree.
- `cron-selector-field.stories.spec.ts` imports the component from `@decaf-ts/for-angular/cron`
  (same as its story); `cron-builder.stories.spec.ts` imports relatively (same as its story). Each
  follows its story's existing import style; both resolve in the run.
- The branch HEAD moved during the review (other lanes committing); the lane-3 paths are
  byte-identical between `d11d59da` and `3a28f77a`, so the gate results above hold for the lane
  head under review.

## Findings

None - no blocking finding. One planner-text correction is owed at archive (plan AC 10 / checks
C11-C12 wording on the selector `elementClass`, see "The `elementClass` override"); it is a doc
correction, not a code change, so it does not hold the delivery.

## Verdict

**APPROVED** — 0 blocking findings.

## Tokens

- reviewer: not available (this harness exposes no token counts for the run)
