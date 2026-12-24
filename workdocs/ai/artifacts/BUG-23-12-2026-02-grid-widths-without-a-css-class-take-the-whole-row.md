# Some column widths of a grid layout have no CSS class and take the whole row

Found on 2026-12-23 while documenting the width of a part for the plugins of a consumer application. Open.

## What happens

In a grid layout (`@uilayout(tag, 6)`), a part of 2, 3 or 4 columns takes the whole row, and so does any part of a
layout of more than 6 columns. Nothing is logged.

## Cause

In grid mode `layout.component.ts` (`resolveGridWidth`) gives the raw fraction `<col>-<columns>`, as the header of
`src/lib/components/layout/theme.ts` says. `src/assets/theme/utils/width.scss` has only `1-1` to `1-6`, `2-3`, `2-4`, `2-5`,
`3-4`, `3-5`, `4-5` and `5-6`. For `2-6`, `3-6`, `4-6` and everything over 6 there is no class, so the default width of
100% stays. Flex mode reduces its fractions, so it hits this less.

## How to see it

A model with `@uilayout("ngx-decaf-section", 6)` and two parts with `col: 3`: each takes a full row instead of half.

## Fix, to decide

- Reduce the fraction in grid mode too (`3-6` to `1-2`), which covers 6 columns with the classes there are; or
- add the missing classes, and those up to 12 columns if a layout of 12 is meant to work.

Add a spec that goes through every `<col>-<columns>` the component can give and finds its class in `width.scss`.

Until then: use up to 5 columns.
