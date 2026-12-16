# GenuiActionProvenanceComponent (`ngx-decaf-genui-action-provenance`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The action-provenance renderer of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`).
It reads `GenuiActionService.provenance`, the audit record of the last relayed GenUI action
(name, sanitized payload, block/spec ids, status, timestamp, optional error), and renders a compact
`role="status"` line with the localized action-name label, the action name, the localized status
inside a library `ngx-decaf-badge` and a `<details>` payload view. The payload summary is truncated
to 157 characters plus `…` above 160 characters, and an unserializable payload falls back to the
localized `block.noPayload` text. Nothing renders before the first action. The component takes its
class hooks from `genuiActionProvenanceTheme` (`theme.ts`), implements `IDecafComponent`, carries
`@Dynamic()` and follows the media service's dark palette; its stylesheet compiles the entry's
`_genui-palette.scss` dark mixin, and the status fill (and its dark counterpart) comes from the
badge theme through `badgeColor()`: `sent` → `success`, `pending` → `warning`, `failed` → `error`.

## Consumer API

```html
<ngx-decaf-genui-action-provenance></ngx-decaf-genui-action-provenance>
```

The component takes no data input: it is driven entirely by the shared `GenuiActionService`. The
`IDecafComponent` members are available for styling and registry consumers.

| Member | Default | Contract |
| --- | --- | --- |
| `provenance` | `null` | Public signal read from `GenuiActionService`; nothing renders while null. |
| `summary` | Computed | `JSON.stringify(payload)` truncated to `slice(0, 157)` plus `…` above 160 characters; `''` on a throw. |
| `statusLabel` | Computed | Localized `provenance.pending` / `provenance.failed` / `provenance.sent`. |
| `badgeColor` | Computed | `ngx-decaf-badge` color for the status: `sent` → `success`, `pending` → `warning`, `failed` → `error`. |
| `details` | Computed | `JSON.stringify(payload, null, 2)`; `''` on a throw. |
| `title` | - | Localized `provenance.title`, used as the root `aria-label`. |
| `actionLabel` | - | Localized `block.actionName` label. |
| `payloadLabel` | - | Localized `block.payload` details summary. |
| `emptyLabel` | - | Localized `block.noPayload` fallback. |
| `uid` | Generated | `IDecafComponent` instance id, `dcf-genui-action-provenance-<generated>`. |
| `className` | `''` | Caller classes appended to the root slot. |
| `elementClass` | Computed | Root slot plus caller classes. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

## Behavior contracts (do not regress)

- The component renders NOTHING while `provenance()` is null; it is not an empty-state placeholder.
- `pending`, `failed` and `sent` map to their localized labels and the root `data-status` state.
- `details()` gates the `<pre>` JSON; when it is `''` (unserializable payload) the localized
  `block.noPayload` span renders instead.
- The `summary()` code renders only when the truncated summary is non-empty.
- The action name is rendered inside a `<code>`; the `role="status"` root carries the localized
  title as its `aria-label`; the truncated summary is `aria-hidden`.
- The status label renders through `ngx-decaf-badge` (`fill="light"`, `size="small"`); the status
  colour is the badge's, never a stylesheet rule.
- The `<summary>` element inside `<details>` stays unclassed (no theme hook).

## Class and data hook contract (do not regress)

| Hook | Element |
| --- | --- |
| `genui-provenance` | Status root, joined with `className`. |
| `genui-provenance__dot` | Status badge host (the library `ngx-decaf-badge`); the hook name is kept from the dot era. |
| `genui-provenance__label` | Localized action-name label. |
| `genui-provenance__name` | Action name code. |
| `genui-provenance__status` | Localized status label. |
| `genui-provenance__details` | Payload `<details>` block. |
| `genui-provenance__json` | Pretty-printed payload `<pre>`. |
| `genui-provenance__empty` | Localized empty-payload fallback. |
| `genui-provenance__summary` | Truncated payload summary code. |

The hooks are the published selector contract: the component spec, the block spec and the story
`play` functions query them verbatim.

## Gotchas

- **Never rename the published class hooks.** They are the `theme.ts` slot values and the specs and
  stories select on `genui-provenance*`.
- **The status colour is the badge's.** `badgeColor()` feeds `ngx-decaf-badge`; do not repaint the
  status through a stylesheet rule or add a status colour token to `_genui-palette.scss`, and do not
  introduce an off-palette hex. The rest of the surface resolves `--dsl-g-*` → `--dsw-alias-*` →
  `--decaf-*` tokens.
- **Do not add a class to the details `<summary>`.** The element is deliberately unclassed; the
  parent `<details>` hook is the stable selector.
- **The dark palette comes from the media service.** The `IDecafComponent` effect toggles
  `dcf-palette-dark` on the host; the stylesheet's palette mixin reacts to it.
- **No `ChangeDetectionStrategy` here.** The component is an existing one and the port policy keeps
  its change detection as delivered.

## Spec

```bash
npm run test:fast -- --include='**/genui-action-provenance*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-action-provenance.component.spec.ts` proves the null state, the three status labels and
`data-status` values, the name/label/pretty details, the 157-plus-`…` truncation, the circular
payload fallback, the Portuguese locale, every theme slot through the DOM, the `IDecafComponent`
surface, the dark palette reaction and the engine registration. `genui-palette.spec.ts` proves this
component's compiled stylesheet defines all 12 dark `--decaf-*` tokens under `.dcf-palette-dark`
and none outside it.
