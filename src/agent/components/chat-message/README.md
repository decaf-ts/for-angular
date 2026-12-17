# DcfChatMessageComponent

## What it is

`DcfChatMessageComponent` (`ngx-decaf-chat-message`) renders one conversation turn. It supports
role-specific layout, timestamps, streamed and pending states, attachments, action chips and typed
message parts. Text is rendered as text; tool payloads are serialized for display and are never
interpreted as markup. The module lives in the `agent` secondary entry and is the renderer the
chat surface uses for every transcript entry.

## Consumer API

```html
<ngx-decaf-chat-message
  [role]="message.role"
  [content]="message.content"
  [parts]="message.parts"
  [createdAt]="message.createdAt"
/>
```

| Name | Default | Purpose |
| --- | --- | --- |
| `role` | `assistant` | Selects role style and translated role name. |
| `content` | `''` | Plain text body when there are no structured parts. |
| `createdAt` | `null` | ISO timestamp shown in a `<time>` element. |
| `attachments`, `parts`, `actions` | `[]` | Attachments, ordered typed parts, and action labels. |
| `streaming`, `pending` | `false` | Busy state, streaming label and caret. |
| `avatar` | `default` | Shows or omits the decorative role avatar. |
| `avatarIcon`, `roleLabel` | `null` | Overrides the icon name or translated role label. |
| `sessionId` | `''` | GenUI action/provenance scope forwarded to every inline block. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | shared component defaults | Decaf component API. |

Public members: the computed values `hasParts`, `showsAttachmentList` and `avatarName`, and the
helper methods `asText`, `hasGenui`, `asAttachment`, `asTool`, `asReasoning`, `asCode`,
`hasReferences`, `isSkill`, `genuiContext`, `presentationSpec`, `trackPart` and `stringify` used by
the template.

Text, tool, attachment, reasoning and code parts render in input order. Reasoning and code blocks
delegate to their agent components. Attachments display their name, MIME type and size. Tool error
messages use `role="alert"`; expandable tool details retain native disclosure semantics and have a
visible keyboard focus indicator.

The message article sets `aria-busy` while pending or streaming. Avatar art is hidden from
assistive technology, and the body can receive projected avatar and content slots. Theme tokens are
in `theme.ts`; every presentation class is a palette utility with its `dark:` pair.

### Structured parts

- `text` parts preserve streamed text and its streaming marker.
- `attachment` parts show a compact file chip.
- `tool` parts show the tool name, translated status, errors and optional input/output JSON.
- `reasoning` parts delegate to the collapsible reasoning component.
- `code` parts delegate syntax highlighting and copy behavior to the code-block component.

When `parts` contains an attachment, the standalone `attachments` list is suppressed to avoid
duplicate files. When parts are absent, non-empty `content` is shown as a single paragraph. A
cyclic tool payload falls back to its string representation instead of throwing.

## Behavior contracts

- `theme.state` carries the article state classes: `user` (also `flex-row-reverse`), `assistant`,
  `system`, `error`, `pending` and `active` (streaming). `data-role` repeats the role for styling
  and tests.
- `theme.bodyState` carries the body bubble treatment: `user` (primary wash and border), `system`
  (dashed neutral surface), `error` (error surface and text) and `pending` (`opacity-70`). The
  role entries are complete replacements for `theme.body` selected by the role; `pending` is the
  only additive entry. `theme.rolePending` replaces `theme.role` while pending.
- `theme.toolState` carries the tool status accent (`succeeded`, `failed`, `running`); a `queued`
  call reads as `running`.
- The attachment and action chips use the `warning` palette scale (`border-warning-300
  bg-warning-50 text-warning-900` with their dark counterparts), never an `amber-*` family.
- The tool JSON surface is the permanent `bg-neutral-950 text-neutral-100` code surface; the
  streaming caret pulses through `animate-pulse` and stops under `motion-reduce`.
- The dark palette class is synchronized from `NgxMediaService` and can be disabled per instance.
- Presentation lives only in `theme.ts` (palette utilities with `dark:` pairs); the stylesheet
  carries the `:host` box rule only.

## Gotchas

- Do not regress `.dcf-chat-message__text`, `.dcf-chat-message__action-chip` and
  `.dcf-chat-message__attachment`: the agent chat consumer and its spec select them. The
  `dcf-chat-message--*`, `dcf-chat-message__*` and `dcf-chat-message__part--tool` hooks are kept
  for the same reason. When the theme slot string carries conditional classes, keep the hook in
  the same string (the state map, the tool cards).
- Never combine two surface slots on one element: Tailwind resolves conflicting utilities
  (`bg-white` vs `bg-primary-50`) by compiled order, not markup order. The role entries of
  `bodyState` therefore replace `theme.body` instead of adding to it; only `pending`
  (`opacity-70`) is additive. Same rule for `rolePending`, which replaces `theme.role`.
- Tool content is serialized with `stringify`, never rendered as HTML; a `render_ui` tool result
  with a repaired spec goes through `ngx-decaf-genui-block`, not through an inline stand-in.
- The GenUI fence seam is chosen per text part (`hasGenui`); a plain text part must keep rendering
  the `p.dcf-chat-message__text` element the spec selects.
- `themes.state.assistant` and the other hook-only entries carry no utility: they exist only as the
  stable selector contract; style through the mapped slot, never by adding rules to the hook.
- A skill tool part is delegated to `ngx-decaf-chat-skill-row` and never renders the generic tool
  card.

## Testing

```bash
npm run test:fast -- --include='**/chat-message.component.spec.ts'
```

The spec proves the 25 delivered behavior tests (role classes, avatar modes, projections, part
rendering, attachment suppression, action chips, streaming/pending busy state, GenUI seams, focus
indicators), the dark palette reaction, the `elementClass` join and a named `expectSlotRendered`
walk over the 27 theme slots and every key of the `state`, `bodyState` and `toolState` maps.
