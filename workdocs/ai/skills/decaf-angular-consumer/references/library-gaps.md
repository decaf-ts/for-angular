# Library gaps and consumer workarounds

Each row was checked against the library source (`<lib-repo>/src/lib`) on 2026-12-14. Before relying on a row,
check it against the version the app runs (`node_modules/@decaf-ts/for-angular/fesm2022/`, `types/`): a newer
library may have fixed it. When a gap is fixed, delete the workaround and run the gates.

A new gap: smallest workaround in the app, a comment naming the gap, a tracked ticket (in the library repository
when the fix belongs there).

| Gap | Where (library-repo path) | Workaround |
| --- | --- | --- |
| `ngx-decaf-section` and `ngx-decaf-crud-wizard` are not exported by any entry point, so the installed package does not register them. Most demo models use `@uilayout('ngx-decaf-section', ...)`: do not copy that root tag | `src/lib/components/index.ts` (no export), `src/lib/public-apis.ts` | Root layouts use `ngx-decaf-layout` (analog `src/app/layouts/ProductGridLayout.ts`); multi-step forms need an app component |
| A payload emitted by a rendered component overwrites the event name when it has a `name` property (the sink spreads the payload after `name`) | `src/lib/directives/renderable-component/renderable-component.directive.ts` (`subscribeEvents`) | Emit `{ id, record }` (or similar), never a model that has `name` at the top level |
| `ngx-decaf-crud-field` does not forward `autocomplete`; the inner input keeps the default `off` | `src/lib/components/crud-field/crud-field.component.html` | None in a model form; an app component with `ngx-decaf-input [autocomplete]` where it matters (login fields) |
| Submitted `date` / `datetime-local` values are `Date` objects (local midnight for `date`), not `yyyy-MM-dd` strings; JSON turns them into UTC ISO strings | `src/lib/services/NgxFormService/NgxFormService.ts` (`getFormData`) | Normalize in the handler before comparing or storing a calendar day |
| Seeding a `date` crud-field from the model: the form service notes an upstream one-day shift applied before its `seedDate` | `NgxFormService.seedDate` | Check seeded dates in the browser; if shifted, patch the control in a `@uionrender` handler after render |
| `ngx-decaf-select` has no input to hide the clear button on an optional select (`clearInput` only forces it on) | `src/lib/components/form-elements/select/select.component.ts` (`showClear`) | `required: true` on selects that must not be cleared |
| `ngx-decaf-badge` puts `className` on a wrapper `div`, not on the visible chip | `src/lib/components/badge/badge.component.html` | Style the chip with `ngx-decaf-badge > div > span` in the app stylesheet |
| `ngx-decaf-tab` used as a pure switcher (nothing projected) still renders an empty `tabpanel` with `tabindex="0"` | `src/lib/components/tab/tab.component.html` | Accept, or give the panel content; check keyboard focus order in the browser |
| `ngx-decaf-card-title` renders `content` before projected children, so an icon-first heading cannot use `content` | `src/lib/components/card/card.component.ts` | Project the icon and the translated text; leave `content` unset |
| Direct children of a layout grid lose their margins (`.dcf-grid > * { margin: 0 }`) | `src/assets/theme/utils/grid.scss` | Important utilities on the child (`mb-6!`), or spacing through the layout `gap` |
| The header menu toggle icon is fixed (`menu-deep`), no input | `src/lib/components/structure/header/header.component.html` | None |
| `ShellHeader.mobileOnly` hides the whole header on wide screens, theme and language toggles included | `src/lib/components/structure/shell/shell.component.scss` | Keep the header, or offer the toggles elsewhere (menu footer) |
| Visibility gates are resolved once per render pass; a field change does not re-evaluate siblings by itself | `workdocs/5-HowToUse.md` "How visibility is resolved" | Handler-driven visibility (`components.md`, "Conditional fields") |
