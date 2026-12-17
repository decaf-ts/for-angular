# PrimitiveTextComponent (`ngx-decaf-primitive-text`)

Guide for LLM agents using this component. Read this before writing consumer code or touching
the component internals.

## What it is

Presentational label/value primitive of the `primitives` secondary entry
(`@decaf-ts/for-angular/primitives`). It is the default primitive of the decorated-model
renderer and the empty-state line of `PrimitiveModelComponent`. It renders plain caller text
only, never fetches and has no outputs. Every visual class comes from `primitiveTextTheme`
(`theme.ts`); the component implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and
follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-primitive-text
  label="Status"          <!-- optional; rendered only while it is a non-empty string -->
  value="Active"          <!-- default '' -->
  tone="success"          <!-- neutral | accent | success | warning | danger | muted; default neutral -->
  variant="text"          <!-- text | code | strong; default text -->
  [className]="extra"     <!-- appended to the root slot -->
  [enableDarkMode]="true" <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

No outputs. `uid`, `locale` and `refreshing` complete the `IDecafComponent` surface. The root
element also carries `data-tone`, which mirrors the `tone` input.

## Behavior contracts

- Every slot of `primitiveTextTheme` (`root`, `label`, `value`, `strong`, `tone`) renders on the
  text DOM; the spec proves each one, and every tone key, by reading the theme constant, never a
  hardcoded class. `neutral` is the base look (an empty tone string); the five filled tones carry
  a `text-* ... dark:text-*` pair.
- Palette only: the theme is Tailwind utilities with `dark:` pairs. The shipped hook classes
  `dcf-primitive-text`, `dcf-primitive-text__label`, `dcf-primitive-text__value` and
  `dcf-primitive-text__value--strong` are kept inside the slot strings for existing selectors.
- `variant: 'code'` renders a `<code>` element; any other variant renders a `<span>` and only
  `strong` adds the strong slot.

## Gotchas (do not regress)

- Do not remove the value hook class: `PrimitiveModelComponent`'s spec queries
  `.dcf-primitive-text__value` at two places, and callers may style it.
- Do not regress the label gate: `label=""` renders no label element at all (the spec asserts the
  empty string and the absent input).
- Do not split the root classes into two full-string `[class]` bindings: the root slot, the caller
  `className` and the tone slot are merged into ONE `[class]` binding on the root div.
- The dark toggle is host-scoped through `NgxMediaService.toggleClass`; setting `enableDarkMode`
  to `false` removes `dcf-palette-dark` from the host.

## Spec

`primitive-text.component.spec.ts` — every theme slot and tone through the rendered DOM, the
label gate, the four defaults, the `code`/`strong` variants, the `IDecafComponent` signals and
the dark toggle. Run:

```bash
npm run test:fast -- --include='**/primitive-text.component.spec.ts'
```
