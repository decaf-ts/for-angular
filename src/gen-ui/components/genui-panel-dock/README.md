# GenuiPanelDockComponent (`ngx-decaf-genui-panel-dock`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The session panel dock of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`). A fence
whose spec carries `panel: true` publishes that spec to `GenuiPanelService` instead of rendering it
inline; the dock reads the published spec for its `context.sessionId` and renders it through
`GenuiBlockComponent`, with a header (badge, title, close button) and a localized empty state. The
component takes its class hooks from `genuiPanelDockTheme` (`theme.ts`), implements
`IDecafComponent`, carries `@Dynamic()` and follows the media service's dark palette; its
stylesheet compiles the entry's `_genui-palette.scss` dark mixin.

## Consumer API

```html
<ngx-decaf-genui-panel-dock
  [context]="context"           <!-- GenuiRenderContext; default EMPTY_GENUI_CONTEXT -->
  (action)="onAction($event)"   <!-- GenuiActionRequest -->
  (openLink)="onLink($event)"   <!-- GenuiOpenLinkEvent -->
  (closed)="hidePanel()"        <!-- void -->
/>
```

| Member | Default | Contract |
| --- | --- | --- |
| `context` | `EMPTY_GENUI_CONTEXT` | Input; session whose published panel spec is displayed. |
| `action` | - | Output; re-emits every action fired by the docked block. |
| `openLink` | - | Output; re-emits every validated link request from the docked block. |
| `closed` | - | Output; emitted after `close()` clears the session panel. |
| `title` | Localized | `panel.title` heading used when the published spec has no title. |
| `emptyText` | Localized | `panel.empty` text shown when the session has no panel. |
| `closeLabel` | Localized | `panel.close` accessible name of the close button. |
| `badge` | Localized | `panel.badge` text of the header badge. |
| `spec` | Computed | `panels.forSession(context().sessionId)`; drives the render branches. |
| `close()` | - | Clears `panels.clear(context().sessionId)` then emits `closed`. |
| `uid` | Generated | `dcf-genui-panel-dock-<random>` `IDecafComponent` instance id. |
| `className` | `''` | Caller classes appended to the root slot. |
| `elementClass` | Computed | Root slot plus caller classes, bound on the root `aside`. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

## Behavior contract (do not weaken)

- **Published vs empty:** a published panel renders `<ngx-decaf-genui-block>` inside the body and
  re-emits both of its outputs upward. With no published panel the body renders the localized
  `emptyText` paragraph instead, never an error.
- **Title fallback:** the heading renders `spec()?.title ?? title`, so a spec without a title shows
  the localized `panel.title`.
- **Close:** clicking the `type="button"` close button calls `close()`, which clears the session
  panel in `GenuiPanelService` and then emits `closed` exactly once. The dock persists nothing.
- **Reactivity:** `spec` is a `computed` over the service signal, so a publish from a fence in any
  order re-renders the dock without a manual refresh.
- **i18n:** every visible label resolves through `panel.title`, `panel.empty`, `panel.close` and
  `panel.badge`; no raw string and no new key is added here.

## Class hook contract (do not regress)

| Slot | Hook | Element |
| --- | --- | --- |
| `root` | `genui-panel` | Root `aside`, joined with `className`. |
| `header` | `genui-panel__header` | Header row. |
| `badge` | `genui-panel__badge` | Panel badge, rendered by the library `ngx-decaf-badge` (the hook sits on its host). |
| `title` | `genui-panel__title` | Title heading. |
| `close` | `genui-panel__close` | Close button. |
| `body` | `genui-panel__body` | Body container around the block or empty state. |
| `empty` | `genui-panel__empty` | Localized empty paragraph. |

The hooks are the published selector contract: the component spec, the entry wiring spec and the
story `play` functions query them verbatim. Colors are not in `theme.ts`; the stylesheet resolves
them through `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*`. The badge and the close
button are library components (`ngx-decaf-badge`, `ngx-decaf-button`) and take their look from the
library theme.

## Dark palette

The stylesheet starts with `@use "../genui-palette";` and compiles
`@include genui-palette.dark-palette;`, so the published package carries the dark `--decaf-*`
vocabulary with no extra consumer `styles` entry. The `IDecafComponent` effect toggles
`dcf-palette-dark` on the host from `NgxMediaService.isDarkModeSignal()` inside `untracked`, and
`enableDarkMode` can opt a surface out.

## Gotchas

- **The root hook is `genui-panel`, not `genui-panel-dock`.** It is the selector the wiring spec and
  the stories query; renaming it breaks them.
- **The dock reads the service signal through a computed.** A published panel renders reactively;
  do not snapshot the spec in a field or the panel goes stale.
- **`close()` clears the session panel, it does not hide the dock.** After a close the dock stays
  mounted and renders the empty state until the host hides it; emitting `closed` is how a host
  decides to unmount.
- **A stale `context.sessionId` finds no panel.** That renders the localized empty state, never an
  error; `close()` on an empty session still emits `closed`.
- **Colors live in the stylesheet, not in `theme.ts`.** A literal hex is a palette violation and the
  palette contract spec will fail.

## Spec

```bash
npm run test:fast -- --include='**/genui-panel-dock*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-panel-dock.component.spec.ts` proves the empty and published states, the title fallback, the
close clearing and emission, every theme slot through the DOM, the `IDecafComponent` surface and uid
default, the caller-class merge, the media-signal dark toggle, the engine registration and the
Portuguese labels. The dedicated story set under `src/stories/gen-ui/` pins the meta, args, exports
and plays; `genui-palette.spec.ts` proves this component's compiled stylesheet defines all 12 dark
`--decaf-*` tokens under `.dcf-palette-dark` and none outside it.
