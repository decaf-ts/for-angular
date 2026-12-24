# DcfDswSidebarComponent

## What it is

`DcfDswSidebarComponent` (`ngx-decaf-dsw-sidebar`) is the sidebar shell of the DSW harness. It
renders the brand area, a new-session action, a sessions region, a plugin-status list and footer
projection slots, and exposes a gated collapse toggle.

## Consumer API

```html
<ngx-decaf-dsw-sidebar
  [collapsed]="collapsed"
  [collapsible]="true"
  [plugins]="plugins"
  (collapseChangeEvent)="collapsed = $event"
  (newSessionEvent)="startSession()"
  (pluginOpenEvent)="openPlugin($event)"
>
  <span dswSidebarBrand>DSW</span>
  <div dswSidebarSessions>Sessions</div>
  <span dswSidebarFooter>Build 1.0</span>
</ngx-decaf-dsw-sidebar>
```

| Name | Default | Purpose |
| --- | --- | --- |
| `className` | `''` | Caller classes joined to the root slot in `elementClass`. |
| `uid` | generated `dcf-dsw-sidebar-<id>` | Unique component instance id. |
| `locale` | `''` | Application locale (model input). |
| `refreshing` | `false` | Refreshing state (model input). |
| `enableDarkMode` | `true` | Follows the shared dark palette class through `NgxMediaService`. |
| `collapsed` | `false` | Controlled collapsed state; reflects a `--collapsed` modifier and the toggle icon. |
| `collapsible` | `true` | Shows the collapse toggle when true. |
| `title` | `''` | Explicit title fallback used when no `titleKey` resolves. |
| `titleKey` | `''` | i18n key of the brand title. |
| `titleFallback` | `'Harness'` | Last resort brand title. |
| `newSessionLabelKey` | `agent.dsw.sidebar.newSession` | i18n key of the new-session label. |
| `newSessionLabelFallback` | `'New session'` | Fallback new-session label. |
| `newSessionDisabled` | `false` | Disables the new-session action. |
| `plugins` | `[]` | Plugin status entries (`id`, `label`, `state`, optional `detail`). |
| `showPluginStatus` | `true` | Shows the plugin-status region. |
| `ariaLabelKey` | `''` | i18n key of the navigation accessible name. |
| `ariaLabelFallback` | `'Sidebar'` | Fallback navigation accessible name. |
| `sessionsLabelKey` | `agent.dsw.sidebar.sessions` | i18n key of the sessions region name. |
| `sessionsLabelFallback` | `'Sessions'` | Fallback sessions region name. |
| `pluginsLabelKey` | `agent.dsw.sidebar.plugins` | i18n key of the plugin list name. |
| `pluginsLabelFallback` | `'Plugin status'` | Fallback plugin list name. |
| `collapseLabelKey` | `agent.dsw.sidebar.collapse` | i18n key of the collapse label. |
| `collapseLabelFallback` | `'Collapse sidebar'` | Fallback collapse label. |
| `expandLabelKey` | `agent.dsw.sidebar.expand` | i18n key of the expand label. |
| `expandLabelFallback` | `'Expand sidebar'` | Fallback expand label. |
| `newSessionEvent` | — | Emits when the new-session action is clicked. |
| `pluginOpenEvent` | — | Emits the clicked `DswSidebarPluginStatus`. |
| `collapseChangeEvent` | — | Emits the requested inverted `collapsed` value. |

Methods: `toggleCollapsed()` emits `collapseChangeEvent(!collapsed)` unless `collapsible` is false;
`pluginStateKey(state)` and `pluginStateFallback(state)` resolve plugin state labels.

Projection markers: `dswSidebarBrand`, `dswSidebarSessions`, `dswSidebarFooter`.

## Behavior contracts

- `collapsed` is controlled: toggling emits `collapseChangeEvent` with the inverted value and does
  not mutate the input. The toggle exposes `aria-expanded` and `aria-controls` pointing at the
  sessions region id.
- The toggle label switches between `collapseLabelKey`/`expandLabelKey` from the `collapsed` state.
- Plugin rows render one translated state label (`active`, `inactive`, `error`) and emit the entry
  through `pluginOpenEvent`; the list hides when `showPluginStatus` is false.
- `enableDarkMode` toggles the shared dark palette class through `NgxMediaService`; `false` ignores
  the media signal.

## Accessibility

The root is a `nav` with a translated `aria-label`; the sessions block is a named `region`, the
plugin list is a translated list, and every button carries a translated accessible name. The toggle
forwards `aria-expanded` and `aria-controls`, and the plugin button name includes the plugin label
and state.

## Gotchas

- The stylesheet reads host-supplied `--dsw-*` tokens (`--dsw-alias-*`, `--dsw-sidebar-width`,
  `--dsw-sidebar-rail-width`). No `--dsw-*` definition ships in this repository: the host
  application must provide them or the sidebar renders without its skin.
- Projection regions render always, but their content only appears when the marker attributes are
  present on projected elements.

## Testing

```bash
npm run test:fast -- --include='**/dsw-sidebar.component.spec.ts'
```

The spec proves the title resolution, collapse toggle state and emissions, new-session gating,
plugin rows and events, the three projection slots, the accessible names and the dark palette
toggle.

`src/agent/components/dsw-sidebar/dsw-sidebar.stories.ts` covers the default, collapsed, plugin
status and projection-slot stories.
