# DcfChatArtifactComponent

`DcfChatArtifactComponent` is the artifact panel shell. It renders artifact metadata, safe image previews, streaming state and caller-projected actions or body content.

## Consumer API

Import the component from `@decaf-ts/for-angular/agent` and use `<ngx-decaf-chat-artifact>`.

| Signal | Type | Default | Purpose |
| --- | --- | --- | --- |
| `title` | `string` | `''` | Panel title and accessible name; empty uses translated defaults. |
| `kind` | `AgentChatArtifactKind` | `'text'` | Kind badge and icon (`text`, `code`, `image`, `sheet`). |
| `visibility` | `AgentChatArtifactVisibility` | `'private'` | Visibility indicator (`private`, `shared`, `public`). |
| `streaming` | `boolean` | `false` | Busy state and streaming footer. |
| `content` | `string \| null` | `null` | Text or image source; null/empty allows projected body content. |
| `imageAlt` | `string \| null` | `null` | Caller accessible name for image previews. |
| `closable` | `boolean` | `true` | Shows the close action. |
| `closeEvent` | `output<void>` | — | Emits a host close request. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | shared signals | standard defaults | Shared component contract. |

## Content and safety

The `[artifact-actions]` projection is placed in the header. Default projected content fills the body when `content` is null or empty. Non-empty text is rendered in a focusable preformatted region. Image sources pass through `safeMediaUrl`; blocked media uses `DcfEmptyStateComponent` with a translated message. The image alternative text resolves in this order: `imageAlt`, `title`, then the translated preview label.

Unknown kind or visibility values fall back to `text` and `private`. The host controls the data and decides how to handle `closeEvent`.

## Controls and accessibility

The close action uses `ngx-decaf-button` and the shared chat icon, which renders through `ngx-decaf-icon`. It has a translated accessible name, a 44px target and a visible two pixel focus outline. The panel exposes a translated name when `title` is empty and `aria-busy` while streaming. The text viewport is keyboard focusable with an accessible name and focus indicator. Loading, unavailable-image and streaming labels use the English and Portuguese catalogs.

## Theme and palette

`chatArtifactTheme` defines each template class, all four kind styles and each glyph map. The kind state owns border/text colors while the base slot owns geometry. Streaming opacity is applied only to the content slot. The root includes light/dark and forced-colors treatments; reduced motion is respected by the shared loader icon. `NgxMediaService` applies the palette class unless `enableDarkMode` is false. SCSS contains only host sizing.

## Do not regress

- Keep projected actions separate from projected body content.
- Keep the safe image URL allowlist and blocked-source status.
- Keep text content precedence over body projection.
- Keep all kind and visibility labels translated, with caller title/alt inputs taking precedence.
- Keep the close control on the library button path and preserve the public `closeEvent` output.
- Do not use native controls or inject markup from artifact content.

## Verification

`chat-artifact.component.spec.ts` retains the original named and parameterized URL tests and adds signal, theme-slot/fallback, computed-style, palette, library-control, translation, accessibility and focus-target proofs.

`src/agent/components/chat-artifact/chat-artifact.stories.ts` preserves text, code, streaming, shared-image and public-sheet examples. Default uses an inline projection template so actions and body content remain visible, and Dark mode is the final story.
