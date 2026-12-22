# REPORT - TICKET-22-12-2026-03-raise-control-size-tokens-only-on-coarse

**Base commit:** e3e83247

**Route:** ticket. The owner changed a behaviour that works as designed, so it is not a bug. One stylesheet changes
behaviour; the other source edits are comments. No token name or value changes, so no contract breaks.

## Playbook: feature

The planner ran as a subagent and wrote the proposals itself. No source file was changed. Evidence and both prompts are
local (git-ignored); the numbers that matter are repeated here.

## Trace

- `src/assets/theme/variables.scss` declares the base on `:root` and the override at line 319. Every consumer reads the
  tokens, directly or through `--text-*` and the graph `--gx-*` aliases, so this one query decides all sizes.
- The live `styles.css` holds three identical copies of the rule, because the file is loaded more than once. All three
  come from the same source.
- `src/assets/core.css` does not contain the rule. No TypeScript reads the 767.98px width.
- Data shape: two tokens with two value sets, selected by one media condition.

## Reproduction

Live server on port 8110, `/features/form-elements`, Chromium 159 through Playwright (`evidence/probe.cjs`).
"Simulated" replaces the media text in the loaded page only.

| Screen | Base: control / input text | Simulated `(pointer: coarse)` |
| --- | --- | --- |
| 1280, fine | 36 / 14 | 36 / 14 |
| 768, fine | 36 / 14 | 36 / 14 |
| 767, fine | **44 / 16** | 36 / 14 |
| 390, fine | **44 / 16** | 36 / 14 |
| 390, touch (with and without `isMobile`) | 44 / 16 | 44 / 16 |
| 1280, touch | 44 / 16 | 44 / 16 |

Input and button measured the same height as the token, and the page had no horizontal overflow, in every case.
Playwright `hasTouch: true` makes `(pointer: coarse)` match; `isMobile` is not needed.

## Decision

**P1: `@media (pointer: coarse)`, for both tokens.**

- P1, minimal: change the condition of the existing rule. Chosen.
- P2, boundary: `(any-pointer: coarse) and (not (any-pointer: fine))`. Rejected. A tablet with a trackpad or a phone with
  a stylus is touch first but also has a fine pointer, so it would lose 44px and the 16px text that stops the iOS zoom.
- P3, structural: n/a. The condition already lives in one place.

A touch laptop whose primary pointer is the mouse or trackpad gets 36px under both. This choice is reasoned from what the
two media features mean: the probe gave the same result for both, because Playwright does not emulate hybrid devices.

### Flagged decisions

- **DECISION FLAGGED FOR REVIEW: 14px text on a narrow screen with a fine pointer vs keeping 16px there** - the font
  follows the base, as the owner's words ask. The 16px size exists for the iOS zoom, which needs touch.
- **DECISION FLAGGED FOR REVIEW: keep the graph editor rules at `(max-width: 640px), (pointer: coarse)` vs dropping the
  width there too** - 15 graph stylesheets give their buttons a 44px floor (`--gx-touch-target`) through their own query.
  They do not set the tokens, and the 44px floor is a separate recorded rule. Consequence: in a narrow window with a mouse,
  graph buttons stay 44px while graph fields go to 36px. This comes from the code; the graph was not measured.

### What changes for a consumer

- A consumer that sets a token on `:root` should repeat `@media (pointer: coarse)` to keep a separate touch value.
- A consumer that copied the old query keeps its own values on narrow screens until it updates the query. No such copy was
  found in the ew-frontend stylesheet that reads the tokens (`medication-schedule/cron-builder.component.scss`).

## Blast radius

| Place | Change |
| --- | --- |
| `src/assets/theme/variables.scss:318-319` | Query and its comment |
| `src/lib/tokens.spec.ts:463,484` | Split string, C2 title, new check that no width query sets the tokens |
| `src/diagrams/components/graph/tokens/graph-design.tokens.spec.ts:76-88,222` | Its regex throws when the query changes; title |
| `src/lib/components/form-elements/checkbox/checkbox.component.spec.ts:175` | Title only |
| `tests/playwright/features/control-size-tokens.spec.ts` | New |
| `src/diagrams/components/graph/tokens/graph-design.tokens.scss:14,21,118`, `graph-design.tokens.ts:9,89` | Comments |
| `src/lib/components/form-elements/checkbox/theme.ts:40`, `src/math/components/math-input/math-input.component.scss:92` | Comments |
| READMEs: `src/builders/dashboard:51`, `calendar:83`, `code-editor:94`, `cron-builder:51`, `src/scanner:50`, `storyboard-tutorial:172`, `math-input:57,62,67,102`, `add-properties:92`, `button:102`, `checkbox:73`, `searchbar:49` | "narrow/touch" becomes "touch" |
| `DESIGN.md:133,139` | Prose. `control-height-touch: 2.75rem` (line 80) stays |
| `workdocs/5-HowToUse.md:6-7`, `README.md:132-133` | Rule and the consumer instruction, same text in both |
| `decaf-angular-styling/SKILL.md:125-126`, `decaf-angular-overrides/SKILL.md:121` | Rule and the consumer instruction |
| `workdocs/ai/project/instructions.md:93` | Sizing row. The file is git-ignored: edited on disk, never committed |

Checked, no change:

- Existing Playwright specs. None expects 44px on a narrow screen without touch.
  `graph/mobile-responsive.spec.ts:199,510` already sets `hasTouch: true`. The narrow scrum and kanban specs check overflow,
  stacking and axe, not 44px.
- The 15 graph `max-width: 640px` rules (flagged above).
- `src/agent` fixed `min-h-11` controls and the Ionic `min-height: 44px` notes: not the token.
- `src/diagrams/README.md`, the stories and `AGENTS.md`: they name the tokens but not the rule.
- `docs/`: generated and git-ignored.

## Throughput

- Blocking first steps: the failing specs, then the query.
- Independent workstreams: n/a, one small change.
- Shared mutable state: `variables.scss` and the live server, both used by other sessions; the edit is one line and its comment.
- Smallest safe decomposition: one implementer, three commits (specs, CSS, docs).

## Live scenario

Open `/features/form-elements` in a 390px window with a mouse. Inputs and buttons measure 36px with 14px text. The same page
in a touch context measures 44px and 16px; at 1280px with a mouse it measures 36px and 14px.

## Baseline gates (at `e3e83247`)

| Gate | Result |
| --- | --- |
| `lib/tokens.spec.ts` | 1 file, 68 passed |
| Size net: the 22 specs that mention the tokens (`evidence/net-includes.txt`) | 22 files, 862 passed, about 40 s |
| Playwright `scrum.responsive-a11y`, `scrum.axe`, `kanban.board` | 13 passed |
| `npm run check:lib-css` | ok |
| tsc lib, tsc spec, lint | exit 0 (measured at `6cbb452d`; the commits since then change only markdown) |

The full unit suite was not run by the planner. The last recorded run is 613 files, 8797 passed, 1 skipped, 1 todo, at
`011afccb` (BUG-22-12-2026-07). Other sessions had uncommitted source changes in the tree while tsc and lint ran.

## Complexity
- Score: 4
- Justification: one behavioural line and no one-way door, but a shared public token with 26 files to keep in agreement.

## Regression test

`required`: shared code with consumers outside the task. Guards: C2 and the new width check in `src/lib/tokens.spec.ts`, the
touch case in `graph-design.tokens.spec.ts`, and the new `control-size-tokens.spec.ts` for the three screens.

## Implementation (implementer)

Three commits on `DECAF-26_newForAngular`: `2a840fd4` test(tokens) (failing checks), `ac836381` fix(theme) (one query), and the docs commit (hash in the final report). `variables.scss` now uses `@media (pointer: coarse)` only; base 36px/14px unchanged.

### Reference Map
- Target and analog: `src/assets/theme/variables.scss:318-324` (the rule changed, no component built).
- Skills read: `decaf-angular-styling`, `decaf-angular-overrides`, `decaf-angular-testing`. Gaps: none.

### Failing run (commit 1, before the CSS change)
`test:fast` on `tokens.spec.ts` + `graph-design.tokens.spec.ts`: 3 failed, 99 passed. Failures: C2 (split string absent), C2b (width query sets the tokens), graph touch case (query not found). Playwright `control-size-tokens`: 2 failed (fine at 767 and 390: got 2.75rem), 3 passed (fine 1280, touch 390, touch 1280). Exactly the expected set.

### Passing run (after)
- tokens + graph tokens + checkbox specs: 3 files, 145 passed. Size net: 22 files, 864 passed (base 862 + C2b + new case), 64 s.
- Playwright `control-size-tokens scrum.responsive-a11y scrum.axe kanban.board`: 18 passed (5 new + 13 base).
- `check:lib-css` ok; tsc lib 0; tsc spec 0; `rtk proxy npm run lint` pass.
- `probe.cjs`: only `edge-fine-767` and `narrow-fine-390` changed (now 36/14); `rules` still 3; overflow 0.

### Docs
All places in the Blast radius table updated. README/HowToUse sizing lines identical (`diff` empty); README diff is 2 lines. `instructions.md` edited on disk only (git-ignored). Gate greps: 767.98px gone everywhere; remaining "below 768px" hits are `src/harness-ui` shell layout text, and the graph `OD11 ... narrow/coarse-pointer` scss comments belong to the flagged 640px graph rules, both left alone.

### Not verified
Dark screenshots: the page was loaded with `colorScheme: dark` but the app theme may not follow the media query, so I did not confirm they are dark. No keyboard walk. Hybrid (touch laptop) devices not emulated. Full unit suite not run (reviewer's).

### Screenshots (git-ignored)
`workdocs/ai/reports/TICKET-22-12-2026-03-shots/{before,after}-{fine-1280,fine-390,touch-390}-{light,dark}.png`; script `evidence/shots.cjs`.

## Tokens
not available
