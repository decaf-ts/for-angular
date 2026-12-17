# PrimitiveSurfaceComponent (`ngx-decaf-primitive-surface`)

Guide for LLM agents using this component. Read this before writing consumer code or touching
the component internals.

## What it is

Bordered/toned container of the `primitives` secondary entry
(`@decaf-ts/for-angular/primitives`). It wraps projected content in a calm card with an optional
title and subtitle. The decorated-model renderer uses it as the outer shell. It renders caller text
only, never fetches and has no outputs. Every visual class comes from `primitiveSurfaceTheme`
(`theme.ts`); the component implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and
follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-primitive-surface
  title="Account"         <!-- optional; renders the header only while title or subtitle exists -->
  subtitle="Overview"     <!-- optional -->
  tone="accent"           <!-- neutral | accent | success | warning | danger | muted; default neutral -->
  [className]="extra"     <!-- appended to the root slot -->
  [enableDarkMode]="true" <!-- follows NgxMediaService.isDarkModeSignal() when true -->
>
  <ng-content />
</ngx-decaf-primitive-surface>
```

No outputs. `uid`, `locale` and `refreshing` complete the `IDecafComponent` surface. The surface
element also carries `data-tone`, which mirrors the `tone` input.

## Behavior contracts

- Every slot of `primitiveSurfaceTheme` (`root`, `tone`, `header`, `title`, `subtitle`) renders on
  the surface DOM; the spec proves each one, and every tone key, by reading the theme constant,
  never a hardcoded class.
- The header is gated on `title() || subtitle()`: with both empty the header, the title and the
  subtitle render nothing.
- Palette only: the theme is Tailwind utilities with `dark:` pairs. The shipped hook classes
  `dcf-primitive-surface`, `dcf-primitive-surface__header`, `dcf-primitive-surface__title` and
  `dcf-primitive-surface__subtitle` are kept inside the slot strings for existing selectors.
- Tones: `neutral` is the base look and adds no class; `accent` uses the `primary` family, `muted`
  the gray surface, and `success`/`warning`/`danger` the semantic families (`error-*` is the
  danger scale).

## Gotchas

- Do not regress the header gate: an empty `title` and `subtitle` render no header element at all.
- Do not regress the hooks: `PrimitiveModelComponent`'s spec queries `.dcf-primitive-surface`,
  `data-tone`, `.dcf-primitive-surface__title` and `.dcf-primitive-surface__subtitle`.
- Do not put two full-string `[class]` bindings on the surface element: root, tone and caller
  classes are merged into ONE binding by the component.
- The dark toggle is host-scoped through `NgxMediaService.toggleClass`; setting `enableDarkMode`
  to `false` removes `dcf-palette-dark` from the host.

## Spec

`primitive-surface.component.spec.ts` — all five theme slots and all six tones through the rendered
DOM, the header gate in its empty, title-only and subtitle-only states, the default tone, the
`IDecafComponent` signals and the dark toggle. Run:

```bash
npm run test:fast -- --include='**/primitive-surface.component.spec.ts'
```
