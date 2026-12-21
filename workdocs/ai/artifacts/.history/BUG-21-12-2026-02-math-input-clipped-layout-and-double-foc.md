---
author: claude-code/deepseek-v4.1-flash-2
session: ddd7eb74-a4a6-421a-96ae-15adfd7c0fe3
date: 2026-12-21
---

# BUG-21-12-2026-02 - Math input squeezed/clipped after the control-size tokens and a double focus indicator

## What was being done when it was found

2026-12-21, planner run for the owner report on the math input and remaining double focus
indicators in `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch
`DECAF-26_control-size-tokens`, base commit `98886865f16aaecb871aa35d43176ef1e9e57c8f`. Reproduced
in a real browser against the live dev server (`npm start`, port 8110, reused) at
`/features/math` with `playwright-cli` at 1280 and 390, light and dark.

Owner report (Portuguese, verbatim): "pelo jeito, o input path nao ficou muito bem com os ajustes
de fonte, talvez preciso de css nele pra ajustar, outro ponto, ele continua com duas bordas, pensei
termos tirado isso de todos os components"

Full evidence: `workdocs/ai/tasks/BUG-21-12-2026-02-math-input-clipped-layout-and-double-foc/evidence/REPRO.md`
and `evidence/focus-scan.md`. Screenshots are git-ignored under
`workdocs/ai/reports/math-input-shots/` (never commit them).

## Symptom and evidence

### 1. Math input layout (formula squeezed and clipped against the bottom border)

`ngx-decaf-math-input` (`src/math/components/math-input/`) inherits the fixed heights from
`inputFieldTheme.size` (`src/lib/components/form-elements/input-field/theme.ts:58-62`):
`h-(--dcf-control-height)` (36px desktop / 44px narrow/touch) for `default` and
`h-[calc(var(--dcf-control-height)+0.75rem)]` (48px / 56px) for `large`. MathLive's `<math-field>`
shadow stylesheet (`.ML__container { min-height: 39px; padding: 4px }` plus two 34px toggle
buttons in `node_modules/mathlive/mathlive.min.mjs`) needs at least 42px inside the border even for
a one-line formula, and taller content grows more.

Measured at HEAD with the Definite integral example (`\int_0^1 x^{2} \, dx`):

- 1280 light and dark (`size: 'default'`, 14px font): field outer 36.0px (top 211.4 → bottom
  247.4); MathLive container 46.3px (top 212.4 → bottom 258.7) → **11.3px below the field**.
- 390 light and dark (44px field, 16px font): field outer 44.0px (222.0 → 266.0); container
  51.2px (223.0 → 274.2) → **8.2px below the field**.
- Fractions (`\frac{3}{4}+\frac{1}{8}`) and Quadratic (`x^{2}-4x+4`) at 1280 light: container
  42.0px inside a 36px field (34px content box after the 2px border) → 7.0px overflow; the
  integral limits cross the bottom border.

Root cause: `control-size-tokens` replaced the shared input heights `h-11` (44px) / `h-14` (56px)
with the token formulas (`d47eeced`), and `46a0c883` bound MathLive's `--ui-font-size` to
`var(--text-sm)` / `var(--text-base)` (16px/18px on narrow/touch). A content-sized MathLive field
cannot live inside a fixed-height single-line box; a live probe with inline `height: auto` made the
integral field 48.3px tall with the 46.3px container fully inside (`probe-autoheight-1280-light-integral.png`).

### 2. Math input double focus indicator

`src/math/components/math-input/math-input.component.scss:29-34` and `:71-74` draw
`math-field:focus-within { outline: 2px solid ...; outline-offset: 2px; border-color: color-mix(...);
box-shadow: 0 0 0 3px color-mix(...); }` on top of the inherited text-field focus utilities
(`focus:outline-hidden focus:ring-3 focus:ring-primary-500/20 focus:border-primary-500`,
`DcfInputFieldComponent.elementClass` at `input-field.component.ts:155-165`; dark
`dark:focus:border-primary-300`). Computed while focused:

- 1280 light: `outline: rgb(76, 37, 184) solid 2px`, `outline-offset: 2px`, `borderColor:
  oklch(0.733 0.111 287.201)` (SCSS 50% white mix overrides `focus:border-primary-500`), 3px 20%
  box-shadow ring → outline + glow + border.
- 1280 dark: `outline: rgb(240, 234, 255) solid 2px`, `outline-offset: 2px`, `borderColor:
  oklch(0.2097 0.1003 287.201)` (45% black mix overrides `dark:focus:border-primary-300`).
- 390 light and dark: same with the 16px font.

### 3. Same-pattern double focus on other text-like fields (fixed in this delivery)

- Confirm modal typed code input: `src/lib/components/modal/theme.ts:151-152` adds
  `focus-visible:outline-2! focus-visible:outline-solid! focus-visible:outline-[var(--dcf-color-primary)]! focus-visible:outline-offset-2!`
  to `ngx-decaf-input` (`modal-confirm.component.html:45-54`), which already has the inherited
  focus border + ring; `modal-confirm.component.spec.ts:288-297` locks the outline tokens.
- Code editor: `src/code-editor/components/code-editor/code-editor.component.scss:9-12` draws a
  2px primary outline offset −2px on `.cm-editor.cm-focused` inside the bordered host
  (`theme.ts:48-50`); live at `/models/code-editor-model` the host border plus the inner 2px
  outline are both visible. The fallback textarea (`theme.ts:49-50`) adds
  `focus-visible:outline-2 focus-visible:outline-primary` on its own border.

List-only, out of scope (different design system, tracked in
`TICKET-21-12-2026-01-graph-editor-text-fields-double-focus-in.md`): graph editor text fields
under `src/diagrams/components/graph` (border + `--gx-focus-ring-*` outline per graph design
tokens). All other text-like fields in `src/lib` and the allowed entries were checked and show one
indicator or are outline-only controls (`evidence/focus-scan.md`).

## Suggested fix / starting point

- Math input: stop inheriting the fixed `h-*` sizes — give the math theme its own `size` map with
  `min-h-[calc(var(--dcf-control-height)-0.5rem)]` / `min-h-(--dcf-control-height)` /
  `min-h-[calc(var(--dcf-control-height)+0.75rem)]` (plus the existing `text-*`/`leading-*`), so
  the field grows with MathLive's container and keeps the token floors; remove both
  `:focus-within` blocks from `math-input.component.scss` so the inherited focus utilities are the
  single indicator. Update the component spec (size slot coverage + no fixed height + no extra
  outline) and README.
- Confirm code input: remove the four `focus-visible:outline-*!` tokens from
  `modalConfirmTheme.codeInput`; update `modal-confirm.component.spec.ts:288-297`.
- Code editor: add `focus-within:border-primary-500 focus-within:ring-3 focus-within:ring-primary-500/20 dark:focus-within:border-primary-300`
  to `codeEditorTheme.host`, remove the `.cm-editor.cm-focused` outline rule, and switch the
  fallback textarea to `focus:outline-hidden focus:ring-3 focus:border-primary-500 focus:ring-primary-500/20 dark:focus:border-primary-300`.
- Verify at `/features/math` (1280 and 390, light and dark, integral and fractions): the full
  formula stays inside the field border and focus shows only border + glow. Check
  `npm run check:lib-css` (all candidate utilities already exist in `src/assets/core.css`).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.
