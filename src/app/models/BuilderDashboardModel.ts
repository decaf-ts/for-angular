/**
 * @module app/models/BuilderDashboardModel
 * @description Route model for the dashboard-builder screen: a bare root carrying the builder's
 * component tag as `@uimodel`, so the default page's renderer materializes the builder through
 * the normal model pipeline (no view-tag pin, no route providers plumbing).
 * @summary The route lazy-loads this model with `isCrud: false` plus a fixed `operation: CREATE`
 * (the loader's decoration is unreadable at declaration, so the explicit keys suppress CRUD child
 * expansion and keep the page in CRUD mode exactly as before the component-model conversion).
 * The two bare imports below are the registration path: evaluating the `/builders` entry runs
 * `DcfBuilderDashboardComponent`'s `@Dynamic()` (the primary barrel does not export
 * `./components/builders`), and evaluating `dashboard-palette` fills the `@dashcomponent()`
 * palette catalog the builder reads through `DcfDashboardCatalogService`.
 */
import '@decaf-ts/for-angular/builders';
import '../dashboard-palette';
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uimodel } from '@decaf-ts/ui-decorators';

/**
 * Root model for the dashboard-builder route.
 * @uimodel tag selects `ngx-decaf-builder-dashboard`; the decorated `operation: 'create'` mirrors
 * `ModelBuilderPageModel` and keeps the lazy-route contract `data.operation ===
 * getDecoratedOperation(model)` true (the route's `operation: CREATE` matches it).
 */
@uimodel('ngx-decaf-builder-dashboard', { operation: 'create' })
@model()
export class BuilderDashboardModel extends Model {
  constructor(args: ModelArg<BuilderDashboardModel> = {}) {
    super(args);
  }
}
