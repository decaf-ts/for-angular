---
author: zcode/new-provider-Luna
session: current-session
date: 2026-10-06
resolved_by: "zcode/glm-5.3-flash"
resolved_session: "sess_877eca29-09bd-4798-a4ee-3f16026708c8"
resolved_at: "2026-10-05"
resolution: "fixed"
resolution_note: "Fixed in refs2_imenu-structural-css 6c6e2de: container no longer @uses the full theme (zero-output _breakpoints partial); palette regression spec 15/15."
---

# TICKET — DcfContainerComponent re-declares the whole :root palette in consumer documents

## Goal of next session

Remove the palette-emitting Sass import, add the regression contract, land the fix, and move this ticket to `workdocs/ai/artifacts/.history/` when the commit and green spec are complete.

## State of play

- The defect and consumer evidence are documented in this ticket.
- The active defect is in `src/lib/components/container/container.component.scss`; the component uses `ViewEncapsulation.None` in `container.component.ts`.
- Fix and regression spec are pending; resolution is blocked until the fix commit lands and the spec is green.

## Open decisions

- None; follow the fix direction and regression contract recorded below.

## Skills to use

- `decaf-angular-styling` — remove the palette-emitting Sass import without changing consumer styling contracts.
- `decaf-angular-testing` — add the stylesheet scan regression contract and run the required validation chain.
- `angular` — verify the standalone component compilation and encapsulation behavior.

## Artifacts

- `src/lib/components/container/container.component.scss` — source of the palette-emitting import.
- `src/lib/components/container/container.component.ts` — `ViewEncapsulation.None` declaration.
- Branch `refs2_tailwindIntegration` — consumer shell swap where the defect was found.

## Context

This defect was found on 2026-10-06 while validating the ew-frontend consumer shell swap on branch `refs2_tailwindIntegration`.

## What is missing

`DcfContainerComponent` must not emit the library's entire `:root` palette into consumer documents. Its stylesheet currently starts with `@use "../../../assets/theme/variables" as *;` at [src/lib/components/container/container.component.scss:1](file:///home/demerson/development/saaskit/angular/src/lib/components/container/container.component.scss#L1). Sass emits the complete `:root { --dcf-color-primary: #5b2ecc; ... }` defaults block into the component's compiled stylesheet.

The component also compiles with `encapsulation: ViewEncapsulation.None` in `container.component.ts`, so the block is injected as a global inline `<style>` the first time any route mounts a `ngx-decaf-container`, after the consumer's own `styles.css`. The same-specificity `:root` rule later in document order wins; from that point, the consumer brand palette is overridden by the library defaults for the whole document.

Consumer evidence from ew-frontend (brand primary `#002060`): on `/dashboard`, the resolved `--dcf-color-primary` is `#002060`. After SPA navigation to `/products`, which mounts `ngx-decaf-container`, it becomes `#5b2ecc`, measured with `getComputedStyle` on `documentElement`. `document.styleSheets` also grows by an inline sheet containing the full library defaults block. Menu active items, the brand logo gradient, and all primary-25..950 utilities switch to the library purple on those routes.

## Suggested fix

Remove the variables `@use` from `container.component.scss`; CSS custom properties need no compile-time import. If an SCSS mixin from that file is used, split the required mixin into a partial that emits no `:root` rules and use that partial instead.

Guard the fix with a regression contract: no shipped library component stylesheet may contain a `:root` rule declaring `--dcf-color-*`. Add an assertion over `src/lib/**/*.scss` in a spec, following the existing `tokens.spec` `readFileSync` pattern.

## Resolution

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it. Move it when the fix commit lands and the regression spec is green.
