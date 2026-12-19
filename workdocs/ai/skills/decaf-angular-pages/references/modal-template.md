# Modal template

Modals are opened from code (a handler or a page method) with the helpers exported by `@decaf-ts/for-angular`. Each helper creates the modal, presents it and returns the `IonModal`; read the outcome with `await modal.onDidDismiss()` (`role` is `'confirm'` or `'cancel'`). Component contract: the `ngx-decaf-modal` README (`lib/components/modal/README.md` in the package).

## 1. A form in a modal

```ts
import { getNgxModalCrudComponent } from '@decaf-ts/for-angular';
import { <Name>Form } from '../forms/<Name>Form';

const modal = await getNgxModalCrudComponent(new <Name>Form({}), { title: '<key>.title' });
const { data, role } = await modal.onDidDismiss();
if (role === 'confirm') {
  // data: what the form submitted
}
```

- Without `handlers` in the props, the form's submit confirms the modal with the submitted event.
- The form's own submit handler that persists through `this.submit(...)` confirms on success and cancels on failure: the opener decides what happens next.
- Default operation is CREATE; pass `{ operation: OperationKeys.UPDATE }` in the props to edit.

## 2. Any component in a modal (by tag)

```ts
import { OperationKeys } from '@decaf-ts/db-decorators';
import { getNgxModalComponent } from '@decaf-ts/for-angular';

const modal = await getNgxModalComponent({
  title: '<key>.title',
  tag: 'ngx-decaf-<component>',                 // or an app component tag (listed in a model's ngxProviders)
  globals: { operation: OperationKeys.CREATE },  // inputs forwarded to the component
});
const { data, role } = await modal.onDidDismiss();
```

## 3. Confirm / alert

```ts
import { presentModalConfirm } from '@decaf-ts/for-angular';

await presentModalConfirm({ data: { uid, item, pk } });          // translated message per CRUD role
await presentModalConfirm({ data: { uid, item, pk }, alert: true }); // danger OK-only alert
```

`requireConfirmCode` asks the user to type a 6-character code before the confirm button unlocks.

## 4. Opening a modal from a page model button

```ts
// model property
@uielement('ngx-decaf-button', { label: '<key>.open', type: 'button' })
@uionclick(() => <Name>Handler)
open!: string;

// handler
export class <Name>Handler extends NgxEventHandler {
  override async handleClick(_component: unknown, _event?: unknown, prop?: unknown): Promise<void> {
    if (prop !== 'open') return;
    const modal = await getNgxModalCrudComponent(new <Name>Form({}), { title: '<key>.title' });
    const { data, role } = await modal.onDidDismiss();
    if (role === 'confirm') {
      // use data
    }
  }
}
```

## 5. Confirm before an action (button or row action)

The click handler receives `(component, event, prop, uid, model)`; for a list or table row action, `model` is the row
record. Inside handler members `this` is the rendered component, so `this.injector` is its injector: pass it to the
modal helper and get app services from it.

```ts
import { Router } from '@angular/router';
import { ActionRoles, getLogger, getNgxToast, NgxEventHandler, presentModalConfirm } from '@decaf-ts/for-angular';
import { <Name>Service } from '../services/<name>.service';
import type { <Name>Model } from '../models/<Name>Model';

export class <Name>ActionHandler extends NgxEventHandler {
  declare router: Router;

  override async handleClick(_c: unknown, _e: unknown, prop: string, _uid: string, row?: <Name>Model): Promise<void> {
    if (prop !== 'archive' || !row) return; // branch on the properties this handler serves

    const message = (await this.translate('<key>.archive.confirm', { '0': row.title })) as string;
    const modal = await presentModalConfirm({ message, requireConfirmCode: true }, ActionRoles.confirm, this.injector);
    const { role } = await modal.onDidDismiss();
    if (role !== ActionRoles.confirm) return;

    try {
      await this.injector.get(<Name>Service).archive(row.id);
      await getNgxToast().success((await this.translate('<key>.archive.done')) as string);
      await this.router.navigateByUrl('/<name>', { replaceUrl: true, onSameUrlNavigation: 'reload' });
    } catch (error: unknown) {
      getLogger(this).error(`${(error as Error)?.message ?? error}`);
      await getNgxToast().error((await this.translate('<key>.archive.error')) as string);
    }
  }
}
```

- `handleClick` replaces the component's click: it owns the action.
- Check the dismiss `role` before changing anything.

## 6. Controlled modal in an Ionic page template

```html
<ngx-decaf-modal
  [(isOpen)]="showModal"
  [title]="'<key>.title'"
  [tag]="'ngx-decaf-<component>'"
  [globals]="{ operation: 'create' }"
  (willDismissEvent)="handleDismiss($event)"
/>
```

`showModal` is a `model()`/`signal` on the page; closing flips it back.
