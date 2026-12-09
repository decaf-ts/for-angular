# Menu footer

**Approved**: 2026-12-08 - user: "escreve uma spec lá, usando spec-lean, coloca tudo que for necessario para passar de uma vez só, pede print de validação em browser e dispacha o agy com hydrogen para implementar"

## Problem

The side menu has one slot, `menuHeader`, and the shell fills it with the logo. An app cannot put anything at the
bottom of the menu. Account name and actions end up as ordinary items at the end of the list, where they scroll with
the navigation, and an app has no place for any other content.

When this ships, an app marks items as footer items, or gives its own content, and it stays at the bottom of the menu.

## Shape

This reuses `ngx-decaf-menu-list` for footer items, so collapse, hover, active state and keyboard come from the code in
place. The split between main and footer items is made in `DcfMenuComponent`, which the Vitest suite reaches.

1. route metadata or build handler -> `builMenu` (exists) - copies `footer` to the item
2. `DcfMenuComponent` (exists) - filters and tracks one tree, renders main items in `nav` and footer items in the footer area; `DcfIMenuComponent` (exists) does the same
3. `DcfShellComponent` (exists) - projects the configured footer component into the menu (door 2)
4. out: the footer area at the bottom of the menu

```mermaid
flowchart LR
    B[builMenu] -->|1| M[DcfMenuComponent]
    M -->|2| I[DcfIMenuComponent]
    S[DcfShellComponent] -->|3| I
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `IDcfMenuItem` and route `menu` metadata gain `footer?: boolean`; items without it render as today |
| stored data | nothing |
| readers | `ngx-decaf-menu`, `ngx-decaf-imenu`, `ngx-decaf-shell` |

Data: none - menu items live in memory

## Surface

None - nothing consumed outside

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. public item flag | `{ label, url, icon, footer: true }`; same key in route `menu` | a second build handler: duplicates filtering and active-route tracking |
| 2. public slot and config | `<ng-content select="[menuFooter]">` with the footer items as fallback content; `provideDecafMenu({ footer: MyFooterComponent })` | HTML in `label`: sanitizer strips it, no components, injection risk |

- Nothing else in this change is hard to reverse

## Criteria

### S1: footer items (P1)

Marked items sit at the bottom and behave like the others.

**Acceptance Criteria**

1. WHEN an item has `footer: true` THEN `ngx-decaf-menu` and `ngx-decaf-imenu` SHALL render it only in the footer area, in tree order
2. WHEN a route has `menu.footer: true` THEN `builMenu` SHALL set `footer: true` on its item
3. IF no item has `footer: true` and no footer content is given THEN the menu SHALL render no footer area and look as today
4. The footer area SHALL stay at the bottom of the menu while the main items scroll
5. WHILE the menu is collapsed to the rail, footer items SHALL show icons only, and labels again on hover or keyboard focus, as main items do
6. WHEN the current route matches a footer item THEN the menu SHALL mark it active
7. WHEN a keyboard user moves with the arrow keys, Home or End THEN focus SHALL pass from main items to footer items and back
8. The filter handler SHALL apply to footer items as it does to main items
9. WHEN a footer item is selected THEN the menu SHALL emit the same events and navigate as for a main item

### S2: free footer content (P1)

Any content can take the footer area.

**Acceptance Criteria**

10. WHEN content with the `menuFooter` attribute is projected into `ngx-decaf-menu` or `ngx-decaf-imenu` THEN it SHALL show in the footer area instead of the footer items
11. WHEN `provideDecafMenu({ footer })` names a component THEN the shell SHALL render it in the footer area of its menu
12. IF no footer component is configured THEN the shell SHALL render the footer items

## Out of scope

| Excluded | Why |
| --- | --- |
| inputs passed to the footer component | it reads `NgxMenuService` or the `dcf-collapsed` class |
| HTML in labels | rejected in door 2 |
| the layout margin reset (TICKET-08-12-2026-02) | separate ticket |
| changes in consumer apps | done in each app |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| footer separator | a border above the footer area, from the theme, light and dark | matches the header divider | n |
| tall footer | the footer takes at most half the panel height and scrolls inside | main items stay reachable | n |
| custom component and flagged items | the component replaces them | one rule for the area | y |

**Open questions:** none - all resolved or logged above.

## Sources

- user's screenshot of an account block at the bottom of a menu - non-binding - user: "mas vc ta resumindo o uso ao print que lhe mandei, se quiser outro qualquer?" - one possible use
