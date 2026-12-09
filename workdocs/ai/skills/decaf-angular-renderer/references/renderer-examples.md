# Renderer examples

These examples are intentionally small usage patterns for [`DcfRendererComponent`](file:///home/demerson/development/saaskit/angular/src/lib/components/renderer/renderer.component.ts). They document the public contract; implementation details remain in the canonical [renderer architecture reference](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/references/renderer-architecture.md).

## Model source

Use a decorated model instance or a registered model name when model metadata should produce the root and descendants.

```html
<ngx-decaf-renderer
  [model]="model"
  [operation]="'update'"
  [modelId]="id"
  [globals]="{ operation: 'update' }"
  (listenEvent)="handleRendererEvent($event)"
/>

<ngx-decaf-renderer [model]="'UserModel'" [operation]="'create'" />
```

Do not copy model decorator metadata into `props` to force a direct component path. Choose `[tag]` when explicit component selection is the actual requirement.

## Direct component source

Use a selector/tag or Angular `Type` for a self-contained component. An explicit tag also
overrides the component selected from a model's decoration.

```html
<ngx-decaf-renderer
  [tag]="'ngx-decaf-crud-form'"
  [props]="{ showCancelButton: true }"
  [children]="fieldDefinitions"
  [operation]="'create'"
/>
```

The component still receives `operation: 'create'`; selecting a tag does not remove execution context.

## Recursive definition and session

Composite components pass prepared definitions to nested renderers and share the owning session and form context.

```html
<ngx-decaf-renderer
  [definition]="column.definition"
  [session]="session()"
  [operation]="operation()"
  [parentForm]="parentForm()"
  (listenEvent)="handleEvent($event)"
/>
```

The root renderer owns the session. Descendants borrow it and never destroy it. A standalone `[definition]` without `[session]` is a new root and does not inherit the full request context.

## Globals

```html
<ngx-decaf-renderer
  [model]="model"
  [globals]="{ locale: 'en', theme: 'dark', context: 'admin', operation: 'create' }"
/>
```

The root receives the globals. Only supported inheritable values such as `locale`, `theme`, and `context` flow down automatically, and child-local props win.

## Runtime model builder

A model builder creates a decorated runtime model and previews it through the same model source:

```html
<ngx-decaf-model-builder [preview]="true" />
```

Before preview, every component the generated model can materialize must be registered. The builder already keeps its renderable catalog in its own `providers` (`{ provide: CPTKN, useValue: provideDecafDynamicComponents(DcfCrudFormComponent, ...) }`), and every listed component is a library component that registers itself through `@Dynamic()`. The hosting page or route therefore lists nothing: not the builder, not the form components. A registry gap (an app component the model renders by tag, never imported) makes the renderer appear empty even though the host page loaded correctly; list such an app component once, in the generated or route model's `static ngxProviders` (or import its module before preview); a lazy route model (always preferred) lists nothing in the route, an eager constructor route spreads `providers: [...XModel.ngxProviders]`.

Never register components imperatively through `NgxRenderingEngine` in a constructor or page.

## Page boundary

The renderer inherits model CRUD through `DcfRenderableComponentDirective`. The engine binds
outputs once; `subscribeEvents(session)` routes their payloads to `DcfModelDirective.handleEvent`.
Submit is handled there. A page listener handles the remaining bubbled domain/navigation events.

```ts
handleRendererEvent(event: unknown): void {
  // Handle bubbled custom actions; standard submit is consumed by the model directive.
}
```

See the canonical [`model.page.ts`](file:///home/demerson/development/saaskit/angular/src/app/pages/model/model.page.ts) and the [renderer architecture reference](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/references/renderer-architecture.md) for the complete flow.
