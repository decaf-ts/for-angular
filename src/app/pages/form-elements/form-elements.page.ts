/**
 * @module app/pages/form-elements/form-elements.page
 * @description Owner validation page for every library form element.
 * @summary Shows three model-driven forms: one wrapped by `ngx-decaf-crud-field` (the normal
 * `@uielement` path), one unwrapped (each element by its own tag), and one dynamic (a multiple
 * fieldset whose row input joins the form group after the first render), so label, hint and
 * error placement can be compared per element and the late-join control path is proven.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfRendererComponent } from '../../../lib/components/renderer/renderer.component';
import { DcfGridDirective } from '../../../lib/directives/grid/grid.directive';
import { FormElementsDynamicForm } from '../../forms/FormElementsDynamicForm';
import { FormElementsUnwrappedForm } from '../../forms/FormElementsUnwrappedForm';
import { FormElementsWrappedForm } from '../../forms/FormElementsWrappedForm';

/**
 * @description Form-elements validation page.
 * @summary Hosts three independent `ngx-decaf-renderer` roots, one per form model, each owning
 * its own render session and form group. Library components self-register through `@Dynamic()`
 * and are listed in `imports` only.
 */
@Component({
  selector: 'app-form-elements',
  templateUrl: './form-elements.page.html',
  styleUrl: './form-elements.page.scss',
  imports: [
    IonContent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfContainerComponent,
    DcfRendererComponent,
    DcfGridDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormElementsPage {
  /**
   * @description CREATE operation for both forms (validation screen, no record loaded).
   */
  readonly createOperation = OperationKeys.CREATE;

  /**
   * @description Wrapped model: every crud-field-dispatchable element behind the wrapper.
   */
  readonly wrappedForm = new FormElementsWrappedForm();

  /**
   * @description Unwrapped model: every element by its own tag.
   */
  readonly unwrappedForm = new FormElementsUnwrappedForm();

  /**
   * @description Dynamic model: multiple fieldset whose row input joins the form group late.
   */
  readonly dynamicForm = new FormElementsDynamicForm();
}
