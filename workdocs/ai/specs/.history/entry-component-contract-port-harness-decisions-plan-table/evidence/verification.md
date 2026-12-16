# Verification — harness-ui decisions and plan table (reviewer)

Reviewer run 2026-12-16, branch `newForAngularMigrations`. Reviewed HEAD `ba71e815`
(commits `a0216417`, `0a1938c5`, `ba71e815`) against base `7c37a225`. The working tree is clean
for this spec's files. Sibling slices (rows 5-8, rows 11-12, rows 76-77) share the checkout and
are not judged here.

## Gates at this head

Run one heavy job at a time, in the foreground.

| Gate | Command | Output |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-decisions*.spec.ts' --include='**/harness-plan-table*.spec.ts'` | `Test Files 4 passed (4)`, `Tests 22 passed (22)`, exit 0 (decisions component 10, decisions stories 3, plan-table component 6, plan-table stories 3) |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Contract gate (state) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-decisions-plan-table/check-harness-decisions-plan-table-contract.mjs` | `check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec`, exit 0 |
| Contract gate (`--contract`) | same script with `--contract` | `... rows 9 and 10 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 73 pending, 3 done, 12 in spec, 37 excluded`, exit 0 |

The roadmap count differs from the implementer record (`76 pending, 9 in spec`, later
`75 pending, 10 in spec`) because sibling planners moved rows 11-12 and 76-77 to `in spec` in the
shared worktree after the delivery commit. Rows 9-10 are `in spec
entry-component-contract-port-harness-decisions-plan-table` in both `roadmap.md` and
`evidence/inventory.tsv`; row 11 belongs to another spec.

## Live scenario (prose only, no screenshots — POLICY 2026-12-16)

Reused the Storybook dev server already running on port 6006 and drove the canvas with the
Playwright MCP browser (DOM probes and computed styles; no PNG produced, stored or indexed).

- `Components/Harness/Decisions` Default: root, count 1, `data-status="pending"`, the status pill
  testid and the A/B/C badge testid render; the recommendation badge renders; discuss renders on
  the pending card only; the recommended option paints its inset ring
  (`box-shadow: rgb(91, 46, 204) 0px 0px 0px 1px inset`), so `inset-ring-*` compiles under the
  installed Tailwind 4.3.5.
- States: the five statuses render in order; accents paint (pending primary `rgb(91,46,204)`,
  answered/approved success `rgb(0,191,165)`, rejected/cancelled danger `rgb(220,38,38)`); settled
  options are disabled and the discuss action is absent; the chosen line reads
  `Chosen: Local · operator`; pass/fail pill tones paint.
- Empty: count 0, `role="status"` empty text, no cards.
- Long content at 390 px: `document.documentElement.scrollWidth` = 390, host width 358, no
  horizontal overflow, pill stays on one line.
- Dark mode story: `html` and the component host carry `dcf-palette-dark`; the in-canvas
  `ngx-decaf-theme-toggle-button` is present; card surface white/3 %, text white, chosen option
  dark tint and dark accents paint.
- `Components/Harness/Plan Table` Default: three rows in order with `data-status`, numbered 1..3,
  three `th scope="col"`, the three state tones paint; the last row's bottom border computes
  `0px` while earlier rows compute `1px`.
- Empty: no table inside the component (the only `<table>` on the page is Storybook's hidden
  `sb-argstableBlock`), count 0, `role="status"` empty text.
- Long content at 390 px: six rows numbered 1..6, `scrollWidth` = 390, last row border `0px`.
- Dark mode story: host dark, root surface white/3 %, header white/4 %, the three pill tones paint,
  the last row border stays `0px`.
- Defects found during the walk are recorded as blocking findings B1 and B2 below.

## Checks

| Check | Result |
| --- | --- |
| C1 | pass — six decisions artifacts, flat files gone, `public-api.ts` exports class + `HarnessDecision` from the folder (contract gate green) |
| C2 | pass — `templateUrl`/`styleUrl`, no inline `template:`/`styles:`, `.scss` holds only `:host { display: block }` |
| C3 | pass — selector, `decisions` default `[]`, `choose`/`discuss`, kept `OnPush`, `statusClass`/`optionIndex`, unchanged `HarnessDecision`; spec drives input and DOM |
| C4 | pass — spec imports `../../evals/eval-fixtures`; fixture diff is the one-line type import; 7 kept tests pass |
| C5 | pass at the class level (29 slots + maps asserted through the DOM) — but the rendered cascade drops two declared backgrounds, see B2 and B1 note; the slot assertion does not catch competing utilities |
| C6 | pass — no off-palette hex, no `color-mix`/`Highlight`, no relative `src/lib` import; every colour has its `dark:` counterpart in the same string |
| C7 | pass — all history testids preserved, `chat-decision-status-<id>` and `chat-decision-option-index-<id>-<index>` render; no `.dc-*` queries left |
| C8 | pass for behavior (empty/count/kind/status/options/recommendation/A-B-C/choose/discuss/settled/chosen/decidedBy/disabled); the chosen option's light success tint does not paint (B2) |
| C9 | pass — `IDecafComponent` members, `@Dynamic()`, dark toggle inside `untracked` (spec + live) |
| C10 | pass — README sections: what it is, consumer API, rules, i18n, testids, gotchas, spec |
| C11 | pass — six plan-table artifacts, flat files gone, `public-api.ts` exports class + both types |
| C12 | pass — external template/style, selector, `steps` default `[]`, kept `OnPush`, empty state with no table, semantic numbered table with `th scope="col"` and `data-status` |
| C13 | pass — `IHarnessPlanTableTheme`/`harnessPlanTableTheme`, 13 slots + `stateTone` (3) + the shared `row`/`cell`, asserted through the DOM; `#15803d` gone; palette-only; no relative `src/lib` import |
| C14 | pass — testids preserved, `chat-plan-state-<index>` renders, `.plan-state` query replaced, 3 kept tests |
| C15 | pass — `IDecafComponent`, `@Dynamic()`, dark toggle; README documents API, empty/numbering/status rules, `harness.chat.plan.state.` prefix, testids, gotchas, spec |
| C16 | pass — stories untouched; decisions closes with `DarkMode` (Default, Approval, States, Empty, Long content + Dark mode) and plan table closes with it too; JSDoc characteristics kept; story specs pass unchanged |
| C17 | pass — entry README adds only the two decisions/plan-table lines; the sibling recovery-card line is untouched by this spec (`git show ba71e815 -- src/harness-ui/README.md` is `+2 -0`) |
| C18 | pass — `evidence/index.md` records all seven gate commands with results and states the no-screenshot policy; minor wording: it records the typechecks as "no output" while both print `TypeScript: No errors found` |
| C19 | pass — rows 9-10 `in spec ...` in `roadmap.md` and `inventory.tsv`; row 11 in another spec; roadmap and both contract modes exit 0 |
| C20 | pass — 4 files; 22 tests, not the planner's 16: the 6 extra are the contract tests C5/C9/C13/C15 require, the kept 7 + 3 tests are unchanged in count. Flagged in `REPORT.md` |
| C21 | pass — lint and both TypeScript gates green |

## code-reviewer skill findings

- Universal rules: no security, async, resource or exception findings in the delivery. No
  secrets, no debug statements, no suppressions, no `any`/`@ts-ignore`, no floating promises.
- TypeScript rules: no `!` non-null assertions outside spec helpers with prior `expect`, no `var`,
  no `==`; types are literal and `as const satisfies` keeps the theme checked.
- `code_quality_checker.py` scores `theme.ts` low (46/100, 72/100) only for long class strings and
  literal counts — a mapping table, a documented false positive; the component and spec files score
  100/100.
- `pr_analyzer.py` flags "SQL injection" inside `graphify-out/graph.json` (generated graph data),
  and Conventional-Commits shape on the titles — both do not apply: the generated graph is not
  code, and the repository owner rule deliberately prefixes `DECAF-26` ahead of the type.

## Flagged decisions reviewed

- Two roadmap rows in one spec: accepted (`reports two small components`, disjoint folders, the
  roadmap allows up to two rows per spec).
- Folder moves: accepted, the same pattern as rows 1-8; `public-api.ts`, the eval-fixture import
  and the entry README reconcile the paths, and no stale flat import remains in `src`.
- Additive test hooks: accepted; purely additive testids on existing elements.
- `uid` input defaulting to the generated id: accepted; the field initializer runs per instance
  and the analog (`session-activities`) uses the same shape.
- `kindTone` map: accepted; the old `is-approval` binding had no CSS rule, so no visual rule is
  lost; the approval tone now paints (`warning` surface measured in dark).
- Extra `row`/`cell` slots: accepted; they replace the old `td` descendant rule and render
  (verified: rows carry the border, the last row computes `0px`).
- `inset-ring` for the recommended option: accepted; verified as a real inset box-shadow in the
  live DOM. Good call against the competing-border problem.
- `eval-fixtures.ts` import: accepted; one-line type-only import, module shape unchanged.
- 22 tests vs the planner's 16: accepted; the 6 extra are the contract tests the criteria demand.
- Token report: planner and implementer say `not available`; recorded as a note, not a block
  (the rules accept `not available` when the harness exposes none).

## Blocking findings

### B1 — dark mode: active A/B/C badge unreadable (competing dark utilities)

`optionIndex` carries `dark:bg-white/10` and `optionIndexActive` carries `dark:bg-primary-400`
plus `dark:text-gray-900`. The base background wins the cascade while the active text wins, so the
chosen/recommended badge renders near-black text on a near-black surface.

Probe at `iframe.html?id=components-harness-decisions--dark-mode&viewMode=story` (same on the
States story with `globals=theme:dark`):

```
htmlDark: true
hostDark: true
badgeBg:    oklab(0.999994 0.0000455678 0.0000200868 / 0.1)   // dark:bg-white/10
badgeColor: oklch(0.21 0.034 264.665)                          // dark:text-gray-900
```

Composited over the card surface this is `rgb(33,33,33)` background with `rgb(16,24,40)` text —
contrast `1.10:1` (WCAG AA needs 4.5:1).

Required: the badge background is `dark:bg-primary-400` (light purple) with its dark text tone.
Root cause is the same competing-utility class the `optionRecommended` flag already names; the
theme-slot test passes because it asserts class presence, not the cascade outcome.

### B2 — light mode: the chosen option's success surface never paints

`option` carries `bg-transparent` and `optionChosen` carries `bg-success-50`. `bg-transparent`
wins the cascade in light mode, while the success border does paint. The old component rendered
`background: var(--dcf-alias-state-success-soft, #dafbe1)` for the chosen option; the palette
mapping drops that rule.

Probe on `Components/Harness/Decisions` States:

```
className:  "... bg-success-50 bg-transparent ... dcf-harness-decisions__option--chosen ..."
computedBg: rgba(0, 0, 0, 0)
computedBorder: rgb(0, 191, 165)
```

Required: the chosen option's computed background is the success-50 surface (dark mode already
paints `dark:bg-success-500/10` because it has no competitor). Fix the base/modifier split so the
chosen surface wins, and add a rendered (computed-style) assertion so the slot proof catches this
class of conflict.

## Notes (not blocking)

- `option` adds `disabled:opacity-70`, which dims every settled option. The old component had no
  dimming; confirm it is intended rather than a side effect of the port.
- `evidence/index.md` records both typechecks as "no output"; both commands print
  `TypeScript: No errors found`. Wording only.
- Roadmap counts in the implementer evidence drift from this head because sibling planners moved
  rows 11-12 and 76-77 to `in spec` in the shared worktree; the gate itself is green.
- The shared Storybook first 404'd on `src/harness-ui/projects/harness-scoped-credentials.component.ts`
  while the rows 11-12 sibling moved it mid-flight; it recovered once that sibling updated the
  barrel. Not a finding against this spec.

## Verdict

`CHANGES REQUESTED` — 2 blocking findings (B1, B2).

## Tokens

- reviewer: not available (the harness exposes no token counters for this run).

## Review round 1 — cascade fix (B1/B2 closed)

Reviewed the incremental diff `git show 7c4d9487` (parent `3bc56f6c`) at head `7c4d9487`. The
commit touches only this spec's decisions files, its REPORT/evidence and the generated graph.

- Fix shape: `optionClass` returns `optionChosen` INSTEAD of `option` (recommended ring appended),
  `optionIndexClass` returns `optionIndexActive` INSTEAD of `optionIndex`. Both state slots are
  complete class strings, so no `bg-*`/`border-*`/`dark:bg-*` utility competes on the element.
- B1 closed: on the real Dark mode story (`components-harness-decisions--dark-mode`) and States
  with `globals=theme:dark` the active badge computes `background oklch(0.62622 0.156047 287.201)`
  (primary-400) and `color oklch(0.21 0.034 264.665)` (gray-900), contrast `4.77:1` (was `1.10:1`);
  no base badge class is stacked. Light active badge computes `rgb(91, 46, 204)` primary-500 with
  `rgb(255, 255, 255)` text.
- B2 closed: on States in light mode the chosen option computes
  `background oklch(0.971999 0.0132661 178.265)` (success-50), border `rgb(0, 191, 165)`
  (success-500), text gray-900; `bg-transparent` is absent. The plain option stays transparent with
  the neutral border and the base badge stays gray.
- Chosen + recommended stack still works: success surface plus the primary inset ring paint
  together (different properties).
- Test substitute judged acceptable: the cascade test asserts the winning class set (state present,
  base absent, both directions) and that `bg-success-50`, `bg-transparent`, `bg-primary-500`,
  `dark:bg-primary-400`, `text-white` and `dark:text-gray-900` are compiled in the committed
  `src/assets/core.css`. This fails if the previous stacking returns. It is the repository's
  established pattern (`chat-artifact-console`, `agent-chat`, `chat-suggested-actions`,
  `chat-history-item` specs read `core.css`); a jsdom `getComputedStyle` assertion on Tailwind
  palette declarations would be vacuous. Residual gap: a NEW competing utility introduced inside a
  complete variant later is not caught by the unit test — the README gotcha documents the rule and
  the browser walk remains the visual gate. Not blocking.
- Gates at `7c4d9487`: scoped suite `Test Files 4 passed (4)`, `Tests 23 passed (23)`, exit 0
  (decisions component 11); lint `All files pass linting.`, exit 0; spec and lib typechecks
  `TypeScript: No errors found`, exit 0; contract gate state and `--contract` green, exit 0;
  roadmap gate `173 rows, 48 ported, 71 pending, 3 done, 14 in spec, 37 excluded`, exit 0.
- `REPORT.md` review-round numbers match the probes (success-50 `oklch(0.972 0.0133 178.265)`,
  dark badge contrast `4.77:1`); no estimated values.

Verdict: `APPROVED`. B1 and B2 closed; remaining notes are non-blocking.
