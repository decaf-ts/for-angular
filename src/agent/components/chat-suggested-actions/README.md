# DcfChatSuggestedActionsComponent

`DcfChatSuggestedActionsComponent` shows translated starter prompts while a conversation is empty. Each prompt uses the library button and emits its text through `selectEvent`.

## Usage

```html
<ngx-decaf-chat-suggested-actions [suggestions]="prompts" (selectEvent)="send($event)" />
```

| Input/output | Default | Purpose |
| --- | --- | --- |
| `suggestions` | `[]` | Prompt strings shown in the grid. |
| `empty` | `true` | Hides the grid after conversation begins. |
| `title` | `null` | Optional heading override. |
| `disabled` | `false` | Disables selection and hides the component. |
| `selectEvent` | — | Emits the selected prompt. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | shared component defaults | Decaf component API. |

The section and every button have accessible names; buttons have visible keyboard focus and touch sized targets. Theme classes are declared in `theme.ts`; SCSS only establishes host layout. Translation keys are `component.agent.suggestedActions.label` and `component.agent.suggestedActions.title`.

## Behaviour notes

- The section is visible only when `empty` is true and there is at least one suggestion.
- A disabled instance is hidden, and its `choose` method also guards against direct calls.
- The output carries the original suggestion text so the consumer can send it without reconstructing a value.
- Duplicate prompt strings share the same `@for` tracking key; callers should provide unique prompts when duplicates need separate rendering.
- Buttons use their visible prompt as the accessible name.
- The host follows the application dark palette unless `enableDarkMode` is false.

The parent conversation owns prompt submission and loading state. This component only renders and reports the selected prompt.
