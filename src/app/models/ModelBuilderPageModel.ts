/**
 * @module app/models/ModelBuilderPageModel
 * @description Route model for the model-builder screen: a bare root carrying the builder's
 * component tag and its inputs as `@uimodel` props, so the default page's renderer materializes
 * the builder through the normal model pipeline (no local page, no props plumbing).
 * @summary The route lazy-loads this model (`isCrud: false` plus the fixed `operation: READ`, so
 * the loader does not expand CRUD children). `preview` is the only builder input the demo needs.
 */
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uimodel } from '@decaf-ts/ui-decorators';

// Evaluating this module runs the model-builder's `@Dynamic()` and registers
// `ngx-decaf-model-builder`. The primary barrel does not export `./components/builders` and the
// `/builders` entry exports the dashboard builder only, so this deep source import is the only
// registration path.
import '../../lib/components/builders/model/model-builder.component';

/**
 * Root model for the model-builder route.
 * @uimodel tag selects `ngx-decaf-model-builder`; `props.preview` reaches the builder as an input.
 */
@uimodel('ngx-decaf-model-builder', { operation: 'read' })
@model()
export class ModelBuilderPageModel extends Model {
  constructor(args: ModelArg<ModelBuilderPageModel> = {}) {
    super(args);
  }
}
