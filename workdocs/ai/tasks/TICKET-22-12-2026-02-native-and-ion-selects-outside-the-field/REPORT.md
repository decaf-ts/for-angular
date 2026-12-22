# REPORT: TICKET-22-12-2026-02 selects outside the text-field focus pattern

**Base commit:** `1e6b45f6`

**Route:** ticket, from the open artifact. At most 9 files, no public contract.

## Playbook: feature

Evidence is local (`evidence/`, git-ignored); the numbers that matter are here. Screenshots:
`workdocs/ai/reports/TICKET-22-12-2026-02-native-and-ion-selects-outside-the-field-shots/`.

## Trace

- **Raw selects.** Four harness pages style their fields with one class each, in the component `styles`:
  `harness-ai-input` (`src/harness-ui/providers/harness-providers.page.ts`), `integrations__input` and `integrations__search`
  (`src/harness-ui/integrations/harness-integrations.page.ts`), `harness-hierarchy__input`
  (`src/harness-ui/studio/harness-agent-hierarchy.page.ts`) and `harness-agentic__input`
  (`src/harness-ui/studio/harness-agentic-run.page.ts`). Text inputs and textareas use the same classes, so they change too.
- **`ion-select` branch.** The outline comes from `ionicTrigger` (`src/lib/components/form-elements/select/theme.ts`), the border
  and ring from the `ion-select.dcf-select` rules in `src/assets/theme/overrides/ionic.scss`.
- The other raw selects of `src/harness-ui` already carry the pattern in their `theme.ts`.

## Measurements

Focus border: the lower of inside and outside the field.

| Control | Focus border, light / dark | Ring | Outline | Prototype border, light / dark |
| --- | --- | --- | --- | --- |
| ion-select, default | 2.81 / 1.34 | yes | 2px | 7.76 / 6.76 |
| ion-select, error | 2.72 / 4.37 | yes | 2px | 4.83 / 4.37 |
| ion-select, success | 1.7 / 8.23 | yes | 2px | 3.36 / 8.23 |
| providers | 1.32 / 1.38 | no | 2px, blue | 7.76 / 7.67 |
| integrations | 1 / 1 (transparent) | no | 2px, blue | 7.76 / 7.67 |
| agent-hierarchy | 1.45 / 1.6 | no | browser default | 7.76 / 7.67 |
| agentic-run | 1.45 / 1.41 | no | browser default | 7.76 / 6.76 |

## Throughput

- Blocking first steps: the failing specs of each slice. Slice B also waits for the owner's answer and for `BUG-22-12-2026-13`.
- Independent workstreams: slice A shares no file with any open task and can start now.
- Shared mutable state: slice B and `BUG-22-12-2026-13` edit `ionic.scss` and the select README, so they run in sequence.
- Smallest safe decomposition: one implementer, slice A and then slice B.

No file is shared with the size-token work of `TICKET-22-12-2026-03`, except one line of the styling skill in slice B; edit it
only when `git diff` on that file is empty.

## Decision

The planner wrote the proposals itself, because it runs as a subagent.

### Slice A, raw selects: P1, replace the focus rule of the field class in each page

```css
.<field class>:focus {
  border-color: var(--dcf-color-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dcf-color-primary) 20%, transparent);
  outline: 2px solid transparent; /* visible in forced-colors mode */
}
:host-context(.dcf-palette-dark) .<field class>:focus {
  border-color: color-mix(in oklch, var(--dcf-color-primary) 50%, white);
}
```

`:focus` and not `:focus-visible`, because a mouse click on a select does not match `:focus-visible` and the shared field
shows the pattern for both. Only the field classes leave the grouped outline rules. The checkbox, list item, button, segment and
switch selectors keep their outline: it is their only indicator.

- **P2, add the `fieldControl` utilities in the templates. Rejected.** The page `styles` are not in a cascade layer, so they win
  over Tailwind's layered utilities; it would need `!` on some 30 elements.
- **P3, move the pages to a `theme.ts` without `styles`. Rejected here.** It is the direction of the styling skill, but a rewrite
  of four large pages.

### Slice B, `ion-select`: follow the shared pattern, border colours included

`ionicTrigger` becomes `dcf-select focus-within:outline-hidden`, and in `ionic.scss`:

```scss
ion-select.dcf-select:focus-within { border-color: var(--dcf-color-primary); /* ring unchanged */ }
ion-select.dcf-select.dcf-select-error:focus-within { border-color: var(--dcf-color-danger); /* ring unchanged */ }
ion-select.dcf-select.dcf-select-success:focus-within { border-color: var(--dcf-color-success-shade); /* ring unchanged */ }
// dark, `.dcf-palette-dark` and `.dark`; the outline-color line goes away
ion-select.dcf-select:focus-within { border-color: color-mix(in oklch, var(--dcf-color-primary) 50%, white); }
```

**The ticket's suggestion alone would be a regression.** The outline is today the only focus indicator above 3:1 in the default
state: the border under it is 2.81:1 in light and 1.34:1 in dark. The border colours and the outline removal go in one commit.

- Rejected: keep the outline and drop the ring and the border change. Also one indicator, but not the one of every other field.

### Flagged decisions

- **DECISION FLAGGED FOR REVIEW: `ion-select` follows the text-field pattern vs keeps its outline** - the ticket asks for the
  owner's decision before the change, because the styling skill lists `ionicTrigger` among the controls that keep the outline.
  Recommended: follow the pattern, with the new border colours. **Slice B starts only after the owner agrees.**
- **DECISION FLAGGED FOR REVIEW: include `/harness/agentic-run` vs only the three pages of the ticket** - same defect, same rule.
  Recommended: include it.
- In error and success the `ion-select` will differ from the text input on purpose: the text input drops to 2.02:1 and 1.49:1 in
  light there. That is `BUG-22-12-2026-14`, not part of this task.

Out of scope: `TICKET-22-12-2026-07` (at-file settings, and two raw selects not checked yet).

## Live scenario

Tab to, and click on, a select on each of the four harness pages, light and dark: one violet border, a soft 3px ring, no second
outline. Slice B: the same on `ngx-decaf-select` with `[native]="false"`, in default, error and success.

## Files to change

Slice A:

- src/harness-ui/providers/harness-providers.page.ts
- src/harness-ui/integrations/harness-integrations.page.ts
- src/harness-ui/studio/harness-agent-hierarchy.page.ts
- src/harness-ui/studio/harness-agentic-run.page.ts
- tests/playwright/features/raw-select-focus.spec.ts

Slice B:

- src/lib/components/form-elements/select/theme.ts
- src/assets/theme/overrides/ionic.scss
- src/lib/components/form-elements/select/select.component.spec.ts
- src/lib/components/form-elements/select/README.md
- workdocs/ai/skills/decaf-angular-styling/SKILL.md
- src/assets/core.css
- src/assets/tailwind.consumer.css
- tests/playwright/features/ion-select-focus.spec.ts

## Baseline gates (planner)

- Select, token, providers, integrations and studio specs: 9 files, 257 passed, 54 s.
- tsc lib, tsc spec: exit 0. Lint: all files pass.
- Draft Playwright specs: 14 failed on the page as it is (8 raw, 6 ion); 14 passed with `prototype.css`.
- Full unit suite and `check:lib-css`: not run.

Other sessions had uncommitted work in the tree during these runs.

## Complexity

- Score: 4
- Justification: small CSS edits in two areas, no one-way door; slice B changes a documented rule and the shipped stylesheet.

## Regression test

required: `raw-select-focus.spec.ts` (slice A) and `ion-select-focus.spec.ts` (slice B), drafts in `evidence/`, plus the pinned
`ionicTrigger` test of `select.component.spec.ts`. The select is shared code and no test measures these borders.

## Tokens

- planner: not available
- implementer (slice A): not available

## Implementer report

### Slice A (done), slice B (done)

- Commit 7b01ac4c: failing spec `tests/playwright/features/raw-select-focus.spec.ts` (8 failed on the border colour).
- Commit 2c6dac05: in the four harness pages the field class left the grouped `:focus-visible` outline rule and got the two
  `:focus` rules of the Decision (violet border, 3px ring, transparent outline for forced-colors; dark border step 300). New
  rules sit after the base rule of the class. `/harness/agentic-run` included as planned. Checkbox, button, list item, segment
  and switch keep their outline (checked live on providers and integrations: solid 2px).

### Slice B

- Commit 9e52dc02: failing specs (`ion-select-focus.spec.ts` 6 failed; unit outline test rewritten to the new claim).
- Fix commit (see git log, `fix(select): show one focus indicator on the ion select`): `ionicTrigger` is `dcf-select focus-within:outline-hidden`;
  `ionic.scss` focus border is `--dcf-color-primary`, `--dcf-color-danger`, `--dcf-color-success-shade`, and in dark
  `color-mix(in oklch, primary 50%, white)` with the `outline-color` line removed (dark error/success rules stay after it).
  JSDoc, README (two bullets) and the styling skill updated. Owner agreed; BUG-22-12-2026-13 closed.
- `build:lib-css`: `core.css` lost only the `focus-within:outline-primary-shade` utility. `check:lib-css` is clean.
- Repro `ion` (`evidence/after-ion.log`) ends with `controls outside the pattern: 0`; every `ion-select` line is ok in light and dark,
  1440 and 390. The text-input reference lines in error/success still fall below 3:1: that is BUG-22-12-2026-14, out of scope.
  Screenshots: `workdocs/ai/reports/TICKET-22-12-2026-02-native-and-ion-selects-outside-the-field-shots/after-ion/`.
- Gates: Playwright `ion-select-focus` 6 + `select-focus` 4 + `raw-select-focus` 8 = 18 passed; unit 257 passed; tsc lib/spec clean; lint clean; `check:lib-css` ok.
- Not run: full suite, library build. Screenshots saved, not opened by me.

### Repro, last lines

Before (`evidence/before-repro-2.log`):

```
   outline, no ring, focus border below 3:1
controls outside the pattern: 28
```

After (`evidence/after-harness.log`):

```
   ok
controls outside the pattern: 0
```

Screenshots: `workdocs/ai/reports/TICKET-22-12-2026-02-native-and-ion-selects-outside-the-field-shots/after/` (opened: dark providers, one violet border and ring).

### Gates

- Playwright `raw-select-focus.spec.ts` against 8110: 8 passed.
- Unit specs (9 files): 257 passed. tsc lib and spec: clean. `rtk proxy npm run lint`: all files pass.
- Not run (slice B or not mine): `check:lib-css`, ion-select specs, full suite, library build.

### Deviations and flagged decisions

None. `## Tokens` for the implementer: not available.
