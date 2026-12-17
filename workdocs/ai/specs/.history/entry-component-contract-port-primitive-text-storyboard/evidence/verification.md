# Verification — entry component contract port, primitive text and storyboard tutorial

Reviewer run 2026-12-17 in the session worktree
`.claude/worktrees/wave7`, branch `spec/wave7`. Base `89c017af`; lane 3 commits
`b3ed8641` (S1 text) and `807fba4e` (S2 storyboard + evidence). Lane 3 was reviewed at
its head `807fba4e`. The sibling lanes committed on top during the review
(`1d88a35` and later); `git diff --stat 807fba4e..HEAD -- src/primitives src/storyboard
src/stories/primitives src/stories/storyboard <this spec folder>` stayed empty, so every
result below holds at the current branch head. Concurrent sibling commits are not lane 3's.

Read-only review: no source file changed, no commit made; this file is the only write
(the reviewer line was appended to `REPORT.md` `## Tokens` as the spec prompt requires).

**Verdict: APPROVED.** Every `checks.md` proof and every baseline gate of the spec is
green at the head; the four planner calls were applied as bound; no blocking finding.
Notes (non-blocking) are listed at the end.

## Checks (C1-C13)

| Check | Result | Evidence at the head |
| --- | --- | --- |
| C1 text folder with the six artifacts, flat file gone, barrel export repointed (AC 1) | pass | `check-primitive-text-storyboard-contract.mjs --contract` exit 0; diff shows `src/primitives/primitive-text.component.ts` deleted and the six files added; `public-api.ts` diff is the one export line |
| C2 `theme.ts`: `IPrimitiveTextTheme` + `primitiveTextTheme` `as const satisfies`, slots `root`/`label`/`value`/`strong`/`tone`, `Readonly<Record<PrimitiveTone, string>>` with six tones, kept hooks, `PrimitiveTextVariant` (AC 2) | pass | gate exit 0; file read: slots and six tones exactly; hooks `dcf-primitive-text`, `__label`, `__value`, `__value--strong` inside the slot strings |
| C3 selector, OnPush, `templateUrl`/`styleUrl`, `@Dynamic()`, signal inputs `label`/`value`/`tone`/`variant`, `IDecafComponent` six members, `elementClass` on the root, `data-tone`, label gate, `code`/`strong` branches, media dark class (AC 3) | pass | gate exit 0; component and template read; text spec 8 tests green in the scoped run |
| C4 zero off-palette hex / functional colour / `color-mix`, no inline template/styles, no host class metadata, no relative `src/lib` import, `.scss` only `:host` (AC 4) | pass | gate `offPalette` green on `.ts`/`.html`/`.scss`/`theme.ts`; `.scss` read (6 lines, `:host` display block) |
| C5 spec proves `root`/`label`/`value`/`strong` via `expectSlotRendered` reading `primitiveTextTheme`, four defaults, label gate three states, `code` and `strong` variants, six `data-tone` plus five filled tone slots, `IDecafComponent` signals + `className` merged, dark toggle with media stub; README sections with the scoped glob (AC 5) | pass | spec read: every slot claim is a DOM scan, never a bare constant read; `TONES`/`FILLED_TONES` six/five; separate `code` (element) and `strong` (class) tests; `mediaProvider()` stub drives the toggle both ways |
| C6 model consumer: only the text import line differs, template/spec byte-identical, 11 tests green; primitives story, `types.ts`, `field-projection.ts`, entry README byte-identical (AC 6) | pass | `git diff 89c017af..HEAD -- src/primitives/primitive-model/primitive-model.component.ts` = the one import line; diffs on the spec, html, story, `types.ts`, `field-projection.ts`, `README.md` are empty; model spec 11 tests green |
| C7 storyboard SCSS free of `#111827`/`#030712`/`#f3f4f6`, every `--color-gray-*` kept (18 refs), `#5b2ecc` only inside the sanctioned fallback, no other colour, rules otherwise unchanged (AC 7) | pass | gate exit 0; SCSS diff = 4 fallback removals; grep: single `#5b2ecc` at line 265 inside `var(--dcf-color-primary, #5b2ecc)`; compiled `core.css` carries `var(--color-gray-900)` with no hex and keeps the primary fallback |
| C8 closing `DarkMode` export (`Dark mode`) with `enterDarkMode()` + `darkModeTemplate(..., { frame: false })` + `placementScenario()` + `autoStart`, theme-toggle import, docs-matrix row, 18 existing exports (AC 8) | pass | story diff read: only the two imports, one matrix row and the `DarkMode` export; `grep '^export const '` = 19 exports; built Storybook index contains `libraries-storyboard-storyboard-tutorial--dark-mode` (20 storyboard entries including docs) |
| C9 component `.ts`, six helper modules and five specs byte-identical to `89c017af`; README names the dark story and the palette rule (AC 9) | pass | `git diff --stat 89c017af..HEAD -- <12 untouched storyboard files>` empty; README diff adds the Gotchas palette bullet and the dark-story bullet |
| C10 roadmap rows 99/137 `in spec entry-component-contract-port-primitive-text-storyboard` in both files, rows 98/138 outside; default gate exit 0 (AC 10) | pass | gate default output below; `git log 89c017af..HEAD -- roadmap.md inventory.tsv` empty (this lane did not edit them; the working-tree change is sibling/orchestrator state) |
| C11 `--contract` gate exit 0 at HEAD and no image under the spec folder (AC 10) | pass | gate output below; `find` for image extensions in the spec folder = 0 |
| C12 scoped run (text/model/tutorial), lint, spec typecheck, lib typecheck (AC 11) | pass | outputs below |
| C13 `npm run storybook:build` exit 0 with the dark story; roadmap gate exit 0 with 173 rows; no screenshot (AC 12) | pass | outputs below; no PNG produced, stored or indexed |

## Gates at the head

One heavy job at a time, from the worktree root.

| Gate | Command | Real output | Exit |
| --- | --- | --- | --- |
| Scoped unit | `npm run test:fast -- --include='**/primitive-text.component.spec.ts' --include='**/primitive-model.component.spec.ts' --include='**/storyboard-tutorial.component.spec.ts'` | `✓ src/primitives/primitive-text/primitive-text.component.spec.ts (8 tests)` · `✓ src/primitives/primitive-model/primitive-model.component.spec.ts (11 tests)` · `✓ src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts (51 tests)` · `Test Files 3 passed (3)` · `Tests 70 passed (70)` · `Duration 3.70s` | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` · `spec types exit 0` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` · `lib types exit 0` | 0 |
| Contract state | `node .../check-primitive-text-storyboard-contract.mjs` | `check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec` | 0 |
| Contract | `node .../check-primitive-text-storyboard-contract.mjs --contract` | `check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec, contract green` | 0 |
| Roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded` | 0 |
| Storybook | `npm run storybook:build` | `Vite ✓ built in 29.23s` · `Storybook build completed successfully` | 0 |
| Lib CSS sync (dispatch gate) | `npm run check:lib-css` | `ok src/assets/core.css` · `ok src/assets/tailwind.consumer.css` · `ok src/assets/tailwind.theme.css` · `All committed generated CSS matches its sources.` | 0 |

Extra probes on the built Storybook output: `index.json` contains
`libraries-storyboard-storyboard-tutorial--dark-mode` (20 entries for the storyboard title,
19 stories + docs); the generated CSS contains `wrap-anywhere{overflow-wrap:anywhere}`,
`var(--color-gray-900)` with no hex fallback, the kept
`var(--dcf-color-primary,#5b2ecc)` fallback, and no `#111827` in any built stylesheet.

## Pins and equivalence proof

- Model pin: 11 tests green at the head; `primitive-model.component.spec.ts` is byte-identical
  to `89c017af` (empty diff), and its `.dcf-primitive-text__value` queries keep matching
  because the hook stays inside the value slot string.
- Storyboard pin: 51 tests green at the head (scoped run); the component and its six helper
  modules and five specs are byte-identical to `89c017af` (empty diff).
- Base evidence: the planner's base run (model 11 + tutorial 51 = 62 tests, recorded in
  `evidence/index.md`) is the base pin; per the POLICY override no second worktree was created.
- Consumer preservation proved mechanically, not from the summary: the model component diff is
  exactly the one import line; template, spec, primitives story, `types.ts`,
  `field-projection.ts` and the entry README diffs are empty.
- The removed flat file left no orphan importer: a repo-wide grep for the flat module path
  (excluding the spec folder) finds only the historical coverage report noted as N2.

## Planner decisions (the four calls)

- `#5b2ecc` kept only inside `var(--dcf-color-primary, #5b2ecc)`: verified at SCSS line 265;
  the contract gate fails on any other non-white/black hex and it is green.
- The three gray hex fallbacks removed (`#111827` twice, `#030712`, `#f3f4f6`); every
  `--color-gray-*` reference kept (18 refs).
- `accent` maps to the `primary` family (`text-primary-500 dark:text-primary-400`), the same
  family the delivered badge/surface themes use; `success`/`warning`/`danger`/`muted` map to
  success/warning/error/gray, matching the entry's vocabulary.
- The storyboard dark story uses the running placement scenario (`placementScenario()`,
  `autoStart: true`) inside `darkModeTemplate(..., { frame: false })`; the primitives story is
  byte-identical.

## Code review (code-reviewer skill process)

Universal and TypeScript rule sets applied to the lane diff; `pr_analyzer.py` and
`code_quality_checker.py` run over the branch and the changed directories. No genuine lane
finding:

- The analyzer's commit-format flags are false positives under the repository rule
  (`DECAF-26 <type>(<scope>): ...`; a validator requiring the Conventional Commits type at the
  start does not apply here). Both lane messages carry title, Spec line, body and status.
- The two medium `console_log` risks are the CLI contract gate scripts (expected output).
- The storyboard directory's low scores are the pre-existing specs, byte-identical to the base.
- `primitives/primitive-text` scores 96/100 (theme 88, component/spec 100); no `any`, no non-null
  assertions, no floating promises, no disabled lint in the lane code; package boundaries kept
  (imports through `@decaf-ts/for-angular`).

## Notes (non-blocking)

- **N1** — a Storybook dev server is already running on `:6006`, but it serves the main checkout
  (process cwd `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`), not this worktree;
  its index has the 18 storyboard stories and no `dark-mode` entry. Per the "never a second
  server" rule the optional dev-server check was not performed; the story gate is
  `npm run storybook:build` plus the built `index.json` probe above.
- **N2** — the historical report `workdocs/ai/reports/new-components-story-page-coverage-2026-12-15.md:171`
  still names the pre-move flat path `src/primitives/primitive-text.component.ts` (and the
  pre-wave-6 story path). It is a dated coverage snapshot outside this lane's scope; no
  artifact is filed, per the owner directive recorded in the plan ("nada de ticket e bug").
- **N3** — the dirty `roadmap.md` / `evidence/inventory.tsv` and the untracked sibling spec
  folder in the worktree are orchestrator/sibling-lane state; this lane's commits do not touch
  either shared file (`git log 89c017af..HEAD -- <files>` empty).
