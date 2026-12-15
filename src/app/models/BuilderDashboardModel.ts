/**
 * @module app/models/BuilderDashboardModel
 * @description Route model for the dashboard-builder screen: a bare root carrying the builder's
 * component tag as `@uimodel`, so the default page's renderer materializes the builder through
 * the normal model pipeline (no view-tag pin, no route providers plumbing).
 * @summary The route lazy-loads this model with `isCrud: false` plus a fixed `operation: CREATE`
 * (the loader's decoration is unreadable at declaration, so the explicit keys suppress CRUD child
 * expansion and keep the page in CRUD mode exactly as before the component-model conversion).
 * `static ngxProviders` lists the builder: evaluating the model module runs
 * `DcfBuilderDashboardComponent`'s `@Dynamic()` and registers `ngx-decaf-builder-dashboard`. The
 * remaining side-effect import (`dashboard-palette`) is not a component registration: it fills the
 * `@dashcomponent()` palette catalog the builder reads through `DcfDashboardCatalogService`.
 */
import { DcfBuilderDashboardComponent } from '../../builders/dashboard/builder-dashboard.component';
import '../dashboard-palette';
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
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
  static ngxProviders = [DcfBuilderDashboardComponent];

  constructor(args: ModelArg<BuilderDashboardModel> = {}) {
    super(args);
  }
}
