# DcfTabComponent (`ngx-decaf-tab`)

Accessible tab widget combining the upstream Flowbite tab, tab-list, tab-button and tab-content
directives into one standalone component. Titles are passed to ngx-translate as direct translation
keys, matching the upstream switcher behavior; no locale prefix is added.

## Consumer API

- `items`: tab entries with `title`, optional `icon`, `value`, `url` and `disabled`.
- `activeIndex`: two-way model for the selected tab index.
- `position`: `top` or `left`.
- `mode`: `default`, `toggle` or `button`.
- `handler`: optional callback receiving `(index, item)` after click selection and `tabChangeEvent` emission.
- `tabChangeEvent`: emits `{ index, item }` once when a different enabled tab is activated.
- `ariaLabel`: optional accessible name for the `role="tablist"` element, resolved as a translation key like
  tab titles (raw text is kept). Omitted, the `aria-label` attribute is absent.
- `className` and `uid`: shared Decaf component inputs; `uid` defaults to a generated 8-character numeric string.

Use `<ng-template dcfTabPanel let-item let-index="index">` to render panel-specific content. Without
that template, content is projected once and stays mounted as selection changes; its panel id and
label follow the selected tab while hidden empty panels preserve the other tab/panel associations.
Keyboard navigation follows the WAI-ARIA tabs pattern: arrows wrap and skip disabled tabs, Home/End
move to enabled boundaries, Enter/Space activate, and the focused tab owns the roving `tabindex="0"`.
When nothing is selected (`activeIndex` negative, out of range, or the list is empty) no tab is shown
or announced as selected (`aria-selected="false"` on all), every panel stays hidden, and the tab list
still keeps exactly one tab stop on the first enabled tab; arrows/Home/End navigate from there and
activating it selects it.
With no panel template and no projected content, the fallback panel is `empty:hidden`: it takes no space and is
not a tab stop. Keyboard focus indicator per mode: `default` (top and left) changes the colour of the tab's one-sided
border (`focus-visible:border-gray-900`, `dark:focus-visible:border-white`) and draws no ring; `toggle` and `button`
draw an inset ring (`focus-visible:inset-ring-2`), because the tab list clips overflow and an outer ring would be cut.

Theme slots live in `theme.ts`; visual classes use the library Tailwind tokens and class-based dark
palette variants. See `workdocs/ai/specs/product-layout-replica/plan.md` P1.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-tab [theme]="{ root: 'custom-class' }">…</ngx-decaf-tab>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
