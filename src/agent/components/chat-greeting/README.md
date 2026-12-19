# DcfChatGreetingComponent

`DcfChatGreetingComponent` renders the empty-conversation greeting or an informational card,
with optional projected content and a call-to-action link. It is exported from
`@decaf-ts/for-angular/agent` as `ngx-decaf-chat-greeting`.

## Usage

```ts
import { DcfChatGreetingComponent } from '@decaf-ts/for-angular/agent';
```

```html
<ngx-decaf-chat-greeting variant="info" linkHref="/help" linkLabel="Open help">
  <p>Projected content</p>
</ngx-decaf-chat-greeting>
```

## Inputs and output

| Name | Default | Contract |
| --- | --- | --- |
| `variant` | `'greeting'` | `'greeting'` hero or `'info'` panel; invalid values fall back to greeting. |
| `title` | `null` | Overrides the translated heading and section accessible name. |
| `message` | `null` | Overrides the translated body copy. |
| `icon` | `'sparkles'` | Tabler icon name shown in the info variant. |
| `iconSize` | `28` | Icon size in pixels. |
| `linkHref` | `null` | Shows a library button rendered as a link when present. |
| `linkLabel` | `null` | Overrides the translated link label. |
| `animated` | `true` | Enables the entrance transition; reduced-motion settings suppress it. |
| `className` | `''` | Caller classes appended to the root theme slots. |
| `uid` | Generated | Unique `IDecafComponent` instance identifier. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Follows the `NgxMediaService` palette when enabled. |

`linkClickEvent` emits the original browser click event. The component does not navigate or change
conversation state itself. The caller owns projected content and link behavior.

## Theme and accessibility

`chatGreetingTheme` defines the root, variant, icon, copy, projection and link slots. The greeting
uses translated defaults from `component.agent.greeting` in both catalogs; supplied text inputs
take precedence. The section is a named note. The optional link uses `DcfButtonComponent` with
link semantics, a visible focus outline and a touch target larger than 24px. Its arrow and the
info icon use `DcfIconComponent` decoratively.

The component follows the application dark palette through `NgxMediaService`. Tailwind utilities
cover the visual layer, including forced-colors focus treatment and reduced motion. The SCSS only
defines the keyframes used by the entrance animation and the host's block layout.

## Do not regress

- Keep the upstream `greeting` and `info` variants and their defaults.
- Preserve projected content and render it in both variants.
- Keep caller title, message and link-label overrides.
- Render the link only when `linkHref` is supplied and forward its click event.
- Keep the icon visible only for the `info` variant.
- Keep the Dcf-prefixed class, signals API and dark-palette reaction.

## Verification

`chat-greeting.component.spec.ts` retains all seven upstream behavior tests and adds the signal,
theme, computed-style, palette, library-component and accessibility contract proofs.
