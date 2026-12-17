# GenuiFenceComponent (`ngx-decaf-genui-fence`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The assistant-message renderer of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`).
It splits a message's `text` through `splitGenuiFences` into plain text and GenUI segments, renders
inline specs through `GenuiBlockComponent`, and publishes `panel: true` specs once per session to
`GenuiPanelService` instead of rendering them inline. The component takes its class hooks from
`genuiFenceTheme` (`theme.ts`), implements `IDecafComponent`, carries `@Dynamic()` and follows the
media service's dark palette; its stylesheet compiles the entry's `_genui-palette.scss` dark mixin.

## Consumer API

```html
<ngx-decaf-genui-fence
  [text]="message.content"      <!-- required string -->
  [context]="context"           <!-- GenuiRenderContext; default EMPTY_GENUI_CONTEXT -->
  (action)="onAction($event)"   <!-- GenuiActionRequest -->
  (openLink)="onLink($event)"   <!-- GenuiOpenLinkEvent -->
/>
```

| Member | Default | Contract |
| --- | --- | --- |
| `text` | - | Required input; the assistant message containing zero or more `dsh-ui` fences. |
| `context` | `EMPTY_GENUI_CONTEXT` | Input; block identity applied to every inline segment and to the panel session. |
| `action` | - | Output; re-emits every action fired by an inline block. |
| `openLink` | - | Output; re-emits every validated link request from an inline block. |
| `panelHint` | Localized | `block.panelFallback` text shown for a panel-routed fence. |
| `segments` | Computed | `splitGenuiFences(text())` result driving the template branches. |
| `uid` | Generated | `dcf-genui-fence-<random>` `IDecafComponent` instance id. |
| `className` | `''` | Caller classes appended to the root slot. |
| `elementClass` | Computed | Root slot plus caller classes, bound on the wrapper. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

## Splitting and panel contract (do not weaken)

- A plain text segment is trimmed before rendering; empty segments are skipped and a non-GenUI
  fence stays text.
- A `panel: true` spec is **published, never rendered inline**: it reaches
  `GenuiPanelService.publish(context.sessionId, spec)` exactly once per
  `${sessionId}:${append|replace}:${JSON.stringify(spec)}` fingerprint. The hint span shows
  `panelHint` in its place.
- An unresolved GenUI spec renders a `<pre>` holding the raw fence body instead of crashing.
- Any other resolved spec renders `<ngx-decaf-genui-block>` and both of its outputs are re-emitted
  upward.
- The whole message is wrapped in one root `div` so `elementClass()` has a hook; the rendered text,
  segment order and branches are unchanged.

## Class hook contract (do not regress)

| Hook | Element |
| --- | --- |
| `genui-fence` | Root wrapper, joined with `className` (additive hook). |
| `genui-fence__text` | Plain text segment. |
| `genui-fence__panel` | Panel-routed hint. |
| `genui-fence__fallback` | Unresolved-spec `<pre>`. |

The hooks are the published selector contract: the fence story play functions query them verbatim.
`:host` keeps `display: block`; the root `div` carries `white-space: pre-wrap` once for every text
segment. The panel hint is its own quiet line at the entry's small-body size, matching the block's
panel hint; the fallback block takes the theme's `--dcf-radius-sm` step like the other gen-ui inner
surfaces.

## Gotchas

- **Panel specs are published, never rendered inline.** Do not add a block for them; the panel dock
  owns that content.
- **The root hook is additive.** The three `genui-fence__*` hooks exist byte for byte; `genui-fence`
  arrived with the contract wrapper and is bound through `elementClass()`.
- **Colors live in the stylesheet, not in `theme.ts`.** The slots are class names; the `.scss`
  resolves colors, radii and the mono family through `--dsl-g-*` → `--decaf-*` and compiles
  `_genui-palette.scss`. A literal hex is a palette violation.
- **The dark palette comes from the media service.** The `IDecafComponent` effect toggles
  `dcf-palette-dark` on the host; `:host-context(.dcf-palette-dark)` reacts to it.
- **A non-GenUI fence stays text.** Only a `dsh-ui` fence is parsed; everything else is prose.

## Spec

```bash
npm run test:fast -- --include='**/genui-fence*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-fence.component.spec.ts` proves the seven splitting behaviors, the four theme slots through
the DOM, the `IDecafComponent` surface and uid default, the caller-class merge, the dark palette
reaction and the engine registration. `genui-palette.spec.ts` proves this component's compiled
stylesheet defines all 12 dark `--decaf-*` tokens under `.dcf-palette-dark` and none outside it.
