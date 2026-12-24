# DcfChatArtifactVersionFooterComponent

`DcfChatArtifactVersionFooterComponent` renders controlled navigation through an artifact's versions.
The host remains responsible for changing the selected version after receiving the output.

## Consumer API

Import the component from `@decaf-ts/for-angular/agent` and render `<ngx-decaf-chat-artifact-version-footer>`.

| Signal | Type | Default | Purpose |
| --- | --- | --- | --- |
| `currentVersion` | `number` | `1` | One-based requested version. |
| `totalVersions` | `number` | `1` | Fallback total when no version entries are supplied. |
| `versions` | `AgentChatArtifactVersionEntry[]` | `[]` | Ordered version entries with optional labels. |
| `versionChangeEvent` | `output<number>` | — | Requests another one-based version index. |
| `className` | `string` | `''` | Additional root classes. |
| `uid`, `locale`, `refreshing`, `enableDarkMode` | shared signals | generated / empty / false / true | `IDecafComponent` members. |

## Behavior

The effective total is at least one and uses the version-list length when provided. The current position is floored and clamped to the available range. Older and newer actions emit only when the corresponding version exists. Each navigation button is disabled at the relevant boundary.

The status line shows the translated current position and the active version label when present. The labels in the version list are caller content and remain unchanged.

## Controls and accessibility

Both actions render `ngx-decaf-button` with its native button semantics, disabled forwarding and caller theme classes. Chevron glyphs render through `ngx-decaf-icon`. The footer has a translated navigation name, each button has a translated accessible name, and the current position is a polite live region. Button targets are at least 44px and include a visible focus outline with a two pixel width.

## Theme and palette

`theme.ts` contains all Tailwind classes and `chatArtifactVersionFooterTheme` contains a slot for each rendered element. Forced-colors focus treatment and the dark palette are supported. `NgxMediaService` applies the palette class to this component host unless `enableDarkMode` is false. The component SCSS only sets the host display and minimum width.

## Do not regress

- Keep the version index one-based and controlled by the host.
- Keep the total and current index clamping behavior.
- Do not emit when navigating beyond either boundary.
- Keep the translation keys and caller-provided version labels.
- Use the root button and icon components; do not put native controls in this template.
- Keep keyboard focus visible and both controls at least 24px square.

## Verification

`chat-artifact-version-footer.component.spec.ts` contains all seven upstream test cases plus the eight generic contract proofs for signals, classes, theme slots, resolved styles, dark palette, library controls, names and focus targets.

`src/agent/components/chat-artifact-version-footer/chat-artifact-version-footer.stories.ts` preserves the upstream middle, first, latest, single and labelled-version examples, adds Controls and output Actions, and closes with Dark mode.
