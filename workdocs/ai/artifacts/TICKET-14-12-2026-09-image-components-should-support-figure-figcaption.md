---
author: claude/glm-5.3-flash
date: 2026-12-14
---

# TICKET-14-12-2026-09 - image components should render semantic figure/figcaption

## Context

Found 2026-12-12 while a consumer application migrated a photo-review modal to model-driven forms: a kiosk-selfies section needs captions, and the library image components could not provide them.

## What is missing

`DcfImageComponent` (`ngx-decaf-image`) and `DcfImageGridComponent` (`ngx-decaf-image-grid`) (`src/lib/components/image/image.component.ts`) render bare `img` elements (the grid `images` input is `{ src: string; alt?: string }[]`). They have no semantic `<figure>`/`<figcaption>` support, so a grid of captioned images (photo action label + capture time) forces the consumer to hand-write the whole block.

## What stands in its place

Consumers hand-write `<figure>`/`<figcaption>` + a custom grid with their own theme slots, which blocks adopting `ngx-decaf-image-grid`.

## Suggested improvement

- Extend the grid `images` entries with an optional `caption?: string` (and `captionParams`/translatable support if it fits the library's i18n conventions).
- Render each item as `<figure><ngx-decaf-image .../><figcaption>...</figcaption></figure>` (or equivalent), keeping `alt` untouched for the image description.
- Consider the same for `DcfImageComponent` with an optional `caption` input.

Estimated accessibility win: figures get accessible captions tied to their images.

## Blocked by its absence

Any photo grid with captions (selfie sections, photo reviews) cannot use the library components.

---

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
