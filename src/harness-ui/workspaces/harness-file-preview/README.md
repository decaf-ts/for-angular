# HarnessFilePreviewComponent (`ngx-decaf-harness-file-preview`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Presentational preview of a harness workspace file (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It renders markdown through a small local parser,
raster images through an authenticated blob URL, and everything else as preformatted text
with no syntax highlighting. It never fetches: the host supplies every value. Styling comes
from `harnessFilePreviewTheme` (`theme.ts`); the component implements `IDecafComponent`,
carries `@Dynamic()` and OnPush, and follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-file-preview
  [path]="path"              <!-- workspace-relative path; also the image alt fallback -->
  [kind]="kind"              <!-- 'markdown' | 'image' | 'text' | 'code'; default 'text' -->
  [text]="text"              <!-- markdown/source text; ignored for images -->
  [imageUrl]="imageUrl"      <!-- blob URL for images, or null while loading -->
  [className]="extra"        <!-- appended to the root slot -->
  [enableDarkMode]="true"    <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

No outputs. `uid`, `locale` and `refreshing` complete the `IDecafComponent` surface.

## Kind classification

`filePreviewKind(path)` is exported and classifies by extension, ignoring query/hash
suffixes and handling dotfiles:

- `markdown`: `md`, `markdown`, `mdx`.
- `image`: `png`, `jpg`, `jpeg`, `gif`, `webp`, `bmp`, `ico`, `avif`. `svg` is deliberately
  **not** an image here; it renders as code, so a file cannot inject markup.
- `code`: the common source/config/markup/script set plus the extensionless basenames
  `dockerfile`, `makefile`, `gemfile`, `rakefile`.
- everything else: `text`.

## Markdown subset

Block level: ATX headings `#` to `######` (levels 5 and 6 share the `heading5` slot),
fenced code blocks (``` with an optional language tag rendered as `data-lang`), block
quotes, ordered and unordered lists, horizontal rules, and blank-line separated paragraphs.
Raw HTML is never interpreted. Inline: `` `code` ``, `**bold**`, `*emphasis*`/`_emphasis_`
and inline links.

## Link policy (do not regress)

Only these hrefs render as anchors: `http(s)://` with a host, `mailto:`, `#fragment`,
absolute paths starting with a single `/`, and explicit `./` / `../` relative paths.
Everything else, including `javascript:`, `data:`, protocol-relative `//host` and bare
relative names such as `docs/guide.md`, stays literal text. Rendered anchors always carry
`target="_blank"` and `rel="noopener noreferrer"`. The spec enumerates both lists.

## Loading state

An image preview without `imageUrl` renders `ngx-decaf-spinner`; the spinner's
`role="status"` region announces the translated `harness.workspaces.fileLoading` text, and
the same text renders visibly beside it (`aria-hidden` so it is announced once). The image
alt is `path`, falling back to the translated `harness.workspaces.preview.image` key.

## Gotchas

- **Do not regress the hook classes**: `harness-file-preview`, `harness-file-preview__surface`,
  `harness-file-preview__image`, `harness-file-preview__pre`, `harness-file-preview__markdown`
  and `harness-file-preview__empty` are consumer selectors (`harness-workspaces-page` and
  `harness-workspace-files-tab` specs query them). They live in `theme.ts`, not the template.
- **`svg` stays code**: raster formats only in `IMAGE_EXTENSIONS`; adding SVG to the image set
  turns a markdown viewer into a script surface.
- **Heading level 6 reuses `heading5`**; there is no `heading6` slot.
- The component is layout-flex (`min-height: 0; flex: 1 1 auto`); it fills its host box and
  scrolls internally. Put it inside a sized container or it collapses to content height.
- Keys under `harness.workspaces.*` are library-owned; rewind-style consumer-owned keys are
  not used here.

## Spec

`harness-file-preview.component.spec.ts` proves the classification, the safe-link lists,
every rendering mode, the spinner loading state, every theme slot through the DOM, the
`IDecafComponent` members, the dark-palette toggle and axe WCAG A/AA.

```bash
npm run test:fast -- --include='**/harness-file-preview*.spec.ts'
```
