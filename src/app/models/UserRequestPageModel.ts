/**
 * @module app/models/UserRequestPageModel
 * @description Route model for `/models/user-request-model`.
 * @summary Mirrors the `/features/user-request` demo page through `DcfPageComponent`,
 * `ngx-decaf-section`, and {@link UserRequestPageHandler}. `UserDataForm` itself stays the modal
 * request payload rather than a standalone CRUD model route.
 */
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilayout, uilayoutprop, uionclick, uionrender } from '@decaf-ts/ui-decorators';
import { DcfCrudWizardComponent } from '../../lib/components/crud-wizard/crud-wizard.component';
import { DcfSectionComponent } from '../../lib/components/section/section.component';
import { USER_REQUEST_OUTPUT_CLASS, UserRequestPageHandler } from '../handlers/UserRequestPageHandler';

/**
 * @description Root section model driving the `user-data` modal request flow on the models group.
 * @class UserRequestPageModel
 * @extends {Model}
 * @memberOf module:app/models/UserRequestPageModel
 */
@uilayout('ngx-decaf-section', true)
@model()
export class UserRequestPageModel extends Model {
  /**
   * @description Components this route renders by tag that are not served at boot: `section` and
   * `crud-wizard` (the root tag of `UserDataForm`, which the handler opens inside the modal), both
   * outside the boot barrel. The rendering engine does not read this property; the reference keeps
   * each component's import alive, so evaluating this module runs its `@Dynamic()` and registers
   * its selector.
   */
  static ngxProviders = [DcfSectionComponent, DcfCrudWizardComponent];

  constructor(args: ModelArg<UserRequestPageModel> = {}) {
    super(args);
  }

  /** @description Page heading rendered inside the section. */
  @uielement('ngx-decaf-card-title', { content: 'user-request.title', translatable: true })
  @uilayoutprop('full', 1)
  title!: string;

  /** @description Supporting description explaining the modal user-request flow. */
  @uielement('ngx-decaf-card-description', { content: 'user-request.description', translatable: true })
  @uilayoutprop('full', 2)
  description!: string;

  /** @description Trigger button dispatching the `user-data` user request. */
  @uielement('ngx-decaf-button', {
    label: 'user-request.action',
    type: 'button',
    className: 'dcf-ur-trigger',
  })
  @uionclick(() => UserRequestPageHandler)
  @uilayoutprop('auto', 3)
  requestAction!: string;

  /** @description Live output badge displaying the resolved JSON payload or error string. */
  @uielement('ngx-decaf-badge', {
    color: 'light',
    size: 'small',
    content: '',
    ariaLive: 'polite',
    className: `${USER_REQUEST_OUTPUT_CLASS} w-full`,
  })
  @uionrender(() => UserRequestPageHandler)
  @uilayoutprop('full', 4)
  output!: string;
}
