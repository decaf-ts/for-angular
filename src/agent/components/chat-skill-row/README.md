# DcfChatSkillRowComponent

## What it is

`DcfChatSkillRowComponent` (`ngx-decaf-chat-skill-row`) renders one `skill` tool invocation as a
compact accent row ("Skill · <name>") with a keyboard-operable disclosure for the injected skill
instructions. The view model is derived only from the durable call slice (name, status, input,
output, error), so replay renders the same row. It lives in the `agent` secondary entry and is the
renderer the chat message uses for `skill` tool parts.

## Consumer API

```html
<ngx-decaf-chat-skill-row
  name="skill"
  [status]="part.status"
  [toolInput]="part.input"
  [toolOutput]="part.output"
  [error]="part.error ?? null"
  (toggleEvent)="handleToggle($event)"
/>
```

| Name | Default | Purpose |
| --- | --- | --- |
| `name` | `'skill'` | Raw tool name, used as the title fallback. |
| `status` | `'queued'` | Tool status (`queued`, `running`, `succeeded`, `failed`). |
| `toolInput` | `undefined` | Raw tool arguments; a `{ name }` object names the skill. |
| `toolOutput` | `undefined` | Raw tool result (the injected instructions). |
| `error` | `null` | Optional error text for a failed call. |
| `open` | `false` | Controlled initial expanded state. |
| `toggleEvent` | output | Emits every expanded/collapsed transition. |
| `className` | `''` | Caller classes joined to the root slot through `elementClass`. |
| `uid` | generated | Unique component instance id (`IDecafComponent`). |
| `locale` | `''` | Application locale (`IDecafComponent`). |
| `refreshing` | `false` | Whether the component is refreshing (`IDecafComponent`). |
| `enableDarkMode` | `true` | Whether the component follows the media service dark palette. |

Public members: `view` (computed `SkillRowView`), `expanded` (linked signal initialized from
`open`), `running` (computed, true in the `running` state), `statusIcon` (computed icon name),
`contentId` (stable id linking the trigger to the disclosure region) and the `setExpanded` /
`onTrigger` methods. The view model helpers live beside the component in `skill-row.model.ts` and
are exported by the entry: `resolveSkillRowView`, `resolveSkillName`, `resolveSkillInstructions`,
`resolveSkillState`, `firstLine` and the `SkillRowView`, `SkillRowInput` types.

## Behavior contracts

- The title comes from the `name` member of the call arguments; a JSON string is parsed, a
  truncated JSON string falls back to its first raw line, and a missing name falls back to the raw
  tool name.
- The derived state is `running` for `queued`/`running`, `ok` for `succeeded` and `error` for
  `failed`. The accent moves through `theme.state`: `border-l-primary-500` (running),
  `border-l-success-500` (ok), `border-l-error-500` (error) and `border-l-neutral-400` (stopped).
- The trigger is a native button: Enter/Space activation and the `aria-expanded` / `aria-controls`
  pair come from the browser. The row is expandable only when the call produced output; otherwise
  the trigger is disabled and renders no chevron and no region.
- The expanded region carries `role="region"`, the generated `contentId`, the translated
  instructions label and the serialized instructions body. Its top border turns into the error
  accent in the `error` state.
- The error summary shows only in the `error` state, uses `role="alert"` and renders the first
  physical line of the caller error (or of the output when no error is given).
- Every user-visible string is translated through `AgentTranslateFallbackPipe` with the
  `agent.chat.skill.*` keys and English fallbacks (`Skill`, `Skill instructions`, the state name).
- The dark palette class is synchronized from `NgxMediaService` and can be disabled per instance.
- Presentation lives only in `theme.ts` (palette utilities with `dark:` pairs); the stylesheet
  carries the `:host` box rule only.

## Gotchas

- Do not regress the `dcf-chat-skill-row__*` hooks (`trigger`, `label`, `separator`, `name`,
  `name--running`, `status`, `state`, `chevron`, `error`, `instructions`, `body`) or the
  `dcf-chat-skill-row--*` state hooks: the contract spec and the chat message select them.
- `skill-row.model.ts` is delivered behavior and stays byte-identical; the spec proves it, it does
  not invite edits. `resolveSkillState` never returns `stopped` today; the accent is kept for the
  declared view-state union and proven through a direct theme render.
- Two `ngx-decaf-chat-skill-row` instances never share a `contentId` (module sequence), so the
  `aria-controls` target is unique per row.
- The trigger is disabled through the native `disabled` attribute when there is no output; never
  replace it with a CSS-only class.
- `@hideOn` and form controls are not involved: the row is a pure renderer of its inputs.

## Testing

```bash
npm run test:fast -- --include='**/chat-skill-row.component.spec.ts'
```

The spec proves the view model helpers, the rendered title/state/status icon, the disabled
non-expandable trigger, the expanded region with its generated `contentId`, the `role="alert"`
error summary, the `toggleEvent` output, the initial `open` state, the running class, the
`elementClass` join, the dark palette reaction, the `IDecafComponent` signal members and a named
`expectSlotRendered` walk over the twelve theme slots and the four `state` accents.
