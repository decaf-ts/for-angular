# DcfChatCodeBlockComponent

`DcfChatCodeBlockComponent` displays source code with an optional header and a small language aware tokenizer. It preserves every input character and can emit the original source through its copy action.

## Usage

```html
<ngx-decaf-chat-code-block
  language="typescript"
  filename="example.ts"
  [code]="source"
  (copy)="recordCopy($event)"
/>
```

## Inputs and output

| Name | Default | Purpose |
| --- | --- | --- |
| `code` | `''` | Exact source text to display. |
| `language` | `null` | Selects keyword and comment rules. |
| `filename`, `title` | `null` | Optional header labels, with title taking precedence. |
| `copyable` | `true` | Shows the library copy button. |
| `highlight` | `true` | Enables tokenization; false renders one plain token. |
| `showHeader` | `true` | Hides the title and copy action together. |
| `copy` | — | Emits the source code even if the clipboard is unavailable. |

The toolbar copy control is a shared Decaf button with a translated accessible name and visible focus. The code region is keyboard focusable for horizontal and vertical scrolling. Token colors and layout are declared in `theme.ts`; component SCSS only establishes the host box. Reduced motion is respected by the button transition utilities.

The tokenizer recognizes common TypeScript, Python and shell keywords, comments, strings, numbers, literals and punctuation. It is intentionally lightweight and does not parse or execute source code. Copy confirmation resets after two seconds and its timer is cleared when the component is destroyed.

Translation keys are under `component.agent.codeBlock`.

## Presentation details

- The header title resolves in this order: explicit `title`, `filename`, `language`, translated default.
- The `pre` region can receive keyboard focus so code can be scrolled without a pointer.
- Code is rendered through escaped Angular text interpolation, including strings that look like HTML.
- Copy state is local to the component and does not alter the source document.
- Clipboard rejection is tolerated; consumers still receive the original `copy` output.
- The tokenizer is a display helper rather than a parser, so unsupported syntax remains in plain tokens.

The `className` input augments the figure's theme root classes. `uid`, `locale`, `refreshing` and `enableDarkMode` are included for consistency with other Decaf components.
