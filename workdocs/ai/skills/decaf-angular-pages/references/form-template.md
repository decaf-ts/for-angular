# Form template

A form is a model without a repository (no `@pk()`/`@id()`): same `@model()` and decorators as any model, file in `src/app/forms/<Name>Form.ts`. Replace `<Name>` (PascalCase), `<name>` (kebab-case) and `<key>` (i18n prefix). Decorator reference: [`model-decorators.md`](../../decaf-angular-renderer/references/model-decorators.md).

**A form ALWAYS declares a submit handler.** Without one, the submit goes to the default transaction handler, which looks for a repository the form does not have.

The flow after submit lives in one of two places:

| Who handles the submit | When | Section |
| --- | --- | --- |
| The handler (toast, navigation, call a service) | Default | [2](#2-submit-handler-the-handler-owns-the-flow) |
| An Ionic page that hosts the form and listens to the renderer | The page must show or react to the result (result panel, next step on the screen) | [3](#3-ionic-page-that-owns-the-flow) |

## 1. Form model

Every field type the crud-field dispatches, with its validators:

```ts
/**
 * @module app/forms/<Name>Form
 * @description <Name> form.
 */
import {
  date,
  email,
  list,
  max,
  min,
  minlength,
  model,
  Model,
  type ModelArg,
  password,
  required,
  url,
} from '@decaf-ts/decorator-validation';
import { ComponentEventNames, HTML5InputTypes, uielement, uihandlers, uimodel } from '@decaf-ts/ui-decorators';
import { <Name>SubmitHandler } from '../handlers/<Name>SubmitHandler';

const CHOICES = [
  { value: 'red', text: '<key>.options.red' },
  { value: 'green', text: '<key>.options.green' },
  { value: 'blue', text: '<key>.options.blue' },
];

@uimodel('ngx-decaf-crud-form', { buttons: { clear: false } })
@uihandlers({ [ComponentEventNames.Submit]: <Name>SubmitHandler })
@model()
export class <Name>Form extends Model {
  @required()
  @minlength(3)
  @uielement('ngx-decaf-crud-field', {
    label: '<key>.text.label',
    placeholder: '<key>.text.placeholder',
    helperText: '<key>.text.hint',
    type: HTML5InputTypes.TEXT,
  })
  text?: string;

  @required()
  @min(0)
  @max(10)
  @uielement('ngx-decaf-crud-field', {
    label: '<key>.number.label',
    type: HTML5InputTypes.NUMBER,
    min: 0,
    max: 10,
  })
  number?: number;

  @required()
  @email()
  @uielement('ngx-decaf-crud-field', { label: '<key>.email.label', type: HTML5InputTypes.EMAIL })
  email?: string;

  @required()
  @password()
  @uielement('ngx-decaf-crud-field', { label: '<key>.password.label', type: HTML5InputTypes.PASSWORD })
  password?: string;

  @minlength(5)
  @uielement('ngx-decaf-crud-field', { label: '<key>.notes.label', type: HTML5InputTypes.TEXTAREA, rows: 4 })
  notes?: string;

  @required()
  @uielement('ngx-decaf-crud-field', {
    label: '<key>.select.label',
    placeholder: '<key>.select.placeholder',
    type: HTML5InputTypes.SELECT,
    options: CHOICES,
  })
  select?: string;

  @list(String)                                   // array value
  @uielement('ngx-decaf-crud-field', {
    label: '<key>.multiSelect.label',
    type: HTML5InputTypes.SELECT,
    multiple: true,
    options: CHOICES,
  })
  multiSelect?: string[];

  @required()
  @uielement('ngx-decaf-crud-field', { label: '<key>.radio.label', type: HTML5InputTypes.RADIO, options: CHOICES })
  radio?: string;

  @required()
  @uielement('ngx-decaf-crud-field', { label: '<key>.agree.label', type: HTML5InputTypes.CHECKBOX })
  agree?: boolean;

  @required()
  @date('yyyy-MM-dd')
  @uielement('ngx-decaf-crud-field', { label: '<key>.birthdate.label' })
  birthdate?: Date;

  @url()
  @uielement('ngx-decaf-crud-field', { label: '<key>.website.label', type: HTML5InputTypes.URL })
  website?: string;

  @uielement('ngx-decaf-crud-field', { label: '<key>.file.label', type: HTML5InputTypes.FILE })
  file?: string;                                   // base64 data URL

  @list(String)
  @uielement('ngx-decaf-crud-field', { label: '<key>.files.label', type: HTML5InputTypes.FILE, multiple: true })
  files?: string[];

  constructor(args: ModelArg<<Name>Form> = {}) {
    super(args);
  }
}
```

- Labels, placeholders, hints and option texts are i18n keys.
- `type` is declared on every field that is not plain text: undeclared, it is inferred from the TS type.
- Validation feedback is automatic: the crud-form marks the controls touched and blocks an invalid submit before the handler runs.

### Fields in columns

Make the form a layout and place each field:

```ts
import { uilayout, uilayoutprop } from '@decaf-ts/ui-decorators';

@uilayout('ngx-decaf-crud-form', true, 1, { borders: false })   // replaces @uimodel
@uihandlers({ [ComponentEventNames.Submit]: <Name>SubmitHandler })
@model()
export class <Name>Form extends Model {
  @uielement('ngx-decaf-crud-field', { label: '<key>.first.label' })
  @uilayoutprop(1)            // one column
  first?: string;

  @uielement('ngx-decaf-crud-field', { label: '<key>.last.label' })
  @uilayoutprop(1)            // next to it
  last?: string;

  @uielement('ngx-decaf-crud-field', { label: '<key>.notes.label', type: HTML5InputTypes.TEXTAREA })
  @uilayoutprop('expand')     // the rest of the row
  notes?: string;
}
```

### Wizard (steps)

```ts
import { uipageprop, uisteppedmodel } from '@decaf-ts/ui-decorators';

@uisteppedmodel(
  'ngx-decaf-crud-wizard',
  [
    { title: '<key>.step1.title', description: '<key>.step1.description' },
    { title: '<key>.step2.title', description: '<key>.step2.description' },
  ],
  true,
  { cols: 2, rows: 2 }
)
@uihandlers({ [ComponentEventNames.Submit]: <Name>SubmitHandler })
@model()
export class <Name>Form extends Model {
  @required()
  @uielement('ngx-decaf-crud-field', { label: '<key>.name.label' })
  @uipageprop(1)              // step 1
  name!: string;

  @required()
  @email()
  @uielement('ngx-decaf-crud-field', { label: '<key>.email.label' })
  @uipageprop(2)              // step 2
  @uilayoutprop(1)
  email!: string;
}
```

A nested group inside a step: `@uichild(OtherModel.name, 'ngx-decaf-fieldset', { borders: true })` + `@uipageprop(n)`.

## 2. Submit handler (the handler owns the flow)

File `src/app/handlers/<Name>SubmitHandler.ts`. `handle` receives the submit event; `event.data` holds the form values.

```ts
/**
 * @module app/handlers/<Name>SubmitHandler
 * @description Submit of the <name> form.
 */
import { Router } from '@angular/router';
import { getNgxToast, NgxEventHandler, type ICrudFormEvent, type KeyValue } from '@decaf-ts/for-angular';
import type { <Name>Form } from '../forms/<Name>Form';

export class <Name>SubmitHandler extends NgxEventHandler {
  declare router: Router;

  override async handle(event?: ICrudFormEvent<<Name>Form>): Promise<void> {
    const data = (event?.data ?? {}) as KeyValue;

    // do the work: call a service, validate across fields, ...
    const ok = Boolean(data['text']);

    await getNgxToast().create({
      message: ok ? '<key>.saved' : '<key>.failed',
      duration: 3000,
      color: ok ? 'dark' : 'danger',
      position: 'top',
    });

    if (ok) await this.router?.navigate(['/dashboard']);
  }
}
```

A submit handler that only validates and does nothing else is valid: `override async handle(): Promise<void> {}`.

## 3. Ionic page that owns the flow

The handler hands the result to the hosting page: it re-emits the event on the instance's `listenEvent` (the third argument of `handle`). The page renders the form with `ngx-decaf-renderer` and catches it in `(listenEvent)`.

Handler:

```ts
import type { Model } from '@decaf-ts/decorator-validation';
import { getNgxToast, NgxEventHandler, type CrudEvent, type DcfBaseDirective, type KeyValue } from '@decaf-ts/for-angular';

export const <NAME>_SUBMITTED_EVENT = '<name>:submitted';

export class <Name>SubmitHandler extends NgxEventHandler {
  override async handle(event?: CrudEvent<Model>, data?: unknown, instance?: unknown): Promise<void> {
    const payload = event?.data ?? data;

    const target = instance as Partial<Pick<DcfBaseDirective, 'listenEvent'>> | undefined;
    target?.listenEvent?.emit({ ...(event ?? {}), name: <NAME>_SUBMITTED_EVENT, handler: undefined, data: payload } as never);

    await getNgxToast().success('<key>.submitted');
  }
}
```

Page `src/app/pages/<name>/<name>.page.ts`:

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { IonContent } from '@ionic/angular';
import {
  DcfCardComponent,
  DcfCardTitleComponent,
  DcfContainerComponent,
  DcfRendererComponent,
  type IBaseCustomEvent,
  type KeyValue,
} from '@decaf-ts/for-angular';
import { <Name>Form } from '../../forms/<Name>Form';

@Component({
  selector: 'app-<name>',
  templateUrl: './<name>.page.html',
  styleUrl: './<name>.page.scss',
  imports: [IonContent, DcfContainerComponent, DcfCardComponent, DcfCardTitleComponent, DcfRendererComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class <Name>Page {
  protected readonly model = new <Name>Form({});
  protected readonly globals: KeyValue = { operation: OperationKeys.CREATE };
  protected readonly submitted = signal<unknown>(undefined);

  protected handleSubmit(event: IBaseCustomEvent): void {
    this.submitted.set(event?.data ?? event);
  }
}
```

Page `<name>.page.html`:

```html
<ion-content data-testid="<name>-page">
  <ngx-decaf-container>
    <ngx-decaf-card>
      <ngx-decaf-card-title
        data-testid="<name>-title"
        content="<key>.title"
        [translatable]="true"
      />
      <ngx-decaf-renderer
        [model]="model"
        [globals]="globals"
        (listenEvent)="handleSubmit($event)"
      />
      @if (submitted(); as result) {
        <div
          role="status"
          aria-live="polite"
          data-testid="<name>-result"
        >
          <ngx-decaf-card-title
            ariaLevel="2"
            content="<key>.submitted"
            [translatable]="true"
          />
        </div>
      }
    </ngx-decaf-card>
  </ngx-decaf-container>
</ion-content>
```

Route: `{ path: '<name>', loadComponent: () => import('./pages/<name>/<name>.page').then((m) => m.<Name>Page), menu: { label: 'menu.<key>' } }`.

## 4. Form as its own route (no page)

```ts
{
  path: '<name>',
  model: () => import('./forms/<Name>Form').then((m) => m.<Name>Form),
  isCrud: false,                          // a form has no list and no CRUD children
  title: 'menu.<key>',
  menu: { label: 'menu.<key>', icon: 'ti-forms' },
},
```

The default page renders it; the submit handler owns the flow (section 2).

## Checklist

- [ ] File in `src/app/forms/`, no `@pk()`/`@id()`, `@uihandlers({ [ComponentEventNames.Submit]: ... })` declared.
- [ ] Every string an i18n key in `en.json` and `pt.json`.
- [ ] Submit with empty required fields shows the errors and does not call the handler.
- [ ] Valid submit runs the handler (toast / navigation / page result).
