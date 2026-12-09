# Analysis — list-item props leak into form field definitions (`@decaf-ts/ui-decorators`)

**Origin:** engine learning study, 2026-10-07 (item 5 of `ENGINE-LEARNING-REPORT.md`).
**Status:** analysis only. No ticket yet; decide first whether it is a design problem or accepted behavior.
**Owner view (2026-10-07):** expected behavior; a component renders only the props that carry values.

## What happens

In `toFieldDefinition` (`node_modules/@decaf-ts/ui-decorators/lib/esm/ui/Rendering.js`) one variable, `childProps` (line 227), is used for two different jobs:

1. **Accumulator of the list item definition.** The `@uilistprop`/`@uitablecol` branch (lines 316-330) rebuilds it as `{ tag, props: { ...childProps.props, mapper, ...itemProps } }` and `mapper` grows with every list property.
2. **Base of every form field's props.** The `@uielement` branch (lines 349-355) starts with `Object.assign({}, childProps?.props, uiProps.props, ...)`, and its tag falls back to `childProps?.tag` (line 359).

Because the model's properties are walked in declaration order, every field processed AFTER the first list property inherits the item props (`mapper`, `sequence`, `icon`, the item props from `@uilistmodel`). Fields before it stay clean.

Observed by `src/lib/engine/contract/ui-decorators-modes-contract.spec.ts` (test named `QUIRK: the accumulated mapper and sequence leak...`): the first field has no `mapper`; the second has `mapper` and `sequence`.

## Why it may be acceptable

- A component only reads the inputs it declares, so extra props are inert for most fields.
- The list item and the form are rendered by different components; only the one that reads `mapper` uses it.

## Why it may be a design problem (not verified in the engine)

| Risk | Detail |
| --- | --- |
| Order dependence | The same model gives different field props depending on where `@uilistprop` sits among the properties. Reordering properties changes the form definition. |
| Name collisions | Item props such as `icon`, `title`, `render` or `sequence` can collide with real inputs of a field component (`icon` is a plausible field input). The collision is silent. |
| Tag fallback | `childProps?.tag` is the list item tag. A `@uielement` without its own tag, after a list property, would resolve to the list item component. Whether a tagless `@uielement` exists in practice was not checked. |
| Shared mutable `mapper` | The same `mapper` object is referenced by every spread, so later list properties mutate props already placed on earlier definitions. |

## Open questions for the later review

1. Does the local engine drop or forward undeclared props to a field component? (If forwarded to the DOM or to a generic container, the leak becomes visible.)
2. Is there any real model where a form field gets an unwanted `icon`/`sequence` today?
3. Would upstream `for-angular` / `ew-frontend` models hit it (they mix `@uilistprop` and `@uielement` in one model)?

## Possible directions (not decided)

- Fix in `ui-decorators`: keep two variables, one for the item definition and one for field props; never seed field props from the item accumulator.
- Keep as is and document it as the library contract, with the contract spec as the guard.
- Strip the item-only keys (`mapper`, `sequence`, item `icon`) from field definitions in the local engine after `getDecorators` (a workaround in the wrong layer; listed only for completeness).

Any change belongs to `ui-decorators` (outside this repository), so the ticket, if opened, is an upstream issue plus a local contract-spec update.
