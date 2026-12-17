---
author: claude/opus-5.5
session: session_01RD8YPpNW8ZWBfZZwSGWFpA
date: 2026-12-17
resolved_by: "claude/opus-5.5"
resolved_session: "78f6eb49-c1d6-4cc3-96ea-9d2c99d63107"
resolved_at: "2026-12-17"
resolution: "fixed"
resolution_note: "Library-side ARIA inputs delivered (dropdown-item ariaLabel/checked, dropdown id/aria-controls lookup, button ariaHasPopup); harness region-menu migration remains outside this checkout."
---

# TICKET: for-angular dropdown and button lack the ARIA inputs a menu button needs

## Gap (library, `@decaf-ts/for-angular`)

- `ngx-decaf-dropdown-item` renders `role="menuitem"` with no `ariaLabel` and no
  `role="menuitemradio"`/`aria-checked`. An icon-only item, or the current choice in a group,
  cannot be announced properly.
- `ngx-decaf-dropdown` has no `id` input, so a trigger cannot point `aria-controls` at the panel.
- `ngx-decaf-button` has no `aria-haspopup` input.
- The dropdown finds its own toggle by the `.dropdown-toggle` class, a non-utility hook that
  consumers have to add to the trigger.

## Workaround in harness

`src/frontend2/src/components/root-shell/region-menu/`: the position items carry `sr-only` text
with the position name and "(current)". The trigger carries `dropdown-toggle` in its class
string. There is no `aria-controls` and no `aria-haspopup`.

## Done when

The library exposes these inputs, and the region menu drops the workaround.
