# `@decaf-ts/for-angular/primitives`

Reusable, decorated-model UI primitives: the text, badge, stack, surface and
decorated-model renderer components plus the shared tone/field helpers.

The entry point adds no feature-specific runtime dependency. It reuses the
required root peers: `@angular/*`, `@decaf-ts/db-decorators`,
`@decaf-ts/decoration`, `@decaf-ts/decorator-validation` and
`@decaf-ts/ui-decorators`.

## Install

```bash
npm install @decaf-ts/for-angular
```

No extra peer packages are required for this entry point.

## Components

| Selector | Class | Purpose |
| --- | --- | --- |
| `ngx-decaf-primitive-text` | `PrimitiveTextComponent` | Labelled text value; `variant` is `text`, `code` or `strong`. |
| `ngx-decaf-primitive-badge` | `PrimitiveBadgeComponent` | Labelled value rendered as a badge. |
| `ngx-decaf-primitive-stack` | `PrimitiveStackComponent` | Flex stack with `direction`, `gap`, `align`, `justify` and `wrap`. |
| `ngx-decaf-primitive-surface` | `PrimitiveSurfaceComponent` | Titled surface/card wrapper with an optional subtitle. |
| `ngx-decaf-primitive-model` | `PrimitiveModelComponent` | Renders a Decaf `Model` from its `@uimodel`/`@uielement` decoration. |

Every component accepts `tone` (`neutral`, `accent`, `success`, `warning`,
`danger`, `muted`) where it applies.

## Usage

```ts
import { Component } from "@angular/core";
import { PrimitiveModelComponent } from "@decaf-ts/for-angular/primitives";

@Component({
  standalone: true,
  imports: [PrimitiveModelComponent],
  template: `<ngx-decaf-primitive-model [model]="record" title="Snapshot" />`,
})
export class RecordPanelComponent {
  record = /* decorated Decaf model instance */;
}
```

`PrimitiveModelComponent` projects the decorated fields through
`projectDecoratedModel`, derives headings with
`resolveDecoratedModelHeading`, and shares the `PrimitiveField`,
`PrimitiveFieldKind` and `PrimitiveTone` types.

## License

MPL-2.0. See the package `LICENSE.md`.
