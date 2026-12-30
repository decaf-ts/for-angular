/**
 * @module app/AppRoutes
 * @description Demo application route declarations.
 * @summary Defines decorated route trees for application pages, model demonstrations, menus,
 * route guards and route-scoped handlers.
 */
import { OperationKeys } from '@decaf-ts/db-decorators';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import type { DcfPageComponent } from '../lib/components/page/page.component';
import type { IDcfUiRouteConfig } from '../lib/engine/interfaces';
import { uiguard, uipage, uiroutes } from '../lib/engine/uidecorators';
import { RouteHandlersDemoHandler } from './handlers/RouteHandlersDemoHandler';

// replaced by uidecorators/@uipage (2026-09-29)
// import { UiRoute } from '../../lib/engine/decorators';
// import type { UiRouteConfig } from '../../lib/engine/types';

/**
 * Children of the `access` group. Class-based children + inheritance: `namespaces` and
 * `canActivate` are inherited from the group; the child's own `requires` is what the app's
 * guard and menu filter read.
 */
@uiroutes()
export class AccessRoutes {
  @uipage({
    path: 'reports',
    loadComponent: () => import('./pages/access/access-demo.page').then((m) => m.AccessDemoPage),
    menu: { label: 'menu.reports', icon: 'ti-chart-bar' },
  })
  @uiguard({ requires: 'reports.view' })
  reports!: IDcfUiRouteConfig;
}

/**
 * Application routes hosted inside one Decaf shell layout.
 * Each field's type is the routed page: a component class is used (eagerly imported) as the
 * page; a type-only import (`Object` at runtime) falls back to `loadComponent` or the default
 * lazy `DcfPageComponent`.
 */
@uiroutes()
export class AppRoutes {
  @uipage({ path: '', redirectTo: 'login', pathMatch: 'full' })
  root!: IDcfUiRouteConfig;

  // @uipage<DcfPageComponent>({
  //   path: 'login',
  //   model: () => import('./forms/LoginForm').then((module) => module.LoginForm),
  //   showMenu: false,
  // })
  // login!: IDcfUiRouteConfig;

  @uipage({
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((module) => module.LoginPage),
    showMenu: false,
    showHeader: false,
  })
  login!: IDcfUiRouteConfig;

  // Explicit CRUD view tag overrides LoginForm's decorated renderer.
  @uipage<DcfPageComponent>({
    path: 'login-form',
    model: () => import('./forms/LoginForm').then((m) => m.LoginForm),
    isCrud: false,
    views: { crud: { tag: 'ngx-decaf-crud-form' } },
  })
  loginForm!: IDcfUiRouteConfig;

  @uipage({
    path: 'dashboard',
    model: () => import('./layouts/DashboardLayout').then((m) => m.DashboardLayout),
    isCrud: false,
    page: { card: 'blank' },
    title: 'menu.dashboard',
    menu: { label: 'menu.dashboard', icon: 'ti-layout-dashboard' },
  })
  dashboard!: IDcfUiRouteConfig;

  @uipage<DcfPageComponent>({
    path: 'features',
    menu: { label: 'menu.features.label', icon: 'components' },
    children: [
      {
        path: 'scrum',
        model: () => import('./models/ScrumPageModel').then((m) => m.ScrumPageModel),
        isCrud: false,
        title: 'menu.features.scrum',
        menu: { label: 'menu.features.scrum', icon: 'ti-layout-kanban' },
      },
      {
        path: 'kanban',
        model: () => import('./models/KanbanPageModel').then((m) => m.KanbanPageModel),
        isCrud: false,
        title: 'menu.features.kanban',
        menu: { label: 'menu.features.kanban', icon: 'ti-layout-board' },
      },

      {
        path: 'math',
        model: () => import('./models/MathPageModel').then((m) => m.MathPageModel),
        isCrud: false,
        title: 'menu.features.math',
        menu: { label: 'menu.features.math', icon: 'ti-math' },
      },
      {
        path: 'storyboard',
        model: () => import('./models/StoryboardPageModel').then((m) => m.StoryboardPageModel),
        isCrud: false,
        title: 'menu.features.storyboard',
        menu: { label: 'menu.features.storyboard', icon: 'ti-help-circle' },
        page: { card: 'blank' },
      },

      {
        path: 'barcode-model',
        model: () => import('./models/BarcodePageModel').then((m) => m.BarcodePageModel),
        isCrud: false,
        title: 'menu.features.barcode',
        menu: { label: 'menu.features.barcode', icon: 'ti-file-barcode' },
      },

      {
        path: 'gantt',
        model: () => import('./models/GanttPageModel').then((m) => m.GanttPageModel),
        isCrud: false,
        title: 'menu.features.gantt',
        menu: { label: 'menu.features.gantt', icon: 'ti-chart-arrows' },
      },

      {
        path: 'calendar',
        model: () => import('./models/CalendarPageModel').then((m) => m.CalendarPageModel),
        isCrud: false,
        title: 'menu.calendar',
        menu: { label: 'menu.calendar', icon: 'ti-calendar' },
      },

      {
        path: 'charts',
        model: () => import('./models/ChartsPageModel').then((m) => m.ChartsPageModel),
        isCrud: false,
        title: 'menu.features.charts',
        menu: { label: 'menu.features.charts', icon: 'ti-chart-bar' },
      },
      {
        path: 'code-editor',
        model: () => import('./models/CodeEditorPageModel').then((m) => m.CodeEditorPageModel),
        isCrud: false,
        title: 'menu.features.codeEditor',
        menu: { label: 'menu.features.codeEditor', icon: 'ti-code' },
      },
      {
        path: 'graph',
        loadComponent: () => import('./pages/graph/graph.page').then((m) => m.GraphPage),
        menu: { label: 'menu.features.graph', icon: 'ti-hierarchy-3' },
        showMenu: false,
      },
      {
        path: 'diagrams',
        loadComponent: () => import('./pages/diagrams/diagrams.page').then((m) => m.DiagramsPage),
        menu: { label: 'menu.features.diagrams', icon: 'ti-hierarchy-3' },
      },
      {
        path: 'graph/create',
        loadComponent: () => import('./pages/graph/graph.page').then((m) => m.GraphPage),
        data: { operation: OperationKeys.CREATE },
      },
      {
        path: 'graph/read/:workflowId',
        loadComponent: () => import('./pages/graph/graph.page').then((m) => m.GraphPage),
        data: { operation: OperationKeys.READ },
      },
      {
        path: 'graph/update/:workflowId',
        loadComponent: () => import('./pages/graph/graph.page').then((m) => m.GraphPage),
        data: { operation: OperationKeys.UPDATE },
      },
      {
        path: 'workflows',
        loadComponent: () => import('./pages/graph/list/workflow-list.page').then((m) => m.WorkflowListPage),
        menu: { label: 'menu.features.workflows', icon: 'ti-list-details' },
      },
      {
        path: 'workflows/:workflowId/runs',
        loadComponent: () =>
          import('./pages/graph/executions/workflow-execution-list.page').then((m) => m.WorkflowExecutionListPage),
      },
      {
        path: 'workflows/:workflowId',
        loadComponent: () => import('./pages/graph/graph.page').then((m) => m.GraphPage),
        data: { operation: OperationKeys.READ },
      },
      {
        path: 'cron-selector',
        model: () => import('./models/CronSelectorPageModel').then((m) => m.CronSelectorPageModel),
        isCrud: false,
        menu: { label: 'menu.features.cronSelector', icon: 'ti-clock-cog' },
      },

      {
        path: 'medication-schedule',
        model: () => import('./models/MedicationScheduleModel').then((m) => m.MedicationScheduleModel),
        locale: 'medication_schedule',
        menu: { label: 'menu.features.medicationSchedule', icon: 'ti-pill' },
      },

      {
        path: 'steps-form',
        model: () => import('./forms/SteppedForm').then((m) => m.SteppedForm),
        isCrud: false,
        title: 'stepped-form.title',
        menu: { label: 'menu.features.stepsForm', icon: 'ti-list-numbers' },
      },
      {
        path: 'user-request',
        model: () => import('./models/UserRequestPageModel').then((m) => m.UserRequestPageModel),
        isCrud: false,
        menu: { label: 'menu.features.userRequest', icon: 'ti-user-question' },
      },
      {
        path: 'feature-flags',
        model: () => import('./models/FeatureFlagsPageModel').then((m) => m.FeatureFlagsPageModel),
        isCrud: false,
        menu: { label: 'menu.features.featureFlags', icon: 'ti-flag' },
      },

      {
        path: 'form-elements',
        loadComponent: () => import('./pages/form-elements/form-elements.page').then((m) => m.FormElementsPage),
        menu: { label: 'menu.features.formElements', icon: 'ti-list-numbers' },
      },
      {
        path: 'ascii',
        loadComponent: () => import('./pages/ascii/ascii.page').then((m) => m.AsciiPage),
        menu: { label: 'menu.features.ascii', icon: 'ti-terminal-2' },
      },
    ],
  })
  features!: IDcfUiRouteConfig;

  // Top-level alias of `features/graph`: same page, no menu entry, menu hidden like the feature child.
  @uipage({
    path: 'graph',
    loadComponent: () => import('./pages/graph/graph.page').then((m) => m.GraphPage),
    showMenu: false,
  })
  graph!: IDcfUiRouteConfig;

  @uipage<DcfPageComponent>({
    path: 'builders',
    menu: { label: 'menu.builders.label', icon: 'layers-union' },
    children: [
      {
        path: 'dashboard',
        model: () => import('./models/BuilderDashboardModel').then((m) => m.BuilderDashboardModel),
        isCrud: false,
        page: { card: 'blank', fullscreen: true },
        menu: { label: 'menu.builder', icon: 'ti-layout-grid' },
      },
      {
        path: 'model',
        model: () => import('./models/ModelBuilderPageModel').then((m) => m.ModelBuilderPageModel),
        isCrud: false,
        page: {
          size: 'blank',
          props: { preview: true },
        },
        menu: { label: 'menu.model_builder', icon: 'ti-box-model' },
      },
    ],
  })
  builders!: IDcfUiRouteConfig;

  @uipage<DcfPageComponent>({
    path: 'demos',
    menu: { label: 'menu.demos.label', icon: 'color-swatch' },
    separator: true,
    children: [
      {
        path: 'categories',
        model: () => import('./models/CategoryModel').then((m) => m.CategoryModel),
        locale: 'category',
        menu: { label: 'menu.demos.categories' },
      },
      {
        path: 'categoriesLazy',
        loadComponent: () => import('./pages/category/category.page').then((m) => m.CategoryPage),
        isCrud: true,
        menu: { label: 'menu.demos.categoriesLazy' },
      },

      {
        path: 'listOnly',
        model: () => import('./models/ListOnlyModel').then((m) => m.ListOnlyModel),
        menu: { label: 'menu.demos.listOnly' },
      },
      {
        path: 'fieldset',
        model: () => import('./models/FieldSetModel').then((m) => m.FieldSetModel),
        menu: { label: 'menu.demos.fieldset' },
        // views: { list: { model: () => import('./models/CategoryModel').then((m) => m.CategoryModel) } },
      },
      {
        path: 'overrides',
        model: () => import('./models/EmployeeModel').then((m) => m.EmployeeModel),
        // Hides the table search bar; proves list-view props reach the explicit table tag.
        list: { tag: 'ngx-decaf-table', props: { showSearchbar: false } },
        // Shows translated helper text; proves CRUD-view props reach the rendered form.
        views: { crud: { props: { helperText: 'demo.overrides.formHint' } } },
        menu: { label: 'menu.demos.overrides' },
      },
      {
        path: 'fieldsetCrud',
        model: () => import('./models/CategoryModel').then((m) => m.CategoryModel),
        crud: { model: () => import('./models/FieldSetModel').then((m) => m.FieldSetModel) },
        // Category list; FieldSetModel forms and persistence use their own repository.
        menu: { label: 'menu.demos.fieldsetCrud' },
      },
      {
        path: 'noOperation',
        model: () => import('./models/NoOperationDemoModel').then((m) => m.NoOperationDemoModel),
        isCrud: false,
        menu: { label: 'menu.demos.noOperation' },
      },
      {
        path: 'handlerForms',
        loadComponent: () => import('./pages/handler-forms/handler-forms.page').then((m) => m.HandlerFormsPage),
        menu: { label: 'menu.demos.handlerForms', icon: 'ti-hand-click' },
      },
    ],
  })
  @uiguard(
    {
      roles: ['unit.reader'],
      namespaces: ['unit'],
    },
    ['roles', 'namespaces']
  )
  demos!: IDcfUiRouteConfig;

  @uipage<DcfPageComponent>({
    path: 'layouts',
    menu: { label: 'menu.layouts.label', icon: 'layout' },
    separator: true,
    children: [
      {
        path: 'grid',
        model: () => import('./layouts/ProductGridLayout').then((m) => m.ProductGridLayout),
        isCrud: false,
        menu: { label: 'menu.layouts.grid' },
      },
      {
        path: 'flex',
        isCrud: true,
        loadComponent: () =>
          import('./pages/layout-replica/layout-replica.page').then((module) => module.LayoutReplicaPage),
        menu: { label: 'menu.layouts.flex' },
      },
    ],
  })
  layouts!: IDcfUiRouteConfig;

  @uipage<DcfPageComponent>({
    path: 'handlers',
    menu: { label: 'menu.handlers.label', icon: 'ease-in-out-control-points' },
    separator: true,
    children: [
      {
        path: 'classes',
        model: () => import('./models/HandlersDemoModel').then((m) => m.HandlersDemoModel),
        menu: { label: 'menu.handlers.classes', icon: 'ti-bug' },
      },
      {
        path: 'property',
        model: () => import('./models/PropertyEventsDemoModel').then((m) => m.PropertyEventsDemoModel),
        isCrud: false,
        menu: { label: 'menu.handlers.property', icon: 'ti-bug' },
      },
      {
        path: 'route',
        model: () => import('./models/HandlersDemoModel').then((m) => m.HandlersDemoModel),
        // Eager by contract: route handlers merge after toFieldDefinition and need the class at
        // declaration; no lazy form exists in the route transformation (toPageProps copies
        // config.handlers into route data, src/lib/engine/routes.ts).
        handlers: { [ComponentEventNames.Submit]: RouteHandlersDemoHandler },
        menu: { label: 'menu.handlers.route', icon: 'ti-route' },
      },
      {
        path: 'children',
        model: () => import('./models/ChildHandlersDemoModel').then((m) => m.ChildHandlersDemoModel),
        isCrud: false,
        menu: { label: 'menu.handlers.children', icon: 'ti-bug' },
      },
      {
        path: 'visibility',
        model: () => import('./models/SiblingVisibilityDemoModel').then((m) => m.SiblingVisibilityDemoModel),
        isCrud: false,
        menu: { label: 'menu.handlers.visibility', icon: 'ti-eye' },
      },
    ],
  })
  handlers!: IDcfUiRouteConfig;

  // Access-control demo as a GROUP: exercises class-based children, build-time key inheritance
  // (`namespaces` and `canActivate` descend; the child's own `requires` wins) and the metadata-driven
  // menu (the app's menu filter hides the child by its inherited `requires`).
  // @uipage({ path: 'access', children: AccessRoutes, menu: { label: 'menu.access', icon: 'ti-shield' } })
  // @uiguard({ namespaces: ['demo'] }, ['namespaces'])
  // @uicanactivate(appAccessGuard)
  // access!: unknown;

  /**
   * Model Sampple Routes
   */
  @uipage({
    path: 'model/:modelName',
    loadComponent: () => import('./pages/model/model.page').then((module) => module.ModelPage),
  })
  modelPage!: IDcfUiRouteConfig;

  @uipage({
    path: 'model/:modelName/:operation',
    loadComponent: () => import('./pages/model/model.page').then((module) => module.ModelPage),
  })
  modelPageOperation!: IDcfUiRouteConfig;

  @uipage({
    path: 'model/:modelName/:operation/:modelId',
    loadComponent: () => import('./pages/model/model.page').then((module) => module.ModelPage),
  })
  modelPageRecord!: IDcfUiRouteConfig;

  @uipage({
    path: '**',
    loadComponent: () =>
      import('../lib/components/utils/not-found/not-found.component').then((module) => module.DcfNotFoundComponent),
  })
  notFound!: IDcfUiRouteConfig;
}
