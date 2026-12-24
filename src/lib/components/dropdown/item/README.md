# DcfDropdownItemComponent (`ngx-decaf-dropdown-item`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

One row inside `ngx-decaf-dropdown`. Renders a single always-present native `<button>` that
either emits `clickEvent` or navigates with `Router.navigateByUrl` when `route` is set. It
implements `IDecafComponent` and is not `@Dynamic()` registered. The panel-side behavior
(anchor, outside click, keyboard navigation, menu roles) lives in the parent
`ngx-decaf-dropdown`; see `../README.md`.

## Consumer API

```html
<ngx-decaf-dropdown-item (clickEvent)="act()">Action</ngx-decaf-dropdown-item>
<ngx-decaf-dropdown-item [route]="'/settings'">Settings</ngx-decaf-dropdown-item>
<ngx-decaf-dropdown-item [disabled]="true">Unavailable</ngx-decaf-dropdown-item>
<ngx-decaf-dropdown-item [checked]="position() === 'top-left'" ariaLabel="Top left (current)"
  (clickEvent)="choose('top-left')">Top left</ngx-decaf-dropdown-item>
```

- `route` (`string`, default `''`) — when non-empty, navigates and does not emit.
- `clickEvent` (`Event`) — output for non-route items; the item preventDefaults and emits.
- `disabled` (`boolean`, default `false`) — disables the button and removes it from menu
  keyboard navigation.
- `checked` (`boolean | undefined`) — when set, renders `role="menuitemradio"` and
  `aria-checked`; when undefined it renders plain `role="menuitem"`.
- `ariaLabel` (`string | undefined`) — accessible name on the item button; use for icon-only
  items.
- `className` / `baseClassName` — extra classes and the row skin override.

## Gotchas (do not regress)

- Keep the item as a single always-present `<button>`: a conditional `@if`/`@else` or an
  anchor with `routerLink` drops the projected content.
- Route navigation stays imperative so the single-button structure holds.

## Testing

Spec: `dropdown-item.component.spec.ts`; panel behavior is covered in
`../dropdown.component.spec.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-dropdown-item [theme]="{ base: 'custom-class' }">…</ngx-decaf-dropdown-item>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
