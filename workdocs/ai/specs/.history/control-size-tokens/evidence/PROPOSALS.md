# Proposals — placement of the derived Tailwind text scale

Question: where the derived `--text-xs`..`--text-xl` scale (from `--dcf-font-size`) belongs,
and what the consumer override contract becomes. First pass: five variables unlayered in
`:root` of `src/assets/theme/variables.scss:123-128`; `src/tailwind.theme.css` unchanged.
No proposal is selected here.

Verified anchors (from `findings.md`):
- Tailwind v4.3.5 prunes unused `@theme` variables unless marked `static`; `@theme static`
  emits all five. A custom `@theme` var overrides the Tailwind default and emits a runtime var.
- A consumer `@theme { --text-sm: ... }` after the import wins within `@layer theme`.
- The repo's prebuilt `src/assets/core.css` loads after the live Tailwind compile in the demo
  app (`src/assets/main.scss:13` uses it before `main.no-core.scss`), so prebuilt `@layer theme`
  rules beat live-compile rules of equal specificity.
- CSS `var()` computes at the declaring element: a scoped `--dcf-font-size` does not re-derive
  `--text-*`; a scoped `--text-sm` does. Scoped `--dcf-control-height` works because components
  read it directly.
- `src/lib/tokens.spec.ts:459-463` currently pins the unlayered placement and the
  `.text-sm{font-size:var(--text-sm)` utility in `core.css`.

## P1 — Minimal and local

Keep the derived scale where the first pass put it: unlayered `:root` in
`src/assets/theme/variables.scss`, and document the override contract.

- Where it changes: `src/assets/theme/variables.scss` (clarify the comment: `--text-*` read
  `--dcf-font-size` at `:root`; override either at `:root` or `--text-*` at a scope), the token
  guidance in `workdocs/ai/skills/decaf-angular-styling/SKILL.md` ("Design system spec
  (DESIGN.md) and token naming" / token table), and `DESIGN.md` where the type scale is
  described. `src/lib/tokens.spec.ts` stays as is (it already locks this placement).
- Blast radius: library-consumer CSS contract only; no generated asset changes, no Tailwind
  compile change, no new build step. Every `text-sm`/`text-base`/SCSS `var(--text-*)` reader
  keeps its current computed value.
- Pros: smallest diff at the symptom; already passes the scoped suite, lint, `check:lib-css`
  and `DESIGN.md` lint; one authoritative source in the same file consumers already override
  `--dcf-font-size` in; unlayered so deterministic across Sass/Tailwind ordering.
- Cons: breaks a consumer that overrides `--text-sm` (or any derived step) via `@theme` in its
  own Tailwind compile: the unlayered `:root` wins over the consumer's `@layer theme` rule
  (verified ordering fact), so that documented Tailwind mechanism silently stops applying.
  Consumers using `--text-*` as Tailwind theme tokens get values out of Tailwind's type-scale
  system (line-height pairing still from Tailwind defaults). The behavior is documented rather
  than enforced.
- Risk: low implementation risk, medium contract risk. Rests on the verified facts that
  unlayered `:root` beats every `@layer theme` value and that a scoped `--dcf-font-size` does
  not re-derive the scale. Accepting the `@theme` override loss is a deliberate contract
  decision, not an accident.

## P2 — At the boundary

Declare the derived scale as `@theme static` in `src/tailwind.theme.css`, derived from
`--dcf-font-size`, remove it from `variables.scss`, and regenerate the committed CSS assets.

- Where it changes: `src/tailwind.theme.css` (the `@theme` block, `static` so Tailwind does
  not prune the five; values stay `calc(var(--dcf-font-size) ...)`); remove the five vars from
  `src/assets/theme/variables.scss:123-128`; regenerate `src/assets/core.css`,
  `src/assets/tailwind.consumer.css`, `src/assets/tailwind.theme.css` via
  `npm run build:lib-css`; update `src/lib/tokens.spec.ts` (read the theme file instead of
  asserting `variables` has no `@layer`; keep the `core.css` utility assertion); verify
  `npm run check:lib-css`.
- Blast radius: both compile entries (`src/tailwind.css`, `src/lib/tailwind.lib.css` consume
  the theme file), the demo app, Storybook, and every consumer importing `main.scss` or the
  shipped utilities; all three committed generated assets change; downstream apps that compile
  their own Tailwind against `src/assets/tailwind.theme.css` inherit the `@theme` declaration.
- Pros: the scale lives where all Tailwind theme tokens live (matches the skill's "Tailwind
  bridge" tier and precedent of `@theme inline` scales); Tailwind governs emission and utility
  generation; a consumer's own `@theme { --text-sm: ... }` after the import wins within
  `@layer theme` (verified), restoring the standard Tailwind override path; `variables.scss`
  keeps only `--dcf-*` system tokens.
- Cons: larger diff and generated churn; a new `static` requirement readers must understand
  (dropping `static` silently prunes the unused steps — verified); the test must parse the
  theme source; consumer overrides must now be `@root`-level within `@layer theme` to win over
  other layered values; in the demo app specifically the prebuilt `core.css` loads after the
  live compile, so a live-compiled `@theme` override still loses to the prebuilt
  `@layer theme` rule unless that ordering is fixed (verified gotcha).
- Risk: medium. Correct in a clean consumer compile; fragile in this repo's own ordering where
  generated `core.css` arrives late. Scoped `--dcf-font-size` still does not re-derive
  `--text-*` (same runtime `var()` rule as P1). Requires the asset rebuild gate in the same
  change or `check:lib-css` fails.

## P3 — Structural

Use `@theme inline` for the derived scale so each utility inlines its derived expression
against `--dcf-font-size` at the consuming element, and make direct `--dcf-font-size` readers
the uniform contract across SCSS and overrides.

- Where it changes: `src/tailwind.theme.css` (declaration under `@theme inline`, alongside the
  existing inline color scales; Tailwind emits no runtime `--text-*` and compiles `text-sm` to
  a literal `font-size: var(--dcf-font-size)` and `text-xs`/`text-base`/`text-lg`/`text-xl` to
  their `calc(var(--dcf-font-size) ± ...)`, with line-height steps if provided); replace
  `var(--text-*)` reads in `src/assets/theme/overrides/ionic.scss`,
  `src/assets/theme/overrides/apexcharts.scss`, `src/assets/theme/externals/ng-diagram.scss`,
  and the component SCSS files listed in `findings.md` with direct `var(--dcf-font-size)`
  expressions (or keep utilities); regenerate the three committed CSS assets via
  `npm run build:lib-css`; update `src/lib/tokens.spec.ts` and `DESIGN.md` (document that
  `--text-*` are compile-time utilities, not runtime variables, and scoped
  `--dcf-font-size` re-derives text sizes).
- Blast radius: same asset/entry set as P2 plus every stylesheet and override that referenced
  `--text-*`; consumers that read `var(--text-sm)` directly in their own SCSS lose those
  runtime variables (skill gotcha: `@theme inline` emits no runtime variables) and must switch
  to `--dcf-font-size`; consumers with their own `@theme { --text-* }` override lose that
  hook entirely (they customize `--dcf-font-size` instead).
- Pros: removes the class of failure — a scoped/ancestor `--dcf-font-size` override now
  re-sizes utilities, matching how `--dcf-control-height` already behaves (verified direct-var
  propagation); `core.css` layer-ordering gotcha no longer affects font sizing because the
  compiled utilities carry the inline expression; aligns with the existing `@theme inline`
  pattern for semantic color scales.
- Cons: breaking change for anyone overriding `--text-*` or reading `var(--text-*)`; loses the
  Tailwind theme-scale override mechanism completely; `text-2xl` and above stay Tailwind
  fixed defaults and drift from `--dcf-font-size` (only the five derived steps scale unless
  the rest are converted too); `--text-theme-xs`/`--text-theme-sm` stay fixed px; more files
  touched and larger generated diff.
- Risk: medium-high. Depends on the verified fact that inline utilities resolve
  `var(--dcf-font-size)` at the element, while confirming the verified pruning/inline
  behaviors (`@theme inline` emits no runtime vars). Direct `var(--text-*)` readers outside
  this repo break silently (computed `var()` unresolved) unless the removal is documented.
