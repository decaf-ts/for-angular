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
<button class="dropdown-toggle" (click)="toggle()">Menu</button>
<ngx-decaf-dropdown [isOpen]="open()" (closeEvent)="open.set(false)">
  <ngx-decaf-dropdown-item (clickEvent)="act()">Action</ngx-decaf-dropdown-item>
  <ngx-decaf-dropdown-item [route]="'/settings'">Settings</ngx-decaf-dropdown-item>
</ngx-decaf-dropdown>
```

Panel (`ngx-decaf-dropdown`):
- `isOpen` — input; renders nothing when false.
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

### Behavior contracts

- Outside-click: a document `mousedown` listener closes when the click is outside the
  panel and outside this dropdown's own `.dropdown-toggle`. The own toggle is identified
  from the element focused when the menu opened, so the toggle may be rendered elsewhere;
  when no focus target was captured, the immediately preceding element is used as a fallback.
  Mousing down on another dropdown's toggle or outside any toggle closes this menu.
- The listener is armed in `afterNextRender` and removed on destroy.
- Item click with a `route` preventDefaults nothing — it navigates and returns; without
  a route it preventDefaults and emits.
- Menu choices use `role="menuitem"`. The menu follows the menu-button keyboard pattern:
  opening focuses the first enabled item; ArrowDown/ArrowUp wrap among enabled items, Home/End
  jump to the ends, and only the focused item is in the tab order. Escape closes and returns
  focus; Tab closes without trapping focus.
- Choosing an item and clicking outside close the menu and return focus to the element focused
  before opening. The menu can be named with `ariaLabel` or `ariaLabelledBy`.

## Gotchas (do not regress)

1. **The item must render a single always-present button.** A conditional `@if`/`@else`
   around the content slot drops `<ng-content>` projection; an anchor with `routerLink`
   has the same problem. Route navigation stays imperative on purpose.
2. **Focus must be on the trigger when opening the menu** so the outside mousedown handler
   can identify the own toggle when it is rendered separately from the panel. If no element
   had focus, the previous sibling is used as the fallback.

## Testing

Spec: `dropdown.component.spec.ts` — panel render/no-render by `isOpen`, className
application, item button rendering, `clickEvent` emission. Run:

```bash
npm test -- --include="**/dropdown.component.spec.ts"
```
