# DcfChatWorkflowStatusComponent

`ngx-decaf-chat-workflow-status` renders a workflow run's ordered steps, their
status, optional output and failure text. It is read-only; the caller owns run
state and updates the supplied list.

## Consumer API

Import `DcfChatWorkflowStatusComponent` from `@decaf-ts/for-angular/agent`.

| Member | Kind | Purpose |
| --- | --- | --- |
| `steps` | input signal | Ordered `AgentChatWorkflowStep` rows. |
| `title` | input signal | Optional region and heading label override. |
| `className` | input signal | Classes appended to the root theme slot. |
| `uid`, `locale`, `refreshing`, `enableDarkMode` | component contract signals | Shared Decaf values. |
| `elementClass` | computed signal | Root theme classes plus caller classes. |

## Rendering contract

- The root preserves `data-workflow="true"`. Each ordered item has
  `data-workflow-step="true"` and its normalized `data-status`.
- The heading includes a count of supplied steps. An empty list renders the
  `ngx-decaf-empty-state` library component.
- Running and waiting steps use `ngx-decaf-spinner`; settled steps use
  `ngx-decaf-icon`.
- Output details render for every value except `undefined`; `null` is shown as
  JSON `null`. Errors render as alerts.
- Default title, empty message, status labels and output label use
  `component.agent.chat_workflow_status.*` translations.
- `NgxMediaService` synchronizes dark palette state unless disabled. Theme
  utilities are declared in `theme.ts`; SCSS is intentionally empty.

## Do not regress

- Preserve the supplied step order and track rows by their stable `id`.
- Keep the `undefined` versus `null` output distinction.
- Keep every status label, icon/spinner and tone in the status map.
- Keep the empty result on the library empty-state component.
- Preserve caller title and step error text verbatim.

## Verification

`chat-workflow-status.component.spec.ts` covers upstream list, status, error,
output and title behavior plus theme, accessibility and palette contracts. Run
the agent family include command in the family checks file.
