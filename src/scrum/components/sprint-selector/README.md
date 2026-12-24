# DcfSprintSelectorComponent (`ngx-decaf-sprint-selector`)

Controlled sprint selector rendered through the published `ngx-decaf-select`.
The host owns the sprint list and the selected id.

## Inputs

`selectedSprintId`, `disabled` and `loading` are writable `model()` signals, and `handlers`/`events` are the engine-written handler registries (backward compatible with the template binding below), so an event handler holding the instance can drive them on model routes.

| Input | Default | Contract |
| --- | --- | --- |
| `sprints` | `[]` | Host-owned sprint options (`id`, `title`). |
| `selectedSprintId` | `null` | Controlled selected id; writable model. |
| `label`, `placeholder` | translated | Empty values use `component.scrum.selector.*`. |
| `disabled`, `loading` | `false` | Writable models; either disables the select; loading also exposes status text. |
| `instanceId` | `''` | Id prefix; falls back to `uid`. |
| `className` | `''` | Caller classes appended to the root theme slot. |

`className`, `uid`, `locale`, `refreshing`, and `enableDarkMode` implement
`IDecafComponent`. `locale` and `refreshing` are models. The media service
toggles the dark palette on this component host when enabled.

## Output

`sprintSelectedEvent` emits `{ sprintId }`. The placeholder emits `null`. The host
owns the committed choice through `selectedSprintId`. The select uses
`controlled` mode and continues to display the host value after each request
until the host updates it.

## Accessibility

The select uses the visible translated label and a translated placeholder.
Loading and empty-list feedback render as a polite `status` with a per-instance
id, referenced by the control only while that status is present. The theme
control slot is on a wrapper around the select so the lib component's `className`
does not also style its label; the select keeps its own library focus-visible
outline. The wrapper slots of the sprint selector and the scrum backlog carry no fixed
`min-h-11`: the inner `ngx-decaf-select` follows the library `--dcf-control-height`.

## Do not regress

- Do not replace `ngx-decaf-select` with a native select. The select is the custom combobox
  (`role="combobox"`, options `role="option"` rendered only while the panel is open).
- Keep selection controlled and restore the select value after every request.
- Keep status ids unique and render only the applicable loading/empty message.
- Keep the visible focus ring, offset, 24px minimum target and narrow wrapping.

Spec: `sprint-selector.component.spec.ts`. Run it with the Scrum unit command in
`workdocs/ai/specs/.history/components/upstream-112026/scrum/checks.md`.
