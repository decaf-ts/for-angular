# ngx-decaf-dialog-section (`DcfDialogSectionComponent`)

Content block for the body of `ngx-decaf-dialog` ([`../dialog/README.md`](../dialog/README.md)).
It wraps long lines (paths, ids) and scrolls only vertically, so its content never widens the
dialog. It has no state and no colours of its own; every class comes from `theme.ts` through the
`theme` input.

## Consumer API

```html
<ngx-decaf-dialog-section className="max-h-60">...</ngx-decaf-dialog-section>
```

| Member | Kind | Contract |
| --- | --- | --- |
| `className` | input, `""` | Extra classes on the content block. |
| `theme` | input | Partial `IDialogSectionTheme` merged one level deep over `dialogSectionTheme` (`resolvedTheme`). |
| default slot | content | Any content. |
| `uid`, `locale`, `refreshing`, `enableDarkMode` | `IDecafComponent` | Standard surface; the host toggles the dark palette class from `NgxMediaService`. |

## Behaviour contracts (do not regress)

- The block carries `overflow-x-hidden`, `overflow-y-auto` and a wrap utility
  (`wrap-anywhere`), and combines `theme.section` with the caller `className`.
- It carries `data-dialog-scroll`: when it scrolls and holds no control, the dialog's focus trap
  counts it as a Tab stop.

## Gotchas

- Do not regress: it has no height limit of its own, so the dialog body scrolls first. Pass a
  `max-h-*` class to scroll one section alone.
- Wide content that must scroll sideways (a table, a code block) is cut. Put it directly in the
  dialog body, or give it its own `overflow-x-auto` wrapper.

## Spec

Contract spec: [`dialog-section.component.spec.ts`](./dialog-section.component.spec.ts) (wrapping
scroll block, `data-dialog-scroll`, `IDecafComponent` surface and dark palette, `theme` override).
Run it with `npm run test:fast -- --include='lib/components/dialog-section/**/*.spec.ts'`. Stories
live in [`dialog-section.stories.ts`](./dialog-section.stories.ts).
