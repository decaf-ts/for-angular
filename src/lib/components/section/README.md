# DcfSectionComponent

`DcfSectionComponent` (`ngx-decaf-section`) wraps one `ngx-decaf-layout` in a themed `<section>`
without form semantics. It extends `DcfCrudFormComponent` to reuse the child pipeline (decorated
children, render session, events) but renders no form group, helper text or button bar. Use it as
the root `@uilayout` tag or as a `@uichild` tag of a layout-only model (for example a filter bar
above a board).

## Inputs

| Input                                                 | Default     | Effect                                                                          |
| ----------------------------------------------------- | ----------- | ------------------------------------------------------------------------------- |
| `className`                                           | `''`        | Appended to the root classes.                                                   |
| `framed`                                              | `false`     | Master switch: turns `outline`, `rounded` and the default `padding` on.         |
| `outline`                                             | `undefined` | Outer border. `undefined` follows `framed`; `true`/`false` forces it.           |
| `rounded`                                             | `undefined` | Rounded corners. Same rule as `outline`.                                        |
| `padding`                                             | `undefined` | `blank`, `small`, `default`, `large`. Unset: `default` if framed, else `blank`. |
| `centered`                                            | `true`      | Vertical centering of the layout columns.                                       |
| `match`                                               | `false`     | Forwarded to the layout: columns match the height of the tallest one.           |
| `borders`                                             | `false`     | Forwarded to the layout: rows render bordered (cell borders, not the frame).    |
| `gap`                                                 | `small`     | Grid gap preset in the form vocabulary inherited from the crud form (`default \| small \| medium \| large \| none`); the row gap stays the `layout` slot. |
| `flexMode`                                            | `undefined` | Flex row mode of the layout: the input, else the model's `flexMode` prop, else grid (`false`). An explicit value wins. |
| `cols`, `rows`, `breakpoint`                          |             | Forwarded to the layout.                                                        |

Every visual part is switchable on its own, following the card: an unset knob follows the default
surface, an explicit value forces it.

## Theme

`theme.ts` exports `sectionTheme`: `root`, `outline`, `rounded`, `padding(scale)`, `layout` (row gap
between wrapped columns of the section's own grid), `centered` and `flex`. Change classes
there, never in the template.

The `flex` slot applies only when the section renders in `flexMode` (the `flexMode` input or the
model's `flexMode` prop). It carries two corrections: the flex-width columns switch to `w-auto` at
every breakpoint (the global width rules otherwise make them full width on narrow screens) and the
card title's inner wrapper drops its bottom margin so title and buttons sit on the same line.
Outside flex mode neither class is emitted, so grid sections and forms are unchanged. A `theme`
override of `flex` replaces both classes.

## Gotchas

- A `@uichild` replaces the linked model's class props wholesale. `className`, `flexMode`, `match`,
  `framed` and the other knobs of a child section must be declared on the `@uichild` props, not on the child model's
  `@uilayout`; otherwise they never reach the component.
- `DcfSectionComponent` is a library component and is NEVER listed in any `providers` or `static ngxProviders` (route, model or `app.config.ts`): it registers itself through `@Dynamic()` when its declaring module is evaluated. Since `f73ce139` the primary barrel `src/lib/components/index.ts` exports `section`, so the boot evaluation of the barrel (through `dynamic-components.ts`) already registers `ngx-decaf-section` — never re-declare it (L-305; superseded note there). `static ngxProviders` is only for components rendered by tag that stay OUTSIDE that barrel (app components, secondary entry points); always prefer a lazy route model.
- The layout always renders in `read` operation: the section is presentation only.
- The uid is the `id` of the host element only (the base directive binds it there). The inner
  `<section>` carries no id: it used to bind `[id]="uid"` too, so every section rendered the same
  id twice on a page, as the list and the layout did.

## Tests

`section.component.spec.ts` covers every theme slot (root, outline, rounded, padding scale, layout, centered), the `className`
append and the forwarding of `match`, `borders`, `gap` and `flexMode` to the layout. The
`@uichild` precedence is proven in `src/lib/engine/contract/child-model-contract.spec.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-section [theme]="{ root: 'custom-class' }">…</ngx-decaf-section>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
