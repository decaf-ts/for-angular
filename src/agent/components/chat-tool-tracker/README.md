# DcfChatToolTrackerComponent

`ngx-decaf-chat-tool-tracker` renders a three-step shipment timeline and its current progress.
It maps tool status to a percentage unless a caller supplies an explicit progress value.

## Consumer API

Import `DcfChatToolTrackerComponent` from `@decaf-ts/for-angular/agent`.

| Member | Kind | Purpose |
| --- | --- | --- |
| `status` | input signal | `ordered`, `shipped`, `delivered` or `cancelled`. |
| `progress` | input signal | Optional percentage override, clamped to 0–100. |
| `label`, `description` | input signals | Optional footer overrides. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | component contract signals | Shared Decaf component values. |

## Rendering and accessibility

- The three timeline steps preserve box, GPS and home order, with translated labels and status text.
- The progress indicator is a native `role="progressbar"` with a translated accessible name,
  range, current value and percentage `aria-valuetext`; decorative timeline glyphs use
  `ngx-decaf-icon`.
- All visual classes are Tailwind slots in `theme.ts`; the component reacts to `NgxMediaService`.

## Do not regress

- Keep status-derived percentages at 34, 71, 100 and 0 for ordered, shipped, delivered and
  cancelled; explicit values take precedence and are clamped.
- Keep ordered step-state semantics and mark every step cancelled for a cancelled shipment.
- Preserve translated status descriptions and caller label/description overrides.
- Keep the native progressbar's range, value text and accessible name in sync with the rendered
  percentage.

- A supplied description replaces the status-specific descriptive fallback.
- Cancelled deliveries use the cancelled description and keep their distinct node state.

## Verification

`chat-tool-tracker.component.spec.ts` preserves all 14 upstream tests and adds the eight generic
component checks. The progressbar value, range and translated name are covered there.
`src/stories/agent/chat-tool-tracker.stories.ts` ports every upstream state and adds the state gallery
and dark palette story.

## Native-element exception

The native progressbar preserves upstream `aria-valuetext` (`<percentage>%`). The library progress
template renders the role, range, current value and label but has no `aria-valuetext` binding in
[progress.component.html](file:///home/demerson/development/saaskit/angular/.claude/worktrees/native-fix/src/lib/components/progress/progress.component.html#L5).
Its track and fill classes remain in this component's Tailwind theme.
