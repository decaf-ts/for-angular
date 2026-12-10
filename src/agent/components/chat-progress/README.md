# DcfChatProgressComponent

`DcfChatProgressComponent` presents the latest progress event from an agent run. It is exported
from `@decaf-ts/for-angular/agent` as `ngx-decaf-chat-progress`.

## Usage

```ts
import { DcfChatProgressComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatProgressEvent } from '@decaf-ts/for-angular/agent';

readonly events: AgentChatProgressEvent[] = [];
```

```html
<ngx-decaf-chat-progress [events]="events()" />
```

## Inputs

| Input | Default | Contract |
| --- | --- | --- |
| `events` | `[]` | Ordered events; only the most recent event is presented. |
| `className` | `''` | Caller classes appended to the root theme slot. |
| `uid` | Generated | Stable component instance identifier. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Follows the `NgxMediaService` palette when enabled. |

## Rendered progress

The percentage is rounded and clamped to 0–100. The progress bar is omitted when the latest
event has no positive total. The event is complete when its `done` flag is true or its percentage
reaches 100. The event's label key is translated; a supplied event label is the fallback and a
supplied event message is rendered as text.

With no events, the component renders `DcfEmptyStateComponent`. While the run is active it renders
`DcfSpinnerComponent`; after completion it renders `DcfIconComponent`. The root status region and
progress bar expose translated accessible names and the progress range.

## Theme and accessibility

`chatProgressTheme` in `theme.ts` owns the Tailwind slots. The component joins the caller's
`className` to its root slot and follows dark palette changes through `NgxMediaService`. The
compiled slots preserve light and dark contrast, forced-colors boundaries and reduced motion.
The component has no interactive controls, so it adds no tab stops or focus targets.

## Do not regress

- Render only the newest event.
- Keep percentage rounding and 0–100 clamping.
- Do not render a progress bar without a positive total.
- Keep the spinner-to-check completion state and the translated empty state.
- Keep the status and progressbar accessible names linked to the resolved label.
- Keep the `IDecafComponent` signal members and dark-palette reaction.

## Verification

`chat-progress.component.spec.ts` preserves the upstream progress behavior tests and adds signal,
theme-slot, computed-style, palette, library-component and accessibility contract proofs.
