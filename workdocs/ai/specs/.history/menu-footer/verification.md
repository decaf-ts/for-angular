# Menu footer verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 0be96a0f
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `menu-footer.spec.ts` `renders flagged items only in the footer` | yes - both menus, order and total link count; nested items are not covered (finding 3) |
| C2 | `menu-footer.spec.ts` `copies the route footer flag` | yes |
| C3 | `menu-footer.spec.ts` `renders no footer area when empty` | yes - empty and main-only |
| C4 | walk `04-long-list.png` | yes - short window, list scrolled, footer visible |
| C5 | walk `02-rail.png`, `03-rail-hover.png` | no - proves hover only; the "keyboard focus" half of AC 5 has no proof (finding 4) |
| C6 | `menu-footer.spec.ts` `marks an active footer item` | yes - leaf and footer group |
| C7 | `menu-footer.spec.ts` `moves focus across main and footer items` | no - `ngx-decaf-menu` only; `imenu` has its own `keydown` binding and no test covers it |
| C8 | `menu-footer.spec.ts` `filters footer items` | yes |
| C9 | `menu-footer.spec.ts` `emits navigation for a footer item` | yes - emit asserted on both menus; the extra drawer-close assertion is vacuous (finding 6) |
| C10 | `menu-footer.spec.ts` `shows projected content instead of items` | yes for static content; conditional content is not covered (finding 1) |
| C11 | `menu-footer.spec.ts` `renders the configured component in the shell` | yes |
| C12 | `menu-footer.spec.ts` `shows footer items in the shell without a component` | yes |
| C13 | walk `01-pinned.png`, `05-mobile-drawer.png`, `06-dark.png`, `07-custom-component.png` | yes (05, 06, 07 inspected) |
| C14 | `menu-footer.spec.ts` `reveals footer labels on keyboard focus in the collapsed rail` + walk `08-rail-keyboard.png` | yes (closed in 8ba54b1f) |
| C15 | `menu-footer.spec.ts` `keeps native keyboard handling inside projected footer controls` | yes (closed in 8ba54b1f) |
| C16 | `menu-footer.spec.ts` `falls back to footer items when conditional projected content is off` | yes (closed in 8ba54b1f) |
| C17 | `menu-footer.spec.ts` `moves nested footer items out of groups and drops empty groups` | yes (closed in 8ba54b1f) |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| The menu takes over the keyboard inside custom footer content: arrows, Home and End in a footer `<input>` are cancelled, and ArrowDown, Home and End move focus to a menu item (S2 "any content") | throwaway test on `imenu`: ArrowDown, Home, End give `defaultPrevented` true and focus on `M`; ArrowUp is cancelled with focus kept. `(keydown)` is on `#menuBody`, which wraps the slot (`imenu.component.html:62`, `menu.component.html:53`) | in `handleKeyDown`, return when `event.target` is not one of `getVisibleItems()` (or is inside projected content); add a test with an input in the footer | 8ba54b1f (C15) |
| Conditional footer content that is off removes the footer items: `@if (show()) { <div menuFooter> }` with `show()` false renders an empty bordered footer, before the first toggle and after toggling off (AC 1, AC 3, AC 10) | throwaway test: state `hidden: false`, class `dcf-menu-footer`, text empty, with one `footer: true` item. Angular drops `ng-content` fallback when the `@if` anchor matches the slot (`menu.component.html:77`, `imenu.component.html:86`) | render the footer items by the detected projection (`hasProjectedFooter()`) instead of `ng-content` fallback, or document that the condition must go inside a `menuFooter` wrapper; add a test for the off state | 8ba54b1f (C16) |
| `footer: true` on a child of a menu group is ignored: it renders in the main `nav` (AC 1 says "an item"; only the README says top-level) | throwaway test with `builMenu`: `nav` reads `G NESTEDFOOT`, footer hidden (`menu.component.ts:155-162`) | state the top-level limit in AC 1 and in the `footer` JSDoc, or lift nested flagged items | 8ba54b1f (C17) |
| AC 5 "labels again on keyboard focus" is unproven, and `imenu` has no `.group` ancestor above its lists, unlike `ngx-decaf-menu` | throwaway test: `ngx-decaf-menu-list` has no `.group` ancestor, so container-level `group-focus-within:*` cannot expand the shell rail; main items behave the same, probably pre-existing | check keyboard focus in the shell rail in a browser; fix or narrow AC 5 | 8ba54b1f (C14, `08-rail-keyboard.png`) |
| C7 does not cover `ngx-decaf-imenu`, the menu the shell uses | deleting `(keydown)` at `imenu.component.html:62` fails no footer test; behavior is correct at HEAD (throwaway test) | repeat one main-to-footer step on `DcfIMenuComponent` | 8ba54b1f (C7) |
| C9's `imenu` close assertion cannot fail | `menu-footer.spec.ts`: `closeSpy` is installed before creation and the pane-mode effect calls `close` once with no click (throwaway test: 1 call) | `closeSpy.mockClear()` before `imenuLink.click()` | 8ba54b1f (C9) |

Probed and correct: static projection with no footer items; shell footer component with no footer routes; refresh that
changes then removes footer items; footer group with children under arrow keys, Home and End.
