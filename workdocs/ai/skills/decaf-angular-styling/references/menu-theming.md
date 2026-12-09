# Theming the menu (`ngx-decaf-imenu` / `ngx-decaf-menu`) in a consumer app

Use this when a consumer wants a coloured drawer (brand background, light text). The library has no menu colour
tokens: the consumer overrides the menu classes. Library defaults assume a white (light) or gray (dark) drawer, so
**changing only the background leaves several states unreadable**. Cover every row of the checklist.

Source of truth for the defaults (library repository): `src/lib/components/menu/theme.ts` and the `menu-item*`
utilities in `src/tailwind.theme.css`.

## Recipe (global stylesheet of the consumer)

```scss
// Define --app-menu-bg and --app-menu-active per palette (light and .dcf-palette-dark).
ion-menu.dcf-imenu {
  --background: var(--app-menu-bg);

  &::part(container) {
    background: var(--app-menu-bg);
  }

  aside {
    background-color: transparent;
    border-right-color: transparent;
    color: rgba(255, 255, 255, 0.88);
  }

  .dcf-menu-header {
    border-bottom-color: transparent;
  }

  .menu-item,
  .menu-item ngx-decaf-icon {
    color: rgba(255, 255, 255, 0.86);
  }

  // Hover must be set too: the default is a light gray background, unreadable under white text.
  .menu-item:hover,
  .menu-item-active {
    background-color: var(--app-menu-active);
    color: #ffffff;

    ngx-decaf-icon {
      color: #ffffff;
    }
  }
}
```

## Checklist (every state, light and dark)

| Element | Class | Library default | Requirement on the new background |
| --- | --- | --- | --- |
| item and icon | `.menu-item` | `text-gray-700` | text 4.5:1, icon 3:1 |
| item hover | `.menu-item:hover` | `hover:bg-gray-100` | text 4.5:1 |
| active item | `.menu-item-active` | `bg-primary-50 text-primary-500` | text 4.5:1 |
| collapse button | `.dcf-menu-collapse-button` | `text-gray-500`, `hover:bg-gray-100` | override colour and hover; gray-500 on dark navy is below 4.5:1 |
| separator button / heading | `.dcf-menu-separator-button`, `.dcf-menu-separator-heading` | `text-gray-400` | text 4.5:1 |
| keyboard focus ring | `focus-visible:ring-primary-500` on items and buttons | primary colour | 3:1; **invisible when the drawer uses the primary colour**: set `--tw-ring-color` on `:focus-visible` |
| logo | `aside img`, `.dcf-logo-icon` | sized for a light drawer | use a logo variant for dark backgrounds (`logoSrcDark`); size it with the shell/logo inputs `logoWidth`, `logoHeight`, `iconSize` (number = px, or a CSS length), set `alt` |

Child items (nested depth > 0) use `menu-item-child-active` / `menu-item-child-inactive`: they colour the text with
the primary colour, so override them when the menu has children.

Verify in the browser with the pointer **and** the Tab key: a screenshot at rest shows none of the failures above.
