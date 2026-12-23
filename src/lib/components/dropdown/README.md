# DcfDropdownComponent (`ngx-decaf-dropdown`) + DcfDropdownItemComponent (`ngx-decaf-dropdown-item`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Minimal positioned dropdown panel plus its row entry. The panel is a conditional
absolute-positioned wrapper around projected content (no trigger button — the consumer
owns the toggle); the item is an always-present button that either emits a click or
navigates a route. The panel extends `DcfBaseDirective` (className/elementClass
machinery); the item implements `IDecafComponent`. Neither is `@Dynamic()` registered.

## Consumer API

```html
<button type="button" aria-haspopup="menu" aria-controls="account-menu" [attr.aria-expanded]="open()" (click)="toggle()">Menu</button>
<ngx-decaf-dropdown id="account-menu" [isOpen]="open()" ariaLabel="Account" (closeEvent)="open.set(false)">
  <ngx-decaf-dropdown-item (clickEvent)="act()">Action</ngx-decaf-dropdown-item>
  <ngx-decaf-dropdown-item [route]="'/settings'">Settings</ngx-decaf-dropdown-item>
  <ngx-decaf-dropdown-item [checked]="position() === 'top-left'" ariaLabel="Top left (current)"
    (clickEvent)="choose('top-left')">Top left</ngx-decaf-dropdown-item>
</ngx-decaf-dropdown>
```

Panel (`ngx-decaf-dropdown`):
- `isOpen` — input; renders nothing when false.
- `id` — optional id rendered on the `role="menu"` panel; lets a trigger point
  `aria-controls` at it and identifies that trigger as this dropdown's own toggle.
- `anchor` — optional `HTMLElement` / `ElementRef` of the trigger. When null, the host's previous
  element sibling is used, else its parent element.
- `closeEvent` — output; emitted on outside `mousedown`.
- `ariaLabel` / `ariaLabelledBy` — optional accessible name for the `role="menu"` panel.
- `baseClassName` — default positioning/skin (`absolute z-40 right-0 mt-2 rounded-xl
  border ... shadow-theme-lg`); override to reposition.
- `className` — appended classes.

Item (`ngx-decaf-dropdown-item`):
- `route` — when non-empty, navigates via `Router.navigateByUrl` and does NOT emit.
- `className` / `baseClassName` — default row skin `block w-full text-left px-4 py-2
  text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900`.
- `clickEvent` — output (native `Event`), only for non-route items.
- `disabled` — disables the button and excludes it from menu keyboard navigation.
- `ariaLabel` — optional accessible name rendered as `aria-label` on the item button;
  use for icon-only items.
- `checked` — optional boolean; when set, the item renders `role="menuitemradio"` and
  `aria-checked` (`true`/`false`) for the current choice in a group. When undefined it
  keeps plain `role="menuitem"` with no `aria-checked`.

### Behavior contracts

- The open panel is shown in the top layer by `[dcfOverlayPanel]`
  (`directives/overlay-panel`), so containers cannot clip it. The panel's CSS (`right-0 mt-2`, or
  a `baseClassName` such as `left-0 bottom-full`) still decides the preferred side, edge and gap;
  it flips when it does not fit and follows the anchor on scroll and resize. Without the Popover
  API the CSS positioning alone applies.

- Outside-click: a document `mousedown` listener closes when the click is outside the
  panel and outside this dropdown's own toggle. The own toggle is identified from the element
  focused when the menu opened, so the toggle may be rendered elsewhere: when the panel has an
  `id`, the trigger whose `aria-controls` references that id (a space-separated id list is
  supported) is the own toggle; otherwise the legacy `.dropdown-toggle` class on the trigger or
  an ancestor is matched. When no focus target was captured, the immediately preceding element
  is used as a fallback. Mousing down on another dropdown's toggle or outside any toggle closes
  this menu.
- The listener is armed in `afterNextRender` and removed on destroy.
- Item click with a `route` preventDefaults nothing — it navigates and returns; without
  a route it preventDefaults and emits.
- Menu choices use `role="menuitem"`, or `role="menuitemradio"` with `aria-checked` when the
  item's `checked` input is set. Both roles take part in menu keyboard navigation. The menu
  follows the menu-button keyboard pattern: opening focuses the first enabled item;
  ArrowDown/ArrowUp wrap among enabled items, Home/End jump to the ends, and only the focused
  item is in the tab order. Escape closes and returns focus; Tab closes without trapping focus.
- Choosing an item and clicking outside close the menu and return focus to the element focused
  before opening. The menu can be named with `ariaLabel` or `ariaLabelledBy`.

## Gotchas (do not regress)

1. **The item must render a single always-present button.** A conditional `@if`/`@else`
   around the content slot drops `<ng-content>` projection; an anchor with `routerLink`
   has the same problem. Route navigation stays imperative on purpose.
2. **Focus must be on the trigger when opening the menu** so the outside mousedown handler
   can identify the own toggle when it is rendered separately from the panel. If no element
   had focus, the previous sibling is used as the fallback.
3. **Keep both toggle look-ups**: `aria-controls` matching the panel `id` is the preferred
   contract, and the `.dropdown-toggle` class fallback stays for existing consumers. Removing
   the class fallback breaks existing triggers that have not adopted `aria-controls`.

## Testing

Spec: `dropdown.component.spec.ts` — panel render/no-render by `isOpen`, className
application, panel `id`, `aria-controls` toggle exemption, item button rendering, item
`ariaLabel`, `menuitem`/`menuitemradio` semantics with `aria-checked`, keyboard navigation
across both roles, `clickEvent` emission. Run:

```bash
npm test -- --include="**/dropdown.component.spec.ts"
```

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-dropdown [theme]="{ base: 'custom-class' }">…</ngx-decaf-dropdown>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
