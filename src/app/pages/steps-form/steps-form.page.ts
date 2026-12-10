/**
 * @module app/pages/steps-form/steps-form.page
 * @description Stepped form demo page.
 * @summary Renders {@link SteppedForm} through the unified `ngx-decaf-renderer` backed by
 * `DcfCrudWizardComponent` and displays the submitted payload on completion.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { IonContent } from '@ionic/angular';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfCrudFieldComponent } from '../../../lib/components/crud-field/crud-field.component';
import { DcfCrudWizardComponent } from '../../../lib/components/crud-wizard/crud-wizard.component';
import { DcfFieldsetComponent } from '../../../lib/components/fieldset/fieldset.component';
import { DcfRendererComponent } from '../../../lib/components/renderer/renderer.component';
import { getLogger } from '../../../lib/shared/helpers';
import type { IBaseCustomEvent } from '../../../lib/shared/interfaces';
import type { KeyValue } from '../../../lib/shared/types';
import { SteppedForm } from '../../forms/SteppedForm';

/** Stepped form demo page. */
@Component({
  selector: 'app-steps-form',
  templateUrl: './steps-form.page.html',
  styleUrl: './steps-form.page.scss',
  imports: [
    CommonModule,
    IonContent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfRendererComponent,
  ],
  providers: [DcfCrudWizardComponent, DcfCrudFieldComponent, DcfFieldsetComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepsFormPage {
  /** Decorated multi-step form model rendered by the wizard. */
  protected readonly model = new SteppedForm({});

  /** Renderer globals fixing the form in CREATE mode. */
  protected readonly globals: KeyValue = { operation: OperationKeys.CREATE };

  /** Latest submitted form payload shown as immediate feedback after final step submission. */
  protected readonly submittedData = signal<unknown>(undefined);

  /** Handles submit notifications emitted by the renderer. */
  protected handleSubmit(event: IBaseCustomEvent): void {
    const payload = event?.data ?? event;
    this.submittedData.set(payload);
    getLogger(this).info(`Submit event: ${JSON.stringify(payload)}`);
  }
}
