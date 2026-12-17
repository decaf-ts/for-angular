# App component and app service templates

## App component

Create one ONLY when a library component cannot do the job (check the component READMEs first). A gap that any app would have is fixed in the library, not cloned in the app.

Folder `src/app/components/<name>/`: `<name>.component.ts`, `theme.ts`, `README.md`, `<name>.component.spec.ts` (and `.scss` when needed). Selector `app-<name>`, class `App<Name>Component`.

### `theme.ts` — the component's class map, constants and types

```ts
export const app<Name>Theme = {
  root: 'flex flex-col gap-3',
  item: 'pb-3',
} as const;
```

### `<name>.component.ts`

```ts
/**
 * @module app/components/<name>/<name>.component
 * @description <What it renders>.
 */
import { ChangeDetectionStrategy, Component, model, output } from '@angular/core';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { DcfBaseDirective, DcfCheckboxComponent, Dynamic } from '@decaf-ts/for-angular';
import { app<Name>Theme } from './theme';

@Dynamic()                                     // registers `app-<name>` so models can render it by tag
@Component({
  selector: 'app-<name>',
  imports: [DcfCheckboxComponent],             // library components it uses
  template: `
    <div [class]="theme.root">
      <ngx-decaf-checkbox
        [class]="theme.item"
        label="<key>.option.label"
        [checked]="option()"
        (changeEvent)="optionChanged.emit($event)"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App<Name>Component extends DcfBaseDirective {
  /** Registries the engine fills, so a model handler's `render` hook reaches this component. */
  override readonly handlers = model<Record<string, UIFunctionLike>>({});
  override readonly events = model<Record<string, UIFunctionLike>>({});

  /** `model()`, not `input()`: a handler can only write `model()` signals. */
  readonly option = model(true);
  readonly optionChanged = output<{ value?: unknown }>();

  protected readonly theme = app<Name>Theme;
}
```

### Registering it

The component registers when its module is evaluated. List it ONCE, in the `static ngxProviders` of the route model that renders it by tag:

```ts
import { App<Name>Component } from '../components/<name>/<name>.component';

@uilayout('ngx-decaf-section', true)
@model()
export class <Page>PageModel extends Model {
  static ngxProviders = [App<Name>Component];

  @uielement('app-<name>', { option: true })
  @uionrender(() => <Page>Handler)
  panel!: string;
}
```

Used only as a static child in another template: add it to that component's `imports`, not to `ngxProviders`.

### `README.md`

What it is, its inputs and outputs, behavior contracts, gotchas, and one usage example. Update it in the same change as the component.

## App service

Folder `src/app/services/`, file `<name>.service.ts`. A plain Angular service; reach a model's repository through the engine.

```ts
/**
 * @module app/services/<name>.service
 * @description <What it does>.
 */
import { Injectable, signal } from '@angular/core';
import { getModelAndRepository, type DecafRepository } from '@decaf-ts/for-angular';
import type { Model } from '@decaf-ts/decorator-validation';
import { <Name>Model } from '../models/<Name>Model';

@Injectable({ providedIn: 'root' })
export class <Name>Service {
  readonly items = signal<<Name>Model[]>([]);

  async load(): Promise<void> {
    const repository = getModelAndRepository(<Name>Model.name)?.repository as DecafRepository<Model> | undefined;
    if (!repository) return;
    this.items.set((await repository.select().execute()) as <Name>Model[]);
  }
}
```

Inject it in an Ionic page with `inject(<Name>Service)`. A library-wide service (used by any app) goes in the library, not here.
