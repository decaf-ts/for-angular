# AppMenuFooterComponent (`app-menu-footer`)

Guide for LLM agents using this component. Read this before touching its internals.

## What it is

Application-level menu footer (app-owned, `src/app/components/menu-footer/`): renders the
logout action in the side menu's sticky bottom area. Replaces the `footer: true` route-flag
fallback (mechanism 2 of the menu-footer reference) and is wired once through
`provideDecafMenu({ footer: AppMenuFooterComponent })` in `src/app/app.config.ts` (the filter
handler stays in the same call). The shell projects it into the `menuFooter` slot of
`ngx-decaf-imenu` via `ngComponentOutlet`; no inputs are passed.

## Consumer API

None — the shell instantiates it with no inputs. The component injects `NgxMenuService`
(reads `collapsed()`) and `Router`.

```html
<!-- rendered by the shell; equivalent projection inside a standalone menu -->
<app-menu-footer menuFooter />
```

The action button is the kit `ngx-decaf-button` (`fill="clear"`, `expand="block"`) with the
`ti-logout` sprite icon projected as content.

## Behavior contracts

- **Logout mechanism**: the app's login (`src/app/handlers/LoginHandler.ts`) records the
  username with `setOnWindow('loggedUser', username)`; logout resets the same window key to
  `undefined` and navigates to `/login` through the Angular `Router`. There is no other
  logout mechanism in the app. Flagged to the owner as the smallest implementation.
- **Visibility**: always visible. The app has no reactive "logged in" notion (the window flag
  is not a signal), so the button never hides itself.
- **Collapsed rail** (`NgxMenuService.collapsed()`): renders the icon only, keeps an
  accessible name through the translated `ariaLabel` input of the kit button (it must be the
  input, not an attribute — the host `ngx-decaf-button` has no implicit role) and keeps the
  kit button's visible focus ring.
- **Expanded**: icon plus the translated label (`menu.logout`).
- **i18n**: `menu.logout` lives ONLY in the app catalogs `src/assets/i18n/en.json`
  ("Logout") and `src/assets/i18n/pt.json` ("Sair") — never in `src/lib/i18n/data`.

## Styling

All class strings live in `theme.ts` (`appMenuFooterTheme`: `root`, `icon`, `label` slots),
Tailwind utilities consistent with the menu footer (`dcf-menu-footer` token pair in the menu
theme: `border-gray-200 dark:border-gray-700`). No new design tokens, no page-level SCSS.

## Gotchas (do not regress)

- The icon inherits `currentColor` (no palette `color` input on `ngx-decaf-icon`): a bare
  palette color would freeze the glyph across dark mode (L-085 family).
- `menu.logout` must exist in BOTH app catalogs; the spec asserts the component renders the
  key through the translated pipe.

## Spec

`app-menu-footer.component.spec.ts` (same folder): renders the button, label via key, click
clears `loggedUser` and navigates to `/login`, collapsed rail shows icon only with the
aria-label, and the theme contract (every slot rendered). Run scoped:

```bash
npm run test:all -- --include='**/app-menu-footer.component.spec.ts'
```
