/**
 * @module app/models/BuilderDashboardModel
 * @description Route model for the dashboard-builder screen: a bare root carrying the builder's
 * component tag as `@uimodel`, so the default page's renderer materializes the builder through
 * the normal model pipeline (no view-tag pin, no route providers plumbing).
 * @summary The route lazy-loads this model with `isCrud: false` and no fixed operation: the
 * loader's decoration is unreadable at declaration, so `isCrud` suppresses CRUD child expansion,
 * and a model with only `@uimodel` resolves to `CREATE` in the rendering engine (the page stays in
 * CRUD mode with no route operation, so the shell header shows no back button).
 * `static ngxProviders` lists the builder: evaluating the model module runs
 * `DcfBuilderDashboardComponent`'s `@Dynamic()` and registers `ngx-decaf-builder-dashboard`. The
 * remaining side-effect import (`dashboard-palette`) is not a component registration: it fills the
 * `@dashcomponent()` palette catalog the builder reads through `DcfDashboardCatalogService`.
 * `@uihandlers` wires {@link BuilderDashboardHandler}, which owns the builder's localStorage
 * persistence (save stores the composition, DELETE clears it) and restores the saved composition
 * on route entry in view mode.
 */
import { DcfBuilderDashboardComponent } from '../../builders/dashboard/builder-dashboard.component';
import '../dashboard-palette';
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, uihandlers, uimodel } from '@decaf-ts/ui-decorators';
import { BuilderDashboardHandler } from '../handlers/BuilderDashboardHandler';

/**
 * Root model for the dashboard-builder route.
 * @uimodel tag selects `ngx-decaf-builder-dashboard`; the decoration declares no operation, so
 * the engine defaults the form-only model to `CREATE` and the route carries no `data.operation`.
 * `@uihandlers` maps the builder render and submit events to {@link BuilderDashboardHandler}.
 */
@uimodel('ngx-decaf-builder-dashboard')
@uihandlers({
  [ComponentEventNames.Render]: BuilderDashboardHandler,
  [ComponentEventNames.Submit]: BuilderDashboardHandler,
})
@model()
export class BuilderDashboardModel extends Model {
  static ngxProviders = [DcfBuilderDashboardComponent];

  constructor(args: ModelArg<BuilderDashboardModel> = {}) {
    super(args);
  }
}
