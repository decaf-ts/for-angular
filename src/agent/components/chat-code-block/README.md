# DcfChatCodeBlockComponent

## What it is

`DcfChatCodeBlockComponent` (`ngx-decaf-chat-code-block`) displays source code with an optional
header and a small language-aware tokenizer. It preserves every input character and can emit the
original source through its copy action.

## Consumer API

```html
<ngx-decaf-chat-code-block
  language="typescript"
  filename="example.ts"
  [code]="source"
  (copyEvent)="recordCopy($event)"
/>
```

| Name | Default | Purpose |
| --- | --- | --- |
| `code` | `''` | Exact source text to display. |
| `language` | `null` | Selects keyword and comment rules. |
| `filename`, `title` | `null` | Optional header labels, with title taking precedence. |
| `copyable` | `true` | Shows the library copy button. |
| `highlight` | `true` | Enables tokenization; false renders one plain token. |
| `showHeader` | `true` | Hides the title and copy action together. |
| `copyEvent` | — | Emits the source code even if the clipboard is unavailable. |

`className` augments the figure's theme root classes. `uid`, `locale`, `refreshing` and
`enableDarkMode` are included for consistency with other Decaf components.

## Behavior contracts

- The header title resolves in this order: explicit `title`, `filename`, `language`, translated
  default (`component.agent.codeBlock.label`).
- The toolbar copy control is a shared Decaf button with a translated accessible name
  (`component.agent.codeBlock.copy` / `component.agent.codeBlock.copied`) and visible focus.
- The `pre` region is keyboard focusable so code can be scrolled without a pointer.
- Code is rendered through escaped Angular text interpolation, including strings that look like
  HTML.
- Copy confirmation resets after two seconds; its timer is cleared when the component is destroyed.
- Token colors and layout are declared in `theme.ts`; the component SCSS only establishes the host
  box. Reduced motion is respected by the button transition utilities.
- `enableDarkMode` follows the shared Decaf dark palette class through `NgxMediaService`.

## Gotchas

- The tokenizer (`tokenizeAgentChatCode`) is a display helper rather than a parser: it recognizes
  common TypeScript, Python and shell keywords, comments, strings, numbers, literals and
  punctuation, and leaves unsupported syntax in plain tokens. It never parses or executes source.
- Clipboard rejection is tolerated; consumers still receive the original `copyEvent` output.
- Copy state is local to the component and never alters the source document.
- Token classes are documented Tailwind palette utilities (gray / success / warning / primary /
  secondary-light / neutral). Do not reintroduce hex, `rgb()`/`hsl()`, `color-mix()` or
  `--gx-code-*` variable fallbacks: the styling contract forbids off-palette colour literals.

## Testing

```bash
npm run test:fast -- --include='**/chat-code-block.component.spec.ts'
```

The spec renders the component for real and proves the tokenizer, the header precedence, the copy
flow, the accessibility contract and every theme slot and token type through the DOM.
