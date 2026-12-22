# REPORT: BUG-22-12-2026-12 the harness fades the select chevron in dark

**Base commit:** `ccd2fb9f` (this repository, where only planner files change). The fix lands in
`/home/demerson/development/pdm/harness`, branch `refactoring`, base `30a90baa` plus that tree's uncommitted work.

**Route:** bug (`workdocs/ai/artifacts/BUG-22-12-2026-12-harness-primary-tint-fades-the-select-chevron.md`, written by the planner). A defect in one style mapping; no migration, no
public contract break.

## Playbook: bug-fix

Reproduced 2/2 on the owner's page, cause confirmed, decision P1. Evidence is under `evidence/` (git-ignored):
`REPRO.md`, `repro.cjs`, `before-repro-1.log`, `before-repro-2.log`, `prototype-fix.log`,
`computed-styles-and-rules.log` (every matched rule of every part, both apps, both palettes), `success-state.log`,
`ion-select-popover.log`, `primary-tint-foreground-css.test.ts.draft`.

## Verdict per colour

Default harness palette, dark. The owner's page has no `ion-select`; this is the custom combobox of `ngx-decaf-select`.

| Part | Computed | Winning rule | Verdict |
| --- | --- | --- | --- |
| Panel background, border | card background, harness border | harness `global.scss`, rule `[class~="bg-white"][class~="border"]` | Correct: harness tokens |
| Selected row background | `--dcf-harness-bg-2` | harness `global.scss`, rule `[class~="dark:bg-gray-800"]` | Intended: harness gray replaces the library tint while the row is active |
| Texts, check mark | harness foreground; primary step 400, neutral here | harness rule for `text-gray-*`; library utility | Correct |
| Green border and ring | `#4ade80`, harness success | library success state, painted by harness `global.scss` | Not a leak. Owner decision, `TICKET-22-12-2026-06` |
| Chevron | primary at 16%, 1.53:1 | library `dark:text-primary-tint` with the harness value | **Defect, harness mapping. This fix** |

In light every part is legible and uses harness tokens.

## Hypotheses

- **H1: Ionic defaults leak into the popover. Dropped for the owner's page**, which renders no `ion-select` and no
  `ion-popover`. On the real `ion-select` branch one Ionic rule does win; filed as `BUG-22-12-2026-13`.
- **H2: the harness value of `primary-tint` fades the chevron. Confirmed.** The matched rule is the library utility, its
  value is `--dcf-harness-color-primary-tint`, and replacing only that value gives 10.1:1. The library demo, with the same
  classes, gives 15.14:1.
- **H3: the green is the focus colour. Dropped.** The focus token is gray (`oklch(0.62 0.002 250)`). Green appears after a
  change plus blur, with the `border-success-500` classes on the trigger (`success-state.log`).
- **H4: a harness rule overrides the panel or the row by mistake. Dropped.** Those rules are deliberate and use harness
  tokens.

## Decision

The planner wrote the proposals itself, because it runs as a subagent.

**P1, chosen: map the two library variables to the opaque primary, in dark only, in the harness `global.scss`.**

```scss
.dcf-palette-dark {
  --color-primary-tint: var(--dcf-harness-color-primary);
  --dcf-color-primary-tint: var(--dcf-harness-color-primary);
}
```

Two lines repair every library icon and focus outline that reads the variable. That sheet already remaps library variables
(`--ion-background-color`, `--color-gray-200`) and loads after `variables.css`, so equal specificity is enough. Light keeps
the soft fill, which the library uses there only as a background. Prototype: 0 of 40 harness states below 3:1.

Rejected:

- **P2, the same lines in `variables.css`.** `tokens-css.test.ts` blocks [C3] and [C30] require every declaration of a
  mapped variable to read its own token.
- **P3, make `--dcf-harness-color-primary-tint` opaque.** `plugins/files/src/ui/components/harness-workspace-files-tab/theme.ts:179`
  uses it as a soft fill behind text, and the value lives in `tokens.css` and in the palette service.
- **P4, change the chevron class in the library select.** Leaves the clear buttons, sibling fields and focus outlines faded.
- **P5, replace `dark:*-primary-tint` in all library themes.** About 50 class uses, a stylesheet rebuild and a new copy of
  `angular-lib/`, and it changes the look of every other consumer, where nothing is broken.
- **P6, scoped CSS for `ion-select` or its popover.** Not on this page.

Master parity: master has no such component and no harness mapping, so there is nothing to match.

## Flagged decisions

- DECISION FLAGGED FOR REVIEW: the fix changes `pdm/harness`, not this library. The owner has to allow that change.
- DECISION FLAGGED FOR REVIEW: this fix does not remove the green border, the most visible colour of the screenshot. That
  is `TICKET-22-12-2026-06`; the planner recommends option C (no automatic success colour, as in master).
- DECISION FLAGGED FOR REVIEW: the library contract is ambiguous. `DESIGN.md:114` calls `-tint` a soft background, while the
  themes use it as the dark foreground. The harness followed the document. Suggested follow-up: one sentence in
  `DESIGN.md` saying that `-tint` must stay opaque and legible on dark surfaces.
- Known limit: `variables.css:586` declares the variable again under `.harness-ui`, `.harness-board` and similar classes. No
  template or theme uses those classes today, so the fix does not cover them.

## Files to change

In `/home/demerson/development/pdm/harness`:

- src/frontend/src/global.scss
- tests/unit/frontend/harness-ui/primary-tint-foreground-css.test.ts
- src/ui/harness/styles/README.md

## Baseline gates (planner)

- Harness: the 8 `tests/unit/frontend/harness-ui/*-css.test.ts` suites, 59 tests passed, 9s.
- The logic of the draft test was run on the compiled harness stylesheet: without the rule both variables resolve to the
  soft token in dark (the test would fail), with the rule to the primary. The draft itself was not run in Jest, because
  the planner writes nothing in that repository.
- Harness lint and typecheck, and every gate of this library: not run. No library file changes.

## Complexity

- Score: 2
- Justification: one CSS rule, one test and one README line; no one-way door. The risk is the other session's uncommitted
  work in the same `global.scss`.

## Regression test

required: `tests/unit/frontend/harness-ui/primary-tint-foreground-css.test.ts` in `pdm/harness`. It compiles the global
styles and checks that both variables are the opaque primary in dark and the soft token in light. No test guards this today.

## Tokens

- planner: not available
