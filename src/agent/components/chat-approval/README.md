# DcfChatApprovalComponent

`ngx-decaf-chat-approval` presents a suspended tool call and lets the caller
approve or reject it. The component emits transport decisions; the host owns
resuming, rejecting and updating the run.

## Consumer API

Import `DcfChatApprovalComponent` from `@decaf-ts/for-angular/agent`.

| Member | Kind | Purpose |
| --- | --- | --- |
| `runId` | input signal | Run identifier included in either emitted decision. |
| `toolName` | input signal | Optional requesting tool name. |
| `payload` | input signal | Payload displayed to the approver and used as the default resume data. |
| `resumeData` | input signal | Optional approval payload override; `undefined` means use `payload`. |
| `rejectReason` | input signal | Optional denial reason. |
| `status` | input signal | `pending`, `approved` or `rejected`. |
| `disabled` | input signal | Disables both actions without changing status. |
| `approveEvent` | output | Emits `{type: 'resume', runId, resumeData}` while pending and enabled. |
| `rejectEvent` | output | Emits `{type: 'deny', runId}` and includes `reason` only when non-empty. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | component contract signals | Shared Decaf values. |

## Rendering contract

- The component keeps `data-tool-call-suspended="true"` and exposes status via
  `data-status`.
- Payload output is pretty JSON in a labelled, keyboard-scrollable `pre`.
  Missing payload uses `ngx-decaf-empty-state`.
- Actions use `ngx-decaf-button` with translated accessible names. Buttons are
  disabled after a decision and when the caller disables the prompt.
- All default title, status, payload, action and group labels use
  `component.agent.chat_approval.*` catalog keys.
- `NgxMediaService` synchronizes the dark palette unless disabled. Theme
  utilities live in `theme.ts`; the stylesheet has no active declarations.

## Do not regress

- Keep decision outputs unchanged and emit only while pending and enabled.
- `resumeData: undefined` falls back to `payload`; explicit `null` does not.
- Omit an empty rejection reason from the denial object.
- Keep headings in descending order and preserve the labelled scrollable JSON.
- Keep the empty payload state and action controls on root library components.

## Verification

`chat-approval.component.spec.ts` covers all upstream decision and rendering
cases plus theme slots, accessibility, controls and dark-palette behavior. Run
the agent family include command in the family checks file.
