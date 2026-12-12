# Review — three fieldset bugs (BUG-11-12-2026-02, -03, -04)

Reviewer: read-only session. No code, style or test change was made. This file is the only write.

Branch: `DECAF-26_newForAngular`. Diff reviewed: the 4 tracked files under
`src/lib/components/fieldset/` plus the untracked task folder. `PERMISSION-ALLOW-CANDIDATES.md`
at the repo root is the orchestrator's file and was not reviewed as part of the diff.

## Findings

### blocker

None.

### major

None.

### minor

1. `src/lib/components/fieldset/fieldset.component.html:14` and `:261` — `[size]="borders() ? 'small' : 'blank'"`
   fixes the padding, but it also flips the card elevation. `DcfCardComponent` forces
   `shadow = 'none'` only for `size === 'blank'` (`src/lib/components/card/card.component.ts:439`)
   and otherwise uses `boxShadow()` (default `'default'`, `card.component.ts:383` →
   `shadow-theme-sm`, `src/lib/components/card/theme.ts:129-135`, emitted at
   `card.component.ts:452`). A bordered fieldset card therefore gains a drop shadow it did not
   have before. This side effect is not mentioned in `REPORT.md` or the README.
   Fix if unintended: pass `boxShadow="none"` on both `ngx-decaf-card` usages; if intended,
   record the new elevation in the README behavior contract. Non-blocking for the three bugs.

2. `src/lib/components/fieldset/fieldset.component.scss:47-50` — the `0.25rem` (4 px) inline
   padding is sized against the 3 px text-field ring (`src/lib/directives/form-field/config.ts:42`),
   which fits with 1 px to spare. Controls whose indicator is `ring-2` + `ring-offset-2`
   (`src/lib/components/button/theme.ts:104`) or `outline-2` + `outline-offset-2`
   (`src/lib/components/form-elements/checkbox/theme.ts:112`,
   `src/lib/components/form-elements/radio/theme.ts:152`) reach exactly 4 px, so their indicator
   edge sits exactly on the clip boundary when they are flush with the content edge (borderless
   card). No automated proof exists for this geometry and the browser check was unavailable
   (see Unverified). Fix only if the visual check shows a shaved edge: raise to `0.375rem`
   (6 px). Do not change without the visual evidence.

### nit

1. `src/lib/components/fieldset/README.md:129` — the Testing pointer still says
   `(C1–C25)` although the spec now holds C1–C34 (it already held C26–C32 at HEAD, so the range
   was stale before this run; C33/C34 are the new checks). Update the range when convenient.

2. `src/lib/components/fieldset/README.md:100-103` — the horizontal-overflow note does not
   qualify the branch. The new clip rule lives under `.dcf-fieldset-component`
   (`fieldset.component.scss:26,47`), and the read branch with `multiple` true does not render
   that wrapper (`fieldset.component.html:1,246`); there the grid bleed is not clipped, exactly
   as before this change. Qualifying the note with "edit branch" would be precise. Behavior
   itself is unchanged in that branch, so this is documentation precision only.

## What was verified and how

- **Artifacts** read in full; the diff was reviewed directly (`git diff` plus the untracked task
  files), not taken from `REPORT.md`.
- **BUG-02 — heading level 3.**
  - `role="3"` is gone from the component; the only remaining `role="3"` strings are inside the
    new spec assertions (`fieldset.component.spec.ts:1570,1577,1585`).
  - Both card-title usages pass `ariaLevel="3"` (`fieldset.component.html:25,268`).
  - `DcfCardTitleComponent` renders `role="heading"` with `[aria-level]="ariaLevel()"`
    (`src/lib/components/card/card.component.ts:100-124`), so the DOM carries
    `role="heading"` + `aria-level="3"`.
  - C33 renders the component for CREATE (`multiple: false`, first branch) and READ (default
    `multiple: true`, read branch), asserting the rendered heading and the absence of
    `[role="3"]` in both. Both branches are genuinely exercised: the first branch condition is
    `['create','update'].includes(operation()) || !multiple()` (`fieldset.component.html:1`).
- **BUG-04 — bordered card padding.**
  - Both card usages bind `[size]="borders() ? 'small' : 'blank'"` (`fieldset.component.html:14,261`).
  - `cardTheme.bodyWrap('small')` emits `p-3`; `'blank'` emits no padding
    (`src/lib/components/card/theme.ts:107-125`).
  - C34 renders both operations and both `borders` values and asserts `card.size()` plus the
    rendered body-wrapper class (`p-3` present only when bordered, `fieldset.component.spec.ts:1588-1616`).
  - Nothing outside the fieldset component was changed (`git diff --stat`).
- **BUG-03 — overflow clip.**
  - The blanket `* { overflow-x: hidden !important }` is removed; the only clip left is
    `overflow-x: clip` on `.dcf-fieldset-content` plus `padding-inline: 0.25rem`
    (`fieldset.component.scss:47-50`). `overflow-x: clip` with `overflow-y: visible` does not
    force the other axis to `auto`, so the vertical ring clipping of the old pair is gone.
  - The verified reason is documented in the SCSS comment, the README gotcha 6 and `REPORT.md`:
    `.dcf-grid` carries a negative left gutter margin (`src/assets/theme/utils/grid.scss:41-43`,
    and the 1200 px step at `:56-59`), rendered through `ngx-decaf-layout`
    (`fieldset.component.html:60-76`). Clipping stays at the nearest fieldset-owned box
    (`.dcf-fieldset-content`), which contains the bleed.
  - The old item-card workaround (`overflow: visible !important`) is removed together with its
    cause; `.dcf-fieldset-item-card` now keeps the default `overflow: visible`
    (`fieldset.component.scss:103-130`), and the reorder handle/row structure is unchanged.
  - `.dcf-fields-list` keeps its vertical scroll explicitly (`overflow-y: auto`, `:76-90`),
    which matches the old rule's computed behavior (a non-visible overflow axis computes the
    other to `auto`).
  - BUG-03 is correctly **not claimed as unit-tested** in `REPORT.md`; jsdom cannot observe
    clip geometry.
- **Scope.** Only `fieldset.component.html`, `fieldset.component.scss`,
  `fieldset.component.spec.ts`, `fieldset/README.md` and the task folder changed. Card component,
  card theme, design tokens, cron components and `src/app` are untouched.
- **Docs.** README behavior contracts and gotcha 6 match the implemented behavior (subject to
  the two nits above). No TSDoc/JSDoc change was required: no TypeScript API or method behavior
  changed; the only `.ts` edits are spec cases.

## Gates (run foreground, one at a time)

| Gate | Command | Result |
| --- | --- | --- |
| Scoped specs | `npm run test:fast -- --include='**/fieldset.component.spec.ts'` | PASS — 1 file / 57 tests, Vitest duration **4.40 s** (tests 1993 ms) |
| Lint | `npm run lint` | The harness `rtk` hook intercepted the call and ran a tree-wide ESLint instead: it failed after 6 m 9 s on `.storybook/main.ts` (outside `lintFilePatterns: ["src/**/*.ts","src/**/*.html"]`). Same package script run raw with `rtk proxy npm run lint` (`ng lint for-angular`): **"All files pass linting."**, 4.3 s. This matches the implementer's lint note. |

No full suite, library build, Storybook build or second dev server was run.

## Evidence inspected

`evidence/` contains 4 BEFORE captures only (`before-features-steps-form-{wide-light,390-light,390-dark,focus-wide-light}.png`);
there are no AFTER captures and no card-title capture. Per the orchestrator override for this
session, no screenshot was taken or captured and a missing screenshot is not a finding. The
BEFORE files are untracked under the task folder, so nothing was committed.

Browser DOM reading was attempted on `http://localhost:8110/` (server answers `200`), but the
Playwright MCP reported "Browser is already in use …". Per the override, the browser was not
used further and no workaround was attempted.

## Unverified (owner visual check still needed)

- BUG-03: the focus ring of a text input inside a bordered and a borderless fieldset painting
  unclipped, wide and 390 px, light and dark. BUG-03 has no automated proof.
- The 4 px ring-room margin for `ring-2 + ring-offset-2` / `outline-2 + outline-offset-2`
  controls flush with the clip edge (minor finding 2).
- BUG-04: the 12 px interior padding between content and border in the live app, both branches.
- BUG-02: `role="heading"` + `aria-level="3"` in the live DOM (proved in jsdom by C33).
- Dark palette appearance of the changed card (the change adds no color, but the card elevation
  note above is visual).

## Token numbers

- input/output: **not available** (this harness exposes no token counts; no estimate given).

APPROVED

STATUS: DONE

## Fix round 1

Incremental review of the fix for the round-1 findings. Only the delta was re-reviewed: the
`boxShadow` bindings, the C34 elevation assertions, and the README corrections. The earlier
verdict above still describes the full change.

### Findings

- **blocker:** none.
- **major:** none.
- **minor:** none.
- **nit:** none.

### Verified

- `src/lib/components/fieldset/fieldset.component.html:14,262` — both `ngx-decaf-card` usages
  now pass `boxShadow="none"`. The input accepts the value (`boxShadow = input<ElementBoxShadow>
  ('default')`, `src/lib/components/card/card.component.ts:383`; `cardTheme.shadow.none` exists,
  `src/lib/components/card/theme.ts:129-135`), and `elementClass` emits `shadow-none` whenever
  `size()` is not `blank` (`card.component.ts:439,452`). The pad fix no longer raises the card's
  elevation: `blank` was already forced flat, and `small` is now flat too.
- `src/lib/components/fieldset/fieldset.component.spec.ts:1588-1621` — C34's bordered case now
  asserts the rendered card root carries `shadow-none` and does not carry
  `cardTheme.shadow.default` (`shadow-theme-sm`), in both operations. The assertion reads the
  rendered DOM (`ngx-decaf-card` first element child), not the input alone, and fails if the card
  is absent; the blank case keeps its `p-3`-absent check.
- `src/lib/components/fieldset/README.md` — Testing pointer now `C1–C34` (matches the spec);
  the overflow contract is qualified as the edit branch and states the read-multiple branch has
  no wrapper and no clip (unchanged behavior); the card bullet records the flat elevation.
  Documentation matches the implementation.
- Round-1 minor 2 (4 px ring room vs 4 px `ring-offset-2`/`outline-offset-2` extent) was left
  unchanged as instructed and remains an item for the owner's visual check, not a regression of
  this fix.
- **Scope:** still only the four fieldset files plus the task folder; no card, theme, token,
  cron or `src/app` change.
- **Evidence:** none captured or inspected this round; no browser use (per the run rules).

### Gates (foreground, one at a time)

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/fieldset.component.spec.ts'` | PASS — 1 file / 57 tests, Vitest duration **4.30 s** |
| `npm run lint` (`ng lint for-angular`, run raw through `rtk proxy` because the harness hook lints the whole tree and fails on unrelated `.storybook/main.ts`) | PASS — "All files pass linting.", **4.5 s** |

### Tokens

- reviewer: **not available** (no token counts exposed; no estimate given).

REVIEW1: APPROVED
