# REPORT — TICKET-21-12-2026-01 (graph editor text fields draw a double focus indicator)

**Base commit:** 12f5f5e297f3dce155174fabac22b98bdd5a61ff

## Route

Bug/ticket route (open source artifact
`workdocs/ai/artifacts/TICKET-21-12-2026-01-graph-editor-text-fields-double-focus-in.md`; bug/ticket
route: no spec folder, no validators, no Approved line). The artifact stays in
`workdocs/ai/artifacts/`; the orchestrator moves it to `.history/` after `APPROVED`.

## Playbook: bug-fix

A fix touching more than 4 files (shared graph token layer + 4 component stylesheets +
templates + specs + foundation story), with a design fork (which focus indicator shape graph
text fields adopt); `small-fix` is limited to 4 files, so `bug-fix.md` applies.

## Hypotheses

- **H1 (surviving).** Each listed graph text-like field rule draws a second focus indicator on
  top of its border: either a visible 2px accent outline with offset next to a solid accent
  border (`graph-renderer.component.scss:289-294`, `:545-549`, `:817-821`;
  `graph-io-viewer.component.scss:48-52`), or no token focus rule at all so the browser default
  UA outline draws over the neutral border (`graph-workflow-input-editor.component.scss:32-41`,
  measured `outline: auto 1px`), or the `dcf-focusable` mixin (`outline: none` + 16% box-shadow
  glow, `variables.scss:341-354`) on headerbar inputs (`graph-headerbar.component.scss:144-169`,
  `:222-231`). Confirmed live for the four reachable groups (light/dark, 1280/390) and from the
  SCSS/token declarations for the two Storybook-only groups: see `evidence/REPRO.md`.
- **H2 (dropped).** The double indicator is only the browser default outline. Dropped: the
  measured outline on the renderer fields, palette search, snapshot textarea and io search is
  the authored `2px solid` `--gx-focus-ring-color` (rgb(91,46,204) light / rgb(167,139,250)
  dark), not `auto`; only the workflow input editor control shows the UA `auto 1px` outline,
  because it has no focus rule at all.
- **H3 (dropped).** The `.gx-focus-ring` utility class or Ionic's input highlight draws the
  second ring. Dropped: none of the six field groups carries `.gx-focus-ring`, and none uses
  `ion-input`/`ion-textarea` (those are separate widgets with their own single Ionic highlight;
  the scan in `evidence/REPRO.md` cross-check found no other double text field in
  `src/diagrams/components/graph`).

Root cause: the graph editor has only one focus primitive, the outline ring
(`.gx-focus-ring`, `graph-design.tokens.scss:162-165`), meant for outline-only controls. Text
fields were hand-written with that outline plus a border, or with no rule, instead of a shared
field-focus indicator matching the library rule (`decaf-angular-styling`, "Text-field focus
pattern": strong focus border + 3px/20% glow + transparent outline retained for forced-colors).
A second defect rides along: `.graph-io__search-input` uses the undeclared variable
`--gx-focus-ring` (only `--gx-focus-ring-width`/`-offset`/`-color` exist) so its light accent
falls back to `#5b2ecc` in dark mode; and the always-dark palette popup shows the light accent
`#5b2ecc` at 2.41:1 (< 3:1 WCAG 1.4.11) in light mode.

## Decision

**P2 — at the boundary (shared graph field-focus token + primitive layer).**
Written by the planner's one proposals subagent in `evidence/PROPOSALS.md`; judged against the
rubric (right boundary, blast radius, testability, smallest diff):

- **P1 rejected**: fixes only the four live-reachable selectors, leaves `.graph-io__search-input`
  and the two headerbar inputs still double/UA-outlined (both listed in the ticket), and
  duplicates the same rule four times.
- **P3 rejected**: audits all 18 graph focus-rule files and the shared `dcf-focusable` mixin for
  what is a field-focus defect; importing library Tailwind utilities would also bypass the graph
  dark triggers (the graph dark palette is `html.dcf-palette-dark` **and**
  `@media (prefers-color-scheme: dark)`; Tailwind's `dark:` variant only covers the class).
- **P2 chosen**: one token-driven field-focus primitive next to `.gx-focus-ring` in
  `graph-design.tokens.scss`, with its values mirrored in `graph-design.tokens.ts` and locked by
  `graph-design.tokens.spec.ts`; every listed text-field group consumes it; `.gx-focus-ring` /
  `--gx-focus-ring-*` stay untouched for buttons, checkboxes, tabs, links and canvas nodes.
  Matches the foundation contract ("Focus rings, visually-hidden text, and 44×44 touch targets
  are shared primitives, not one-off component rules") and the library text-field rule.

Decision details the implementer must follow:

1. **Primitive + tokens** (`graph-design.tokens.scss`, `graph-design.tokens.ts`): keep
   `--gx-focus-ring-width/offset/color` and `.gx-focus-ring` unchanged. Add the field-focus tokens
   (focus border colour = the existing accent token; glow width 3px; glow colour
   `color-mix(in srgb, var(--gx-focus-ring-color) 20%, transparent)`) and one global
   `.gx-field-focus:focus-visible` primitive (same pattern as `.gx-focus-ring`) that renders ONE
   indicator: accent border (`border-color: var(--gx-focus-ring-color)`), 3px 20% glow
   (`box-shadow: 0 0 0 3px …`), and a transparent outline kept visible for forced-colors
   (`outline: 2px solid transparent; outline-offset: 2px;` — the Tailwind `outline-hidden`
   equivalent; never `outline: none`). Mirror the new values/names in `GraphFocusTokens`,
   `GRAPH_DESIGN_TOKEN_VALUES` and `cssVariables`; the token spec's value-agreement and
   CSS-variable-map tests must keep passing.
2. **Consume it in the four component files**:
   - `graph-renderer.component`: add the primitive class to the workflow input/textarea fields,
     the snapshot textarea and the palette search input; delete the three old `:focus-visible`
     rules. Keep a checkbox focus rule: `.graph-renderer__field input[type="checkbox"]:focus-visible`
     keeps the `.gx-focus-ring` outline (the old selector `input:focus-visible` wrongly included
     checkboxes because the base selector excludes them but the focus selector does not).
   - `graph-workflow-input-editor.component`: add the primitive class to the text-like controls
     (`textarea`, `number`, `date`, `email`, `url`, `text` — the checkbox has no `__control`
     class and stays outline-only).
   - `graph-io-viewer.component`: add the primitive class to `.graph-io__search-input` and delete
     its old `:focus-visible` rule (removes the undeclared `--gx-focus-ring` too).
   - **Always-dark palette popup contrast**: the palette popup is dark in both themes
     (`graph-renderer.component.scss:725-740`). Resolve the focus colour on the popup subtree to
     a ≥ 3:1 accent in both themes through the token layer (e.g. scope the lifted accent
     `#a78bfa` — the token's dark accent — on `.graph-renderer__palette-popup`, or add a
     lifted-accent token declared in `:root`), not via a literal or an undefined fallback. Do not
     let the light `#5b2ecc` ring stay on the dark popup (2.41:1). This also lifts the popup's
     other focus rings when the scope override is on the popup.
   - **Headerbar inputs**: `.dcf-workflow-name-input` and `.dcf-tag-editor-input` consume the same
     field-focus pattern but keep the **dcf light palette accent** (`$dcf-color-primary` #5b2ecc
     + 3px/20% glow + transparent outline), dropping `dcf-focusable` from those two inputs only
     (buttons keep it). Reason: the headerbar surfaces are hardcoded light
     (`graph-headerbar.component.scss:26-38, 111-122`, no dark rules) and never switch to the
     graph dark palette, so the dark-lifted `#a78bfa` would fall to ~2.4:1 on its white surface.
     Use the primitive with a local colour override (or an explicit dcf-token rule); keep the
     name input's persistent accent `border-bottom` as base decoration.
   - Do not change non-field controls (buttons, links, tabs, nodes, `.gx-focus-ring`,
     `.gx-icon-button`), `.graph-annotation__text` (borderless, single inset outline) or the
     Ionic `ion-input`/`ion-textarea` widgets.
3. **Storybook**: extend the `Focus and aria primitives` section of
   `src/stories/diagrams/graph-design-foundation.stories.ts` with the field-focus primitive
   (when the token CSS gains it).
4. **Docs**: `workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` lives in
   the umbrella repo (`/home/demerson/development/pdm/decaf/decaf-ts/workdocs/ai/project/technical-docs/design-specification/08-graph-design.md`),
   outside this repository. Writing outside the repository is forbidden by this task's scope; the
   owner must update the Angular graph editor section (it has no explicit field-focus rule today)
   — **open owner question**, reported, not written here. Update any JSDoc/README in the repo
   that describes the touched tokens (code documentation stays current).

DECISION FLAGGED FOR REVIEW: headerbar text inputs use the dcf light-palette tokens for their
field focus vs applying the gx dark-aware primitive — the headerbar surfaces are hardcoded light
and have no dark palette rules (`graph-headerbar.component.scss:26-38`, no `palette-dark` /
`prefers-color-scheme` blocks), so the gx dark-lifted accent `#a78bfa` would drop to ~2.4:1 on
white in dark mode; keeping `#5b2ecc` stays 7.76:1.

## Files to change

- src/diagrams/components/graph/tokens/graph-design.tokens.scss
- src/diagrams/components/graph/tokens/graph-design.tokens.ts
- src/diagrams/components/graph/tokens/graph-design.tokens.spec.ts
- src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.html
- src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss
- src/diagrams/components/graph/components/graph-node-inspection/graph-workflow-input-editor.component.html
- src/diagrams/components/graph/components/graph-node-inspection/graph-workflow-input-editor.component.scss
- src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.html
- src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.scss
- src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.html
- src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss
- src/stories/diagrams/graph-design-foundation.stories.ts

`src/theme/entry-tokens.spec.ts` is a consumer of the graph token/SCSS rules (reads the graph
stylesheets and `GRAPH_DESIGN_TOKEN_VALUES`); keep it green, change it only if the token contract
it asserts actually changes.

## Throughput

Single task, sequential: one implementer, one slice (test commit then fix commit(s)); no parallel
batches, because every field rule consumes the shared token file.

## Baseline gates (recorded by the planner at base `12f5f5e2`)

- Scoped graph tests: `npm run test:fast -- --include='diagrams/components/graph/**/*.spec.ts'`
  → 90 files / 1337 tests passed, test duration 46.64s (real ~1m13s), exit 0.
- Token consumer spec: `npm run test:fast -- --include='theme/entry-tokens.spec.ts'`
  → 1 file / 24 tests passed, 0.74s (real ~25s), exit 0.
- Lint: `rtk proxy npm run lint` → `All files passing linting.` (17.8s), exit 0.
- Typecheck: no `typecheck` script in `package.json`; the scoped Vitest run compiles the changed
  TS/SCSS through the Angular builder. No `npx tsc`/`ng`/`vitest` direct calls (owner rule:
  checks only through package.json scripts).
- Dev server: `curl -s -o /dev/null -w '%{http_code}' http://localhost:8110/` → `200`
  (owner-owned; reused, never started/restarted/stopped). Storybook port 6006 is down (`curl 000`);
  not started by the planner.
- Full suite not measured at base; the touched graph/token code is shared with graph consumers, so
  it runs once at the final head after the affected gates pass (flow "Gates" item 3).

## Complexity

- Score: 5
- Justification: multiple files (12 listed, one subsystem: graph design tokens + graph field
  styles), one additive shared token/primitive contract with no breaking public API or one-way
  door, isolated UI surface; regression risk weighed by the shared token consumer spec and the
  live/visual checks.

## Regression test

`required`: add failing-first assertions in
`src/diagrams/components/graph/tokens/graph-design.tokens.spec.ts` locking (a) the shared
field-focus primitive in the compiled token CSS (one indicator: accent border, 3px/20% glow,
transparent forced-colors outline — no visible outline ring), (b) the new token declarations
agreeing with `GRAPH_DESIGN_TOKEN_VALUES`, (c) the field selectors in the four component
stylesheet files no longer combine a solid border with a visible `:focus-visible` outline nor
reference an undeclared `--gx-focus-ring`, (d) the checkbox exclusion on the renderer field rule,
and (e) the rendered fields carrying the shared class/rule (template or stylesheet check). Guards
the existing behaviour touched: every graph text-like field shows exactly one focus indicator,
including the always-dark popup contrast boundary. The test commit is committed alone and must
fail for the intended reason before the fix.

## Open owner questions

- `08-graph-design.md` (umbrella repo, outside this repository) needs the graph editor field-focus
  rule added to keep the graph invariant; this task's scope forbids writes outside the repository.
  Reported to the owner instead of written.
- Storybook (port 6006) is down, so `GraphHeaderbarComponent` and the io-viewer search input cannot
  be verified visually in this delivery; the implementer verifies the four live-reachable groups in
  the demo app and covers the two Storybook-only groups by spec assertions. Starting Storybook is
  left to the owner.

## Tokens

- planner: not available
- implementer: not available

## Implementer report

### What changed and why

Implemented the planner's `## Decision` (P2, shared graph field-focus token + primitive layer) in two slices:

1. **Failing regression tests first** (`f69de06e`, test commit alone): added a `graph text fields draw one focus indicator` suite in `src/diagrams/components/graph/tokens/graph-design.tokens.spec.ts` locking (a) the `.gx-field-focus:focus-visible` primitive (accent border, 3px 20% glow, transparent forced-colors outline, no visible outline ring), (b) the new tokens in `:root` agreeing with `GRAPH_DESIGN_TOKEN_VALUES`, (c) the four component stylesheets no longer combining a field border with a visible `:focus-visible` outline and the io viewer no longer referencing the undeclared `--gx-focus-ring`, (d) checkbox exclusion on the renderer field rule plus the checkbox outline rule, (e) the field consumers carrying the parity class/rule and the always-dark palette popup resolving the lifted accent. Every existing assertion was kept.
2. **Fix** (`db1e1f3d`):
   - `graph-design.tokens.scss` / `.ts`: kept `--gx-focus-ring-width/offset/color` and `.gx-focus-ring` unchanged; added `--gx-accent-lifted: #a78bfa` (mirrored in `GraphAccentTokens.lifted`), `--gx-focus-field-glow-width: 3px`, `--gx-focus-field-glow-color: color-mix(in srgb, var(--gx-focus-ring-color) 20%, transparent)` (mirrored in `GraphFocusTokens` and `GRAPH_DESIGN_TOKEN_VALUES` / `cssVariables`), and the global `.gx-field-focus.gx-field-focus:focus-visible` primitive (`border-color`, 3px glow `box-shadow`, `outline: 2px solid transparent; outline-offset: 2px`).
   - `graph-renderer`: added `gx-field-focus` to the workflow input/textarea fields, snapshot textarea and palette search input; deleted the three old field `:focus-visible` rules; added `.graph-renderer__field input[type="checkbox"]:focus-visible` keeping the `.gx-focus-ring` outline; scoped `--gx-focus-ring-color` and `--gx-focus-field-glow-color` to the lifted accent on `.graph-renderer__palette-popup`.
   - `graph-workflow-input-editor`: added `gx-field-focus` to the text-like controls only (textarea, number, date, email, url, text); checkbox untouched (outline-only).
   - `graph-io-viewer`: added `gx-field-focus` to `.graph-io__search-input`; deleted its old focus rule with the undeclared `--gx-focus-ring` reference.
   - `graph-headerbar`: added `gx-field-focus` to `.dcf-workflow-name-input` and `.dcf-tag-editor-input`; removed `@include dcf.dcf-focusable()` from those two inputs only (buttons/links keep it) and removed the now-unneeded `outline: none` from the name input so the primitive's transparent forced-colors outline is not overridden; scoped the dcf light-palette accent (`$dcf-color-primary` and its 20% mix) on `.dcf-header` so the hardcoded-light header keeps #5b2ecc in both palettes; kept the name input's persistent `border-bottom`.
   - `graph-design-foundation.stories.ts`: added the field-focus example next to `.gx-focus-ring` in "Focus and aria primitives" and updated the copy (text fields = one border + glow indicator; other controls keep the ring).

### Commits

- `f69de06e` — `DECAF-26 test(graph): reproduce double focus indicator on graph text fields` (red: 10 failed / 23 passed)
- `db1e1f3d` — `DECAF-26 fix(graph): draw one focus indicator on graph text fields` (green)

### REPRO output — before (planner, verbatim from `evidence/REPRO.md`)

- Run 1 — 1280x900 light:
  - `#graph-input-count` (number): `outline: rgb(91, 46, 204) solid 2px`, `outlineOffset: 2px`, `border: 1px solid rgb(91, 46, 204)`, `boxShadow: none`.
  - `#graph-input-text` (textarea): same values.
  - `.graph-renderer__palette-search-input`: autofocused = true; `outline: rgb(91, 46, 204) solid 2px`, `outlineOffset: 2px`, `border: 1px solid rgb(91, 46, 204)`.
  - `.graph-renderer__snapshot-text`: same values.
  - `.graph-workflow-input-editor__control`: `outline: rgb(16, 16, 16) auto 1px`, `outlineOffset: 0px`, `border: 1px solid rgba(148, 163, 184, 0.5)`, `boxShadow: none`.
- Run 2 — 1280x900 dark (`html.dcf-palette-dark` present):
  - `#graph-input-text`: `outline: rgb(167, 139, 250) solid 2px`, `outlineOffset: 2px`, `border: 1px solid rgb(167, 139, 250)`.
  - `.graph-renderer__palette-search-input`: autofocused = true; same outline/border.
  - `.graph-renderer__snapshot-text`: same outline/border.
  - `.graph-workflow-input-editor__control`: `outline: rgb(238, 238, 238) auto 1px`, `outlineOffset: 0px`, `border: 1px solid rgba(148, 163, 184, 0.5)`.
- Run 3 — 390x844 dark (after resize + reload, dark persisted):
  - `#graph-input-text`: `outline: rgb(167, 139, 250) solid 2px`, `outlineOffset: 2px`, `border: 1px solid rgb(167, 139, 250)`.
  - `.graph-renderer__palette-search-input`: focused = true; same values.
  - `.graph-renderer__snapshot-text`: same values.
- Run 4 — 390x844 light (toggle "Switch to light mode"):
  - `#graph-input-text`: `outline: rgb(91, 46, 204) solid 2px`, `outlineOffset: 2px`, `border: 1px solid rgb(91, 46, 204)`.
  - `.graph-renderer__palette-search-input`: same values.

### REPRO output — after (implementer, same probe, session `gfafter`, closed)

1280x900 light (`evidence/after-1280-light-styles.json`):
- `#graph-input-text`: `focused: true`, `outline: rgba(0, 0, 0, 0) solid 2px`, `outlineOffset: 2px`, `border: 1px solid rgb(91, 46, 204)`, `boxShadow: color(srgb 0.356863 0.180392 0.8 / 0.2) 0px 0px 0px 3px`
- `#graph-input-count`: `focused: true`, `outline: rgba(0, 0, 0, 0) solid 2px`, `outlineOffset: 2px`, `border: 1px solid rgb(91, 46, 204)`, `boxShadow: color(srgb 0.356863 0.180392 0.8 / 0.2) 0px 0px 0px 3px`
- `.graph-renderer__palette-search-input`: `focused: true`, `outline: rgba(0, 0, 0, 0) solid 2px`, `outlineOffset: 2px`, `border: 1px solid rgb(167, 139, 250)`, `boxShadow: color(srgb 0.654902 0.545098 0.980392 / 0.2) 0px 0px 0px 3px`
- `.graph-renderer__snapshot-text`: `focused: true`, `outline: rgba(0, 0, 0, 0) solid 2px`, `outlineOffset: 2px`, `border: 1px solid rgb(91, 46, 204)`, `boxShadow: color(srgb 0.356863 0.180392 0.8 / 0.2) 0px 0px 0px 3px`
- `.graph-workflow-input-editor__control`: `focused: true`, `outline: rgba(0, 0, 0, 0) solid 2px`, `outlineOffset: 2px`, `border: 1px solid rgb(91, 46, 204)`, `boxShadow: color(srgb 0.356863 0.180392 0.8 / 0.2) 0px 0px 0px 3px`

1280x900 dark (`evidence/after-1280-dark-styles.json`):
- `#graph-input-text`, `#graph-input-count`, `.graph-renderer__snapshot-text`: `outline: rgba(0, 0, 0, 0) solid 2px`, `outlineOffset: 2px`, `border: 1px solid rgb(167, 139, 250)`, `boxShadow: color(srgb 0.654902 0.545098 0.980392 / 0.2) 0px 0px 0px 3px`
- `.graph-renderer__palette-search-input`: same outline/border/glow, `focused: true`

390x844 dark (`evidence/after-390-dark-styles.json`): `#graph-input-text` and `.graph-renderer__palette-search-input` = same dark values (`rgb(167, 139, 250)`, 3px lifted glow, transparent 2px outline).

390x844 light (`evidence/after-390-light-styles.json`): `#graph-input-text` = `rgb(91, 46, 204)` border + 3px 20% accent glow + transparent 2px outline; `.graph-renderer__palette-search-input` = `rgb(167, 139, 250)` lifted border + lifted glow + transparent 2px outline.

Keyboard walk (`evidence/after-keyboard-walk.json`): Tab reached `#graph-input-count` and `#graph-input-text` with the one-indicator values above; the non-field `.graph-renderer__field-place` button kept its `outline: rgb(91, 46, 204) solid 2px` ring; Tab from the palette close button reached `.graph-renderer__palette-search-input` with the lifted accent border/glow.

### Red test output (test commit `f69de06e`, verbatim excerpt)

```
× ships the field-focus primitive with one border + glow indicator and a transparent forced-colors outline
× declares the field-focus tokens in :root and mirrors them in GRAPH_DESIGN_TOKEN_VALUES
× keeps solid field borders and visible focus outlines out of the same component text-field rule
× replaces the io viewer undeclared --gx-focus-ring reference
× keeps the renderer checkbox on the outline ring and excludes it from the field rule
× lifts the focus accent on the always-dark palette popup
× marks the renderer text fields with the shared field-focus class, never the checkbox or the annotation text
× marks every workflow input editor text-like control and leaves the checkbox outline-only
× marks the io viewer search input with the shared field-focus class
× marks the headerbar text inputs with the field-focus class and keeps dcf-focusable on its buttons
Test Files  1 failed (1)
     Tests  10 failed | 23 passed (33)
```

(Assertion reasons included `.gx-field-focus:focus-visible` missing, `--gx-focus-field-glow-width` undefined, `graph-renderer.component.scss: .graph-renderer__field input:focus-visible` outline, io viewer `--gx-focus-ring`, checkbox rule missing, popup lifted accent missing, and the field templates missing `gx-field-focus`.)

### Deviations and flagged decisions

- `DECISION FLAGGED FOR REVIEW: doubled class (`.gx-field-focus.gx-field-focus:focus-visible`) for the shared field-focus primitive vs the single-class selector with `!important` or lowering every component base selector with `:where()` — the single-class selector tied with Angular emulated component base rules (e.g. `.graph-workflow-input-editor__control[_ngcontent]`, rendered border stayed neutral in the live probe) and lost to the renderer base selector before `:where`; the doubled class raises specificity to (0,3,0) so every current and future text-field consumer wins its border colour without `!important`. The spec's substring assertion `.gx-field-focus:focus-visible` and `ruleBlock()` still match the compiled rule.`
- `graph-workflow-input-editor.component.scss` is listed in `## Files to change` but needed no edit: the component had no focus rule and its base border stays as instructed; the shared primitive class handles its text controls. Recorded here as a no-op file.
- Regression spec adjusted in the fix commit to Sass-compiled selector syntax (`[type=checkbox]` instead of raw `[type="checkbox"]`, and the compiled base selector `.graph-renderer__field input:not([type=checkbox])`) — the raw SCSS quotes are stripped by Sass, not a loosened assertion.
- Popup override sets both `--gx-focus-ring-color` and `--gx-focus-field-glow-color` to the lifted accent (`--gx-accent-lifted`, declared in `:root` and mirrored in TS) so the glow matches the border on the always-dark popup in light mode.
- Removed the explicit `outline: none` from `.dcf-workflow-name-input` (it came with the `dcf-focusable` usage and suppressed the forced-colors outline); the primitive now supplies `outline: 2px solid transparent`.

### Reference Map

- **Target**: `src/diagrams/components/graph/tokens/graph-design.tokens.scss:125-129` (focus tokens), `:162-165` (`.gx-focus-ring`), `src/diagrams/components/graph/tokens/graph-design.tokens.ts:112-119` (`GraphFocusTokens`), `:187-191` (focus values), `:219-221` (`cssVariables`); `graph-renderer.component.html:204-215` (palette search), `:570-647` (workflow fields), `:805-812` (snapshot); `graph-renderer.component.scss:272-294,530-549,725-740,800-821`; `graph-workflow-input-editor.component.html:18-82`, `.component.scss:32-41`; `graph-io-viewer.component.html:123-131`, `.component.scss:36-51`; `graph-headerbar.component.html:27-36,71-80`, `.component.scss:144-169,222-231`; `src/stories/diagrams/graph-design-foundation.stories.ts:77-90`.
- **Analog**: `src/lib/components/form-elements/input-field/input-field.component.ts:154-172` (`focus:outline-hidden focus:ring-3 focus:border-primary-500 focus:ring-primary-500/20 ... dark:focus:border-primary-300`), `src/lib/directives/form-field/config.ts:41-52` (`formFieldTheme.default` mirroring it), and the graph outline primitive `.gx-focus-ring:focus-visible` (`graph-design.tokens.scss:162-165`).
- **Kit primitives used**: existing `.gx-focus-ring` primitive (non-field controls), new `.gx-field-focus` primitive, existing `--gx-focus-ring-*` tokens, new `--gx-focus-field-glow-*` and `--gx-accent-lifted` tokens, `$dcf-color-primary` (`src/diagrams/variables.scss:15`).
- **Styles and tokens inherited**: graph dark palette triggers (`html.dcf-palette-dark`, `[data-gx-theme="dark"]`, `@media (prefers-color-scheme: dark)` in `graph-design.tokens.scss:139-157`), `--gx-accent` #5b2ecc light / #a78bfa dark, `--gx-border-surface`, `--gx-surface-input`, headerbar dcf SCSS variables.
- **Repository rules applied**: `decaf-angular-styling` "Text-field focus pattern" (`SKILL.md:130-136`: one indicator, strong focus border + 3px/20% glow + `focus:outline-hidden`, outline kept for checkbox/buttons/etc.), tokens only, legacy `*__*` hooks untouched, no new `theme.ts` for the ported diagrams entry (`decaf-angular-component`), `decaf-angular-testing` contract-spec style (source/compiled stylesheet assertions, independent expected values), `decaf-angular-storybook` primitive section update.
- **Gaps**: `workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` lives in the umbrella repository and cannot be written here (reported under open owner questions); Storybook-only fields (io viewer search input, headerbar) are verified by spec assertions only in this delivery.

### Visual verification

BEFORE (planner, git-ignored under `workdocs/ai/reports/ticket-2112-01-shots/`) and AFTER (implementer, same folder) paired by state:

| State | BEFORE | AFTER |
| --- | --- | --- |
| 1280 light renderer field | `before-1280-light-renderer-field-focus.png` | `after-1280-light-renderer-field-focus.png` |
| 1280 light palette search | `before-1280-light-palette-search-focus.png` | `after-1280-light-palette-search-focus.png` |
| 1280 light snapshot | `before-1280-light-snapshot-focus.png` | `after-1280-light-snapshot-focus.png` |
| 1280 light boundary input editor | `before-1280-light-workflow-input-editor-focus.png` | `after-1280-light-workflow-input-editor-focus.png` |
| 1280 dark renderer field | `before-1280-dark-renderer-field-focus.png` | `after-1280-dark-renderer-field-focus.png` |
| 1280 dark palette search | `before-1280-dark-palette-search-focus.png` | `after-1280-dark-palette-search-focus.png` |
| 1280 dark snapshot | `before-1280-dark-snapshot-focus.png` | `after-1280-dark-snapshot-focus.png` |
| 390 light renderer field | `before-390-light-renderer-field-focus.png` | `after-390-light-renderer-field-focus.png` |
| 390 light palette search | `before-390-light-palette-search-focus.png` | `after-390-light-palette-search-focus.png` |
| 390 dark renderer field | `before-390-dark-renderer-field-focus.png` | `after-390-dark-renderer-field-focus.png` |
| 390 dark palette search | `before-390-dark-palette-search-focus.png` | `after-390-dark-palette-search-focus.png` |

Dark shots confirmed dark (`html.dcf-palette-dark` present; inspected 1280 dark renderer and 390 dark palette shots). Computed-style JSON evidence: `evidence/after-*.json`. Dev server was reused (port 8110, `200`, owner-owned; never started/restarted/stopped); browser session `gfafter` was closed by me.

`not visually verified`: `.graph-io__search-input` (only renders with a run payload; demo graph backend down) and `GraphHeaderbarComponent` (Storybook-only; port 6006 is down and Storybook was not started). Both are covered by the spec assertions (shared class, stylesheet rule removal, headerbar light-palette accent override).

### Quality checklist (WCAG 2.2 AA / frontend rules)

- Decoration: **verified** — no decorative additions; only the focus indicator changed.
- States and feedback: **verified** for focus states of the four live-reachable groups (light/dark, 1280/390, keyboard walk); checkbox/empty/loading states were not changed. Checkbox focus ring is code/spec verified, not live-verified (demo workflow document has no checkbox field).
- Accessibility: **verified** — one visible focus indicator per text field; computed contrast: `#5b2ecc` on white 7.76:1, `#a78bfa` on `#161827` 6.46:1, lifted accent on the always-dark popup ~6.88:1 (planner measurement; spec asserts >= 3:1 against `#0f172a`); forced-colors safety retained via `outline: 2px solid transparent` (spec asserts no `outline: none/0` in the primitive; headerbar no longer forces `outline: none`); non-field controls keep `.gx-focus-ring` (field-place button checked in keyboard walk); full keyboard Tab walk verified for Parameters fields and palette search. axe scan: **not checked** (not part of this flow); target sizes: unchanged and **not checked** anew.

### Gates

- `npm run test:fast -- --include='diagrams/components/graph/**/*.spec.ts' --include='theme/entry-tokens.spec.ts'` (final head, foreground): exit 0, real 1m01.7s, test duration 37.17s — **91 files / 1371 tests passed** (baseline 90 + 1 files, 1337 + 24 tests = 1361; +10 new regression tests).
- `rtk proxy npm run lint` (final head, foreground): exit 0, real 12.5s — `All files pass linting.`
- No `typecheck` script exists in `package.json`; no direct `ng`/`vitest`/`npx tsc` calls. No `build:lib`, full suite, Storybook or docs run by the implementer (flow GATES scope).

### Changed files

- `src/diagrams/components/graph/tokens/graph-design.tokens.scss` — field-focus tokens, lifted accent token, `.gx-field-focus.gx-field-focus:focus-visible` primitive.
- `src/diagrams/components/graph/tokens/graph-design.tokens.ts` — `GraphAccentTokens.lifted`, `GraphFocusTokens.fieldGlowWidth/fieldGlowColor`, matching values and `cssVariables` entries with JSDoc.
- `src/diagrams/components/graph/tokens/graph-design.tokens.spec.ts` — new `graph text fields draw one focus indicator` suite (10 assertions).
- `src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.html` — `gx-field-focus` on workflow fields, snapshot textarea, palette search input.
- `src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss` — removed the three old field focus rules; checkbox outline rule; popup lifted-accent token overrides.
- `src/diagrams/components/graph/components/graph-node-inspection/graph-workflow-input-editor.component.html` — `gx-field-focus` on the six text-like controls (checkbox unchanged).
- `src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.html` — `gx-field-focus` on the search input.
- `src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.scss` — removed old focus rule with undeclared `--gx-focus-ring`.
- `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.html` — `gx-field-focus` on the two text inputs.
- `src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss` — removed `dcf-focusable` from the two inputs, added the dcf light-palette accent override on `.dcf-header`, removed the input's `outline: none`.
- `src/stories/diagrams/graph-design-foundation.stories.ts` — field-focus example and updated copy in the Focus and aria primitives section.
- `workdocs/ai/tasks/TICKET-21-12-2026-01-graph-editor-text-fields-double-focus-in/REPORT.md` and `evidence/after-*` / `evidence/impl-status.md` — task evidence (untracked in git, per task flow).

### Documented symbols

- `GraphAccentTokens.lifted` — JSDoc added (`src/diagrams/components/graph/tokens/graph-design.tokens.ts:65-66`).
- `GraphFocusTokens.fieldGlowWidth` and `GraphFocusTokens.fieldGlowColor` — JSDoc added (`:121-124`).
- `GRAPH_DESIGN_TOKEN_VALUES` new values (`accent.lifted`, `focus.fieldGlowWidth`, `focus.fieldGlowColor`, `cssVariables.accentLifted`, `cssVariables.focusFieldGlowWidth`, `cssVariables.focusFieldGlowColor`) — covered by the interface JSDoc above.
- CSS comments updated on `--gx-accent-lifted`, the field-focus tokens and `.gx-field-focus` primitive (`graph-design.tokens.scss`), the palette popup accent override and checkbox rule (`graph-renderer.component.scss`), and the headerbar light-palette focus scope (`graph-headerbar.component.scss`).
- No public component API, `theme.ts` or README changed; no new public symbols added.

### Notes / open owner questions

- `workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` (umbrella repository, outside this repository) still needs the graph editor field-focus rule added by the owner; per the graph invariant this change is incomplete until that doc is updated.
- Storybook (port 6006) is down; `GraphHeaderbarComponent` and `.graph-io__search-input` are not visually verified in this delivery (spec-covered only).

