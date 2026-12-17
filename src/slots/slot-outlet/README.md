# SlotOutletComponent (`ngx-decaf-slot-outlet`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

A pure outlet for the reusable slot registry. It renders the active entries of one slot key and
shows the projected fallback content only while the slot has no entry. The outlet paints nothing of
its own: the host is `display: contents`, the only authored element is the fallback wrapper, and
registered entries come from the `SlotRegistry` ledger, not from the outlet. Every visual class
comes from [`theme.ts`](./theme.ts) (`slotOutletTheme`, one `root` slot) and the host palette
follows `NgxMediaService` (`dcf-palette-dark`).

## Consumer API

Lives in the secondary entry point `@decaf-ts/for-angular/slots`; standalone import.

```ts
import { SlotOutletComponent } from '@decaf-ts/for-angular/slots';
```

```html
<ngx-decaf-slot-outlet
  name="chat.composer.toolbar"     <!-- required slot key -->
  theme="dark"                     <!-- optional theme token stamped on each entry -->
  scope="host"                     <!-- optional scope override; defaults to the entry scope -->
>
  <span>No extension registered</span>  <!-- projected fallback -->
</ngx-decaf-slot-outlet>
```

Contract members (`IDecafComponent`): `className` (caller classes joined to the root slot), `uid`
(`dcf-slot-outlet-<random>`), `locale`, `refreshing`, `enableDarkMode` (default `true`) and
`elementClass`. Registration through the decaf dynamic registry comes from `@Dynamic()`. The
outlet keeps `ChangeDetectionStrategy.OnPush`.

## Behavior contracts

- **Subscription**: the outlet subscribes to the `SlotRegistry` ledger of `name` and re-subscribes
  when `name` changes; mutations of the previous slot no longer render.
- **Render**: `render()` clears the container, reads `registry.entriesOfSlot(name())`, updates the
  fallback visibility and mounts every deduped winner. `theme`/`scope` changes re-render the
  mounted entries.
- **Mount**: every entry component is created through the `ViewContainerRef`, stamped with
  `data-decaf-slot-scope`/`data-decaf-slot-theme` from `slotThemeAttributes`, and receives each
  `entry.data` key only when the component declares it as an input; an unknown key is skipped.
- **Change detection**: each mounted entry runs its own `detectChanges()`; the outlet marks itself
  for check after a render.
- **Teardown**: `ngOnDestroy` unsubscribes from the ledger and clears the container, so a mutation
  after destroy never reaches a destroyed view.
- **Fallback**: projected content is visible only while the slot has no active entry.

## DOM and selector contract

- Host: `ngx-decaf-slot-outlet`, `display: contents` (the outlet adds no box to the layout).
- Fallback wrapper: `[data-slot-outlet]` with `[class]="elementClass()"` and
  `[hidden]="hasEntries"`; it wraps `<ng-content>` and hides itself as soon as an entry mounts.
- Hook class kept for existing selectors: `dcf-slot-outlet`, which rides inside the root theme slot;
  new code selects by `[data-slot-outlet]` or the tag.
- Mounted entries: the entry component's own host element, carrying the stamped
  `data-decaf-slot-scope` and `data-decaf-slot-theme` isolation attributes.
- No project-authored static id exists on the outlet; it is repeatable by design.

## Gotchas

- **`classes` versus `theme`**: the theme class map is exposed as `protected readonly classes`
  because `theme` is already the public theme-token input. Do not rename the input to free the
  member name; that would break the shipped API.
- **`display: contents` host**: the outlet has no box, so host-level styles, margins or sizing on
  `ngx-decaf-slot-outlet` do not lay out; style the registered entries or the surrounding layout.
- Do not add markup, text or a skin: the outlet is a composition surface, and the only authored
  element is the fallback wrapper.
- Do not replace `slotThemeAttributes` with hand-written attributes; two entries are isolated
  exactly when their normalized scope/theme tokens differ.
- The `data` forwarding is guarded by the component's declared inputs; removing the guard makes
  `setInput` throw on undeclared keys (the spec covers it).
- Do not remove `ChangeDetectionStrategy.OnPush` (program policy 2026-12-16) and keep the
  stylesheet at the `:host` block plus the `.dcf-slot-outlet[hidden]` guard.

## Testing

```bash
npm run test:fast -- --include='**/slot-outlet.component.spec.ts'
```

The spec uses the real `SlotRegistry` through the `SLOT_REGISTRY` token and proves the fallback
visibility, the registered entry mount, the per-input `data` forwarding, the scope/theme stamping
and overrides, the registry-mutation render, the re-subscription on `name` change, the teardown,
the root theme slot, the `IDecafComponent` surface and the dark on/off reaction.
