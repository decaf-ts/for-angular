# Menu footer checks

Build: `npx ng lint lib`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `npx tsc -p tsconfig.spec.json --noEmit`; `npm run build:lib-css`; `npm run build:lib`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='src/lib/components/menu/*.spec.ts' --include='src/lib/components/imenu/*.spec.ts' --include='src/lib/components/structure/shell/*.spec.ts'`
Plan: `.specs/features/menu-footer/plan.md`

## Intent

See the plan.

13 checks in 2 slices · 2 one-way doors · 0 open

## Checks

### S1 - footer items

**C1** - Footer items render only in the footer area, in order, in `ngx-decaf-menu` and `ngx-decaf-imenu` (AC 1)
Proof: run unit | ✓ menu footer > renders flagged items only in the footer

**C2** - `builMenu` copies `menu.footer` to the item (AC 2)
Proof: run unit | ✓ menu footer > copies the route footer flag

**C3** - Without footer items or content there is no footer area (AC 3)
Proof: run unit | ✓ menu footer > renders no footer area when empty

**C4** - The footer stays visible at the bottom while a long list scrolls (AC 4)
Proof: walk - screenshot `04-long-list.png`: short window, main items scrolled, footer visible

**C5** - Collapsed rail hides footer labels and hover restores them (AC 5)
Proof: walk - screenshots `02-rail.png` and `03-rail-hover.png`

**C6** - A matching route marks the footer item active (AC 6)
Proof: run unit | ✓ menu footer > marks an active footer item

**C7** - Arrow keys, Home and End cross between main and footer items (AC 7)
Proof: run unit | ✓ menu footer > moves focus across main and footer items

**C8** - The filter handler removes filtered footer items (AC 8)
Proof: run unit | ✓ menu footer > filters footer items

**C9** - Selecting a footer item emits the same event as a main item (AC 9)
Proof: run unit | ✓ menu footer > emits navigation for a footer item

### S2 - free footer content

**C10** - Projected `menuFooter` content replaces footer items in both menus (AC 10)
Proof: run unit | ✓ menu footer > shows projected content instead of items

**C11** - The shell renders the configured footer component (AC 11)
Proof: run unit | ✓ menu footer > renders the configured component in the shell

**C12** - The shell shows footer items when no component is configured (AC 12)
Proof: run unit | ✓ menu footer > shows footer items in the shell without a component

**C13** - The footer renders correctly in the real app, in light and dark, desktop and mobile (AC 1, AC 11)
Proof: walk - screenshots `01-pinned.png`, `05-mobile-drawer.png`, `06-dark.png`, `07-custom-component.png`

**C14** - Collapsed rail restores footer labels on keyboard focus in `ngx-decaf-menu`, `ngx-decaf-imenu`, and the shell (AC 5)
Proof: run unit | ✓ menu footer > reveals footer labels on keyboard focus in the collapsed rail
Proof: walk - screenshot `08-rail-keyboard.png`: 1440x900 `/dashboard`, collapsed rail expanded to 290px by Tab focus onto `BUILDERS` footer item, footer labels visible

**C15** - Projected `menuFooter` controls keep native keyboard keys (`ArrowUp`/`ArrowDown`/`Home`/`End`) untouched in both menus (S2)
Proof: run unit | ✓ menu footer > keeps native keyboard handling inside projected footer controls

**C16** - Conditional `menuFooter` projection falls back to `footer: true` items when off (AC 1, AC 3, AC 10)
Proof: run unit | ✓ menu footer > falls back to footer items when conditional projected content is off

**C17** - Nested `footer: true` items lift out of groups to the footer and empty groups disappear (AC 1)
Proof: run unit | ✓ menu footer > moves nested footer items out of groups and drops empty groups

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| doors (2) | item flag C1 · slot and config C10 | - |
| menu components (2) | `ngx-decaf-menu` C1 · `ngx-decaf-imenu` C1 | - |
| footer sources (3) | items C1 · projection C10 · config C11 | - |
| keys (4) | Up C7 · Down C7 · Home C7 · End C7 | - |

## Swept

- validation: n/a - a boolean flag
- failure modes: C3
- idempotency: n/a - rendering only
- authorization: C8
- concurrency: existing - build sequence guard in `DcfMenuComponent.refresh`
- data lifecycle: n/a - nothing stored
- dependency failure: n/a - no external call
- state transitions: C5
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** none
- **Dispatched:** implementer agy, gemini-4-hydrogen-high (returned); Verifier at HEAD after this commit
- **Boundary:** implementation, unit tests (`menu-footer.spec.ts`), demo route (`AppRoutes.ts`), READMEs, Storybook stories, `decaf-angular-pages` reference, and browser screenshots complete; verifier and spec archive left for orchestrator.
- **Walked:** `01-pinned.png` (1440x900 `/dashboard`, pinned menu, `Builders` footer at bottom below border-t); `02-rail.png` (1440x900 64px rail, `...` + two tool icons centered at bottom); `03-rail-hover.png` (1440x900 hover-expanded 290px overlay, footer labels restored); `04-long-list.png` (1440x520 short window, `nav` scrolled to `Kanban`–`Charts`, `Builders` footer pinned at bottom); `05-mobile-drawer.png` (390x844 mobile drawer open, `Builders` footer visible at bottom); `06-dark.png` (1440x900 `.dcf-palette-dark`, dark divider and footer items); `07-custom-component.png` (Storybook `Components/Shell > Custom footer component` with `provideDecafMenu({ footer })`, `Ada Lovelace` / `ada@decaf.dev` rendered in footer instead of `Help & Docs`); `08-rail-keyboard.png` (1440x900 `/dashboard`, collapsed rail expanded to 290px by Tab focus onto `BUILDERS` footer item with labels restored).
