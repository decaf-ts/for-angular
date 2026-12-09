# Menu footer

Side menu (`ngx-decaf-menu`, `ngx-decaf-imenu`, and `ngx-decaf-shell`) supports a sticky bottom
footer area that stays visible while primary items scroll. Two ways exist to populate it:

## 1. Flag routes or items (`footer: true`)

Mark route `menu` metadata in `AppRoutes` (or `IDcfMenuItem` entries, top-level or nested) with `footer: true`:

```typescript
@uipage<DcfPageComponent>({
  path: 'settings',
  menu: { label: 'menu.settings', icon: 'ti-settings', footer: true },
})
settings!: IDcfUiRouteConfig;
```

- `builMenu` copies `menu.footer` onto the generated `IDcfMenuItem`.
- The menu keeps a single tree for `filterHandler`, active-route highlighting (`aria-current`),
  group open state, element IDs, and ARIA keyboard traversal (`ArrowUp`/`ArrowDown`/`Home`/`End`
  cross between main and footer items; projected `menuFooter` controls keep their own keys).
- Rendering splits `mainItems` (scrollable `<nav>`) and `footerItems` (sticky `.dcf-menu-footer`,
  max 50% height with internal scroll), lifting nested `footer: true` items to the footer and
  dropping any group left without children.
- In the collapsed rail, footer items hide labels and show icons only, revealing labels on hover or
  keyboard focus just like main items.

## 2. Custom footer component or projected content

Custom content in the `menuFooter` slot replaces fallback `footer: true` items. When neither
`menuFooter` content nor `footer: true` items are present, no footer area renders.

### Via `DcfShellComponent` configuration

Pass `footer` to `provideDecafMenu` (or `provideDecafRoutes(AppRoutes, { menu: { footer } })`):

```typescript
import { Component, inject } from '@angular/core';
import { NgxMenuService, provideDecafMenu } from '@decaf-ts/for-angular';

@Component({
  standalone: true,
  template: `
    <div class="px-3 py-2 text-theme-sm">
      @if (!menuService.collapsed()) {
        <span>Signed in as Ada</span>
      }
    </div>
  `,
})
export class AppMenuFooterComponent {
  protected readonly menuService = inject(NgxMenuService);
}

// app.config.ts
provideDecafMenu({ footer: AppMenuFooterComponent });
```

The shell renders the configured component with `ngComponentOutlet` inside `menuFooter`. No inputs
are passed; inject `NgxMenuService` (`collapsed()`, `fixed()`) or style against `:host-context(.dcf-collapsed)`.

### Standalone menu projection

Project any element carrying `menuFooter` directly inside `<ngx-decaf-menu>` or `<ngx-decaf-imenu>`:

```html
<ngx-decaf-imenu contentId="main-content">
  <ngx-decaf-logo menuHeader />
  <app-menu-footer menuFooter />
</ngx-decaf-imenu>
```
