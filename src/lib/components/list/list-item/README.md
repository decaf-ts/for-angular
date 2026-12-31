# DcfListItemComponent

`DcfListItemComponent` (`ngx-decaf-list-item`) renders one mapped list entry. It supports title,
description, info, subinfo, icon, inline/popover actions, responsive swipe actions, and template content inside the titled item.

## Consumer API

- `[content]`: a `TemplateRef` rendered inside the item when a title resolves, replacing description
  and info positions while preserving the Ionic item chrome.
- `[model]`, `[pk]`: the record and its primary key name; `pk` resolves the uid when the mapped entry
  carries none. The mapped entry's own `model` is used when the input is unset.
- `[button]` (default `true`), `[lines]` (`'inset' | 'full' | 'none'`, default `'full'`), `[iconSlot]`
  (`'start' | 'end'`, default `'start'`), `[translatable]` (default `false`): row presentation.
- `[emitEvent]`, `[isModalChild]` (default `false`): emit `clickEvent` even when `route` is set.

## Row click behavior

When `READ` is included in `operations`, clicking the row emits a `clickEvent` with the READ
operation and resolved uid. When `route` is also set, the row navigates to
`/{route}/read/{uid}` instead of emitting. Modal children always emit so the containing modal can
handle the action. Without READ permission the row is not clickable. Update and delete controls
remain separate actions.

The list mapper supplies top-level display positions or a parsed `option`; explicit title inputs
win. If neither title nor description resolves, the component renders projected content without
its own Ionic row chrome.

## Dates

A `Date` instance read from the record (mapper path) or from the entry is formatted with
`formatDate` (date only) for the current `TranslateService` language and formats again on a runtime
language switch. Strings and numbers, including date-like ones, are shown as they are. The `locale`
input is the i18n key root and does not affect date formatting.

## Contract checks

`list-item.component.spec.ts` covers click-to-READ emission, route navigation, modal behavior,
operation gating, mapped fields, action variants, and unique IDs across repeated items.

Title and other label values can contain host markup and pass through Angular’s default HTML sanitizer; they must not be routed through a trusted HTML bypass.

## Actions popover teardown (do not regress)

With `actions="popover"` the menu is an inline `ion-popover` bound to `actionMenuOpen`. Ionic moves a
presented inline overlay to `document.body`, outside the DOM of this component, and keeps its focus
trap active. When the item is destroyed while the menu is open or opening, the component dismisses
the overlay, replaces `present` on the element and removes it on the next animation frame. Immediate
removal can make Ionic reject an in-flight presentation with `framework delegate is missing`; the
frame delay also prevents Ionic from re-attaching the overlay after teardown (BUG-24-11-2026-03,
BUG-23-11-2026-07). The popover teardown tests in `list-item.component.spec.ts` cover the open,
opening and same-tick cases.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-list-item [theme]="{ base: 'custom-class' }">…</ngx-decaf-list-item>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
