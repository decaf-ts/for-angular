# Review evidence — entry component contract port, agent slice: chat skill row + chat message

Date: 2026-12-17. Reviewed head: `1482c069` (branch `spec/wave6`, session worktree
`.claude/worktrees/wave6`). Base: `c7868d45`. Lane commits: `0aa6601` (pin), `09433ff` (S1 skill
row), `569488b` (S2 message), `61c5e3d` (spec docs), `4d46fe0` (state-surface fix). Three sibling
lanes commit on the same branch; their commits (`ea76680d`, `889f109d`, `22bf2560`, `f9e1d457`,
`4ca55bae`, `a64bfe2b`, `3a28f77a`/`1482c069`) interleave and are not part of this review. Lane
paths were identical at `3a28f77a` and at the final head; every gate below was rerun at
`1482c069`.

Method: read `REPORT.md` (planner + implementer), `plan.md`, `checks.md`, `evidence/index.md`,
`REVIEWER-PROMPT.md`, the gate script `check-chat-skill-row-message-contract.mjs`; then the whole
lane diff `git diff c7868d45..HEAD -- src/agent/components/chat-skill-row
src/agent/components/chat-message src/stories/agent src/assets/core.css
workdocs/ai/specs/features/entry-component-contract-port-chat-skill-row-message`, the removed base
stylesheets, the delivered analog `src/agent/components/chat-code-block/theme.ts`, the palette
source `src/tailwind.theme.css`, and the compiled sheet `src/assets/core.css`. Read-only on code.

## Gates at the reviewed head

```
$ npm run test:fast -- --include='**/chat-skill-row.component.spec.ts' \
    --include='**/chat-message.component.spec.ts' --include='**/chat-skill-row.stories.spec.ts' \
    --include='**/chat-message.stories.spec.ts' --include='**/agent-chat.component.spec.ts'
 Test Files  5 passed (5)
      Tests  94 passed (94)        (17 + 28 + 3 + 3 + 43)
   Duration  5.61s
exit 0

$ node .../check-chat-skill-row-message-contract.mjs
check-chat-skill-row-message-contract: rows 94,105 assigned to this spec
exit 0

$ node .../check-chat-skill-row-message-contract.mjs --contract
check-chat-skill-row-message-contract: rows 94,105 assigned to this spec, contract green
exit 0

$ node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs
check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded
exit 0

$ npx tsc -p tsconfig.spec.json --noEmit          -> exit 0, no diagnostics
$ npx tsc -p tsconfig.lib.json --noEmit --sourceMap -> exit 0, no diagnostics
$ rtk proxy npm run lint                          -> All files pass linting., exit 0
$ npm run check:lib-css                           -> ok src/assets/core.css
                                                     ok src/assets/tailwind.consumer.css
                                                     ok src/assets/tailwind.theme.css
                                                     All committed generated CSS matches its sources., exit 0
```

The suite count matches the report (17 skill-row, 28 message, 3 + 3 stories, 43 agent-chat).

## Pin proofs

Base pin `c7868d45` in a temporary worktree (node_modules symlinked; worktree removed after):

```
$ npm run test:fast -- --include='**/chat-skill-row.stories.spec.ts' \
    --include='**/chat-message.component.spec.ts' --include='**/chat-message.stories.spec.ts' \
    --include='**/agent-chat.component.spec.ts'
 Test Files  4 passed (4)
      Tests  74 passed (74)        (25 + 3 + 3 + 43)
   Duration  5.97s
exit 0
```

S1 pin `0aa6601` in a temporary worktree (worktree removed after):

```
$ npm run test:fast -- --include='**/chat-skill-row.component.spec.ts'
      Tests  15 passed (15)
   Duration  2.94s
exit 0
```

`git diff --stat c7868d45..0aa6601 -- src/agent/components/chat-skill-row` shows the pin commit
adds only `chat-skill-row.component.spec.ts` (236 lines): the skill-row behaviour tests were green
against the unchanged component. The pin holds at the head and at both pin points.

## The 25 existing message tests

`git diff c7868d45..HEAD -- src/agent/components/chat-message/chat-message.component.spec.ts` has
three hunks: the new `expectSlotRendered` helper, and the replacement of the single partial-walk
test by four named walk tests. Every other test and assertion is untouched;
`grep -c "  it("` = 28 (24 untouched + 4 walk). No skipped tests, no weakened assertion.

## Named probes

- Collision fix (`4d46fe0`) against the real sheet. Offsets in `src/assets/core.css`: `bg-white`
  (59098) compiles after `bg-primary-50` (53950) and `bg-error-50` (50344), and `text-neutral-500`
  (78881) after `text-error-600` (77166) — merging a base and a state string would have lost the
  user wash, the error surface and the failed status, as the fix commit states. At the head no
  element carries two competing surface strings: `bodyState.user|system|error` and `rolePending`
  are complete replacements selected by the role/pending state, `toolStatus` carries no colour and
  the `toolState` accent sits alone on the status span, and only `bodyState.pending` (`opacity-70`)
  is additive. Verified by reading the final template bindings and theme strings, not the commit
  message.
- Skill-row accent order: `.border` (37377) < `.border-l-4` (38596);
  `.border-neutral-200` (42148) < `.border-l-primary-500` (47383), `.border-l-success-500`
  (47539), `.border-l-error-500` (47189), `.border-l-neutral-400` (47318); `.border-t` (37996) <
  `.border-t-error-500` (47120); dark `.dark:border-neutral-700` (141515) <
  `.dark:border-t-error-400` (148300). The state accent and the error top border win in the
  shipped sheet.
- Utility completeness: every class token of both theme files resolves in `src/assets/core.css`
  (only `dcf-*` hooks and map keys are absent, as they should be). `src/assets/core.css` diff
  adds 12 utilities the new themes need (`bg-neutral-50`, `text-neutral-900`,
  `border-l-neutral-400`, `border-t-error-500`, `text-error-300`, `text-error-900`,
  `text-warning-900`, `dark:bg-warning-950`, `dark:text-warning-100`, `dark:border-warning-800`,
  `dark:border-t-error-400`, `leading-[1.45]`) and drops 3 unreferenced ones (`border-amber-300`,
  `dark:border-amber-800`, `text-neutral-400`); no unrelated churn.
- Untouched artifacts: `git diff c7868d45..HEAD --` for `skill-row.model.ts`, `src/agent/index.ts`,
  both stories, both story specs, `agent-chat/**`, `src/lib/i18n/data/en.json` and `pt.json`
  prints no diff. `src/agent/components/chat-message/chat-message.component.ts` is unchanged; the
  skill row `.ts` only adds `CommonModule` to `imports` (3 lines).
- Shared roadmap: neither `roadmap.md` nor `evidence/inventory.tsv` carries a committed diff from
  this delivery. Their working-tree modification (rows 94/105 assigned) is the orchestrator state
  the dispatch named; with it the contract-state and roadmap gates are green at this head. The
  implementer's run without that state (6 state errors, `48 ported, 18 pending, 0 in spec`) is the
  same tree, not a contradicting result.

## checks.md proofs

| Check | Verdict | Proof at this head |
| --- | --- | --- |
| C1 | pass | contract green; `chat-skill-row.component.scss` diff leaves only `:host { display: block }`; `theme.ts` holds the 12 slots + `state`, palette-only, no hex/`rgba`/`color-mix`/`--gx-*` (grep over the folder prints nothing) |
| C2 | pass | template binds every presentation class through `theme` (one literal `dcf-chat-skill-row__state` hook, non-presentation); `data-state`, `aria-expanded`/`aria-controls`, disabled trigger, `contentId` region kept; the four state values reach the root |
| C3 | pass | `theme.ts` carries `@module`, `@interface` with `@property` per slot and map, `@const`/`@type`/`@memberOf module:`, same shape as `chat-code-block/theme.ts` |
| C4 | pass | skill-row spec 17 tests green; view-model tests for all five helpers, rendering, dark palette and `enableDarkMode: false`, `IDecafComponent` signals, `expectSlotRendered` over 12 slots and 4 state accents (`stopped` through a direct theme render) |
| C5 | pass | README has the five sections and the scoped command; selector/`templateUrl`/`styleUrl`/`@Dynamic`/OnPush/`IDecafComponent`/`elementClass`/11 inputs/`toggle`/public members kept; model, barrel, story and story spec print no diff; story spec 3 tests green |
| C6 | pass | contract green; message `.scss` diff leaves only `:host { display: block; min-width: 0 }`; warning chips, `bg-neutral-950 text-neutral-100` and the pulse caret in `theme.ts`; no off-palette literal or `--gx-*` anywhere in the folder |
| C7 | pass | 27 slots and three maps rendered through `theme`; `data-role`, `aria-busy`, projections, part switch, GenUI seam and the `text`/`action-chip`/`attachment` hooks kept (agent-chat spec green) |
| C8 | pass | `theme.ts` JSDoc complete; maps typed `Readonly<Record<...>>` from the role/status unions; lib typecheck exit 0 |
| C9 | pass | 28 message tests green; four named walks over 27 slots, 6 `state`, 4 `bodyState`, 3 `toolState` keys, each entered in a state that renders it |
| C10 | pass | README five sections + scoped command, existing Usage/Inputs/Structured parts kept; component `.ts` untouched; story/story spec/barrel no diff; story spec 3 and agent-chat 43 green |
| C11 | pass | `check:lib-css` green at the head; `core.css` diff adds exactly the utilities the two themes need |
| C12 | pass | contract-state and `--contract` exit 0 with `rows 94,105 assigned to this spec`; roadmap exit 0 (173 rows, 8 in spec); rows 93/106 outside (gate); shared files carry no committed delivery diff |
| C13 | pass | 94 tests in one call; lint, both typechecks and `check:lib-css` exit 0 |
| C14 | pass | both catalogs print no diff; skill-row `agent.chat.skill.*` keys and English fallbacks unchanged in the template |

## Flagged points from the dispatch

- `CommonModule` outside the plan's file list: legitimate. `[ngClass]` requires it (or `NgClass`);
  the delivered sibling `agent-chat.component.ts` imports `CommonModule` for the same binding, and
  lint/typechecks/tests are green. Flagged deviation is recorded, not a finding. A narrower
  `NgClass` import would be a style preference, not a defect.
- State-surface fix (`4d46fe0`): sound, verified against the real sheet (section above). The final
  approach (complete-replacement strings plus one additive `opacity-70`) removes the collision
  instead of relying on compiled order.
- `neutral-*` vs the styling skill's `gray-*`: the approved plan (AC 1/AC 6) and the delivered
  `chat-code-block` analog name `neutral-*`; the skill table says `gray-*` and other delivered
  themes (`harness-ui`, `chat-reasoning`) use `gray-*`. The implementation follows its approved
  plan and the entry's reference; the family divergence across the program is an owner-level
  policy point, out of scope for this lane.
- `border-l-4` vs the former 3px: the plan names the accent colours, not the width; `border-l-4`
  is the shipped scale utility and compiles after `.border` (offset probe above). Small visual
  drift, no behavioural proof against it.
- Literal `dcf-chat-message__part--tool` beside `theme.part`: kept as a non-presentation selection
  hook (the message spec and the GenUI seam select it), the plan's slot list stops at 27, and the
  hook sits in the same `[ngClass]` binding. Accepted as the dispatch's flagged deviation.

## Findings

None blocking at this head.

## Notes (non-blocking)

1. `REPORT.md` and `chat-message/README.md` say "the 25 delivered tests kept unweakened"; the
   actual count is 24 untouched tests plus the partial walk replaced by four named tests (28
   total). Wording only; the diff confirms nothing else changed.
2. A `queued` tool status now renders the `toolState.running` (warning) accent, while the base
   stylesheet left `queued` at the muted status colour. Documented in `theme.ts` ("`queued` reads
   as `running`") and the README; visual-only, and the plan does not name `queued`. Worth an owner
   look when the message surface is next visited.
3. Spacing/typography snapped to the nearest scale step while moving into the theme: body padding
   `0.45rem/0.6rem` → `py-2 px-2.5`, body gap `0.3rem` → `gap-1.5`, avatar `1.6rem` → `size-7`,
   text `0.84rem` → `text-sm`, skill-row name `max-width: 22rem` → `max-w-80` (20rem). Consistent
   with the palette-utility shape; not proven by any failing run.
4. `theme.attachments`/`theme.actions` keep no user-role variant string; `listsUser`
   (`justify-end`) is merged beside them, which is safe (no competing property). Same pattern for
   `metaUser`.
5. Rendered-slot proofs assert class presence, not computed style; the compiled-order risk is
   covered by this review's offset probe and the README rule, not by a spec. The pre-existing
   "keeps one state class over its base slot in computed style with core.css loaded" test exercises
   two unrelated utilities, so it does not guard the state surfaces specifically. A future
   `resolvedUtilityValue` assertion on `bodyState.user` vs `body` would close that.
