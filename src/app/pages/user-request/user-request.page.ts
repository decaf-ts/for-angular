/**
 * @module app/pages/user-request/user-request.page
 * @summary Demo page driving the app's `user-data` handler through the static dispatch API:
 * `UserRequestHandler.handle(request, renderingEngine)` resolves the handler class by
 * `request.type` via `@userRequest` metadata, instantiates it with the facade and calls `handle`.
 * @description Preserves the upstream `request-user-data`, `user-request-result` and
 * `user-request-error` test hooks while rendering with our kit components (`DcfContainerComponent`,
 * `DcfCardComponent`, `DcfCardTitleComponent`, `DcfCardDescriptionComponent`, `DcfButtonComponent`)
 * under `ChangeDetectionStrategy.OnPush`.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EnvironmentInjector, inject, signal } from '@angular/core';
import { UserRequestHandler } from '@decaf-ts/ui-decorators/user-requests';
import { IonContent } from '@ionic/angular';
import { DcfButtonComponent } from '../../../lib/components/button/button.component';
import {
  DcfCardComponent,
  DcfCardDescriptionComponent,
  DcfCardTitleComponent,
} from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfCrudFieldComponent } from '../../../lib/components/crud-field/crud-field.component';
import { DcfCrudWizardComponent } from '../../../lib/components/crud-wizard/crud-wizard.component';
import { DcfModalComponent } from '../../../lib/components/modal/modal.component';
import { UserDataForm } from '../../forms/UserDataForm';
import '../../user-requests/handlers/user-data-handler';
import type { UserData } from '../../user-requests/handlers/user-data-handler';
import { AngularUserRequestRenderingContext } from '../../user-requests/user-request-rendering-context';

/** User request demo page. */
@Component({
  selector: 'app-user-request',
  templateUrl: './user-request.page.html',
  styleUrl: './user-request.page.scss',
  imports: [
    CommonModule,
    IonContent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfCardDescriptionComponent,
    DcfButtonComponent,
  ],
  providers: [DcfModalComponent, DcfCrudWizardComponent, DcfCrudFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserRequestPage {
  /** Resolved user data returned by the latest request. */
  protected readonly result = signal<UserData | undefined>(undefined);

  /** Error raised by cancellation or invalid submission on the latest request. */
  protected readonly error = signal<Error | undefined>(undefined);

  /** Whether a user request modal is currently awaiting resolution. */
  protected readonly pending = signal(false);

  private requestCounter = 0;

  private readonly context = new AngularUserRequestRenderingContext(inject(EnvironmentInjector));

  /** Dispatches a `user-data` user request through the shared engine and records its outcome. */
  async handleRequestUserData(): Promise<void> {
    if (this.pending()) return;
    this.result.set(undefined);
    this.error.set(undefined);
    this.pending.set(true);
    try {
      const resolved = (await UserRequestHandler.handle(
        {
          id: `user-data-${++this.requestCounter}`,
          type: 'user-data',
          payload: new UserDataForm({}),
        },
        this.context
      )) as UserData;
      this.result.set(resolved);
    } catch (error) {
      this.error.set(error as Error);
    } finally {
      this.pending.set(false);
    }
  }
}
