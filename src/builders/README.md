# `@decaf-ts/for-angular/builders`

Builders secondary entry point (`src/builders/`). It bundles two components:

| Selector | Component | Docs |
| --- | --- | --- |
| `ngx-decaf-builder-dashboard` | `DcfBuilderDashboardComponent` — editable GridStack dashboard | [dashboard/README.md](dashboard/README.md) |
| `ngx-decaf-model-builder` | `DcfModelBuilderComponent` — runtime Decaf model builder | [model/README.md](model/README.md) |

The entry is one bundle with GridStack, so a consumer of either component installs the optional
peer `gridstack` (`^14.0.0`):

```bash
npm install @decaf-ts/for-angular gridstack
```

## Exports

- Dashboard builder: `DcfBuilderDashboardComponent`, `DcfDashboardCatalogService`, `builderDashboardTheme`
  and its types.
- Model builder: `DcfModelBuilderComponent`, `modelBuilderTheme`, `ModelBuilderBlacklist` and its types
  (`IModelBuilderTheme`, `ModelConfig`, `PropertyConfig`, `InnerModelErrors`, ...).

Import from the entry, never from `src/builders/**` internal paths:

```ts
import {
  DcfBuilderDashboardComponent,
  DcfModelBuilderComponent,
} from '@decaf-ts/for-angular/builders';
```

Both components register themselves through `@Dynamic()` when the entry is evaluated. A page model
that renders one by tag lists it in `static ngxProviders`; the graph editor host registers the model
builder through `{ provide: GRAPH_MODEL_BUILDER_COMPONENT, useValue: DcfModelBuilderComponent }`.

## Gotcha

`ngx-decaf-model-builder` is shared with `GraphModelBuilderHostComponent` in `diagrams`; import only one
of the two classes in a template that places the tag.

## Spec

`public-api.spec.ts` proves both exports and both model-builder registrations; each component keeps its
own spec beside it.
