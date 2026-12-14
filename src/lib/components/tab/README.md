# DcfTabComponent (`ngx-decaf-tab`)

Accessible tab widget combining the upstream Flowbite tab, tab-list, tab-button and tab-content
directives into one standalone component. Titles are passed to ngx-translate as direct translation
keys, matching the upstream switcher behavior; no locale prefix is added.

## Consumer API

- `items`: tab entries with `title`, optional `icon`, `value`, `url` and `disabled`.
- `activeIndex`: two-way model for the selected tab index.
- `position`: `top` or `left`.
- `mode`: `default`, `toggle` or `button`.
- `handler`: optional callback receiving `(index, item)` after click selection and `tabChange` emission.
- `tabChange`: emits `{ index, item }` once when a different enabled tab is activated.
- `className` and `uid`: shared Decaf component inputs; `uid` defaults to a generated numeric value.

Use `<ng-template dcfTabPanel let-item let-index="index">` to render panel-specific content. Without
that template, content is projected once and stays mounted as selection changes; its panel id and
label follow the selected tab while hidden empty panels preserve the other tab/panel associations.
Keyboard navigation follows the WAI-ARIA tabs pattern: arrows wrap and skip disabled tabs, Home/End
move to enabled boundaries, Enter/Space activate, and the focused tab owns the roving `tabindex="0"`.
With no panel template and no projected content, the fallback panel is `empty:hidden`: it takes no space and is
not a tab stop. The focus ring is an inset ring (`focus-visible:inset-ring-2`) because the tab list clips overflow.

Theme slots live in `theme.ts`; visual classes use the library Tailwind tokens and class-based dark
palette variants. See `workdocs/ai/specs/product-layout-replica/plan.md` P1.
