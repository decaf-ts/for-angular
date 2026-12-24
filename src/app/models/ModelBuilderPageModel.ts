/**
 * @module app/models/ModelBuilderPageModel
 * @description Route model for the model-builder screen: a bare root carrying the builder's
 * component tag and its inputs as `@uimodel` props, so the default page's renderer materializes
 * the builder through the normal model pipeline (no local page, no props plumbing).
 * @summary The route lazy-loads this model with `isCrud: false` and no fixed operation: the
 * loader's decoration is unreadable at declaration, so `isCrud` suppresses CRUD child expansion,
 * and a model with only `@uimodel` resolves to `CREATE` in the rendering engine (the route carries
 * no `data.operation`, so the shell header shows no back button). `preview` is the only builder
 * input the demo needs.
 */
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uimodel } from '@decaf-ts/ui-decorators';
import { DcfModelBuilderComponent } from '../../lib/components/builders/model/model-builder.component';

/**
 * Root model for the model-builder route.
 * @uimodel tag selects `ngx-decaf-model-builder`; `props.preview` reaches the builder as an input.
 */
@uimodel('ngx-decaf-model-builder')
@model()
export class ModelBuilderPageModel extends Model {
  /**
   * @description Component this route renders by tag that is not served at boot: the model builder,
   * outside the boot barrel (the primary barrel does not export `./components/builders` and the
   * `/builders` entry exports the dashboard builder only). The rendering engine does not read this
   * property; the reference keeps the component's import alive, so evaluating this module runs its
   * `@Dynamic()` and registers `ngx-decaf-model-builder`.
   */
  static ngxProviders = [DcfModelBuilderComponent];

  constructor(args: ModelArg<ModelBuilderPageModel> = {}) {
    super(args);
  }
}
