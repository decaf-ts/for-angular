# DcfChatHeaderComponent

`DcfChatHeaderComponent` renders the title, optional namespace badges, and the history, knowledge-base, and telemetry actions for the agent chat. Its upstream selector remains `ngx-decaf-chat-header`.

## Usage

```html
<ngx-decaf-chat-header
  [titleKey]="titleKey()"
  [namespaces]="namespaces()"
  [historyOpen]="historyOpen()"
  (historyToggleEvent)="toggleHistory()"
/>
```

Import `DcfChatHeaderComponent` from `@decaf-ts/for-angular/agent` and add it to a standalone component's `imports`.

## Inputs

| Input | Default | Contract |
| --- | --- | --- |
| `titleKey` | `component.agent.header.title` | Translation key for the heading; a caller may supply another key. |
| `titleFallback` | `''` | Caller fallback for a missing key; otherwise use the translated default. |
| `namespaces` | `[]` | Context values rendered as badges. |
| `showHistory` | `true` | Controls whether the history action is shown. |
| `showKnowledgeBase` | `true` | Controls whether the knowledge action is shown. |
| `historyOpen` | `false` | Exposes current history state. |
| `knowledgeOpen` | `false` | Exposes current knowledge state. |
| `telemetryOpen` | `false` | Exposes current telemetry state. |
| `selectedKnowledgeCount` | `0` | Shows a badge for staged knowledge sources. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | Shared defaults | `IDecafComponent` signals; caller classes join the root theme. |

## Outputs

| Output | Contract |
| --- | --- |
| `historyToggleEvent` | Requests a history visibility change. |
| `knowledgeBaseOpenEvent` | Requests opening or closing the knowledge selector. |
| `telemetryToggleEvent` | Requests a telemetry visibility change. |

## Accessibility

All three actions render through `ngx-decaf-button`. History and telemetry expose both expanded and pressed state; knowledge exposes expanded state. The telemetry label and accessible name switch between `telemetry_show` and `telemetry_hide` with the open state. Each control has visible translated text and a two-pixel focus outline with offset. The namespace group uses a translated accessible label.

All component-authored labels are stored under `component.agent.header` in the English and Portuguese catalogs. `titleFallback` and `titleKey` preserve caller customization while the default title comes from the catalogs.

## Theme and tests

`theme.ts` owns the Tailwind slots; SCSS is limited to host layout. `chat-header.component.spec.ts` preserves the sixteen upstream cases and checks signal APIs, theme classes, library buttons, accessibility state, focus targets and dark-palette reaction.

## Do not regress

- Keep the telemetry action visible when the other two actions are hidden.
- Keep the knowledge count badge absent at zero.
- Keep output names and controlled open-state inputs unchanged.
- Use translated catalog keys for every component-owned label.
