# PrimitiveModelComponent (`ngx-decaf-primitive-model`)

Guide for LLM agents using this component. Read this before writing consumer code or touching
the component internals.

## What it is

Decorated-model renderer of the `primitives` secondary entry
(`@decaf-ts/for-angular/primitives`). It projects a `@uimodel`-decorated model onto the
`ngx-decaf-primitive-surface`, `-stack`, `-text` and `-badge` primitives through the pure
`projectDecoratedModel` projection (`src/primitives/field-projection.ts`), so field visibility,
ordering, labels and tags stay at parity with the metadata-driven renderer. Every visual class
comes from `primitiveModelTheme` (`theme.ts`) and the sibling primitives; the component
implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the media service's
dark palette.

## Consumer API

```html
<ngx-decaf-primitive-model
  [model]="account"        <!-- required: a decorated model instance -->
  [title]="heading"        <!-- optional override; wins over the @uimodel title -->
  [subtitle]="subtitle"    <!-- optional; rendered by the surface header -->
  [tone]="'neutral'"       <!-- surface tone; default neutral -->
  [className]="extra"      <!-- appended to the root slot on the surface element -->
  [enableDarkMode]="true"  <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

No outputs. `uid`, `locale` and `refreshing` complete the `IDecafComponent` surface. Derived
members: `fields()`, `heading()` and `emptyLabel()` are `computed()` signals — read them, never
assign them.

## Behavior contracts

- Projection order is `Model.uiPropertiesOf` declaration order refined by the decoration's numeric
  `order`; properties hidden by a visibility gate (for example `@hideOn(OperationKeys.CREATE)`) are
  dropped. `field-projection.ts` owns the algorithm and stays byte-identical.
- Heading precedence: explicit `title` input, then the `@uimodel` `props.title`, then the
  humanized class name.
- The template keeps the `@switch` divider/badge/text branches and the `@empty` branch; the empty
  state renders the `primitives.noUiProperties` translation when the host provides a
  `TranslateService`, else the English `No UI properties` fallback.
- Every slot of `primitiveModelTheme` (`root`, `divider`) renders through the component; the spec
  proves both by reading the theme constant, never a hardcoded class.

## Gotchas

- Do not regress the empty-state behavior or its two tests: the English fallback without a
  translate service and the translated label through the service.
- The root slot (`block`) plus `className` are bound once, on the `ngx-decaf-primitive-surface`
  host element (`elementClass`), never on the outer component host.
- The `dcf-primitive-divider` hook stays inside the divider slot; the untouched text primitive's
  `.dcf-primitive-text__value` is what the specs query for text fields.
- The divider is a real `<hr>`; layout utilities live in the theme, not in the stylesheet.

## Spec

`primitive-model.component.spec.ts` — the two empty-state tests, the projection (order, `order`
refinement, humanized labels, kinds, hidden drop), heading precedence, surface passthrough, both
theme slots through the DOM, the `IDecafComponent` signals and the dark toggle. Run:

```bash
npm run test:fast -- --include='**/primitive-model.component.spec.ts'
```
