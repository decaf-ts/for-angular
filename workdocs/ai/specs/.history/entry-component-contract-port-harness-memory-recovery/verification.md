# Verification — entry component contract port, harness-ui slice (memory skills and recoverable group)

Reviewer run: 2026-12-16, branch `newForAngularMigrations`. Delivery head under review:
`7c37a225` (S1 `b51405bf`, S2 `f5e2881e`, S3 `7c37a225`), base `7998ea639bf57774abc11a608972d9641e1ccc39`.

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no screenshots produced, stored or indexed. The live check below is prose only.

## Head and tree state

- `git log --oneline 7998ea63..HEAD` at the start of the review showed the delivery's three
  commits on top of the base. A sibling slice (roadmap rows 7-8) was active in the same checkout:
  it moved `src/harness-ui/recovery/harness-recovery-card` and `src/gen-ui/.../genui-visual`
  during the review and committed `d22474b6` after the delivery head. That work is not judged
  here.
- The delivery's own paths are identical at `7c37a225` and at the tree reviewed:
  `git diff --name-status 7c37a225..HEAD -- src/harness-ui/memory src/harness-ui/recovery/harness-recoverable-group
  src/harness-ui/recovery/harness-recovery.types.ts src/harness-ui/README.md
  src/app/pages/harness/memory-skills src/stories/harness-ui workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery`
  printed nothing; `src/harness-ui/public-api.ts` still exports both classes from their folders
  (lines 133 and 231).
- One transient effect is recorded for honesty: a first `npx tsc -p tsconfig.spec.json` run while
  the sibling was mid-move printed `TS2307 ... harness-recovery-card.component` and two `TS7006`
  in `harness-recovery-card.stories.ts`; the immediate rerun, with the sibling tree consistent,
  exited 0. Those errors never involved this delivery's files.

## Checks (one row per checks.md entry)

| Check | Result | Evidence at the reviewed head |
| --- | --- | --- |
| C1 | pass | Contract gate `--contract` exit 0; both folders carry the six artifacts; flat files absent (`ls src/harness-ui/memory/harness-memory-skills.component.*` → no such file); `public-api.ts:133` folder path; page and page spec import the folder path. |
| C2 | pass | `templateUrl`/`styleUrl` only; `grep -n "template:\|styles:"` in both components → none; both `.scss` are exactly `:host { display: block; }`. |
| C3 | pass | Scoped lib run green; selector/defaults/outputs inspected in `harness-memory-skills.component.ts:66-123`; OnPush kept (`:68`); ids derive from `uid()` (`:91`, `:390-403`); the demo page spec drives `available`, `busy` (`aria-busy`, disabled rename) and `error`. |
| C4 | pass | Alias export retained (`harness-memory-skills.component.ts:419`); imports from `../harness-memory.types`; `harness-memory.types.ts` unchanged (not in the diff); its 33-test spec untouched. |
| C5 | pass | `theme.ts` interface + `as const satisfies` const with 39 slots and four `badgeState` keys; spec `declares exactly the thirty-nine...` and `renders every theme slot through the DOM from the theme constant` green. |
| C6 | pass | Contract gate hex scan green; manual `grep -rnE '#[0-9a-fA-F]{3,8}'` over the four own files → none; no `src/lib` relative import. |
| C7 | pass | Old/new testid sets diffed: all 36 constant ids and the four per-id families preserved, `memory-field-error` added on both inline field errors; spec queries testids/roles only. |
| C8 | pass | The 15 original memory tests are byte-identical by name (`diff` of `it('...'` lines shows only the four appended cases); scoped run green. |
| C9 | pass | `implements IDecafComponent`, `@Dynamic()`, `enableDarkMode`, dark effect inside `untracked` (`:196-202`); spec `implements IDecafComponent...` and `follows the media service dark palette...` green. |
| C10 | pass | Walk: `src/harness-ui/memory/harness-memory-skills/README.md` has What it is, Consumer API, Preview and confirmation rules, Custom root and evolution settings, i18n keys with params, data-testid contract, Gotchas and the spec command. |
| C11 | pass | Contract gate exit 0; recovery folder has the six artifacts; flat files absent; `public-api.ts:231` folder path. |
| C12 | pass | External template/styles; selector, `items` default `[]`, `openSession`, OnPush kept; empty render, session-id fallback and native button `title` asserted by the kept tests; scoped run green. |
| C13 | pass | Six-slot `theme.ts` interface + const; spec asserts every slot through the DOM; the two hex fallbacks gone; manual hex/`src/lib` scan clean. |
| C14 | pass | `recoverable-group` and `recoverable-<sessionId>` kept; `recoverable-label`/`recoverable-title`/`recoverable-badge` added; the four original tests kept with the class queries replaced by testid/role queries (`diff` of the old spec confirms). |
| C15 | pass | `IDecafComponent` surface, `@Dynamic()`, media dark toggle; README walked: What it is, Consumer API, Empty/title/badge rules, i18n keys and fallbacks, data-testid contract, Gotchas, spec command. |
| C16 | pass | `git diff --name-status 7998ea63..HEAD -- src/stories` → empty (both stories untouched); 12 + 5 exports including the closing `Dark mode`; both story specs pass unchanged. |
| C17 | pass | Walk: `src/harness-ui/README.md` names `HarnessMemorySkillsComponent` and `HarnessRecoverableGroupComponent` among the `theme.ts`-converted screens and keeps the remaining-inline parity sentence. |
| C18 | pass | `evidence/index.md` records each gate with exit status; see note N1 for the quoted tsc line. No PNG produced, stored or indexed. |
| C19 | pass | Roadmap rows 5-6 read `in spec entry-component-contract-port-harness-memory-recovery` in `roadmap.md` and `evidence/inventory.tsv`; row 7 is assigned to the sibling recovery-card spec, outside this one. `check-roadmap.mjs` exit 0; the slice gate exits 0 in both modes. |
| C20 | pass | `npm run test:fast -- --include='**/harness-memory-skills*.spec.ts' --include='**/harness-recoverable-group*.spec.ts'` → `Test Files 4 passed (4)`, `Tests 32 passed (32)`; `npm run test:app` → `Test Files 75 passed (75)`, `Tests 439 passed (439)`; `memory-skills.page.spec.ts` has 5 tests. The delivered counts are 19 + 7 (the four appended contract cases), flagged in REPORT; see note N2. |
| C21 | pass | `rtk proxy npm run lint` → `All files pass linting.`; `npx tsc -p tsconfig.spec.json --noEmit` exit 0; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` exit 0. |

Commands and outputs (reviewer rerun):

```text
$ npm run test:fast -- --include='**/harness-memory-skills*.spec.ts' --include='**/harness-recoverable-group*.spec.ts'
 ✓ src/harness-ui/recovery/harness-recoverable-group/harness-recoverable-group.component.spec.ts (7 tests)
 ✓ src/stories/harness-ui/harness-memory-skills.stories.spec.ts (3 tests)
 ✓ src/stories/harness-ui/harness-recoverable-group.stories.spec.ts (3 tests)
 ✓ src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.spec.ts (19 tests)
 Test Files  4 passed (4)
      Tests  32 passed (32)

$ npm run test:app
 Test Files  75 passed (75)
      Tests  439 passed (439)

$ rtk proxy npm run lint
All files pass linting.

$ npx tsc -p tsconfig.spec.json --noEmit ; echo spec-exit=$?
spec-exit=0
$ npx tsc -p tsconfig.lib.json --noEmit --sourceMap ; echo lib-exit=$?
lib-exit=0

$ node workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/check-harness-memory-recovery-contract.mjs
check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec        (exit 0)
$ node .../check-harness-memory-recovery-contract.mjs --contract
check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green  (exit 0)
$ node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs
check-roadmap: 173 rows, 48 ported, 78 pending, 3 done, 7 in spec, 37 excluded  (exit 0)
```

The roadmap counts differ from the implementer's record (`80 pending, 5 in spec`) because the
sibling planner moved rows 7-8 into a spec and edited rows 9-10 in the shared roadmap after the
delivery head; the gate itself is green.

## Theme verification

- Memory: 39 slots and four `badgeState` keys read from `harnessMemorySkillsTheme` and asserted
  against real DOM elements by `expectSlotRendered` (any element carrying every token of the class
  string). Every slot is bound in `harness-memory-skills.component.html` (`root` through
  `elementClass()`, `badgeState` through `badgeClasses()`); no slot is asserted only by reading the
  constant. Colours are Tailwind palette utilities (`gray`, `white`, `primary`, `success`, `error`)
  with `dark:` counterparts; zero off-palette hex in `.ts`/`.html`/`.scss`/`theme.ts`.
- Recoverable: six slots, same DOM assertion; badge uses `warning-300/50/700` plus `dark:` pairs.
- Live: `Components/Harness/Memory Skills` Default rendered the heading, hint, actions and the
  six-column table with the opt-out badge on the second row (region "Memory skills", caption
  "Memory-backed skills with their layer, root, link count, and version."). `Rename apply` opened
  the panel with four preview rows (`changed`, `changed`, `unchanged`, `read-only`) and an enabled
  Apply; the input carried the palette text-field classes. `Settings` rendered the root input and
  the dedupe block; `History and undo` rendered two rows with undo only on the reversible one.
  `Empty` rendered the empty notice; `Unavailable` rendered nothing. `Dark mode` put
  `dcf-palette-dark` on the host and on the document and the root computed `color: rgb(255,255,255)`.
  `Components/Harness/Recoverable Group` Default rendered the label, three rows with the full
  `title`, the session-id fallback and the `interrupted` badge; `Empty` rendered nothing;
  `Untitled` rendered the ids; `Dark mode` put `dcf-palette-dark` on the host, computed the badge
  in the `warning-400` palette value and carried the in-canvas `ngx-decaf-theme-toggle-button`.
  No console errors from these stories (only the shared translate deprecation and the pre-existing
  `NG0956` tracking warnings). The demo app at `http://localhost:8110/harness/memory-skills`
  rendered the surface with three rows and no console errors (the page import change works in the
  real app). No screenshot was taken.

## Code-reviewer pass

Skill: `code-reviewer` (skills repo `code-reviewer/SKILL.md`, `rules/universal.md`,
`languages/typescript.md`). Analyzer: complexity 7/10 (two components, one 1144-line file split into
six artifacts, 46 spec cases). Findings:

- No code-change, security, async, resource or exception-handling findings in the delivery's files.
  The work is presentation-only: no I/O, no persistence, no user-controlled sink.
- False positives, dismissed: the "potential SQL injection" hit is `graphify-out/graph.json`
  (generated artifact committed by the repository's pre-commit graphify rule), and the
  conventional-commit complaints target the `DECAF-26` prefix, which the repository's own rule
  mandates ahead of the Conventional Commit type.
- Test judgment: the theme tests would fail if a slot were dropped or not rendered (they require an
  element with every token of the class string); the dark tests assert the rendered host class, not
  the constant; the four original recoverable tests and the 15 original memory tests are kept
  unchanged; no redaction or confirmation assertion was weakened.

## Findings

No blocking finding. Notes (never blocking, per the session contract):

- N1 — Evidence wording for the typechecks. `checks.md`/`evidence/index.md` record the tsc gates as
  printing `TypeScript: No errors found`; plain `npx tsc -p ... --noEmit` prints nothing on
  success. The gates pass with exit 0 (rerun above); the quoted line is the program's inherited
  wording, not the literal output. Correct the line in the next slice's checks.
- N2 — Stale counts in check C20. C20 names the pre-contract counts (memory 15, recoverable 4);
  the delivered component specs are 19 and 7 because four and three contract cases were appended,
  as REPORT's flagged decision explains. The four original specs still pass. The check text should
  be updated by the planner (stop-and-ask), not by another implementation round.
- N3 — Entry README scope. `src/harness-ui/README.md` also names `HarnessProviderManagerComponent`,
  completing row 4's C16 in this slice's commit; the edit is additive and rewrites no other
  statement. REPORT says the edit names "both converted screens" and does not mention it.
- N4 — `headingId` became a `computed` signal (was a plain string). No consumer reads it
  (`grep` over `src` finds it only in the component), the README documents the new derivation, and
  the spec asserts it. Worth keeping in mind as a public type change of an exported class.
- N5 — Pre-existing `NG0956` tracking warnings from the unchanged `@for`/`track` expressions; not
  introduced or worsened by this slice.

Flagged decisions in REPORT and plan: all reasonable and non-blocking. The two-row scope, folder
moves, additive test hooks, `uid` inputs, checkbox `focus-within` ring, child-variant table styling
and separate spec cases preserve behavior and the stated slot contract.

## Tokens

- reviewer: not available (the harness exposes no token counts for this run)
