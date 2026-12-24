# DcfChatIconComponent

`DcfChatIconComponent` keeps the `ngx-decaf-chat-icon` selector and public inputs while rendering through the root `ngx-decaf-icon` component.

## Consumer API

Import `DcfChatIconComponent` from `@decaf-ts/for-angular/agent`.

| Signal | Type | Default | Purpose |
| --- | --- | --- | --- |
| `name` | `string` | `'bot'` | Chat glyph name; unknown values fall back to the info glyph. |
| `size` | `number` | `20` | Pixel size passed to the icon component. |
| `strokeWidth` | `number` | `1.75` | Stroke width passed to the icon component. |
| `title` | `string \| null` | `null` | Optional accessible name; null keeps the icon decorative. |
| `className` | `string` | `''` | Additional classes joined to the root theme. |
| `uid`, `locale`, `refreshing`, `enableDarkMode` | shared component signals | generated / empty / false / true | `IDecafComponent` contract. |

## Glyph mapping

`theme.ts` maps each chat glyph to an available Tabler sprite symbol. Mappings include `attachment` → `paperclip`, `plus` → `plus`, `arrow-up` → `arrow-up`, `bolt` → `bolt`, `bot` → `robot`, `image` → `photo`, `info` → `info-circle`, `stop` → `player-stop`, and vote glyphs → `thumb-up` / `thumb-down`. The composer uses the plus, arrow-up, and bolt glyphs. This component contains no inline SVG paths. Unknown names resolve to `info-circle`.

The library icon renders a labelled SVG with `role="img"` and `aria-label` when `title` is supplied. It is decorative (`aria-hidden="true"`) otherwise. It does not render an internal `<title>` element; the accessible name is supplied through the library component.

## Theme and palette

`chatIconTheme` owns the wrapper and loader classes. The loader uses the shared motion utility and disables its animation for reduced-motion preferences. `NgxMediaService` toggles the dark palette on the host unless `enableDarkMode` is false. The icon is never an interactive control.

## Do not regress

- Keep all upstream glyph names, size and stroke-width inputs.
- Keep unknown-name fallback to the info glyph and animate only `loader`.
- Preserve decorative default semantics and the accessible name for caller titles.
- Use the root `DcfIconComponent`; do not recreate sprite rendering locally.
- Keep the class name, selector and output-free API stable.

## Differences from upstream

- Every glyph maps to a matching library sprite entry; there are no unmatched glyphs to retain inline.
- The upstream `<title>` assertion is replaced by the accessible-name assertion (`role="img"` plus `aria-label`) on the rendered library icon.

## Verification

`chat-icon.component.spec.ts` contains the upstream cases (titles retained) and the generic signal, theme, palette, library-component and accessibility proofs.

`src/agent/components/chat-icon/chat-icon.stories.ts` preserves the upstream Bot, User, Attachment, Loader and Labelled examples, adds the full glyph gallery, and ends with Dark mode.
