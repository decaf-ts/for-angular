# REPORT: BUG-22-12-2026-13 the ion-select popover hides which row is checked

**Base commit:** `1e6b45f6`

**Route:** bug, from the open artifact. One stylesheet; no API, token or migration.

## Playbook: bug-fix

Reproduced 2/2 in md, cause confirmed, decision P2. Evidence is local (`evidence/`, git-ignored); the numbers that matter are
here. Screenshots: `workdocs/ai/reports/BUG-22-12-2026-13-ion-select-popover-checked-row-keeps-ionic-shots/`.

## What is really broken

The artifact measured a radio that nobody sees. In Ionic md mode the radio is not painted at all.

| Finding, dark unless noted | Now | Prototype | WCAG 2.2 |
| --- | --- | --- | --- |
| md: mark on the checked row | none; the row differs from the panel by 1.04:1 (light 1.14:1) | 7.54:1 (light 6.59:1) | 1.4.11, 1.4.1 |
| iOS: check mark | 2.29:1, hovered 1.86:1 | 7.54:1, hovered 6.23:1 | 1.4.11 |
| Row with the keyboard focus, both palettes and modes | no indicator | outline 7.27:1 (light 6.59:1 or more) | 2.4.7 |
| Unchecked radio, once it is painted | 2.35:1 (light 1.41:1) | 6.82:1 (light 4.63:1) | 1.4.11 |
| Text of the checked row | 15.52:1 | 7.54:1, hovered 6.23:1 (light 8.7:1) | 1.4.3 |

## Hypotheses

- **H1, artifact: the checked radio has low contrast. Confirmed for iOS only.** `--color-checked` is the base primary in both
  palettes (`src/assets/theme/overrides/ionic.scss`, `ion-popover.dcf-select-popover ion-radio`) and the dark block does not
  change it.
- **H2, artifact: Ionic wins the background of the checked row. Confirmed in md.** `.item-radio-checked.sc-ion-select-popover-md`
  is (0,2,0), the library rule `ion-popover.dcf-select-popover ion-item` is (0,1,2).
- **H3: the radio is not painted in md. Confirmed.** Ionic sets `display: none` on `ion-radio::part(container)`, and no library
  rule undoes it, although the comment above the block promises "compact radio rows with primary checked state".
- **H4: the focused row uses `--background-focused`. Dropped for this app.** That variable needs the `ion-focused` class, which
  no row received in any keyboard step. Ionic also removes the native outline of `ion-radio`, so nothing shows the focus.

## Decision

The planner wrote the proposals itself, because it runs as a subagent.

**P2, chosen: complete the existing popover block in `ionic.scss`.**

```scss
// inside `ion-popover.dcf-select-popover { ... }`
ion-item.item-radio-checked {
  --background: color-mix(in oklch, var(--dcf-color-primary) 10%, white);
  --background-hover: var(--dcf-color-gray-1);
  --background-hover-opacity: 1;
  --background-focused: var(--dcf-color-gray-1);
  --background-focused-opacity: 1;
  --color: color-mix(in oklch, var(--dcf-color-primary) 85%, black);
}
ion-item:has(ion-radio:focus-visible) {
  outline: 2px solid var(--dcf-color-primary);
  outline-offset: -2px;
}
ion-radio { --color: var(--dcf-color-gray-5); } // was gray-3
&.md ion-list ion-radio::part(container) { display: flex; } // Ionic md hides the mark
&.md ion-list ion-radio::part(label) { margin-inline-start: 0.5rem; }

// inside the dark block (`.dcf-palette-dark` and `.dark`)
ion-item.item-radio-checked {
  --background: color-mix(in srgb, color-mix(in oklch, var(--dcf-color-primary) 30%, black) 20%, transparent);
  --background-hover: var(--dcf-color-contrast-white);
  --background-hover-opacity: 0.08;
  --background-focused: var(--dcf-color-contrast-white);
  --background-focused-opacity: 0.08;
  --color: color-mix(in oklch, var(--dcf-color-primary) 50%, white);
}
ion-item:has(ion-radio:focus-visible) { outline-color: color-mix(in oklch, var(--dcf-color-primary) 50%, white); }
ion-radio {
  --color: var(--dcf-color-gray-4); // was gray-6
  --color-checked: color-mix(in oklch, var(--dcf-color-primary) 50%, white);
}
```

The row takes the colours of the custom panel (`optionSelected` in the select `theme.ts`). The mark is painted on every row,
so the checked one is not told by colour alone. `ionic.scss` compiles outside Tailwind, so the steps are written as
`color-mix` over `--dcf-color-primary`, the same formulas as `src/tailwind.theme.css`.

Rejected:

- **P1, only change `--color-checked` and the row background, as the artifact suggests.** In md the checked row still has no
  mark and the keyboard focus stays invisible.
- **P3, drop the Ionic popover and use the custom panel for both branches.** It removes the whole class of problem and also the
  purpose of `[native]="false"`. Too large for this defect.

### Flagged decisions

- **DECISION FLAGGED FOR REVIEW: show the radio on every md row vs keep the rows without a mark** - this changes how the
  popover looks on desktop and Android. Recommended: show it. Without it the checked row is 1.04:1 from its neighbours in dark.
- **DECISION FLAGGED FOR REVIEW: fix the keyboard focus and the unchecked radio here vs in a new bug** - the artifact does not
  name them. Recommended: here. Same block, and showing the radio without a legible border would add a new failure.
- **DECISION FLAGGED FOR REVIEW: primary step 300 in dark vs step 400 of the custom panel** - step 400 measured 4.09:1 on the
  hovered row. The custom panel has that defect: `BUG-22-12-2026-15`.

## Order

One implementer. Run it before slice B of `TICKET-22-12-2026-02`: both edit `ionic.scss` and the select README. Slice A of that
ticket touches other files and can run in parallel. No file is shared with `TICKET-22-12-2026-03`.

## Files to change

- src/assets/theme/overrides/ionic.scss
- tests/playwright/features/select-popover.spec.ts
- src/lib/components/form-elements/select/README.md

## Baseline gates (planner)

- Select and token specs together with the harness page specs: 9 files, 257 passed, 54 s.
- tsc lib, tsc spec: exit 0. Lint: all files pass.
- The draft Playwright spec: 4 failed on the page as it is, for the intended reason; 4 passed with `prototype.css`.
- Full unit suite: not run.

Other sessions had uncommitted work in the tree during these runs.

## Complexity

- Score: 3
- Justification: one stylesheet block and a new test; no one-way door. The risk is specificity against Ionic and the visible
  change in md.

## Regression test

required: `tests/playwright/features/select-popover.spec.ts` (draft in `evidence/`). It guards the visible mark, the text
contrast and the keyboard focus of the rows, in both palettes. The rule ships to every consumer and no test covers it; jsdom
cannot see Ionic's shadow styles.

## Tokens

- planner: not available

## Implementer report

Implemented P2 of `## Decision` with the recommended answers for the three flagged items (radio on every md row; keyboard focus and unchecked radio fixed here; primary step 300 in dark).

### What changed

- `src/assets/theme/overrides/ionic.scss`: in the two popover blocks, a tinted checked row (`ion-item.item-radio-checked`), a 2px row outline for `ion-radio:focus-visible`, unchecked radio gray-5 (dark gray-4), dark checked radio and its `.radio-checked` rule on primary step 300, and `&.md ion-list ion-radio::part(container) { display: flex }` plus a label margin, so md paints the radio. A comment says why `.md ion-list` is in the selector. The `ion-select.dcf-select` rules are untouched.
- `src/lib/components/form-elements/select/README.md`: popover skin bullet now says md shows the radio, iOS the check, and the focused row is outlined.
- `tests/playwright/features/select-popover.spec.ts`: the draft spec, 4 tests (light/dark, mark and focus).

### Repro, last line

- md before: `checks below WCAG AA: 36`; after: `checks below WCAG AA: 0`
- iOS before: `checks below WCAG AA: 26`; after: `checks below WCAG AA: 0`
- Logs: `evidence/after-md.log`, `evidence/after-ios.log`.

### Gates

- Playwright (reuse-8110 config), select-popover + select-focus: 8 passed (before the fix, 4 failed).
- `test:fast` select specs + tokens.spec: 2 files, 156 passed.
- tsc spec: exit 0. `rtk proxy npm run lint`: all files pass.
- `check:lib-css` not run, no generated CSS touched.

### Commits

- 77fd7827 DECAF-26 test(select): reproduce the unmarked popover row
- d7e817ce DECAF-26 fix(select): mark the checked and focused rows of the ion popover

### Screenshots (not committed)

`workdocs/ai/reports/BUG-22-12-2026-13-ion-select-popover-checked-row-keeps-ionic-shots/after` and `after-ios`. Opened: after/dark-1440-focus-checked.png (radio, outline, tinted row) and after-ios/light-390-open.png (tinted row, check mark).

### Not verified

- Disabled option and a long option text were not checked: the demo select has neither. The repro and the screenshots cover the three demo rows only.
- Light md, dark iOS and the other screenshots were measured by the repro, not opened one by one.

### Deviations and flagged decisions

- Added a dark `ion-radio.radio-checked` rule (primary step 300), needed because the light rule of that name would otherwise keep the base primary on the checked radio. No file outside the list changed. The three flagged decisions stand as recommended.

## Tokens

- implementer: not available
