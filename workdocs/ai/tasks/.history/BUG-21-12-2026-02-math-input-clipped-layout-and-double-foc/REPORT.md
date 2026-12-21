# REPORT — BUG-21-12-2026-02 (math input clipped layout and double focus border)

**Base commit:** 98886865f16aaecb871aa35d43176ef1e9e57c8f
**Route:** bug (source artifact: `workdocs/ai/artifacts/BUG-21-12-2026-02-math-input-clipped-layout-and-double-foc.md`)
**Playbook:** `bug-fix`
**Branch:** `DECAF-26_control-size-tokens`, in place; never push

## Steps and evidence

- Reproduction: 4/4 (1280 light, 1280 dark, 390 light, 390 dark) — `evidence/REPRO.md`
- Double-focus scan of every text-like field outside the excluded entries — `evidence/focus-scan.md`
- Fix proposals (three lenses, written by the planner's one proposals subagent) — `evidence/PROPOSALS.md`
- Screenshots (git-ignored, never committed) — `workdocs/ai/reports/math-input-shots/`

## Hypotheses

- **H1 (kept, root cause of the clipped layout):** `ngx-decaf-math-input` inherits the shared
  fixed-height size slot `inputFieldTheme.size` (`src/lib/components/form-elements/input-field/theme.ts:58-62`):
  `h-(--dcf-control-height)` = 36px desktop / 44px narrow for `default`, and
  `h-[calc(var(--dcf-control-height)+0.75rem)]` = 48px / 56px for `large`. MathLive's shadow
  stylesheet gives `.ML__container` `min-height: 39px` + `padding: 4px` and two 34px toggles
  (42px floor), and content grows with fractions/limits. Measured overflow: 11.3px at 1280
  (field 36px vs container 46.3px) and 8.2px at 390 (field 44px vs container 51.2px); fractions
  and quadratic also overflow 7.0px at 1280. The live probe with inline `height: auto` removed the
  overflow (field 48.3px, container 46.3px fully inside) with no other change.
- **H2 (kept as contributing factor, dropped as sole cause):** the font-token changes (`46a0c883`,
  `--ui-font-size: var(--text-sm)` / `--text-base`) raise the narrow/touch font to 16px/18px and
  make the integral container 51.2px instead of 46.3px. At 1280 the computed font is still
  14px/16px (same as before the tokens), so the desktop regression is the height change
  (`d47eeced`, `h-11` 44px → 36px); the font scale makes the narrow case worse but is not the sole
  cause (the integral already needed 46.3px > 44px).
- **H3 (dropped):** a MathLive internal overflow/clipping bug. `.ML__content` has
  `overflow: hidden` on its own box, but its measured height (38.3px at 14px, 43.2px at 16px) is
  driven by the formula struts and fits the container; the field's fixed height is what leaves the
  46.3px/51.2px container 11.3px/8.2px below the border.
- **H4 (kept, root cause of the math double focus):** `math-input.component.scss:29-34` and `:71-74`
  add `outline: 2px solid`, `outline-offset: 2px`, a mixed `border-color` and a 3px `box-shadow`
  on `math-field:focus-within`, while the inherited `elementClass` already carries
  `focus:outline-hidden focus:ring-3 focus:ring-primary-500/20 focus:border-primary-500` (dark
  `dark:focus:border-primary-300`). Computed focus: outline solid 2px + offset 2px + 3px ring +
  overridden border colour, light and dark.
- **H5 (kept, other same-pattern fields):** confirm modal `modalConfirmTheme.codeInput`
  (`src/lib/components/modal/theme.ts:151-152`) forces `focus-visible:outline-2! outline-solid!
  outline-[primary]! outline-offset-2!` on `ngx-decaf-input`; code editor draws an inner
  `.cm-editor.cm-focused` 2px outline inside the bordered host (`code-editor.component.scss:9-12`)
  and an outline on the fallback textarea (`theme.ts:49-50`). Both verified in code; code editor
  verified live at `/models/code-editor-model` (host border `1px solid gray-700` + inner
  `rgb(91, 46, 204) solid 2px`, offset `-2px`).
- **H6 (kept as out of scope):** graph editor text fields under `src/diagrams/components/graph`
  draw border + `--gx-focus-ring-*` outline (its own design system). Listed in
  `evidence/focus-scan.md` and filed as `TICKET-21-12-2026-01-graph-editor-text-fields-double-focus-in.md`.

## Decision

**Chosen: P1 minimal/local for all focus fixes + the P2 boundary piece for the math size slot.**
Rejected the rest of P2 (new shared public focus-contract export) and P3 (library-wide sizing
contract + repo scan guard) as unnecessary blast radius for three concrete sites that already
carry the shared focus utilities.

1. **Math layout** — give `mathInputTheme` its own `size` slot (overriding the inherited
   `inputFieldTheme.size` at the theme merge boundary `math-input.component.ts:104-109`) with the
   same typography classes and token-based **min-height** floors instead of fixed heights:
   `min-h-[calc(var(--dcf-control-height)-0.5rem)]` / `min-h-(--dcf-control-height)` /
   `min-h-[calc(var(--dcf-control-height)+0.75rem)]`. The field is content-sized (MathLive's
   container drives the height) and keeps the token floors. Add the optional `size` property to
   `IMathInputTheme` (optional = additive, non-breaking) and its JSDoc. This keeps the visual rule
   in the theme class map (utility-first rule) instead of overriding a layered utility from
   unlayered SCSS.
2. **Math focus** — delete both `:focus-within` blocks from `math-input.component.scss` (light and
   dark); the inherited focus utilities become the single indicator (outline hidden, 3px 20% glow,
   primary focus border, dark primary-300 border). Delete the now-unused focus tokens from the
   README and document the single-indicator contract.
3. **Modal confirm code input** — remove the four `focus-visible:outline-*!` tokens from
   `modalConfirmTheme.codeInput` (keep `dcf-confirm-code-input mt-3 mb-2`); update the spec that
   locked them to assert the inherited single-indicator class contract instead; update the modal
   README focus sentence.
4. **Code editor** — add `focus-within:border-primary-500 focus-within:ring-3
   focus-within:ring-primary-500/20 dark:focus-within:border-primary-300` to `codeEditorTheme.host`,
   remove the `.cm-editor.cm-focused` outline rule from the SCSS, and change the fallback textarea
   slot to `focus:outline-hidden focus:ring-3 focus:border-primary-500
   focus:ring-primary-500/20 dark:focus:border-primary-300`. Update README styling note.
5. No generated CSS update expected: every chosen utility is already in `src/assets/core.css`
   (`min-h-[calc(...-0.5rem)]`, `min-h-[calc(...+0.75rem)]`, `min-h-(--dcf-control-height)`,
   `focus-within:border-primary-500`, `focus-within:ring-3`, `focus-within:ring-primary-500/20`,
   `dark:focus-within:border-primary-300`, `focus:ring-primary-500/20`). Run `npm run check:lib-css`
   after the change; only if it reports a new utility, run `npm run build:lib-css` and commit
   `src/assets/core.css`.

**DECISION FLAGGED FOR REVIEW:** math sizing in the math theme `size` slot (P2 boundary piece) vs
SCSS `height: auto; min-height: …` on `math-field` (P1) — the SCSS route is one code file and
relies on unlayered component CSS beating the layered `h-*` utility; the theme slot keeps the
effective height in the theme map, testable through `elementClass`, at the cost of one more file
(`theme.ts`) and an additive optional `IMathInputTheme.size` member.

**DECISION FLAGGED FOR REVIEW:** fix the three same-pattern components (math, modal confirm, code
editor) in this delivery vs math only — the owner asked to fix other text-like fields in the same
delivery only when the fix is the same pattern and small; modal confirm (remove four forced
outline tokens) and code editor (host `focus-within` utilities + remove the focused outline rule)
are the same text-field focus pattern and small. Graph fields stay out (separate design system,
design doc update required) in `TICKET-21-12-2026-01`.

## Files to change

- src/math/components/math-input/theme.ts
- src/math/components/math-input/math-input.component.scss
- src/math/components/math-input/math-input.component.spec.ts
- src/math/components/math-input/README.md
- src/lib/components/modal/theme.ts
- src/lib/components/modal/modal-confirm.component.spec.ts
- src/lib/components/modal/README.md
- src/code-editor/components/code-editor/theme.ts
- src/code-editor/components/code-editor/code-editor.component.scss
- src/code-editor/components/code-editor/code-editor.component.spec.ts
- src/code-editor/components/code-editor/README.md

`src/assets/core.css` only if `npm run check:lib-css` reports a missing utility generated by this
change (not expected).

## Baseline gates

Run at base `98886865f16aaecb871aa35d43176ef1e9e57c8f`, before any change:

- Scoped tests (one call, 7 files / 123 tests passed, 31.9s):
  `npm run test:fast -- --include='**/math-input.component.spec.ts' --include='**/math-input.stories.spec.ts' --include='**/modal-confirm.component.spec.ts' --include='**/modal.component.spec.ts' --include='**/code-editor.component.spec.ts' --include='**/code-editor.stories.spec.ts' --include='**/entry-tokens.spec.ts'`
- Typecheck specs: `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0 (12.1s)
- Typecheck lib: `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0 (4.9s)
- Lint: `rtk proxy npm run lint` → "All files pass linting." exit 0 (12.1s)
- Generated CSS: `npm run check:lib-css` → "All committed generated CSS matches its sources." exit 0
- Not measured: full suite (shared-library change, ~6 min; runs once at final head after affected
  gates pass), library build and Storybook build (not needed for an internal component/CSS
  change; heavy gates stay out of the implementer's scope).

## Throughput

Sequential, one implementer, no parallel batches: the fix touches one shared focus pattern across
three components and the math size slot; files are small and overlapping in intent, so batching
would add coordination without speed. Order: regression tests commit first (red), then the code
fix commit (green), then live verification and gates.

## Complexity

5/10 — five library/style source files across three components plus three spec and three README
updates; CSS-only root cause with a verified live geometry check, one additive optional theme slot,
no data migration and no breaking public contract, but shared library components with consumers
outside the task need the full suite at the final head.

## Regression test

required:
- `src/math/components/math-input/math-input.component.spec.ts` — every size resolves to the
  token min-height class and carries no fixed `h-*` control height in `elementClass` (guards the
  content-sized field against fixed-height clipping), and `math-input.component.scss` contains no
  `:focus-within` outline/box-shadow/border rule (guards the single focus indicator). The live
  geometry check in `evidence/REPRO.md` remains the proof that MathLive's container stays inside
  the border (jsdom cannot measure layout).
- `src/lib/components/modal/modal-confirm.component.spec.ts` — `codeInput` carries no
  `focus-visible:outline-*` token and the rendered code input carries the inherited single
  focus-indicator utilities (`focus:outline-hidden`, `focus:ring-3`, `focus:border-primary-500`).
- `src/code-editor/components/code-editor/code-editor.component.spec.ts` — the host slot carries
  the `focus-within` border/ring/dark-border utilities, the fallback slot carries the text-field
  focus pattern with no `focus-visible:outline-*`, and the SCSS has no `.cm-focused` outline rule.

## Tokens

planner: not available (harness exposes none)
implementer: not available (harness exposes none)

## Out-of-scope findings

- `workdocs/ai/artifacts/TICKET-21-12-2026-01-graph-editor-text-fields-double-focus-in.md` — graph
  editor text fields draw border + outline (graph `gx` design system; needs design-doc update).

## Implementer report

### What changed and why

- **Math size slot (theme boundary).** `src/math/components/math-input/theme.ts` adds optional
  `size` to `IMathInputTheme` and a `size` map to `mathInputTheme` with the token min-height
  floors and typography (`small`: `min-h-[calc(var(--dcf-control-height)-0.5rem)] text-sm leading-5`;
  `default`: `min-h-(--dcf-control-height) text-sm leading-5`; `large`:
  `min-h-[calc(var(--dcf-control-height)+0.75rem)] text-base leading-6`). The existing spread in
  `math-input.component.ts:104-109` merges it over `inputFieldTheme`, so the field grows with
  MathLive's container while keeping the control-token floors. `inputFieldTheme` is untouched.
- **Math focus.** Both `&:focus-within` blocks were deleted from
  `math-input.component.scss`; the inherited `elementClass` focus utilities are the single
  indicator (hidden outline, 3px 20% ring, primary border, dark primary-300 border). The SCSS
  header comment and the README colour/size/focus sections were updated.
- **Modal confirm code input.** `modalConfirmTheme.codeInput` is now `dcf-confirm-code-input mt-3 mb-2`
  (the four `focus-visible:outline-*!` tokens removed); the rendered `ngx-decaf-input` keeps its
  inherited single-indicator classes. Theme JSDoc property added and modal README focus sentence updated.
- **Code editor.** `codeEditorTheme.host` adds
  `focus-within:border-primary-500 focus-within:ring-3 focus-within:ring-primary-500/20 dark:focus-within:border-primary-300`;
  `codeEditorTheme.fallback` now carries
  `focus:outline-hidden focus:ring-3 focus:border-primary-500 focus:ring-primary-500/20 dark:focus:border-primary-300`;
  the `.dcf-code-editor-host .cm-editor.cm-focused` outline rule was deleted from the SCSS; theme
  property JSDoc and README styling paragraph were updated.

### Regression tests first (red)

Commit `09df2a91` — `DECAF-26 test(math): reproduce clipped math field and double focus`
(3 spec files). Scoped run at that commit (`evidence/test-red.txt`, exit 1, 6 failed / 60 passed):

```
FAIL src/code-editor/components/code-editor/code-editor.component.spec.ts > DcfCodeEditorComponent > uses one focus indicator on the host wrapper and on the fallback textarea
AssertionError: focus-within:border-primary-500: expected [ 'dcf-code-editor-host', …(10) ] to include 'focus-within:border-primary-500'
FAIL src/code-editor/components/code-editor/code-editor.component.spec.ts > DcfCodeEditorComponent > draws no CodeMirror focus outline in the stylesheet
AssertionError: expected '/* CodeMirror owns these generated de…' not to match /\.cm-focused/
FAIL src/math/components/math-input/math-input.component.spec.ts > DcfMathInputComponent > sizes the field with token min-height floors and no fixed control height for every size
AssertionError: small: expected [ …(24) ] to include 'min-h-[calc(var(--dcf-control-height)…'
FAIL src/math/components/math-input/math-input.component.spec.ts > DcfMathInputComponent > exposes the size slot through the theme input: override renders, siblings keep defaults, undefined restores defaults
AssertionError: expected [ 'h-(--dcf-control-height)', …(23) ] to include 'min-h-(--dcf-control-height)'
FAIL src/math/components/math-input/math-input.component.spec.ts > DcfMathInputComponent > keeps no second focus indicator in the math stylesheet
AssertionError: expected '@import url("mathlive/fonts.css");\n\…' not to match /:focus-within/
FAIL src/lib/components/modal/modal-confirm.component.spec.ts > DcfModalConfirmComponent (modal checks) > associates the code message with the input and confirm button only while required
AssertionError: expected 'focus-visible:outline-2!' not to match /(?:^|:)outline-/
```

### Fix commit

Commit `aba27792` — `DECAF-26 fix(math): let the math field grow and keep one focus indicator`
(10 files, including `src/assets/core.css`). Scoped gates at the final head: 8 files / 132 tests
passed (`evidence/test-green-final.txt`).

### Deviations from the plan

1. **`src/assets/core.css` changed.** `npm run check:lib-css` failed after the fix: the four
   `focus-visible:outline-*!` utility rules that only the removed modal token string generated were
   pruned (4 rules removed, 0 added). Regenerated with `npm run build:lib-css` and committed with
   the fix as instructed.
2. **Math spec override token.** The theme-override test first used an arbitrary Tailwind class
   (`min-h-[calc(var(--dcf-control-height)+2rem)]`), which Tailwind scanned from the spec and added
   to `core.css`. Changed the override token to `custom-size-override` in the fix commit; the test
   still fails at the red commit for the intended reason (the default size floor assertion).
3. **One test line in the fix commit.** A concurrent scrum commit (`ea7ba13a`) landed between our
   commits; the one-line override-token change ships in `aba27792` instead of amending
   `09df2a91`. The scrum commit and its files are untouched.

**DECISION FLAGGED FOR REVIEW:** Code editor deletes only the `.cm-editor.cm-focused` outline rule
vs also suppressing CodeMirror's base-theme outline (`outline: none` on `.cm-focused`) — the live
check shows the host border + 3px glow is the only primary indicator, but CodeMirror's base theme
still computes `outline: rgb(33, 33, 33) dotted 1px` on `.cm-editor` when focused; not overridden
because the chosen proposal deletes the rule only and adds no new CSS.

### Reference Map

- Target math size/focus: `src/math/components/math-input/theme.ts:17-19,46-48`;
  `src/math/components/math-input/math-input.component.ts:104-109` (theme merge);
  `src/math/components/math-input/math-input.component.scss:29-34,71-74` (removed `:focus-within`);
  `src/math/components/math-input/math-input.component.html:13-25` (`[ngClass]="elementClass"`).
- Analog single focus pattern: `src/lib/components/form-elements/input-field/input-field.component.ts:154-165`
  (`focus:outline-hidden focus:ring-3 focus:border-primary-500 focus:ring-primary-500/20`,
  `dark:focus:border-primary-300`).
- Analog content-sized field with token min-height floor: `src/code-editor/components/code-editor/theme.ts:48`
  (`h-auto min-h-[calc(var(--dcf-control-height)-0.5rem)]`).
- Source of the clipping: `src/lib/components/form-elements/input-field/theme.ts:58-62` fixed `h-*` size map.
- Modal confirm: `src/lib/components/modal/theme.ts:151-152` (old outline tokens);
  `src/lib/components/modal/modal-confirm.component.html:46-55` (`ngx-decaf-input`).
- Code editor: `src/code-editor/components/code-editor/theme.ts:46-51`;
  `src/code-editor/components/code-editor/code-editor.component.scss:9-12` (removed rule);
  `src/code-editor/components/code-editor/code-editor.component.html:1-6` (host `elementClass`).
- Tokens/skills applied: `workdocs/ai/skills/decaf-angular-styling/SKILL.md:116-136` (control size
  tokens + text-field focus pattern); `workdocs/ai/skills/decaf-angular-component/SKILL.md:67-90`
  (theme.ts contract); `workdocs/ai/skills/decaf-angular-testing/SKILL.md:62,81` (theme contract
  through DOM, one focus indicator); gotcha `gotchas/pair-focus-ring-color-20-with-focus-ring-3-and-suppress-the.md`.
- fs-read spec pattern: `src/theme/entry-tokens.spec.ts:1-2,21-22,188-195`.

### Visual verification (live, dev server 8110 and Storybook 6006 reused)

Screenshots under `workdocs/ai/reports/math-input-shots/` (git-ignored, never committed). Computed
geometry JSON in `evidence/after-*.json`. Before values are the planner's `evidence/REPRO.md`.

| State | BEFORE (planner REPRO) | AFTER (measured) | Shots |
| --- | --- | --- | --- |
| 1280 light integral | field h 36.0, container h 46.3, 11.3px overflow; outline solid 2px offset 2px | field outer 211.4→259.7 (h 48.3), container 212.4→258.7 (h 46.3), inside the border; outline `none 1px`; border `rgb(91, 46, 204)`; ring 3px 20% | `before-1280-light-integral.png` / `after-1280-light-integral.png`; `before-1280-light-integral-focus.png` / `after-1280-light-integral-focus.png` |
| 1280 dark integral | same 11.3px overflow; outline solid 2px (`rgb(240, 234, 255)`) | field h 48.3, container bottom 258.7 ≤ field bottom 259.7 (1px inside); outline `none 1px`; border primary-300; ring 3px 20% | `before-1280-dark-integral-focus.png` / `after-1280-dark-integral-focus.png` (+ `after-1280-dark-integral.png`) |
| 1280 light fractions | container 42.0 inside 36.0 field → 7.0px overflow | field outer 211.4→255.4 (h 44.0), container 212.4→254.4 (42.0), inside; focus single indicator | `after-1280-light-fractions.png`, `after-1280-light-fractions-focus.png` (no before fractions shot existed) |
| 390 light integral | field 44.0, container 51.2, 8.2px overflow; outline solid 2px offset 2px | field outer 222.0→275.2 (h 53.2), container 223.0→274.2 (h 51.2), inside; outline `none 1px`; border primary-500; ring 3px 20% | `before-390-light-integral.png` / `after-390-light-integral.png`; `before-390-light-integral-focus.png` / `after-390-light-integral-focus.png` |
| 390 dark integral | same 8.2px overflow | field h 53.2, container bottom 274.2 ≤ field bottom 275.2; border primary-300; ring 3px 20% | `before-390-dark-integral-focus.png` / `after-390-dark-integral-focus.png` (+ `after-390-dark-integral.png`) |
| 1280 light keyboard walk | — | Tab #1 lands on `<math-field>`; outline `none 1px`, border `rgb(91, 46, 204)`, ring 3px 20% | `after-1280-light-integral-keyboard-focus.png` |
| Code editor `/models/code-editor-model` | host border + inner `rgb(91, 46, 204) solid 2px` offset −2px | light: host border `rgb(91, 46, 204)`, ring 3px 20%, no inner 2px primary outline (base dotted 1px remains, flagged); dark: host border primary-300, ring 3px 20%; fallback textarea did not render (no CodeMirror failure) | `after-code-editor-unfocused-light.png`, `after-code-editor-focus-light.png`, `after-code-editor-focus-dark.png` |
| Confirm dialog code input (Storybook `for-angular-modal--confirm-code-gate`, 6006) | four forced `focus-visible:outline-*!` tokens | input class has no outline token; focused: outline `none 1px`, border `rgb(91, 46, 204)`, ring 3px 20% | `after-confirm-code-input-focus.png` |

### Quality checklist

- Decoration: `verified` — no decoration added; only existing utilities in the theme maps, no new hook.
- States: `verified` — unfocused/focused at 1280/390 light/dark; error/success/disabled inherited untouched.
- Accessibility: `verified` — single focus indicator per text-like field (`focus:outline-hidden` keeps the forced-colors outline), primary border contrast matches the approved pattern, keyboard Tab lands on the math field, no ARIA/markup change. `not checked`: full axe scan run (no markup/role change).
- Responsive: `verified` — 1280 and 390 overflow removed; container inside the field border in all four runs.
- Localization: `n/a` — no string change.

### Gates (final head `aba27792`)

- Scoped specs (one call, 8 files, 132 tests passed, 35.2s): `npm run test:fast -- --include='**/math-input.component.spec.ts' --include='**/math-input.stories.spec.ts' --include='**/modal-confirm.component.spec.ts' --include='**/modal.component.spec.ts' --include='**/code-editor.component.spec.ts' --include='**/code-editor.stories.spec.ts' --include='**/entry-tokens.spec.ts' --include='**/theme-contract.spec.ts'` → exit 0 (`evidence/test-green-final.txt`).
- Typecheck specs (11.7s): `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0.
- Typecheck lib (4.9s): `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0.
- Lint (12.4s): `rtk proxy npm run lint` → "All files pass linting." exit 0.
- Generated CSS (4.2s): `npm run check:lib-css` → "All committed generated CSS matches its sources." exit 0.
- Full suite (`npm run test:fast`, final head, detached, 168.4s): 608 files passed, 8724 passed / 1 skipped / 1 todo, exit 0 (`evidence/full-suite.txt`).

### Changed files

- `src/math/components/math-input/theme.ts`
- `src/math/components/math-input/math-input.component.scss`
- `src/math/components/math-input/math-input.component.spec.ts`
- `src/math/components/math-input/README.md`
- `src/lib/components/modal/theme.ts`
- `src/lib/components/modal/modal-confirm.component.spec.ts`
- `src/lib/components/modal/README.md`
- `src/code-editor/components/code-editor/theme.ts`
- `src/code-editor/components/code-editor/code-editor.component.scss`
- `src/code-editor/components/code-editor/code-editor.component.spec.ts`
- `src/code-editor/components/code-editor/README.md`
- `src/assets/core.css` (regenerated: stale utilities pruned)

### Documented symbols

- `IMathInputTheme` (module/interface JSDoc and new `size` property JSDoc) — `src/math/components/math-input/theme.ts`
- `IModalConfirmTheme.codeInput` property JSDoc — `src/lib/components/modal/theme.ts`
- `ICodeEditorTheme.host` and `ICodeEditorTheme.fallback` property JSDoc — `src/code-editor/components/code-editor/theme.ts`
- READMEs updated: math-input, modal, code-editor.


## Owner tuning follow-up (2026-12-21)

Owner feedback: the MathLive field gets its own sizing and typography, derived from the global
tokens instead of reusing the input-field rules, with overridable values and browser proof.

### What changed (commit `2af43ed4`)

- `src/math/components/math-input/math-input.component.scss`: math-specific sizing through
  overridable `--dcf-math-*` custom properties with token-derived defaults: formula font size
  (`small` `var(--text-sm)` 14/16px, `default` `var(--text-base)` 16/18px, `large`
  `calc(var(--text-lg) + 0.125rem)` 19/21px), padding (`--dcf-math-padding-block`
  `calc(var(--dcf-control-height) * 0.125)`, `--dcf-math-padding-inline`
  `calc(var(--dcf-font-size) + 0.125rem)`), toggle size
  (`max(1.5rem, calc(formula font size * 1.75))`) and gap (`calc(var(--dcf-font-size) * 0.125)`).
  The SCSS resets MathLive's `::part(container)` padding/min-height and sets width/height and
  min-width/min-height on the toggle parts, overriding the 39px container minimum and the 60px
  coarse-pointer toggle minimum. The single inherited focus indicator is unchanged.
- `src/math/components/math-input/theme.ts`: math-specific min-height floors (`small` =
  `calc(var(--dcf-control-height) - 0.25rem)`, `default` = `+ 0.25rem`, `large` = `+ 0.75rem`) and
  updated `IMathInputTheme` JSDoc.
- `src/math/components/math-input/README.md`: documents the math sizing custom properties,
  defaults, overrides and MathLive box resets.
- `src/math/components/math-input/math-input.component.spec.ts`: updated floors and added the
  SCSS contract proof for typography, padding, toggle parts and all overridable `--dcf-math-*`
  properties.
- `src/theme/entry-tokens.spec.ts`: allows the token-derived `font-size: var(--_dcf-math-font-size)`
  in the literal font-size scan.

### Verification (live, dev server 8110 reused; Storybook 6006 restarted for the check and stopped)

- 1280 light formulas (font 16px, padding 4.5px 16px, toggle 28px):
  integral h 54.2 (container 43.2 inside), `\lim` h 44.6, sum h 62.5, nested fraction/sqrt h 70.7,
  fractions h 44.6, exponent h 40, empty placeholder h 40. Every `container.bottom <= field.bottom - 1`
  (`evidence/tuned-1280-light-*.json`; screenshots `workdocs/ai/reports/math-input-shots/tuned-*`).
- 390 light/dark integral (font 18px, padding 5.5px 18px, toggle 31.5px): field 222→283.1 (h 61.1),
  container 228.5→276.6 (48.1), inside; focus outline `none`, primary border + 3px 20% ring
  (`evidence/tuned-390-light-*.json`, `evidence/tuned-390-dark-integral-focus.json`).
- Sizes (Storybook Sizes story): 1280 40.9 / 44.6 / 50.2px with 14/16/19px formulas and
  24.5/28/33.3px toggles; 390 46.6 / 50.3 / 56px with 16/18/21px formulas and 28/31.5/36.8px
  toggles; no horizontal overflow (`docScroll === clientWidth === 390`).
- Consumer override: setting `--dcf-math-font-size-default: 22px`,
  `--dcf-math-padding-block: 12px`, `--dcf-math-padding-inline: 32px`,
  `--dcf-math-toggle-size: 40px`, `--dcf-math-toggle-gap: 8px` on `document.documentElement`
  computed `fontSize: 22px`, `padding: 12px 32px`, toggle `40x40px`, field h 70.7
  (`evidence/tuned-override.json`).
- Keyboard: first Tab lands on `<math-field>`, outline `none`, primary border + 3px 20% ring
  (`evidence/tuned-1280-light-keyboard-focus.json`).

### Gates

- Scoped specs: `math-input.component.spec.ts`, `math-input.stories.spec.ts`,
  `entry-tokens.spec.ts`, `theme-contract.spec.ts` — 4 files, 48 passed.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0 (12.0s).
- `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0 (5.4s).
- `rtk proxy npm run lint` → "All files pass linting." exit 0 (12.6s).
- `npm run check:lib-css` → "All committed generated CSS matches its sources." exit 0 (4.5s).
- Full suite (`npm run test:fast`, detached, 153.8s): 608 files passed, 8725 passed / 1 skipped /
  1 todo, exit 0 (`evidence/tuned-full-suite.txt`).

## Toggle centering follow-up (2026-12-21)

Owner feedback: the keyboard/menu toggles sit at the top and must be flex-middle centered in the
field for one-line and tall formulas at every size, desktop and narrow.

### What changed (commit `bdcf22bc`)

- `src/math/components/math-input/math-input.component.scss`: host `display: flex; flex-direction:
  column; justify-content: center` centers MathLive's wrapper span in the field box (column
  direction keeps the wrapper shrinkable so wide formulas no longer overflow); `::part(container)`
  gets `position: relative; min-width: 0` and reserves `2 * toggle + 2 * gap` on the right; both
  toggle parts are `position: absolute; top: 50%; transform: translateY(-50%)` with `right: 0`
  (menu) and `right: calc(toggle + gap)` (keyboard).
- `src/math/components/math-input/math-input.component.spec.ts`: new contract proof
  "centers the keyboard and menu toggles vertically in the field at every size" and updated
  container/toggle regex.
- `src/math/components/math-input/README.md`: behavior contract and gotcha 7 updated.

### Verification (dev server 8110 restarted, reused; Storybook 6006 started and stopped)

Measured `toggle center - field center` across formulas (`empty`, `x^2`, fractions, integral,
limits, sum, nested fraction/sqrt):

- 1280 light (font 16px, toggles 28px): every delta 0 or -0.05px; field heights 40 → 70.7;
  toggles inside, content ends at keyboard left (`evidence/centered-1280-light.json`).
- 390 light (font 18px, toggles 31.5px): every delta 0 or 0.05px; sum wraps to host width instead
  of overflowing (container 72→318, field 53→337); toggles inside
  (`evidence/centered-390-light.json`).
- 390 dark: same deltas, inside and clear (`evidence/centered-390-dark.json`).
- Sizes story: 1280 delta 0 / -0.05px for small/default/large (24.5/28/33.3px toggles,
  40.9/44.6/50.2px fields); 390 delta 0 for all sizes (28/31.5/36.8px toggles, 46.6/50.3/56px
  fields), no horizontal overflow (`evidence/centered-sizes-1280.json`,
  `evidence/centered-sizes-390.json`; shots `centered-*.png` under the git-ignored shots folder).

### Gates

- Scoped specs (`math-input.component.spec.ts`, `math-input.stories.spec.ts`,
  `entry-tokens.spec.ts`, `theme-contract.spec.ts`): 4 files, 49 passed.
- `tsc -p tsconfig.spec.json --noEmit` and `tsc -p tsconfig.lib.json --noEmit --sourceMap`: exit 0.
- `rtk proxy npm run lint`: "All files pass linting.".
- `npm run check:lib-css`: "All committed generated CSS matches its sources.".

## Virtual keyboard close button follow-up (2026-12-21)

Owner request: the MathLive virtual keyboard has no visible close button; add one with translated
label in both locales and keyboard accessibility, close on Escape, and hide the keyboard in
`ngOnDestroy`.

### What changed

- `src/math/components/math-input/virtual-keyboard.ts` (new): structural `IMathVirtualKeyboard`
  helper around MathLive's singleton keyboard (`visible`, `boundingRect`, `hide`, listeners),
  remembers the focused math field, injects/relabels/positions a native close
  `<button type="button">` outside `.ML__keyboard` (MathLive refocuses the field whenever focus
  enters the panel, so an inside button cannot be focused), tracks `boundingRect` during the
  show slide, removes the button and hides/restores focus on close.
- `src/math/components/math-input/math-input.component.ts`: binds MathLive events
  (`before-virtual-keyboard-toggle`, `virtual-keyboard-toggle`, `geometrychange`), handles Escape
  in the window capture phase, remembers the focused field via `handleFocus`, hides the keyboard
  on `ngOnDestroy`, and also on Angular `NavigationStart` because Ionic caches routed pages and
  may not call `ngOnDestroy` when leaving the page.
- `src/assets/theme/utils/math-keyboard.scss` + `src/assets/main.no-core.scss` import: global
  button styles (fixed over the keyboard toolbar's right slot, 32px target, primary palette,
  focus outline, toolbar padding reserve).
- `src/lib/i18n/data/en.json` / `pt.json`: `component.math_input.keyboard_close` =
  "Close virtual keyboard" / "Fechar teclado virtual".
- `src/math/components/math-input/math-input.component.spec.ts`: four tests (close button
  translated in both locales, focusable, click + focus return; Escape; `ngOnDestroy`; router
  navigation away).
- `src/math/components/math-input/README.md` + component JSDoc updated.

### Browser verification (dev server 8110 reused)

- Close button exists as `body > button.dcf-math-keyboard-close` at 1280: rect 1098..1130 x
  484..516 (32x32), keyboard toolbar 142..1138 x 479..521 → vertically centered (delta 0) and
  right of the edit toolbar (ends 1094) with a 4px gap; `aria-label`/`title` translated,
  `aria-keyshortcuts="Escape"`, `pointer-events: auto`, z-index 106.
- Focus works on the button (outline `rgb(76, 37, 184) solid 2px`), Enter and Space activate it
  and return focus to `<math-field>`; mouse click also closes and returns focus.
- Escape closes the keyboard (visible false, panel and button removed, focus stays on field).
- SPA navigation away to `/dashboard` with the keyboard open closes it on `NavigationStart`
  (Ionic cached page does not destroy the component).
- Portuguese locale switch (`localStorage['dcf-lang'] = 'pt'` + reload) shows
  `aria-label`/`title` "Fechar teclado virtual".
- 390 narrow: button 350..382 x 632..664, toolbar 0..390 x 627..669, edit toolbar 208..346,
  inside viewport, vertical center delta 0, 4px gap; light and dark screenshots saved
  (`workdocs/ai/reports/math-input-shots/kb-close-*.png`, git-ignored).

### Gates

- Scoped specs (math-input, math-input stories, entry-tokens, theme-contract, i18n catalogs):
  5 files, 54 passed.
- `tsc -p tsconfig.spec.json --noEmit` and `tsc -p tsconfig.lib.json --noEmit --sourceMap`:
  exit 0.
- `rtk proxy npm run lint`: "All files pass linting.".
- `npm run check:lib-css`: "All committed generated CSS matches its sources.".
