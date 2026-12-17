# Review head — entry component contract port, harness-ui slice (provider manager)

- Reviewed delivery: commits `d1369d8d` + `7998ea63` + `a160d1df` on `newForAngularMigrations`
  (`git diff cba7beea..a160d1df`); planner base `7c7645858a8e964ff8f70be46c5d14ed6c1f16a0`.
- Reviewer run: 2026-12-16, 02:48-02:56 local. After `a160d1df`, the tree received parallel
  commits from the memory-recovery spec (`b51405bf`) and further uncommitted work for the next
  specs; none of it touches the reviewed files (`git diff a160d1df -- <reviewed paths>` is empty).
  It is out of scope for this review and was not judged.
- Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
  (2026-12-16) - no screenshots; the live check below is prose only.

## Gate reruns at the reviewed head

Run one heavy job at a time, from the repository root, at the `a160d1df` tree.

| # | Gate | Command | Result |
| --- | --- | --- | --- |
| 1 | Scoped unit | `npm run test:fast -- --include='**/harness-provider-manager*.spec.ts' --include='**/harness-providers.page*.spec.ts'` | `Test Files 3 passed (3)`, `Tests 56 passed (56)` - component 35, host page 18, story 3; duration 5.99 s |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/check-harness-provider-manager-contract.mjs` | `check-harness-provider-manager-contract: row 4 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node .../check-harness-provider-manager-contract.mjs --contract` | `check-harness-provider-manager-contract: row 4 assigned to this spec, contract green`, exit 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 82 pending, 3 done, 3 in spec, 37 excluded`, exit 0 |

The `evidence/index.md` gate block matches these outputs. The contract and roadmap gates were
re-run after the parallel commit landed and still exit 0 (roadmap counts move with the next
spec's row assignments, which are outside this delivery).

## Checks

| Check | Result | Proof |
| --- | --- | --- |
| C1 | pass | Six artifacts present at `src/harness-ui/providers/harness-provider-manager/` (`.ts`, `.html`, `.scss`, `theme.ts`, `.spec.ts`, `README.md`); `public-api.ts` exports the class, alias and nine helpers from the folder; host page imports the folder; contract gate green |
| C2 | pass | Component has `templateUrl`/`styleUrl`, no inline `template:`/`styles:`; `.scss` is the `:host { display: block; }` rule only; contract gate green |
| C3 | pass | Selector, ten inputs (defaults unchanged), seven outputs, `OnPush` kept, `ngOnInit` auto-open, public signals/methods, `computed` ids; spec proves inputs through the DOM; contract gate green |
| C4 | pass | Helper diff against `7c764585` is comment/type-only; exports and signatures identical; helper tests unchanged and green |
| C5 | pass | 38 slots + five badge + two test keys in `theme.ts`; contract gate green |
| C6 | pass | No off-palette hex in `.ts`/`.html`/`.scss`/`theme.ts` (contract gate) and no relative `src/lib` import (package import `@decaf-ts/for-angular`, same as the session-activities analog) |
| C7 | pass | Every data-testid preserved and the two additive hooks rendered; component spec has no `.hpm__` query (`grep -rn "hpm__" <spec>` exit 1) |
| C8 | pass | Validation, redaction, payload, lifecycle, removal, busy/test/timeout and default-fallback tests unchanged and green; live walk below |
| C9 | pass | `@Dynamic()`, `IDecafComponent` members, `uid` input defaulting to the generated id, dark toggle in `untracked` (same shape as `DcfCardComponent`/session-activities); spec green |
| C10 | pass | `renders every theme slot through the DOM` walks all 36 string slots against the rendered DOM and every badge/test key through `[data-state]`, reading `harnessProviderManagerTheme` only; the assertion would fail if a slot stopped rendering (tokens include the unique `hpm__*` prefix) |
| C11 | pass | README has What it is, Consumer API, validation rules, redaction contract, form lifecycle, removal confirmation, i18n, data-testid contract, gotchas and spec command |
| C12 | pass | Story keeps the twelve state stories and the closing `Dark mode` story with the module JSDoc characteristics; story spec green; live walk below |
| C14 | pass | `evidence/index.md` records all gate commands with their outputs and both contract modes |
| C15 | pass | At `a160d1df`, `roadmap.md` and `inventory.tsv` row 4 read `in spec entry-component-contract-port-harness-provider-manager` (spec column filled) and row 5 is `pending`; roadmap gate exit 0 |
| C16 | pass | `src/harness-ui/README.md` names the provider manager among the converted screens and keeps the remaining-inline parity sentence |
| C17 | pass | Scoped run: 3 files / 56 tests (component 35, page 18, story 3) |
| C18 | pass | Lint `All files pass linting.` |
| C19 | pass | Both typechecks `TypeScript: No errors found`, exit 0 |

## Code review (code-reviewer skill)

Loaded `code-reviewer` SKILL.md, `rules/universal.md` and `languages/typescript.md`; read every
changed file of the delivery plus the deleted base component. No blocking finding: no secret,
`innerHTML`, floating promise, empty catch, unjustified `any`/`!`, off-palette hex or relative
`src/lib` import in the changed production code. The class logic diff against the base is the
move plus the contract additions (theme/`IDecafComponent`/dark effect); the template diff is the
class-slot binding, the two additive testids and the invalid-control class switch.

Notes (non-blocking):

1. `checks.md` C17 and plan AC17 still say the component spec has 31 tests; the delivered spec has
   35 because AC10 added four contract tests. The proof (spec run green) is unaffected; the text is
   planner-owned and was not edited.
2. `src/stories/harness-ui/harness-provider-manager.stories.ts:78` and two page specs
   (`harness-providers.page.spec.ts:607`, `providers.page.spec.ts:162`) still query `.hpm__*`
   styling hooks. AC7 scopes the testid-only rule to the component spec (which complies); the theme
   deliberately keeps the hooks as stable selectors (component README, Gotchas). Pre-existing
   queries, still valid.
3. The REPORT deviation says the `models`/`defaultModel` errors swap to the complete invalid slot;
   the template swaps `inputInvalid` on `id`/`label`/`baseUrl`/`credential` only. `models` and
   `defaultModel` keep the normal control classes and still carry `aria-invalid` plus the alert
   line. The base had no invalid-control styling at all, so no regression; the report wording is
   broader than the code.
4. `uid` default uses a module counter, so ids are unique per page session, not SSR-stable. No SSR
   path in this repository; no action.

## Live scenario (prose only, POLICY 2026-12-16)

Storybook: the dev server running on port 6006 (started 01:47 by the implementation run) served a
stale pre-change bundle - the row default selects had `id="harness-provider-manager-0-default-*"`
but `data-testid=null`, while HEAD binds `provider-default-model-<id>`; no `provider-form-*-error`
testids existed. It was stopped and restarted once on the same port
(`npm run storybook -- --port 6006 --no-open`); the fresh bundle renders the additive hooks. The
app dev server on 8110 was reused as found.

`Components/Harness/Provider Manager` in the fresh Storybook, light: Default renders two rows with
enabled/ok and disabled/missing badges, the ok and error test lines, three row default-model selects
with the new testids and no credential material in the text; Add form opens prefilled
(`ops-self-hosted`); Validation errors show the label/baseUrl/models/credential error hooks with
`aria-invalid`; Edit form opens `ops-gateway` with a readonly id; Busy test disables the Test button,
prints `Testing...` and carries `hpm__button--disabled`; Removal confirm lists the pinned session,
Removal without pinned sessions states so; Submit error and Success message render their lines; Empty
records renders the notice and hint. Dark mode story enters with `dcf-palette-dark` on
`documentElement` and on the `ngx-decaf-harness-provider-manager` host, title computed
`rgb(255, 255, 255)`, row surface `oklab(... / 0.03)`; the in-canvas toggle is present
("Switch to light mode") and clicking it returns the story and the host to light
(title `oklch(0.21 0.034 264.665)`, row `rgb(255, 255, 255)`).

The live app `/harness/providers` (fresh bundle) renders three rows with default/enabled/disabled/ok/
missing badges, ok and error test lines, three `provider-default-model-<id>` selects; the Add form
shows the new inline error hooks with `aria-invalid`; Edit opens `openai` with readonly id and blank,
`type="password"` credential/api-key inputs (no key material in the body); Remove opens the
confirmation without pinned sessions. The shell dark toggle flips `documentElement` and the component
host to `dcf-palette-dark` (white title, translucent dark row) and restores light. The busy Test
state on the app was not observable (the mock answered between commands); it is proven by the
component spec and the Busy test story.

## Flagged decisions

- Folder move: reconciled - no stale flat-path import remains (`grep` over `src`/`tests` empty),
  `public-api.ts`, the host page, both app-page imports and the story resolve the folder path.
  Accepted.
- Additive testids: additive only, documented in the component README, driven by the spec; no
  behavior change. Accepted.
- `uid` input: defaults to the generated id, keeps `headingId`/`removalTitleId`/`fieldId`/
  `fieldHintId`/`defaultModelId` working, unique per instance and overridable; proven by the spec
  and the DOM walk. Accepted.
- Roadmap row 4 stays `in spec ...` at review: correct at this head - the spec's own contract gate
  hard-codes that status and an implementer never writes `done`. The closing step must flip row 4
  in `roadmap.md` and `inventory.tsv` to `done <sha>` after review/archive, like rows 1-3.
- App-page import edits outside the spec file list: required by the move (`tsconfig.spec.json`
  type-checks `src/app`); flagged, accepted.
- `decaf-angular-component` SKILL.md reword (one line): meaning preserved ("arbitrary
  background/text color utility with an off-palette value"), removes the example Tailwind's scanner
  turned into generated CSS; flagged, accepted. The generated `core.css` is not part of the diff.

## Verdict

APPROVED - 0 blocking findings; four notes above.

## Tokens

- reviewer: not available (the harness exposes no token counters to this delegate)
