---
author: zcode/new-provider-Luna
session: current-session
date: 2026-10-05
resolved_by: "zcode/glm-5.3-flash"
resolved_session: "sess_877eca29-09bd-4798-a4ee-3f16026708c8"
resolved_at: "2026-10-05"
resolution: "fixed"
resolution_note: "Shipped in refs2_imenu-structural-css d64ab6f/8236dcb: imenu pane/drawer/collapsed structural css in src/assets/theme/ionic.scss with contract spec (21/21)."
---

# TICKET — Ship ngx-decaf-imenu structural CSS with the package (desktop pane, drawer width, collapsed rail)

## Goal of next session

Ship the missing `ngx-decaf-imenu` structural CSS in the library assets, add feasible contract coverage, commit the fix, and archive this ticket in `workdocs/ai/artifacts/.history/`.

## State of play

- The ticket was authored from the live ew-frontend symptom observed during the shell swap on branch `refs2_tailwindIntegration`.
- The missing source rules are currently represented by consumer-only overrides in `src/assets/theme/overrides/ionic.scss`; the package implementation and `imenu.component.spec.ts` remain to be updated.
- Resolution is blocked until the structural CSS is shipped in lib assets and the fix is committed.

## Open decisions

- Decide whether collapsed-rail selectors can rely solely on `ion-menu.dcf-collapsed` / `.dcf-fixed`, or whether a documented consumer binding is still required for any state.
- Determine the feasible contract assertions for `imenu.component.spec.ts` while preserving the repository's existing testing pattern.

## Context

This was found on 2026-10-05/06 during the ew-frontend consumer shell swap (`app-menu`/`ion-menu` → `ngx-decaf-imenu`) on branch `refs2_tailwindIntegration`.

The library is consumed Tailwind-first: consumers do not import Ionic's global stylesheets (see `workdocs/ai/LESSONS.md`, L-045). Ionic supplies split-pane and `ion-menu` layout behavior through global CSS that the consumer never loads. The library already ships structural `.ion-page` rules in its assets `main.scss` (commit `3b87140`, TICKET-02) for the same class of problem, but the equivalent `ngx-decaf-imenu` rules are not shipped. They exist only as consumer-side overrides in `src/assets/theme/overrides/ionic.scss`, in the blocks titled `ngx-decaf-imenu desktop pane mode`, drawer width, and collapsed rail (roughly lines 433–593).

## What is missing

The package must ship the structural CSS required for `ngx-decaf-imenu` to work without consumer Ionic global styles. The missing rules currently block a Tailwind-first consumer from rendering the desktop menu shell correctly.

Observed live in ew-frontend at a 1600px viewport after swapping the shell to `ngx-decaf-imenu`:

- The menu renders parked/invisible while its host still intercepts pointer events, so clicks on the collapse button do not reach it.
- The split-pane main area shows an unstyled gray block.
- The desktop rail's 290px expanded and 64px collapsed widths, fixed overlay positioning, z-index, width transitions, and collapsed-rail label hiding are entirely absent.

## Suggested fix and scope

Move the relevant structural styles into the library assets, scoped to `ngx-decaf-imenu` so they cannot leak into unrelated consumers.

The fix must cover:

1. The desktop pane block under `@media (min-width: 1200px)`: fixed overlay positioning, z-index, `--width`/width of 290px, overflow, and the width-transition contract.
2. The mobile drawer width pin under `@media (max-width: 1199.98px)`: `--width: 290px` and aside width of 100%.
3. Collapsed-rail state rules: `dcf-menu-header` column layout, label and chevron hiding, icon centering, nested-list depth rules, and pin-icon rotation.

Key state rules off classes controlled by the component itself (`ion-menu.dcf-collapsed` / `.dcf-fixed`). The current demo block keys the rail-width rule off a consumer-bound `.dcf-collapsed` class on `ion-split-pane`; generalize this so the component's own state drives it, or explicitly document the required consumer binding. Keep the `:root --dcf-shell-header-height` token at 64px.

Constraints:

- Scope selectors to `ngx-decaf-imenu`.
- Use design tokens for colors; do not add hex literals.
- Write comments in English.
- Follow the repository component conventions in `workdocs/ai/skills/decaf-angular-component/SKILL.md` and the layering rule in `workdocs/ai/LESSONS.md`, L-043.
- Extend `imenu.component.spec.ts` with the repository's contract-coverage pattern where feasible.

## Resolution

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it. Resolution requires that the structural CSS ships in the library assets and the fix is committed.

## Skills to use

- `decaf-angular-component` — follow the component and asset conventions while adding the library-owned structural styles.
- `decaf-angular-styling` — implement scoped Tailwind/Ionic structural CSS, tokens, media queries, and layering correctly.
- `decaf-angular-testing` — extend `imenu.component.spec.ts` with contract coverage and run the required validation chain.
- `angular` — verify standalone component integration and package asset behavior.

## Artifacts

- `src/assets/theme/overrides/ionic.scss` — current demo-app-only source blocks to port/generalize.
- `workdocs/ai/LESSONS.md` — L-043 layering guidance and L-045 consumer Ionic-global-styles constraint.
- `src/lib` imenu component assets and `imenu.component.spec.ts` — implementation and contract-test targets.
- Branch `refs2_tailwindIntegration` — consumer shell swap where the symptom was observed.
