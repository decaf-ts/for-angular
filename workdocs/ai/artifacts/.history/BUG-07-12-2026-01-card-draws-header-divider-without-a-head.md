# BUG: `ngx-decaf-card` draws the header divider when there is no header

## Context
Found on 2026-12-07 in a consumer app (LavCarpet HR portal): every card showed a stray hairline above its
content. Investigated by reading the component, its template and its spec.

## Finding
- `src/lib/components/card/card.component.ts`: `showDivider = computed(() => this.divider() && this.hasBorder())`
  does not look at `title()`.
- `card.component.html` (all three branches) renders the header block only `@if (title())`, but appends
  `border-t` to the body block whenever `showDivider()` is true.
- The `divider` input is documented as the line that "separates the header from the body", and defaults to
  `true`. So a card with only projected content gets a separator with nothing above it. Combined with any
  padding on the host it reads as a card inside a card.
- `card.component.spec.ts`, "should keep the neutral divider on the default surface", asserts the divider on a
  card without a title, so the behavior is locked by a test.

## Reproduction
`<ngx-decaf-card><p>content</p></ngx-decaf-card>` shows a top border inside the card.

## Consumer workaround
`[divider]="false"` on each card.

## Suggested fix
Decided with the owner on 2026-12-07:

1. Put the line on the header, not on the body: `border-b` on the `titleWrap` block in all three template
   branches. That block is already inside `@if (title())`, so the line cannot exist without a header.
2. Keep `showDivider` as it is (`this.divider() && this.hasBorder()`): the line keeps following the border
   the card actually shows. Do not require `borders` to be `true`.

Specs to update: the ones that query `.border-t` (give them a title and query `.border-b`).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that
completes it.

## Resolution (2026-12-08)

Fixed in d77eb9a5. Browser check on the demo app (light theme): cards without a title draw no divider (kanban, math,
cron selector, gantt, code editor); a titled card draws it below the header. Storybook not checked (it does not start).
