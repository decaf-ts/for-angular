# REPORT — BUG-21-12-2026-06 (code editor shows CodeMirror focus outline)

**Base commit:** ab92b09cb247d495da33d5b913fa6a93c529f380
**Playbook:** `small-fix` (`~/.claude/skills/skt-teams/references/playbooks/small-fix.md`)
**Route:** bug (open `workdocs/ai/artifacts/BUG-21-12-2026-06-code-editor-codemirror-focus-outline.md` is the source, not rewritten)
**Commits:** `f0a78681` (test), `2d758a83` (fix)

## Decision

Narrowest layer: `src/code-editor/components/code-editor/code-editor.component.scss`, resetting
CodeMirror's injected `.cm-editor.cm-focused` outline under the stable `.dcf-code-editor-host`
hook; the component stylesheet already owns CodeMirror descendant styling (formula mode included,
because the formula host also carries `dcf-code-editor-host`), the base theme's rule is injected
at runtime by `@codemirror/view` (`node_modules/@codemirror/view/dist/index.js:6980-6989`), and
the host wrapper already draws the single focus indicator (`focus-within` border + ring).
One obvious shape; no proposals subagent used.

The reset uses `outline: 2px solid transparent; outline-offset: -2px` instead of the artifact's
suggested `outline: none`:

**DECISION FLAGGED FOR REVIEW: transparent outline (`2px solid transparent`, offset `-2px`) vs
`outline: none` — the repository's text-field focus pattern (`focus:outline-hidden`) keeps a
transparent outline so keyboard focus stays visible in forced-colors/Windows high contrast mode
(verified: computed outline becomes `rgb(0, 0, 0) solid 2px` under `forced-colors: active`); no
new colour is added, and the negative offset keeps the outline inside the host's
`overflow-hidden` box, matching the previously removed rule.**

## Files to change

- src/code-editor/components/code-editor/code-editor.component.scss
- src/code-editor/components/code-editor/code-editor.component.spec.ts
- src/code-editor/components/code-editor/README.md

## Regression test

required: rewrite the existing stylesheet guard in
`src/code-editor/components/code-editor/code-editor.component.spec.ts` — `replaces the CodeMirror
base focus outline in the stylesheet` (was `draws no CodeMirror focus outline in the stylesheet`,
which passed by asserting no `.cm-focused` appeared in the source while CodeMirror injected the
outline at runtime) — asserting `.dcf-code-editor-host .cm-editor.cm-focused` sets
`outline: 2px solid transparent` and `outline-offset: -2px`. It fails at its own commit
`f0a78681` (`expected null not to be null`) and passes at head, guarding the single visible focus
indicator and the forced-colors outline.

## Complexity

Score: 2/10 — one scoped stylesheet reset plus its stylesheet guard and one README sentence; no
public API, contract, shared token or data change; regression risk confined to the code editor's
focus indicator, with a cheap narrow spec and live-browser proof.

## Baseline gates (touched area)

- Affected specs (one call, `npm run test:fast -- --include='**/code-editor.component.spec.ts' --include='**/code-editor.stories.spec.ts'`):
  `Test Files 2 passed (2)`, `Tests 41 passed (41)`, duration 5.02s. Pre-fix with the new guard:
  `1 failed | 37 passed (38)` (see `evidence/REPRO.md`).
- Typecheck (repository TypeScript 6.0.3, `package.json` pins `typescript: 6.0.3`):
  `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0;
  `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0.
  (`npx` resolved an unrelated global `tsc` 5.8.3 that rejects the repo's
  `ignoreDeprecations`; used the repo binary instead.)
- Lint: `rtk proxy npm run lint` → `All files pass linting.`, exit 0.
- Full suite: not run; the change is a secondary-entry component stylesheet (local surface) and
  the scoped suite is the affected gate (flow, "Gates" item 3).

## Frontend check

- Reference Map: target `src/code-editor/components/code-editor/code-editor.component.scss:9-17`
  (reset under the existing `.dcf-code-editor-host` hook); analog
  `src/math/components/math-input/math-input.component.scss` (single focus indicator, host
  border/ring) and the fallback pattern in
  `src/code-editor/components/code-editor/theme.ts:50` (`focus:outline-hidden` = transparent
  outline); no kit primitive applies (CodeMirror generated `.cm-editor`); tokens inherited:
  `--text-sm`, host `primary-500`/`primary-300` focus border and ring, no new colour; rules:
  `decaf-angular-styling` text-field focus pattern, WCAG 2.2 AA focus visibility.
- Deviations: none. Quality checklist: decoration not applicable (existing component); states
  verified on the live dev server (code/formula, light/dark, 1280/390, forced-colors, keyboard
  Tab walk); accessibility verified (visible host focus ring, forced-colors outline visible).
- Screenshots: `workdocs/ai/reports/planner-bug-2112-06-shots/` (gitignored BEFORE/AFTER pairs).

## Resolution

- `code-editor.component.scss`: added
  `.dcf-code-editor-host .cm-editor.cm-focused { outline: 2px solid transparent; outline-offset: -2px; }`
  with a comment explaining CodeMirror's base dotted outline and forced-colors visibility.
  Specificity `(0,3,0)` beats CodeMirror's injected `.ͼ…cm-focused` `(0,2,0)`; covers code and
  formula modes since both hosts carry `dcf-code-editor-host`.
- `code-editor.component.spec.ts` (commit `f0a78681` alone): replaced the false-premise test
  with the reset guard (fails before, passes now).
- `README.md`: styling/accessibility section notes the transparent outline reset.

Proof before: `outline: "rgb(33, 33, 33) dotted 1px"` on `.cm-editor.cm-focused` (code and
formula, light and dark); spec failure `AssertionError: expected null not to be null`
(`code-editor.component.spec.ts:492`).

Proof after: `outline: "rgba(0, 0, 0, 0) solid 2px"`, `outlineOffset: "-2px"`, host
`focus-within` border + ring visible; forced colors `outline: "rgb(0, 0, 0) solid 2px"`; keyboard
`Tab` reaches `.cm-content` (11 steps, name "Code editor"); spec `38 passed (38)`, affected specs
`41 passed (41)`.

Evidence: `evidence/REPRO.md`; screenshots in
`workdocs/ai/reports/planner-bug-2112-06-shots/` (gitignored, BEFORE/AFTER pairs by state:
wide/narrow × light/dark, formula, forced-colors).

Changed files: 3 (`code-editor.component.scss`, `code-editor.component.spec.ts`, `README.md`).
Deviations: none beyond the flagged transparent-outline decision.
Flagged decisions: transparent outline vs `outline: none` (above).

## Tokens

- planner: input 622407, output 55016, cache read 17563399, cache write 0, cost_usd - (session-usage.py)
