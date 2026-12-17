# DcfChatReferenceTextComponent

## What it is

`DcfChatReferenceTextComponent` (`ngx-decaf-chat-reference-text`) renders user-authored text with
inline file, folder and skill references: `@relative/path` becomes a file chip, `@folder/` a folder
chip and `/skill` a skill chip, while the surrounding prose stays as plain text runs. The module
lives in the `agent` secondary entry and is the renderer used by the chat message for user text.

## Consumer API

```html
<ngx-decaf-chat-reference-text [text]="text.text" />
```

| Name | Default | Purpose |
| --- | --- | --- |
| `text` | `''` | User-authored text to split into text runs and reference chips. |
| `className` | `''` | Caller classes joined to the root slot through `elementClass`. |
| `uid` | generated | Unique component instance id (`IDecafComponent`). |
| `locale` | `''` | Application locale (`IDecafComponent`). |
| `refreshing` | `false` | Whether the component is refreshing (`IDecafComponent`). |
| `enableDarkMode` | `true` | Whether the component follows the media service dark palette. |

Public members: `tokens` (computed `ReferenceToken[]`), `elementClass` (computed root class
string) and `asReference(token)` (narrows a token to its chip shape for the template). Parser
helpers live beside the component in `reference-tokens.ts` and are exported by the entry:
`parseReferenceTokens`, `hasReferenceTokens`, `referenceBasename` and the `ReferenceTokenKind`,
`ReferenceToken`, `ReferenceTextToken` and `ReferenceChipToken` types.

## Behavior contracts

- A reference is recognized only at text start or after whitespace. `a@b.com` and a mid-path slash
  stay plain text.
- `@path` yields a `file` chip with `value` without the `@`, `label` set to the basename and `raw`
  kept as the original spelling; a trailing slash marks a `folder` chip; a leading `/name` marks
  a `skill` chip.
- Trailing punctuation is stripped from a `@mention` before it becomes a chip; the punctuation
  stays in the following text run.
- Empty text yields no tokens. Text without references renders as a single run.
- Chips are non-interactive labels: no navigation, no focus target, no click output. The raw
  spelling is exposed as `title` and `aria-label`, so it survives the label truncation and a screen
  reader reads the exact reference.
- Each chip carries `data-reference-kind` (`file`, `folder` or `skill`) and renders the kind icon
  through `DcfChatIconComponent` (`file` glyph, `sparkles` for a skill).
- The component renders caller text as-is; it uses no translation key and never injects HTML.
- The dark palette class is synchronized from `NgxMediaService` and can be disabled per instance.
- Presentation lives only in `theme.ts` (palette utilities with `dark:` pairs); the stylesheet
  carries the `:host` box rule only.

## Gotchas

- Do not regress the `.dcf-chat-reference-text__chip` and `.dcf-chat-reference-text__run` hooks:
  the chat message and this spec select them.
- The parser is delivered behavior and stays byte-identical: `parseReferenceTokens('run /skill.')`
  keeps the trailing dot inside the skill token (`/skill.`), because punctuation stripping applies
  to `@` mentions only. Do not "fix" it here; the chip `title` shows the raw spelling either way.
- `referenceBasename('src/agent/')` is `''`; only folder values from the parser are trimmed of the
  trailing slash before the label is derived.
- The parser is stateful through its regular expression (`lastIndex` is reset per call); never call
  it concurrently from a shared instance in a hot path without accounting for that.
- The chip label truncates through the `label` slot; the full path is only available in `title` and
  `aria-label`.

## Testing

```bash
npm run test:fast -- --include='**/chat-reference-text.component.spec.ts'
```

The spec proves the parser (text runs, file/folder/skill chips, word boundaries, trailing
punctuation, empty text, `hasReferenceTokens`, `referenceBasename`), the rendering (one chip per
reference, kind attributes, raw title and accessible name, kind icons, plain run, empty text), the
`elementClass` join, the dark palette reaction and a named `expectSlotRendered` walk over the four
theme slots and the three `chips` keys.
