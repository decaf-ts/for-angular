# DcfDswComposerShellComponent

## What it is

`DcfDswComposerShellComponent` (`ngx-decaf-dsw-composer-shell`) is the composer card of the DSW
harness. It wraps one `ngx-decaf-chat-composer` in a host-themed card and surrounds it with four
projection slots (accessory, dock, tools, footer) plus an optional notice and a permissions trigger.

## Consumer API

```html
<ngx-decaf-dsw-composer-shell
  [(value)]="draft"
  [running]="running"
  [showPermissions]="true"
  [permissionsActive]="permissionsOpen"
  (sendEvent)="submit($event)"
  (stopEvent)="cancel()"
  (permissionsOpenEvent)="togglePermissions()"
>
  <button dswComposerTools type="button">Attach</button>
  <span dswComposerFooter>Token budget</span>
</ngx-decaf-dsw-composer-shell>
```

Import `DswComposerSlotDirective` from `@decaf-ts/for-angular/agent` in the consumer component so the
marker directives register; without it projected elements are not detected as slots.

| Name | Default | Purpose |
| --- | --- | --- |
| `className` | `''` | Caller classes joined to the theme root slot in `elementClass`. |
| `uid` | generated `dcf-dsw-composer-shell-<id>` | Unique component instance id. |
| `locale` | `''` | Application locale (model input). |
| `refreshing` | `false` | Refreshing state (model input). |
| `enableDarkMode` | `true` | Follows the shared dark palette class through `NgxMediaService`. |
| `value` | `''` | Composer draft text. |
| `running` | `false` | Running state; adds the `--running` modifier and reaches the composer. |
| `disabled` | `false` | Disables the inner composer. |
| `placeholder` | `null` | Composer placeholder. |
| `minRows` | `1` | Minimum composer rows. |
| `maxRows` | `6` | Maximum composer rows. |
| `notice` | `''` | Literal notice text, rendered when `noticeKey` is missing. |
| `noticeKey` | `''` | i18n key of the notice; `translateFallback` falls back to `notice`. |
| `showPermissions` | `false` | Shows the permissions trigger and the tools row. |
| `permissionsActive` | `false` | Reflected twice: `aria-pressed` and the `--active` modifier. |
| `permissionsLabelKey` | `agent.dsw.composer.permissions` | i18n key of the permissions label. |
| `permissionsLabelFallback` | `Permissions` | Fallback label when the key is missing. |
| `sendEvent` | — | Emits the composer's send payload. |
| `stopEvent` | — | Emits when the composer is stopped. |
| `valueChange` | — | Emits the composer draft on every change. |
| `slashQueryEvent` | — | Emits the active slash-command query, or `null`. |
| `permissionsOpenEvent` | — | Emits when the permissions trigger is clicked. |

Computed members: `elementClass` (root slot plus `className`), `accessory`, `dock`, `tools`,
`footer` (resolved slot hosts), `hasAccessory`, `hasDock`, `hasTools`, `hasFooter`, `hasNotice`,
`showsToolsRow` (permissions shown or tools projected).

Projection markers: `dswComposerAccessory`, `dswComposerDock`, `dswComposerTools`,
`dswComposerFooter`.

## Behavior contracts

- Exactly one `ngx-decaf-chat-composer` renders, inside the card region, between the dock and the
  footer.
- `value`, `running`, `disabled`, `placeholder`, `minRows` and `maxRows` forward to the composer;
  `sendEvent`, `stopEvent`, `valueChange` and `slashQueryEvent` forward back out unchanged.
- The accessory, dock, tools and footer regions render only when an element carrying the matching
  marker attribute is projected; the shell resolves the projected hosts before `<ng-content>`
  renders.
- The notice renders while `notice` or `noticeKey` is set, with `role="status"`; the label resolves
  through `translateFallback` with the key first.
- The tools row renders when `showPermissions` is true or a tools slot is projected. The
  permissions trigger exposes `aria-pressed` and the `--active` modifier.
- `enableDarkMode` toggles the shared dark palette class through `NgxMediaService`; `false` ignores
  the media signal.

## Gotchas

- The stylesheet reads host-supplied `--dsw-*` design tokens (`--dsw-alias-*`, `--dsw-elevation-*`,
  `--dsw-radius-*`, `--dsw-focus-ring-*`) and transition tokens (`--ds-*`). No `--dsw-*`
  definition ships in this repository: the host application must provide them, or the card renders
  without its skin.
- The card remaps the inner `ngx-decaf-chat-composer` through local `--gx-*` aliases (`--gx-surface`,
  `--gx-teal-*`, `--gx-text-*`, `--gx-border-soft`, `--gx-danger-*`). They are local to this card;
  do not remove them without re-checking the inner composer skin.
- The marker slots are read through `DswComposerSlotDirective`; a consumer that projects
  `dswComposer*` elements without importing the directive gets no slot region.
- Do not move this card's presentation into `theme.ts` utility strings: the `--dsw-*` tokens are the
  host theming API of the DSW entry, and `dsw-sidebar` ships in the same shape.

## Testing

```bash
npm run test:fast -- --include='**/dsw-composer-shell.component.spec.ts'
```

The spec renders the shell for real and proves the composer forwarding, every output, the notice,
the permissions trigger, the four projection slots, the theme root slot with the `elementClass`
join and the dark palette toggle through the DOM.
