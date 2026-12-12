# REPORT — three fieldset bugs (BUG-11-12-2026-02, -03, -04)

Flow folder for the bug/ticket route. The planner writes the sections below; the implementer
keeps them and appends the completion report, keeping every section the planner wrote.

## Complexity

- Score: 4
- Justification: 4 files (fieldset template, fieldset SCSS, fieldset spec, fieldset README), 0
  one-way doors, 3 fixes confined to one component with isolated surfaces, 2 new regression
  checks plus 1 browser proof; no data migration and no public API change.

## Artifacts (source of truth)

- `workdocs/ai/artifacts/BUG-11-12-2026-02-fieldset-card-title-renders-role-3.md`
- `workdocs/ai/artifacts/BUG-11-12-2026-03-fieldset-overflow-rule-clips-focus-ring.md`
- `workdocs/ai/artifacts/BUG-11-12-2026-04-bordered-fieldset-card-content-touches-border.md`

## Baseline gates (recorded at commit 36f07361; only docs commits since)

- `npm run test:fast`: 431 files / 6733 tests green.
- `npm run lint`: green.
- `npm run storybook:build`: green.

These are the recorded baseline only. The reviewer does not re-run the full suite, the library
build or Storybook; required gates for this task are listed in `REVIEWER-PROMPT.md`.

## Implementer completion report

### Scope of this run (authorization override)

This run was launched from the ai-memory prompt page `prompts/fieldset-bugs-impl2-p9d.md`
(page id `01a26b48-857c-7ea1-b8a6-5f72df1fcd7a`, verified, untruncated). That instruction
overrides the screenshot steps of `IMPLEMENTER-PROMPT.md`:

- No screenshots or images captured, with any tool or script. Every BEFORE/AFTER screenshot
  step was skipped.
- Browser DOM reading was attempted; it was denied by the permission system
  (`browser_evaluate` classifier denial). Per the override, the browser was not used further
  and no workaround was attempted; only the initial navigation to
  `http://localhost:8110/features/steps-form` ran (page loaded, 0 console errors).
- Consequently this delivery is `NOT VISUALLY VERIFIED`; the owner checklist is at the end.

### What changed and why

1. **BUG-11-12-2026-02 — invalid `role="3"` on the card title.**
   - `src/lib/components/fieldset/fieldset.component.html`: the two `ngx-decaf-card-title`
     usages (edit branch at ~:24-28, read branch at ~:267-271) lost `role="3"` and now pass
     `ariaLevel="3"`.
   - `DcfCardTitleComponent` renders `role="heading"` with `[aria-level]` from its `ariaLevel`
     input (`src/lib/components/card/card.component.ts:100-124`), so the DOM now carries
     `role="heading"` + `aria-level="3"` and no invalid ARIA role. Same heading pattern as
     `DcfCardSubtitleComponent` (`card.component.ts:75`).

2. **BUG-11-12-2026-04 — bordered card content touched the border.**
   - Both card usages now bind `[size]="borders() ? 'small' : 'blank'"` (previously
     `size="blank"` in both branches).
   - `size="small"` emits the card body padding `p-3` (`src/lib/components/card/theme.ts:107-125`);
     `size="blank"` keeps zero padding for the borderless card, as the owner decided.

3. **BUG-11-12-2026-03 — blanket overflow rule clipped the focus ring.**
   - Removed `.dcf-fieldset-component * { overflow-x: hidden !important; }`.
   - Added, on `.dcf-fieldset-content` only: `overflow-x: clip` plus
     `padding-inline: 0.25rem`. `overflow-x: clip` keeps `overflow-y: visible` (the
     `hidden`/`auto` pair the old rule produced computes `overflow-y: auto`, which clipped the
     ring vertically); the 4 px inline padding is siding room for the 3 px focus-ring glow.
   - Verified reason the rule existed: the fieldset's edit/read branches render
     `ngx-decaf-layout`, whose grid host carries `.dcf-grid`; `src/assets/theme/utils/grid.scss:41-43`
     sets `margin-left: -1.5rem` (and `:56-59` widens it to `-2rem` at `min-width: 1200px`).
     That negative gutter makes the grid bleed one gutter to the left of its box, which is the
     horizontal overflow the blanket rule clipped. The fix keeps clipping exactly that bleed
     (the content box is the clip box) while descendant rings paint inside the padding band.
   - `.dcf-fields-list` now declares `overflow-y: auto` explicitly. The removed blanket rule
     was implicitly giving that list a vertical scroll (other axis computes to auto) while it is
     capped by `max-height: 260px`; the explicit declaration preserves that behavior without
     reintroducing the ring clipping.
   - Removed `.dcf-fieldset-item-card { overflow: visible !important; }` and its comment: it
     existed only to undo the blanket rule's computed `overflow-y: auto` on that card. It is
     no longer needed (default `overflow: visible`), so the fix removes a workaround instead of
     adding a third.

4. **Regression checks** in `fieldset.component.spec.ts` (both branches, rendered DOM):
   - `C33`: title exposes `aria-level="3"` with `role="heading"` and no `[role="3"]` exists.
   - `C34`: card `size()` is `small` and the card body carries `p-3` when `borders` is true;
     `blank` and no `p-3` when false. In both edit and read branches.

5. **Docs**: `src/lib/components/fieldset/README.md` behavior contracts, plus gotcha 6 (never
   reintroduce a component-wide `overflow-x: hidden`).

No TSDoc/JSDoc changed: no TypeScript API or method behavior changed this run (the only `.ts`
edits are spec tests).

### Reference Map (frontend rules)

- Target: [`fieldset.component.html:12-17` and `:24-28`](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/fieldset/fieldset.component.html) (edit branch card and title), [`fieldset.component.html:260-271`](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/fieldset/fieldset.component.html) (read branch) — read this run.
- Analog, bordered block with padding: [`fieldset.component.scss:13-24`](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/fieldset/fieldset.component.scss) (`.dcf-fieldset-read-item`, border + radius + `var(--dcf-padding-small)`); the fix reuses the kit's `small` card size instead of a new spacing value.
- Analog, heading level 3: [`card.component.ts:75`](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/card/card.component.ts) (`DcfCardSubtitleComponent`, `aria-level="3" role="heading"`).
- Analog, escaping the blanket overflow rule: the former `fieldset.component.scss:92-99` item-card `overflow: visible !important` (removed this run, its cause removed).
- Kit primitives used: `ngx-decaf-card` with `size` (`card.component.ts:266`), `ngx-decaf-card-title` with `ariaLevel` (`card.component.ts:100-124`), `cardTheme.bodyWrap` (`card/theme.ts:107-125`).
- Tokens/styles inherited: card body `p-3` for `small`; `overflow: clip`; `0.25rem` inline ring room (no token exists for a 4 px ring-room value — flagged below).
- Repository rules applied: `decaf-angular-component` (theme slots stay in `theme.ts`; no `theme.ts` edit was needed), `decaf-angular-styling` (Tailwind-only class values, no hardcoded colors), `decaf-angular-testing` (DOM proofs, `vi.waitFor` where async), accessibility contract (semantic heading).
- Gaps: no a11y or layout automation was available for the clipping claim (see `not visually verified` checklist).

### Proofs

| Proof | Result |
| --- | --- |
| `npm run test:fast -- --include='**/fieldset.component.spec.ts'` | PASS — 1 file / 57 tests passed (55 existing + C33/C34), builder run 4.24 s |
| `npm run lint` | PASS — `ng lint for-angular` → "All files pass linting." |
| Browser visual proof (BEFORE/AFTER) | **NOT VISUALLY VERIFIED** — screenshot capture was disallowed by the run override and DOM reads were denied by the permission classifier; nothing was captured. BUG-03 has no unit proof: computed clipping is not observable in jsdom. |

Lint note (difficulty): the harness command wrapper around `npm run lint` re-ran ESLint over the
whole tree and failed on an unrelated `.storybook/main.ts` project-service parse error, which is
outside the project's lint patterns (`angular.json` `lintFilePatterns: ["src/**/*.ts",
"src/**/*.html"]`). The project gate itself (`npm run lint` → `ng lint for-angular`) passes; that
result is the recorded one.

### Deviations from the prompt

- No screenshots/BEFORE-AFTER images; NOT VISUALLY VERIFIED (see override above).
- BUG-03 is proved by code analysis and by removing the clipping ancestors from the fieldset
  subtree; the browser confirmation is left to the owner.

### Flagged decisions

`DECISION FLAGGED FOR REVIEW: clipping the grid bleed on .dcf-fieldset-content with overflow-x:
clip + padding-inline: 0.25rem vs scoping an overflow rule to the .dcf-grid host — the grid host
is created by the layout component's template and is not reachable by the fieldset's emulated
encapsulation without ::ng-deep; and clipping at the grid's own box would clip the right-edge
focus ring (the grid's right edge is flush with the column edge). The content box is the nearest
fieldset-owned box around the bleeding grid, so it carries the clip and the ring room.`

`DECISION FLAGGED FOR REVIEW: explicit overflow-y: auto on .dcf-fields-list vs leaving the
max-height: 260px list without a scroll container — the removed blanket rule implicitly provided
that vertical scroll (overflow-y computes to auto when overflow-x is hidden); dropping it without
the explicit rule would change list behavior, so the intent is kept explicit.`

`DECISION FLAGGED FOR REVIEW: removing the .dcf-fieldset-item-card overflow: visible !important
workaround vs keeping it — it only compensated the blanket rule, so keeping it would leave a
third stale workaround; removal is behavior-neutral now that the card has default overflow.`

`DECISION FLAGGED FOR REVIEW: 0.25rem inline ring room vs an existing spacing token — 4 px is
the smallest padding that exceeds the 3 px focus-ring width; the available tokens (0.5rem,
0.75rem...) would visibly indent the fieldset content by a third/spacing step.`

### Changed files

- `src/lib/components/fieldset/fieldset.component.html`
- `src/lib/components/fieldset/fieldset.component.scss`
- `src/lib/components/fieldset/fieldset.component.spec.ts`
- `src/lib/components/fieldset/README.md`
- `workdocs/ai/tasks/BUG-11-12-2026-02-04-fieldset/REPORT.md`

Not moved: the three `BUG-*.md` artifacts (the orchestrator archives them after APPROVED). No
commit, push or install was run.

### Frontend quality checklist

- Anticipation/decoration: `verified` (no new decoration; reused card primitives and tokens).
- States and feedback: `not checked` in the browser (no visual run); unchanged by this fix.
- Accessibility (WCAG 2.2 AA): heading semantics `verified` by C33 (DOM role/level, no invalid
  role); focus-ring visibility `not checked` visually (BUG-03 is a browser claim).
- Dark mode: `not checked` visually; the change adds no color, so `dark:` pairings are unaffected.
- Labels/localization: not touched (no new user-visible strings).

### NOT VISUALLY VERIFIED — owner checklist

1. `http://localhost:8110/features/steps-form` (SteppedForm wizard, step 1 renders the bordered
   fieldset). Confirm: the bordered fieldset card shows interior padding between content and
   border (card body `p-3`, 12 px); the fieldset title exposes
   `role="heading"` + `aria-level="3"` and no element carries `role="3"`; with the keyboard
   focus on a text input inside the fieldset, the full focus glow (strong border + 3 px ring)
   paints on all sides, unclipped.
2. `http://localhost:8110/models/steps-form-model` (same form through the model route): the same
   three checks.
3. Both at a wide viewport and 390 px, light and dark, as originally requested.

### Tokens

- implementer: not available (this harness exposes no input/output token counts).

## Fix round 1

Review: `REVIEW.md` (APPROVED, minor findings). Same run rules: no screenshots, no browser.

### Finding minor 1 — unrequested drop shadow on the bordered card

- `src/lib/components/fieldset/fieldset.component.html`: both `ngx-decaf-card` usages now pass
  `boxShadow="none"`. `DcfCardComponent` forces `shadow = 'none'` only for `size === 'blank'`
  (`card.component.ts:439`) and otherwise uses `boxShadow()` (default `'default'` →
  `shadow-theme-sm`), so the pad-only size change had silently raised the elevation. With
  `boxShadow="none"` the bordered card keeps the previous flat elevation (`shadow-none`).
- Spec proof: `C34` (bordered case) now also asserts the rendered card root carries
  `shadow-none` and does not carry `cardTheme.shadow.default` (`shadow-theme-sm`), so the
  elevation regression fails the suite.

### Finding nits 1 and 2 — fieldset README

- `README.md` Testing pointer: spec range corrected from `C1–C25` to `C1–C34`.
- `README.md` horizontal-overflow contract: now qualified as the edit branch and states that
  the read branch (`multiple` true) does not render the `.dcf-fieldset-component` wrapper and
  therefore has no clip (unchanged behavior); the card-presentation bullet also records the
  flat elevation (`boxShadow="none"`).

Minor 2 (4 px ring room for `ring-2 + ring-offset-2` / `outline-2 + outline-offset-2`
controls) was left unchanged, as instructed: no visual evidence exists to raise it to 6 px.

### Gates (foreground, one at a time)

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/fieldset.component.spec.ts'` | PASS — 1 file / 57 tests (Vitest duration 4.44 s) |
| `npm run lint` | PASS — run unfiltered through `rtk proxy npm run lint` (`ng lint for-angular`): "All files pass linting." The bare command is intercepted by the harness `rtk` hook, which lints the whole tree and fails on `.storybook/main.ts` outside `lintFilePatterns` (same artifact as the first run). |

### Tokens

- implementer (fix round): not available (this harness exposes no input/output token counts).

FIX1: DONE

STATUS: DONE
