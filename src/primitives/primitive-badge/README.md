# PrimitiveBadgeComponent (`ngx-decaf-primitive-badge`)

Guide for LLM agents using this component. Read this before writing consumer code or touching
the component internals.

## What it is

Presentational status/value pill of the `primitives` secondary entry
(`@decaf-ts/for-angular/primitives`). It is the primitive the decorated-model renderer uses for
`@uielement('badge')`-style fields. It renders plain caller text only, never fetches and has no
outputs. Every visual class comes from `primitiveBadgeTheme` (`theme.ts`); the component
implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the media service's
dark palette.

## Consumer API

```html
<ngx-decaf-primitive-badge
  label="Status"        <!-- optional; rendered only while it is a non-empty string -->
  value="Live"          <!-- default '' -->
  tone="success"        <!-- neutral | accent | success | warning | danger | muted; default neutral -->
  [className]="extra"   <!-- appended to the root slot -->
  [enableDarkMode]="true" <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

No outputs. `uid`, `locale` and `refreshing` complete the `IDecafComponent` surface. The root
element also carries `data-tone`, which mirrors the `tone` input.

## Behavior contracts

- Every slot of `primitiveBadgeTheme` (`root`, `label`, `tone`) renders on the badge DOM; the spec
  proves each one, and every tone key, by reading the theme constant, never a hardcoded class.
- Palette only: the theme is Tailwind utilities with `dark:` pairs. The shipped hook classes
  `dcf-primitive-badge` and `dcf-primitive-badge__label` are kept inside the slot strings for
  existing selectors; the `dcf-primitive-badge__value` hook stays in the template.

## Gotchas

- Do not regress the label gate: `label=""` renders no label element at all (the spec asserts the
  empty string and the absent input).
- Do not regress the class binding: root, tone and caller classes are merged into ONE `[class]`
  binding on the value span's parent span. A second full-string `[class]` binding loses the tone.
- The dark toggle is host-scoped through `NgxMediaService.toggleClass`; setting `enableDarkMode`
  to `false` removes `dcf-palette-dark` from the host.

## Spec

`primitive-badge.component.spec.ts` — every theme slot and tone through the rendered DOM, the
label gate, defaults, the `IDecafComponent` signals and the dark toggle. Run:

```bash
npm run test:fast -- --include='**/primitive-badge.component.spec.ts'
```
