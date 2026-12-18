# Review — theme-input-signal

Base: `26f8f60d` · Head: `aaa58193` (`spec/theme-input-signal`, pushed; HEAD == origin/spec/theme-input-signal)
Scope reviewed: whole diff `git diff 26f8f60d..HEAD` (402 files, +6784/-1178), excluding `src/harness-ui`, `src/gen-ui`, `src/slots` per owner decision.

## Commands run (at head)

1. `npm run test:fast -- --include='lib/components/theme-contract.spec.ts' --include='lib/text/**/*.spec.ts' --include='lib/link/**/*.spec.ts' --include='lib/components/button/**/*.spec.ts' --include='lib/components/card/**/*.spec.ts' --include='lib/components/alert/**/*.spec.ts' --include='lib/components/empty-state/**/*.spec.ts' --include='lib/components/badge/**/*.spec.ts' --include='lib/components/icon/**/*.spec.ts' --include='lib/components/loading/**/*.spec.ts' --include='lib/components/progress/**/*.spec.ts' --include='lib/components/pagination/**/*.spec.ts'`
   → `Test Files 14 passed (14)` / `Tests 405 passed (405)`
2. `npm run test:fast -- --include='lib/shared/helpers.spec.ts' --include='lib/engine/NgxRenderingEngine.spec.ts' --include='lib/directives/renderable-component/renderable-component.directive.spec.ts' --include='lib/components/theme-contract.spec.ts'`
   → `Test Files 4 passed (4)` / `Tests 88 passed (88)`
3. `rtk proxy npm run lint`
   → `All files pass linting.`
4. `npm run build:lib`
   → `Built Angular Package ... Build at: 2026-12-18T22:22:20.522Z - Time: 32104ms` (success)
5. `grep -rnE "globals[^\n]*\btheme\s*:" src/lib src/stories src/app`
   → 2 hits (see Notes N1)
6. `grep -rn "resolvedTheme = " src/lib --include='*.ts' | grep -v spec | grep -vE "protected"`
   → 1 hit: `src/lib/text/text.component.ts:80`
7. `git diff --stat 26f8f60d..HEAD -- src/stories/`
   → 4 files: `agent/chat-model-selector.stories.ts`, `button.stories.ts`, `link.stories.ts`, `text.stories.ts`
8. Component folders with a spec but no `theme input overrides every theme slot` test (loop over `components/**/theme.ts`):
   → 24 folders (builders/model, card, container, empty-state, file-input, pin, radio, icon, responsive-image, three-column-image-grid, two-column-image-grid, imenu, layout, col, flex, grid, menu, modal, page, renderer, section, spinner, structure/header, structure/shell); plus `menu-list` and `dropdown-item` have no spec at all (REPORT.md admits both gaps).

## Clean checks

- `GLOBAL_CONTEXT_KEYS = ['locale', 'colorScheme', 'context']` (`src/lib/engine/types.ts:59`); C5/C6 tests pass in `NgxRenderingEngine.spec.ts`.
- `PENDING` is empty (`src/lib/components/theme-contract.spec.ts:17-18`); contract spec passes (3 tests, iterates every `public-apis` component).
- Every main-entry component class declares `theme = input(...)` (71 non-spec files); no `protected get theme` or non-input `theme` field left in `src/lib` components.
- `DcfTextComponent` / `DcfLinkComponent` exported from `src/lib/public-apis.ts` via `./text` and `./link` barrels, both `@Dynamic()`, README and story present.
- Button anchor hardening: `resolvedRel` adds `noopener`/`noreferrer` without duplicates; disabled anchor gets `tabindex="-1"`, prevents default and suppresses `clickEvent`; native `<button>` template branch unchanged.
- Link: `[href]` binding (Angular sanitizer asserted: `unsafe:javascript:alert(1)`), disabled branch drops `href` + `aria-disabled` + `tabindex="-1"` + click/keydown prevention, focus ring in `linkTheme.base`.
- No secrets, no committed images/screenshots, no AI/co-author attribution in commit messages; every commit carries `Spec: theme-input-signal, slice N of 14` and a `Status:` line.
- 66 of 70 `src/lib` READMEs updated; the 4 untouched are directives/engine/storage READMEs (no component theme, out of scope). Skills report exists at `workdocs/ai/reports/theme-input-signal-skills.md`.

## Blocking findings

### B1 — `DcfTextComponent.resolvedTheme` is public; door 2 requires `protected`

- Command: `grep -rn "resolvedTheme = " src/lib --include='*.ts' | grep -v spec | grep -vE "protected"`
- Output: `src/lib/text/text.component.ts:80:  readonly resolvedTheme = computed<ITextTheme>(() => mergeTheme<ITextTheme>(textTheme, this.theme()));`
- Required: plan Landing door 2 / Surface (`resolvedTheme` protected, 403 tsc error when read from outside the class) and AC S2.1 literal `protected readonly resolvedTheme = ...`. Every other component uses `protected`; text is the only public one. Fix: add `protected` and update the class JSDoc line accordingly.

### B2 — AC S2.6 (story exposes `theme` arg) met only for button

- Command: `git diff --stat 26f8f60d..HEAD -- src/stories/`
- Output: only `button.stories.ts`, `link.stories.ts`, `text.stories.ts`, `agent/chat-model-selector.stories.ts` changed.
- Proof at head: `src/stories/card.stories.ts` args are `{ title, description, className }` and the story has no `theme` arg/control (`grep -n "theme" src/stories/card.stories.ts` returns only the theme-toggle import and a prose mention). Same for the other ~45 existing main-entry stories.
- Required: AC S2.6 "C's story SHALL expose `theme` as an arg (object control) when the story file exists". `REPORT.md` admits "other existing stories were not bulk-edited". Fix: add `theme: undefined` arg + `[theme]="theme"` binding to each migrated component's existing story (or obtain an owner waiver recorded in the spec).

### B3 — AC S2.3 / C24 not proven for 24+ components; generated tests check the computed object, not the rendered DOM

- Command: loop over `src/lib/components/**/theme.ts` looking for `theme input overrides every theme slot` in the folder's spec.
- Output: 24 folders with specs have no such test (list in "Commands run" #8), including `card` (my sample batch: `card.component.spec.ts` 62 tests all green, yet `git diff 26f8f60d..HEAD -- src/lib/components/card/card.component.spec.ts` shows only a trailing-brace whitespace change). `menu-list` and `dropdown-item` have no spec at all.
- Second deviation: the generated test (e.g. `src/lib/components/button/button.component.spec.ts:582-624`) reads `component.resolvedTheme()` through a cast and asserts the map leaf, never the class rendered on the element. AC S2.3 requires "WHEN `theme` sets one slot S THEN the element bound to S SHALL render the override ... asserted for every slot of `I<C>Theme` through `setInput`", and the project decision 2026-09-24 is "input -> rendered class". A template that stops reading `resolvedTheme().slot` for one slot would not fail these tests.
- Required: C24 proof present for every migrated component, asserting the rendered element's class list. `REPORT.md` confirms the gap.

### B4 — Text nested-key override proof (C11) is vacuous; link color-key half (C21) too

- Files at head: `src/lib/text/text.component.spec.ts:88-92` and `src/lib/link/link.component.spec.ts:179-183`.
- Proof: both set `color = 'success'`, then `theme = { color: { primary: 'x-primary' } }` and assert `x-primary` is **absent** and `success` is **present**. With `color='success'` the `primary` entry is never rendered, so the test passes even if `mergeTheme` dropped nested object overrides entirely and never exercises "one color key changes only that key / siblings keep defaults" (C11, C21). The only working nested-override assertions are `size.medium` in link.spec.ts:185-190 (and generated component tests reading the map).
- Required: set `color = 'primary'` (or assert the resolved `color` map), expect `x-primary` present and `success` still drawing from `textTheme.color.success`. Link already proves nested merge via `size`; its color-key check needs the same fix.

## Flagged decisions (for the owner, not blocking on their own)

- `DcfBaseDirective.theme` and `IDecafComponent.theme` are `InputSignal<object | undefined> | object` instead of the literal `InputSignal<object | undefined>` of AC S0.1, and `DcfBaseDirective` keeps only `resolvedTheme` as a `Signal<object>`. This is what lets out-of-scope secondary entries compile, but it weakens compile-time enforcement: a concrete main-entry component could satisfy the contract with a plain object `theme` and pass `tsc`. Owner must accept or request a narrowing at the next spec. (`REPORT.md` flags it.)
- S0 bulk-migrated every main component class/template (plan intended incremental per-component code changes with README first); later slices carry README/spec/PENDING only. Owner must accept. (`REPORT.md` flags it.)
- `input<Partial<any>>()` / `computed<any>` used in `DcfMultiSelectComponent`, `DcfSectionComponent`, `DcfTableComponent` (and two secondary fields) — matches the plan's variance fallback but loses per-slot type checking on those classes.
- `mergeTheme` signature is `(base: T, override?: ThemeOverride<T>)` instead of the plan's literal `Partial<T>`, because `Partial<T>` rejects nested partial maps. Improvement, but a deviation from the literal door 9 signature — owner to confirm.
- `src/lib/components/index.ts` gained `export * from './crud-field/theme'` for a secondary entry import (reported).

## Notes (non-blocking)

- N1 — C7 literal grep is not 0 hits: `src/lib/components/renderer/README.md:32` (required migration note from AC S0.7) and `src/lib/engine/NgxRenderingEngine.spec.ts:817` (the C6 negative test `globals: { theme: 'dark' }`). No real `globals: { theme }` usage remains. The check text and AC S0.7 contradict each other; adjust the check to exclude docs/tests or phrase it as "no functional usage".
- N2 — AC C12/C22 literal greps (`grep -q "DcfTextComponent" src/lib/public-apis.ts`) fail because the export goes through `export * from './text'` / `'./link'`; the components are exported transitively and the build confirms it. Check wording should follow the barrel.
- N3 — Plan said one commit per component; `9cdf09cb` combines menu + menu-list and `d49129d0` combines modal + modal-confirm. Also "pushed right after each commit" cannot be verified from history; final HEAD is pushed.
- N4 — `src/stories/text.stories.ts` has no `theme` arg in meta args (per the `decaf-angular-storybook` skill line in the skills report); the theme override is shown as a separate story only.
- N5 — Existing default-class assertions in the sampled specs (card, alert, badge, icon, loading, progress, pagination, button) were left unchanged; card's spec diff is whitespace only.

## Token report

not available

APPROVED? No — **CHANGES REQUESTED** (B1–B4).

STATUS: DONE
