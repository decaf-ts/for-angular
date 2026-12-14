# `@decaf-ts/for-angular/slots`

A reusable, framework-neutral slot registry with an Angular outlet component.
Plugins declare named slots and register components against them; host layouts
render the active entries at the matching outlet.

The entry point adds no feature-specific runtime dependency. It reuses the
required root peers: `@angular/*` and `@decaf-ts/db-decorators`.

## Install

```bash
npm install @decaf-ts/for-angular
```

No extra peer packages are required for this entry point.

## Surface

| Export | Purpose |
| --- | --- |
| `SlotRegistry` | Declares slots and registers component entries against them. |
| `SLOT_ROOT` | Reserved root slot key. |
| `SlotOutletComponent` (`ngx-decaf-slot-outlet`) | Renders the active entries of one slot. |
| `SLOT_REGISTRY` | Angular `InjectionToken` for the shared registry instance. |
| `SLOT_ROOT`, `normalizeSlotTheme` | Registry helpers. |
| `slotThemeAttributes`, `slotThemeScope`, `slotThemeToken`, `slotThemesMatch`, `SLOT_SCOPE_ATTRIBUTE`, `SLOT_THEME_ATTRIBUTE` | Theme isolation helpers. |
| `SlotComponent`, `SlotElectContext`, `SlotEntrySnapshot`, `SlotKind`, `SlotNodeSnapshot`, `SlotRegistration`, `SlotScope`, `SlotSelector`, `SlotSpec` | Framework-neutral contracts. |

## Usage

```ts
import { Component } from "@angular/core";
import { SlotOutletComponent } from "@decaf-ts/for-angular/slots";

@Component({
  standalone: true,
  imports: [SlotOutletComponent],
  template: `<ngx-decaf-slot-outlet name="toolbar.actions" theme="dark" />`,
})
export class ToolbarComponent {}
```

`SlotOutletComponent` accepts a required `name` slot key, an optional `theme`
token stamped on every mounted entry, and an optional scope override. Projected
content is shown only when the slot has no active entry.

## License

MPL-2.0. See the package `LICENSE.md`.
