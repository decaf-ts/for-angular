# DcfDswSessionHeaderComponent

## What it is

`DcfDswSessionHeaderComponent` (`ngx-decaf-dsw-session-header`) is the session header bar of the
DSW harness. It renders the session title and optional subtitle, a gated status chip and a gated
menu button, and exposes two projection regions (leading and actions) for host content.

## Consumer API

```html
<ngx-decaf-dsw-session-header
  titleKey="agent.dsw.session.title"
  [subtitle]="'3 messages'"
  status="running"
  [showMenu]="true"
  (menuEvent)="openSessionMenu()"
>
  <span dswSessionHeaderLeading>Session icon</span>
  <span dswSessionHeaderActions>Share</span>
</ngx-decaf-dsw-session-header>
```

| Name | Default | Purpose |
| --- | --- | --- |
| `className` | `''` | Caller classes joined to the theme root slot in `elementClass`. |
| `uid` | generated `dcf-dsw-session-header-<id>` | Unique component instance id. |
| `locale` | `''` | Application locale (model input). |
| `refreshing` | `false` | Refreshing state (model input). |
| `enableDarkMode` | `true` | Follows the shared dark palette class through `NgxMediaService`. |
| `title` | `''` | Explicit title; used when `titleKey` does not resolve. |
| `titleKey` | `''` | i18n key of the title. |
| `titleFallback` | `'Session'` | Last resort title when neither the key nor `title` resolves. |
| `subtitle` | `''` | Optional subtitle; rendered only when non-empty. |
| `status` | `'idle'` | `DswSessionStatus` = `idle` / `running` / `done` / `error`. |
| `showStatus` | `true` | Shows the status chip. |
| `showMenu` | `false` | Shows the menu button. |
| `menuLabelKey` | `agent.dsw.session.menu` | i18n key of the menu accessible name. |
| `menuLabelFallback` | `'Session actions'` | Fallback menu label. |
| `menuEvent` | — | Emits when the menu button is clicked. |

Computed members: `statusLabelKey` (`agent.dsw.session.status.<status>`) and
`statusLabelFallback` (`Idle` / `Running` / `Done` / `Error`).

Projection markers: `dswSessionHeaderLeading`, `dswSessionHeaderActions`.

## Behavior contracts

- The title resolves through the key plus fallback pair: `titleKey` through
  `AgentTranslateFallbackPipe`, falling back to the explicit `title` and then `titleFallback`.
- The subtitle renders only when a non-empty `subtitle` is supplied.
- The status chip renders while `showStatus` is true, carries `role="status"`, and adds a
  `--running`, `--done` or `--error` modifier for those states; `idle` carries no modifier class.
- The chip label resolves through `statusLabelKey` with `statusLabelFallback` as the fallback.
- The menu button renders while `showMenu` is true, exposes the translated accessible name through
  `aria-label` and `title`, and emits `menuEvent` on click.
- `enableDarkMode` toggles the shared dark palette class through `NgxMediaService`; `false` ignores
  the media signal.

## Gotchas

- Status text is never a literal: `statusLabelKey` plus `statusLabelFallback` are the only source,
  so adding a status member requires a fallback branch and a translated key.
- The stylesheet reads host-supplied `--dsw-*` design tokens (`--dsw-alias-*`,
  `--dsw-focus-ring-*`, `--dsw-radius-*`). No `--dsw-*` definition ships in this repository: the
  host application must provide them or the header renders without its skin.
- Projection regions render always, but their content only appears when the marker attributes are
  present on projected elements.

## Testing

```bash
npm run test:fast -- --include='**/dsw-session-header.component.spec.ts'
```

The spec renders the header for real and proves the title precedence, subtitle gating, every status
state, the menu contract, both projection regions, the theme root slot with the `elementClass`
join and the dark palette toggle through the DOM.
