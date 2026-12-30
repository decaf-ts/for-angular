# Image components (`ngx-decaf-image`, `ngx-decaf-image-grid`)

Guide for LLM agents using these components. Read this before writing consumer code or
touching the component internals.

This folder exports **five standalone components**: the two parameterized ones in
`image.component.ts` and three hard-coded demo/grid variants in subfolders.

## What it is

- `DcfImageComponent` (`ngx-decaf-image`) — single `<img>` in a cropping wrapper; fluid
  width unless an explicit `width` is given.
- `DcfImageGridComponent` (`ngx-decaf-image-grid`) — responsive grid (1/2/3 logical
  columns) over an `images` array.
- Subfolder variants (`responsive-image/`, `two-column-image-grid/`,
  `three-column-image-grid/`) — fixed-layout demo components whose only input is the
  `theme` override; they render hard-coded `/assets/images/grid-image/image-0N.svg` assets.

None of them extend `DcfBaseDirective`; they are plain standalone components (no
`@Dynamic()` registration, no outputs, no `NgxMediaService` dark-mode reaction; each
accepts only the usual `theme` override input).

## Consumer API

```html
<ngx-decaf-image
  [src]="'https://example.com/image.jpg'"   <!-- required -->
  [alt]="'Describe the image'"              <!-- default '' -->
  [width]="320"                             <!-- optional; without it the img is w-full -->
  [className]="'extra-class'"               <!-- appended on the img -->
  [caption]="'Figure 1'"                    <!-- default ''; non-empty wraps in <figure> -->
  [loading]="'eager'"                       <!-- 'eager' | 'lazy', default 'lazy' -->
/>

<ngx-decaf-image-grid
  [images]="[{ src: 'a.jpg', alt: 'A' }, { src: 'b.jpg' }]"  <!-- required -->
  [columns]="2"                             <!-- 1 | 2 | 3, default 2 -->
  [className]="'extra-class'"               <!-- appended on the grid wrapper -->
  [loading]="'eager'"                       <!-- 'eager' | 'lazy', default 'lazy' -->
/>
<!-- grid entry shape: { src: string; alt?: string; caption?: string } -->
```

Grid columns map to responsive classes: `1` → `grid-cols-1`; `2` →
`grid-cols-1 sm:grid-cols-2`; `3` → `grid-cols-1 sm:grid-cols-2 xl:grid-cols-3` (always
`grid gap-5` base).

Subfolder variants: `<ngx-decaf-responsive-image />`,
`<ngx-decaf-two-column-image-grid />`, `<ngx-decaf-three-column-image-grid />` — no value
bindings; only the optional `[theme]` override applies.

### Behavior contracts

- **Single image**: without `width`, the img gets `imageFluid` (`w-full`) + `imageBase`
  (`rounded-xl`) inside a `relative overflow-hidden` wrapper. With `width`, the fluid class
  is dropped and `width` is set as the attribute.
- **Captions**: a non-empty `caption` (single image input or grid entry field) wraps the
  output in `<figure [theme.figure]>` and adds `<figcaption [theme.figcaption]>` with the
  caption text, rendered literally (consumer data, not translated). Empty or absent caption:
  no `figure`, no `figcaption`; the DOM is the same as before captions existed.
- **Single image with caption**: `figure > div[theme.wrap] > img` + `figcaption`.
- **Grid**: a captionless entry renders `<div><img/></div>`; a captioned entry renders
  `<figure><ngx-decaf-image/><figcaption/></figure>`, the embedded image getting
  `imageGridTheme.image` through `className`. Every img carries `imageGridTheme.image`
  (`w-full` + border + `rounded-xl`, with `dark:` variants). Missing `alt` renders as empty
  string. `alt` is never replaced by the caption.
- **Loading**: every `<img>` rendered by `ngx-decaf-image` and `ngx-decaf-image-grid` carries
  a `loading` attribute from the component's `loading` input (`'lazy'` by default; pass
  `'eager'` for above-the-fold images, which makes the browser fetch them immediately).
- **Theme slots** (`imageTheme`, `imageGridTheme`, plus per-variant themes) are plain class
  strings applied via `[class]`; `className` inputs are appended next to them.

## Gotchas (do not regress)

- **The grid tracks by `image.src`** — duplicate `src` values in one grid break Angular's
  `@for` uniqueness. Deduplicate before binding. Changing a caption keeps the cell's identity
  only when `src` stays the same; the captioned cell's DOM is different from the plain one.
- **The subfolder variants are hard-coded demos**, not data-driven components. Do not
  "reuse" them for user content — they always render their fixed `/assets/images/grid-image/*`
  assets. For real content use `ngx-decaf-image` / `ngx-decaf-image-grid`.
- **`width` only accepts what `[width]` on `<img>` accepts**; passing a non-numeric string
  has undefined rendering behavior (no validation exists).
- **`className` lands on the `<img>`** (and on the grid wrapper for the grid component), not
  on the outer `ngx-decaf-image` host.

## Testing

Specs:
- `image.component.spec.ts` — both `DcfImageComponent` (src/alt/className, theme slots with
  and without `width`, caption figure/figcaption with and without caption) and
  `DcfImageGridComponent` (render count, default 2-column and 3-column classes, image slot on
  every img, captioned/captionless/mixed cells, `figure`/`figcaption` slots, `src` tracking).
- Subfolder specs (`responsive-image.component.spec.ts`,
  `two-column-image-grid.component.spec.ts`,
  `three-column-image-grid.component.spec.ts`) — render checks + theme slot contracts.

Run:

```bash
npm test -- --include="**/image.component.spec.ts"
```

Stories: `src/lib/components/image/image.stories.ts` (`Components/Image`) — `Caption` and `Grid captions`
cover the caption contract; the story arg for the caption text is `captionText` so it does not
shadow the `caption` input.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-image [theme]="{ wrap: 'custom-class' }">…</ngx-decaf-image>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
