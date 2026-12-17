# Verification — entry component contract port, terminal slice (approval and question)

Reviewer run: 2026-12-17, branch `spec/eccp-wave3` in worktree
`.claude/worktrees/eccp-wave3`, base `c4170369`, reviewed head `8db05155` (lane I commits
`3352804e` S1, `8db05155` S2; other lanes' commits are interleaved outside this lane's paths).
Lane boundary reviewed: `src/terminal/components/terminal-approval/**`,
`src/terminal/components/terminal-question/**`, the two stories and story specs under
`src/stories/terminal/`, and this spec folder. `src/terminal/index.ts`, `src/terminal/types.ts`,
`src/terminal/components/terminal-surface/**` and `src/stories/terminal/terminal.stories.ts` are
outside the delivery and their diff is empty. No code was changed by this review; this file is the
only artifact written.

## Gates at the reviewed head (real output)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped lib run | `npm run test:fast -- --include='**/terminal-approval.component.spec.ts' --include='**/terminal-question.component.spec.ts' --include='**/terminal-approval.stories.spec.ts' --include='**/terminal-question.stories.spec.ts'` | `Test Files 4 passed (4)` / `Tests 28 passed (28)`, 4.12s | 0 |
| Surface regression | `npm run test:fast -- --include='**/terminal-surface.component.spec.ts'` | 1 file, 4 tests passed, 3.71s | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Contract gate, default | `node workdocs/ai/specs/features/entry-component-contract-port-terminal-approval-question/check-terminal-approval-question-contract.mjs` | `check-terminal-approval-question-contract: rows 127,128 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 30 pending, 54 done, 4 in spec, 37 excluded` | 0 |
| Storybook build | `npm run storybook:build` | `Storybook build completed successfully` | 0 |
| Committed CSS freshness | `npm run check:lib-css` | `FAIL src/assets/core.css (committed 217785 bytes, fresh 220842 bytes)`; `tailwind.consumer.css` and `tailwind.theme.css` ok | 1 — wave-level, see note 1 |

Both new titles are in the built index (`dist/storybook/for-angular/index.json`):
`Libraries/Terminal/Approval` (Default, No arguments, Disabled, Long content, Dark mode) and
`Libraries/Terminal/Question` (Default, Multi select, Free text, Secret, Disabled, Dark mode);
`Libraries/Terminal/Surface` is unchanged.

## checks.md proofs (C1-C22)

| Check | Result | Proof used at this head |
| --- | --- | --- |
| C1 | pass | code read (`styleUrl`, no inline template/styles/host, `:host`-only scss) + contract gate |
| C2 | pass | theme read (21 slots, hooks, 5 composites repeat their base) + approval spec theme walk |
| C3 | pass | base-to-head diff (selector, inputs, outputs, computeds, methods and JSDoc preserved) + specs |
| C4 | pass | contract gate off-palette scan + theme/HTML read against AC 4 utilities |
| C5 | pass | template read (bindings, aria, Escape, `@if` gates, 4 data attributes, no static id) + gate + spec |
| C6 | pass | approval spec behavior tests (exactly-once emissions, Escape, disabled guard, gated rows, pretty JSON) |
| C7 | pass | class read (`@Dynamic`, `IDecafComponent`, untracked dark toggle, no `ChangeDetectionStrategy`) + gate + spec |
| C8 | pass | approval spec (10 tests) theme walk, `isSignal` surface, dark toggle, behavior |
| C9 | pass | story read + story spec (3 tests) + built index |
| C10 | pass | README read (five sections) + barrel diff empty |
| C11 | pass | scoped run + contract gate both modes |
| C12 | pass | code read + contract gate + question spec |
| C13 | pass | theme read (21 slots, hooks, composites) + question spec theme walk incl. option and error states |
| C14 | pass | base-to-head diff (contract preserved, reset effect unchanged) + specs |
| C15 | pass | contract gate off-palette scan + theme/HTML read (text-field focus pattern, outline controls/buttons) |
| C16 | pass | template read (novalidate, fieldset/legend, branches, 5 data attributes, uid-derived ids/names/fors) + gate + spec |
| C17 | pass | class read + contract gate + spec |
| C18 | pass | question spec (12 tests) behavior, reset, disabled guard, secret input, two-instance ids |
| C19 | pass | story read + story spec (3 tests) + built index |
| C20 | pass | README read (five sections, uid ids documented) + barrel diff empty |
| C21 | pass with note 3 | evidence block present; roadmap/inventory untouched by the lane; rows 127/128 read `pending`, which the gate accepts |
| C22 | pass | gate table above (scoped run, lint, both typechecks, storybook build) |

## Spec quality (tests judged, not only exit codes)

- Every theme slot is proven by an element carrying all of its tokens (`expectSlotRendered`), read
  from `terminalApprovalTheme` / `terminalQuestionTheme`; no hardcoded slot strings.
- Slots with a gated state are asserted in the state that renders them: approval `rowStacked` and
  `command` with a payload that carries arguments, question `option`/`control`/`optionDescription`
  with options present, `error` only after an invalid submit.
- `IDecafComponent` members are asserted with `isSignal` plus DOM (className on the root), not
  `toBeDefined`; both dark tests toggle the media signal and assert `dcf-palette-dark` on/off.
- The ids proof mounts two instances, asserts both id prefixes are uid-derived, every `for`
  resolves inside the rendered DOM, group names are unique per group and differ across instances,
  and no `terminal-question-` static id remains.
- No existing behavior is weakened: component logic is byte-identical to the base except the
  additive contract members and the `questionId`/`questionName` helpers; the S2 spec change only
  adds `textContent.trim()` around an already-asserted command token.

## A11y surface promised by the plan

Pass. `questionId(index, suffix)` = `${uid()}-q${index}-${suffix}` and `questionName(index)` =
`${uid()}-q${index}` feed every generated id, radio/checkbox name and label `for`; the spec proves
resolution and per-instance uniqueness on the rendered DOM (`terminal-question.component.spec.ts`,
"derives every id and group name from the instance uid"), and `rtk proxy npm run lint` keeps the
template's label association rule green.

## Flagged decisions (judged with the code read, gate and specs)

1. **Composite slots replace, not stack, the overridden member — sound.** The styling skill's
   "Utility conflicts on one element" rule makes stacked same-property utilities order-dependent;
   the composites repeat every base token except the overridden member. The theme walk proves the
   rendered result; the S2 control variants also override radius (`rounded-full`/`rounded-sm`), a
   necessary deviation from AC 11's "only `after:`" wording to keep the old round-radio/square-box
   shapes.
2. **Deny resting tint moved to the hover pair — sound.** AC 4 enumerates
   `hover:bg-error-50 dark:hover:bg-error-500/10` and forbids `color-mix`; the old resting tint
   cannot survive as a palette utility. The visible change (resting deny button now neutral) is
   accepted per the AC and documented in the README.
3. **`motion-reduce:transition-none` replacing per-component media blocks — sound.** The utility
   sits in every animated slot, and the global guard `src/assets/theme/utils/a11y.scss:11` still
   covers every library animation source.
4. **`enabled:` hover guard not reproduced — sound/cosmetic.** Disabled buttons dim to 0.55 and are
   non-interactive; a hover tint under a disabled control is cosmetic only and the class strings
   match AC 4 literally.
5. **Arguments row carries `data-terminal-approval-row` — sound.** AC 5 says "every details row";
   the payload-present card exposes five rows and the spec asserts the count.
6. **README/story JSDoc wording of the deny tint — accurate** to the implemented hover tint.

## Findings from the code-reviewer process (skill `workdocs/ai/skills/code-reviewer`)

No high or blocking finding. Universal and TypeScript checks: no secrets, no async, no resource
lifetime issue, no `console`/`debugger`/`TODO` in the lane files, no off-palette literal; `any`
appears only in the story-spec `argsOf` helper, matching the delivered analog. Notes:

1. **Note (wave-level, not this lane):** `npm run check:lib-css` is red only for
   `src/assets/core.css` (committed 217785 bytes, fresh 220842 bytes). The lane commits touch no
   `src/lib` or `src/assets` file, and a fresh rebuild (`./node_modules/.bin/tailwindcss -i
   src/lib/tailwind.lib.css -o <temp> --minify`) compiles every lane I utility
   (`px-\[1\.125rem\]`, `size-\[22px\]`, `after\:rotate-45`, `border-\[1\.5px\]`,
   `after\:size-1\.5`, `gap-3\.5` all present = 1), so no lane class is silently unstyled and the
   staleness is the wave's shared-asset regeneration the orchestrator owns (`npm run
   build:lib-css` before closing the wave).
2. **Note (style rule):** `controlRadio`/`controlCheckbox` introduce two new BEM modifier hooks
   (`terminal-question__control--radio`, `terminal-question__control--checkbox`) that did not exist
   before; the styling skill says an edit adds no new BEM hook. They are inert (no CSS depends on
   them) and the gates pass, so this is reported, not blocking.
3. **Note (bookkeeping):** `REPORT.md` and `evidence/index.md` state that the checkout carries the
   orchestrator's rows 127/128 `in spec` assignment edits; at this head rows 127/128 read `pending`
   and the uncommitted `roadmap.md`/`inventory.tsv` edits belong to other lanes (rows 20/21, 51/53).
   The lane does not edit those files, and the contract gate accepts `pending`.
4. **Note (approval `button` slot):** the approval `button` slot is declared and walked but not
   bound by name; its exact token string is rendered by the Cancel button
   (`theme.buttonCancel`). The DOM proof holds; the contract gate's `theme.button` substring check
   passes through the variant bindings.
5. **Note (palette port deltas, no test asserts them):** 0.5px legacy borders become 1px
   utilities; `font-family: var(--dsw-font-family)` is dropped in favor of inheritance; the old
   `:focus-within` outline on the question option and the option-hover border on unchecked
   controls are gone (the control keeps its own `focus-visible` outline). Inherent to the
   utility-first port; listed for the owner's visual pass.

## Visual check (prose, POLICY 2026-12-16 — no screenshot)

Not performed against a Storybook dev server: port 6006 answers 200 but serves the main checkout,
whose `index.json` lists only `Libraries/Terminal/Surface`; the one-server rule forbids starting a
second one. Both stories are in the worktree's own `storybook:build` index and their contracts
pass; a light/dark visual pass remains for the owner.

## Tokens

- reviewer: not available (the harness exposes no token counts for this run)

The reviewer prompt asked for this line in `REPORT.md`; the dispatch for this run restricts writes
to review evidence under `evidence/`, so it is recorded here.

## Verdict

APPROVED
