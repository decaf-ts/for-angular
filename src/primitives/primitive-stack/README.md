# PrimitiveStackComponent (`ngx-decaf-primitive-stack`)

Guide for LLM agents using this component. Read this before writing consumer code or touching
the component internals.

## What it is

Directional flex wrapper of the `primitives` secondary entry
(`@decaf-ts/for-angular/primitives`). It lays out projected content in a row or a column with a
caller-sized gap and alignment. It renders only projected content, never fetches and has no
outputs. The base flex layout comes from `primitiveStackTheme` (`theme.ts`); the layout values stay
inline style bindings because they are free caller CSS. The component implements
`IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-primitive-stack
  direction="column"      <!-- row | column; default column -->
  gap="0.375rem"          <!-- any CSS gap value; default 0.375rem -->
  align="stretch"         <!-- align-items; default stretch -->
  justify="flex-start"    <!-- justify-content; default flex-start -->
  [wrap]="false"          <!-- true renders flex-wrap: wrap; default false -->
  [className]="extra"     <!-- appended to the root slot -->
  [enableDarkMode]="true" <!-- follows NgxMediaService.isDarkModeSignal() when true -->
>
  <ng-content />
</ngx-decaf-primitive-stack>
```

No outputs. `uid`, `locale` and `refreshing` complete the `IDecafComponent` surface.

## Behavior contracts

- The single `primitiveStackTheme` slot (`root`) renders on the flex element; the spec proves it by
  reading the theme constant, never a hardcoded class.
- The five layout inputs are bound as `flex-direction`, `gap`, `align-items`, `justify-content` and
  `flex-wrap` on the same flex element. They accept any CSS value the caller passes; the component
  applies no interpretation beyond `wrap` (boolean to `wrap`/`nowrap`).
- Palette only: the root slot is Tailwind utilities and keeps the `dcf-primitive-stack` hook class
  for existing selectors.

## Gotchas

- Do not convert the layout inputs into a fixed Tailwind class map: `gap`, `align` and `justify`
  accept free caller CSS values, and a class map would change the public API.
- Do not regress the `dcf-primitive-stack` hook: `PrimitiveModelComponent`'s spec queries it.
- The dark toggle is host-scoped through `NgxMediaService.toggleClass`; setting `enableDarkMode`
  to `false` removes `dcf-palette-dark` from the host.

## Spec

`primitive-stack.component.spec.ts` — the theme slot through the rendered DOM, the five defaults,
each layout binding, the `IDecafComponent` signals and the dark toggle. Run:

```bash
npm run test:fast -- --include='**/primitive-stack.component.spec.ts'
```
