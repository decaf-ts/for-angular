---
author: zcode/glm-5.3-flash
session: sess_8c39224c-a299-48d9-8b99-a8009a1d2dbf
date: 2026-10-05
resolved_by: "zcode/glm-5.3-flash"
resolved_session: "sess_8c39224c-a299-48d9-8b99-a8009a1d2dbf"
resolved_at: "2026-10-05"
resolution: "fixed"
resolution_note: "implemented on refs2_tailwindIntegration; consumer verified with zero tailwind setup (pages render identical to storybook)"
---

# TICKET-05-10-2026-01 — Ship compiled Tailwind utilities with the library (consumer installs nothing)

> NOTE (process deviation): the `handoff-author` subagent could not be used — the harness subagent
> API was unreachable (two dispatch attempts failed with connection refused). The finding must
> survive the session, so this file was written inline by the finding session. Content follows the
> handoff template and embeds the full implementation prompt to execute verbatim.

## Summary / Context

The published package (`@decaf-ts/for-angular`, ng-packagr → `dist/lib`) does not ship compiled
Tailwind utilities, but the current component set is Tailwind-First: the visual contract (spacing,
borders, grids, color scales) lives as Tailwind utility class strings inside component templates
(`src/lib/**/*.html`) and theme constants (`src/lib/**/theme.ts`).

The published `dist/lib/assets/main.scss` only carries hand-written `dcf-*` scss (grid/flex/width
utilities, tokens) plus vendored css (gridstack, flatpickr). The compiled Tailwind output exists
only inside this repo, because `src/tailwind.css` (with `@import "tailwindcss"`, the `@theme` color
contract and the `.dcf-palette-dark` custom variant) is listed in the app/storybook `styles` arrays
and processed by `@tailwindcss/postcss`.

Consequence: any consumer without its own Tailwind pipeline renders the components UNSTYLED —
proven in a real consumer application (native inputs, dead grid classes, no spacing). A temporary
consumer-side Tailwind setup currently stands in for the fix and must be removed once this ticket
lands.

## Evidence (verified absent on 2026-10-05)

- No compiled utilities anywhere in `dist/lib/assets/` (no file containing `.rounded-md` / `.w-full`).
- `src/tailwind.css` (the theme contract: `@custom-variant dark` keyed on `.dcf-palette-dark`,
  `@layer base` reset, `@theme` colors, `@theme inline` scales, `@utility` definitions) is an
  app/storybook build entry — NOT part of the published package.
- A consumer checkout running `npm run build:prod` without its own Tailwind setup produced a
  stylesheet with none of the component classes.

What is blocked: the "consumer installs nothing" packaging promise of the library.

## Suggested fix — implementation prompt (execute verbatim in this repository)

NOTE: there is unrelated in-flight work in this checkout — implement ONLY what is in the prompt
below; do not touch, revert or mix it with any other modified file.

```markdown
# TASK: Ship compiled Tailwind utilities with the library — consumers must install NOTHING

## Context

This repo publishes `@decaf-ts/for-angular` (ng-packagr → `dist/lib`, consumed by apps through a
symlink/file install). The current component set is **Tailwind-First**: the visual contract
(spacing, borders, grids, color scales) lives as Tailwind utility class strings inside component
templates (`src/lib/**/*.html`) and theme constants (`src/lib/**/theme.ts`).

The build pipeline does NOT compile these classes into anything shipped:

- `dist/lib/assets/main.scss` only carries hand-written `dcf-*` scss (grid/flex/width utils,
  tokens) plus vendored css (gridstack, flatpickr).
- The compiled Tailwind output exists only for THIS repo's own app and storybook, because
  `src/tailwind.css` (with `@import "tailwindcss"`, the `@theme` color contract and the
  `.dcf-palette-dark` custom variant) is listed in their `styles` arrays and processed by
  `@tailwindcss/postcss`.

**Consequence:** any consumer without its own Tailwind pipeline renders the components UNSTYLED.

**Goal:** after this task, `npm run build` produces a `dist` where importing
`@decaf-ts/for-angular/assets/main.scss` alone yields fully styled components — identical to how
they render in this repo's storybook (light AND dark).

## Implementation steps (in this order)

1. Extract the shared theme contract:
   - Create `src/tailwind.theme.css` and MOVE into it, verbatim, from `src/tailwind.css`: the
     `@custom-variant dark (&:where(.dcf-palette-dark, .dcf-palette-dark *));` block (required:
     `NgxMediaService` toggles `dcf-palette-dark` on `documentElement`), the entire
     `@layer base { ... }` reset, the entire `@theme { ... }` block, the entire
     `@theme inline { ... }` block, and any `@utility` definitions.
   - Rewrite `src/tailwind.css` to:
     `@import "tailwindcss";` / `@import "./tailwind.theme.css";` / the three existing `@source`
     lines. The app/storybook output must remain equivalent.
2. Create `src/lib/tailwind.lib.css`:
   `@import "tailwindcss";` / `@import "../tailwind.theme.css";` / `@source "./**/*.{html,ts}";`
   — scans ONLY library sources, so no app classes leak into the shipped css.
3. `npm install -D @tailwindcss/cli@^4.3.3` (same major as `tailwindcss`). Add script
   `"build:lib-css": "tailwindcss -i src/lib/tailwind.lib.css -o src/assets/lib-utilities.css"`
   (run once without `--minify`, review, then add `--minify`). Chain it into BOTH `prebuild` and
   `prebuild:lib`.
4. Commit the generated `src/assets/lib-utilities.css` (same policy as the vendored
   `gridstack.min.css`) so source checkouts compile `main.scss` without running node.
5. In `src/assets/main.scss`, add as the FIRST `@use`: `@use "./lib-utilities.css";` — mirrors the
   app's style order (Tailwind first, `dcf-*` utilities override after); same relative-`@use`
   pattern as `./gridstack.min.css`, which resolves correctly in the published dist.
6. Rebuild and verify the dist:
   - `npm run build:lib`
   - `dist/lib/assets/lib-utilities.css` exists
   - `dist/lib/assets/main.scss` contains `@use "./lib-utilities.css";`
   - grep the compiled css for classes actually used by components; all must be present:
     `.w-full`, `.rounded-md`, `.py-3\\.75`, `.bg-primary-500` (color-mix form),
     `.dcf-palette-dark` (custom variant), grid `grid-cols-*` variants used by themes.
7. Regression checks: `npm run build:lib` green; the app build green; storybook unaffected.

## Constraints

- Do NOT modify component templates or `theme.ts` files — no class renames.
- New devDependency only (`@tailwindcss/cli`); nothing lands in `dependencies`.
- Do NOT remove or alter the app/storybook Tailwind setup; it shares the extracted theme file.
- Nothing in the public API changes.
- Do not commit anything unless asked.

## Report back

- diffstat of the change set;
- confirmation of every assertion in step 6 (with grep outputs);
- final size of `lib-utilities.css` (minified);
- any component class found in templates that did NOT make it into the compiled css (must be none
  — if dynamic class construction exists somewhere, flag it).
```

## Acceptance (consumer side, separate checkout `../saaskit/ew-frontend`)

That consumer currently holds a TEMPORARY Tailwind setup (devDependencies `tailwindcss` +
`@tailwindcss/postcss`, a `.postcssrc.json`, a `src/tailwind.css` and an extra first entry in the
app `styles` array). Once this ticket lands: remove that setup, restore the `styles` array to
`["src/global.scss", "src/theme/variables.scss"]`, re-link the package, rebuild — the built
stylesheet must contain the lib utilities (`.rounded-md`, `.dcf-palette-dark`) and the pages must
render identically to the storybook, light and dark. Removing the setup is the proof.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it.
