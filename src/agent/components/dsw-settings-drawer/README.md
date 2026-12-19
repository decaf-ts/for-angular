# DcfDswSettingsDrawerComponent

## What it is

`DcfDswSettingsDrawerComponent` (`ngx-decaf-dsw-settings-drawer`) is the settings drawer of the DSW
harness. When opened it renders a modal `aside` dialog with a title, a close button, one
`ngx-decaf-renderer` per supplied model, an empty state and a projected body region. The `drawer`
variant adds a clickable scrim; the `panel` variant renders the dialog in place without a scrim.

## Consumer API

```html
<ngx-decaf-dsw-settings-drawer
  [open]="settingsOpen"
  [models]="[SettingsModel, 'AgentLimitsModel']"
  variant="panel"
  (openChange)="settingsOpen = $event"
  (dismissEvent)="onDismiss()"
>
  <p>Extra settings content</p>
</ngx-decaf-dsw-settings-drawer>
```

| Name | Default | Purpose |
| --- | --- | --- |
| `className` | `''` | Caller classes joined to the theme root slot in `elementClass`. |
| `uid` | generated `dcf-dsw-settings-drawer-<id>` | Unique component instance id. |
| `locale` | `''` | Application locale (model input). |
| `refreshing` | `false` | Refreshing state (model input). |
| `enableDarkMode` | `true` | Follows the shared dark palette class through `NgxMediaService`. |
| `open` | `false` | Whether the drawer is rendered; nothing renders while false. |
| `models` | `[]` | `DswSettingsModel[]` = `string \| Model \| Type<Model>`. |
| `variant` | `'drawer'` | `drawer` (scrim plus dialog) or `panel` (inline dialog). |
| `titleKey` | `agent.dsw.settings.title` | i18n key of the title and dialog accessible name. |
| `titleFallback` | `'Settings'` | Fallback title. |
| `emptyKey` | `agent.dsw.settings.empty` | i18n key of the empty state. |
| `emptyFallback` | `'No settings available'` | Fallback empty state. |
| `closeLabelKey` | `agent.dsw.settings.close` | i18n key of the close button name. |
| `closeLabelFallback` | `'Close settings'` | Fallback close label. |
| `openChange` | — | Emits `false` when the drawer closes. |
| `dismissEvent` | — | Emits when the drawer is dismissed (close button, Escape or scrim). |

Methods: `closeDrawer()` emits `openChange(false)` plus `dismissEvent`; `onDocumentKeydown(event)` owns
the Escape handling. Computed members: `renderables` (models normalized for the renderer) and
`hasModels`.

The body region projects arbitrary content after the rendered cards.

## Behavior contracts

- Nothing renders while `open` is false; the dialog, scrim and cards appear only when opened.
- The dialog is an `aside` with `role="dialog"`, `aria-modal="true"` and the translated title as its
  accessible name.
- The close button receives focus when the drawer opens.
- `Escape` closes the drawer through a `document` keydown listener; the scrim click closes the
  `drawer` variant.
- Each model renders in its own card through `ngx-decaf-renderer`; an empty `models` list renders
  the translated empty state with `role="status"`.
- `elementClass` joins the theme root slot with `className`; the `panel` variant adds its modifier.
- `enableDarkMode` toggles the shared dark palette class through `NgxMediaService`; `false` ignores
  the media signal.

## Gotchas

- The `document` keydown listener only acts while `open` is true, so a closed drawer never consumes
  Escape for the host page.
- A model class is instantiated with `{}` for the renderer; when the constructor throws, the drawer
  falls back to the class name string. Do not change that fallback: a model that requires
  constructor arguments would otherwise fail to render.
- The stylesheet reads host-supplied `--dsw-*` design tokens (`--dsw-alias-*`,
  `--dsw-elevation-*`, `--dsw-radius-*`, `--dsw-focus-ring-*`) and the `--ds-*` motion tokens. No
  `--dsw-*` definition ships in this repository: the host application must provide them or the
  drawer renders without its skin.
- The drawer is not a focus trap: only the initial focus move is provided.

## Testing

```bash
npm run test:fast -- --include='**/dsw-settings-drawer.component.spec.ts'
```

The spec renders the drawer for real and proves the closed state, the dialog semantics, the title
fallback, per-model rendering, the empty state, both close paths, the focus move, both variants,
the theme root slot with the `elementClass` join and the dark palette toggle through the DOM.
