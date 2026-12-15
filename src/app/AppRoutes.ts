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
        loadComponent: () => import('./pages/scrum/scrum.page').then((m) => m.ScrumPage),
        menu: { label: 'menu.scrum', icon: 'ti-layout-kanban' },
      },

      {
        path: 'math',
        loadComponent: () => import('./pages/math/math.page').then((m) => m.MathPage),
        menu: { label: 'menu.math', icon: 'ti-math' },
      },

      {
        path: 'barcode',
        loadComponent: () => import('./pages/barcode/barcode.page').then((m) => m.BarcodePage),
        menu: { label: 'menu.barcode', icon: 'ti-file-barcode' },
      },

      {
        path: 'gantt',
        loadComponent: () => import('./pages/gantt/gantt.page').then((m) => m.GanttPage),
        menu: { label: 'menu.gantt', icon: 'ti-chart-arrows' },
      },

      {
        path: 'chat',
        loadComponent: () => import('./pages/chat/chat.page').then((m) => m.ChatPage),
        menu: { label: 'menu.chat', icon: 'ti-message-circle' },
      },
      {
        path: 'calendar',
        loadComponent: () => import('./pages/calendar/calendar.page').then((m) => m.CalendarPage),
        menu: { label: 'menu.calendar', icon: 'ti-calendar' },
      },

      {
        path: 'charts',
        loadComponent: () => import('./pages/charts/charts.page').then((m) => m.ChartsPage),
        menu: { label: 'menu.features.charts', icon: 'ti-chart-bar' },
      },

      {
        path: 'graph',
        loadComponent: () => import('./pages/graph/graph.page').then((m) => m.GraphPage),
        menu: { label: 'menu.features.graph', icon: 'ti-hierarchy-3' },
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
        loadComponent: () => import('./pages/cron-selector/cron-selector.page').then((m) => m.CronSelectorPage),
        menu: { label: 'menu.features.cronSelector', icon: 'ti-clock-cog' },
      },
      {
        path: 'feature-flags',
        loadComponent: () => import('./pages/feature-flags/feature-flags.page').then((m) => m.FeatureFlagsPage),
        menu: { label: 'menu.features.featureFlags', icon: 'ti-flag' },
      },
      {
        path: 'steps-form',
        loadComponent: () => import('./pages/steps-form/steps-form.page').then((m) => m.StepsFormPage),
        menu: { label: 'menu.features.stepsForm', icon: 'ti-list-numbers' },
      },
      {
        path: 'user-request',
        loadComponent: () => import('./pages/user-request/user-request.page').then((m) => m.UserRequestPage),
        menu: { label: 'menu.features.userRequest', icon: 'ti-user-question' },
      },
      {
        path: 'form-elements',
        loadComponent: () => import('./pages/form-elements/form-elements.page').then((m) => m.FormElementsPage),
        menu: { label: 'menu.features.formElements', icon: 'ti-list-numbers' },
      },
    ],
  })
  features!: IDcfUiRouteConfig;

  @uipage<DcfPageComponent>({
    menu: { label: 'menu.features.models', icon: 'components' },
    children: [
      {
        path: 'kanban',
        model: () => import('./models/KanbanPageModel').then((m) => m.KanbanPageModel),
        isCrud: false,
        title: 'menu.features.kanban',
        menu: { label: 'menu.features.kanban', icon: 'ti-layout-board' },
      },
      {
        path: 'scrum-model',
        model: () => import('./models/ScrumPageModel').then((m) => m.ScrumPageModel),
        isCrud: false,
        title: 'menu.features.scrum',
        menu: { label: 'menu.features.scrum', icon: 'ti-layout-kanban' },
      },

      {
        path: 'math-model',
        model: () => import('./models/MathPageModel').then((m) => m.MathPageModel),
        isCrud: false,
        title: 'menu.features.math',
        menu: { label: 'menu.features.math', icon: 'ti-math' },
      },

      {
        path: 'barcode-model',
        model: () => import('./models/BarcodePageModel').then((m) => m.BarcodePageModel),
        isCrud: false,
        title: 'menu.features.barcode',
        menu: { label: 'menu.features.barcode', icon: 'ti-file-barcode' },
      },
      {
        path: 'gantt-model',
        model: () => import('./models/GanttPageModel').then((m) => m.GanttPageModel),
        isCrud: false,
        title: 'menu.features.gantt',
        menu: { label: 'menu.features.gantt', icon: 'ti-chart-arrows' },
      },

      {
        path: 'code-editor-model',
        model: () => import('./models/CodeEditorPageModel').then((m) => m.CodeEditorPageModel),
        isCrud: false,
        title: 'menu.features.codeEditor',
        menu: { label: 'menu.features.codeEditor', icon: 'ti-code' },
      },
      {
        path: 'charts-model',
        model: () => import('./models/ChartsPageModel').then((m) => m.ChartsPageModel),
        isCrud: false,
        title: 'menu.features.charts',
        menu: { label: 'menu.features.charts', icon: 'ti-chart-bar' },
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
        path: 'medication-schedule',
        model: () => import('./models/MedicationScheduleModel').then((m) => m.MedicationScheduleModel),
        locale: 'medication_schedule',
        menu: { label: 'menu.features.medicationSchedule', icon: 'ti-pill' },
      },
      {
        path: 'cron-selector-model',
        model: () => import('./models/CronSelectorPageModel').then((m) => m.CronSelectorPageModel),
        isCrud: false,
        menu: { label: 'menu.features.cronSelector', icon: 'ti-clock-cog' },
      },
      {
        path: 'feature-flags-model',
        model: () => import('./models/FeatureFlagsPageModel').then((m) => m.FeatureFlagsPageModel),
        isCrud: false,
        menu: { label: 'menu.features.featureFlags', icon: 'ti-flag' },
      },
      {
        path: 'steps-form-model',
        model: () => import('./forms/SteppedForm').then((m) => m.SteppedForm),
        isCrud: false,
        title: 'stepped-form.title',
        menu: { label: 'menu.features.stepsForm', icon: 'ti-list-numbers' },
      },
      {
        path: 'user-request-model',
        model: () => import('./models/UserRequestPageModel').then((m) => m.UserRequestPageModel),
        isCrud: false,
        menu: { label: 'menu.features.userRequest', icon: 'ti-user-question' },
      },
    ],
  })
  models!: IDcfUiRouteConfig;

  @uipage<DcfPageComponent>({
    path: 'builders',
    menu: { label: 'menu.builders.label', icon: 'layers-union' },
    children: [
      {
        path: 'dashboard',
        model: () => import('./models/BuilderDashboardModel').then((m) => m.BuilderDashboardModel),
        isCrud: false,
        operation: OperationKeys.CREATE,
        page: { card: 'blank', fullscreen: true },
        menu: { label: 'menu.builder', icon: 'ti-tool' },
      },
      {
        path: 'model',
        model: () => import('./models/ModelBuilderPageModel').then((m) => m.ModelBuilderPageModel),
        isCrud: false,
        operation: OperationKeys.READ,
        page: {
          size: 'blank',
          props: { preview: true },
        },
        menu: { label: 'menu.model_builder', icon: 'ti-tool' },
      },
    ],
  })
  builders!: IDcfUiRouteConfig;

  @uipage<DcfPageComponent>({
    path: 'harness',
    menu: { label: 'menu.harness.label', icon: 'ti-robot' },
    children: [
      {
        path: 'workflow-canvas',
        loadComponent: () => import('./pages/harness/workflow-canvas/workflow-canvas.page').then((m) => m.WorkflowCanvasPage),
        menu: { label: 'menu.harness.workflowCanvas', icon: 'ti-route' },
      },
      {
        path: 'agent-hierarchy',
        loadComponent: () => import('./pages/harness/agent-hierarchy/agent-hierarchy.page').then((m) => m.AgentHierarchyPage),
        menu: { label: 'menu.harness.agentHierarchy', icon: 'ti-hierarchy-3' },
      },
      {
        path: 'workspaces',
        loadComponent: () => import('./pages/harness/workspaces/workspaces.page').then((m) => m.WorkspacesPage),
        menu: { label: 'menu.harness.workspaces', icon: 'ti-folders' },
      },
      {
        path: 'board',
        loadComponent: () => import('./pages/harness/board/board.page').then((m) => m.BoardPage),
        menu: { label: 'menu.harness.board', icon: 'ti-layout-board' },
      },
      {
        path: 'projects',
        loadComponent: () => import('./pages/harness/projects/projects.page').then((m) => m.ProjectsPage),
        menu: { label: 'menu.harness.projects', icon: 'ti-briefcase' },
      },
      {
        path: 'providers',
        loadComponent: () => import('./pages/harness/providers/providers.page').then((m) => m.ProvidersPage),
        menu: { label: 'menu.harness.providers', icon: 'ti-plug' },
      },
      {
        path: 'agentic-run',
        loadComponent: () => import('./pages/harness/agentic-run/agentic-run.page').then((m) => m.AgenticRunPage),
        menu: { label: 'menu.harness.agenticRun', icon: 'ti-robot-face' },
      },
      {
        path: 'prompt-eval',
        loadComponent: () => import('./pages/harness/prompt-eval/prompt-eval.page').then((m) => m.PromptEvalPage),
        menu: { label: 'menu.harness.promptEval', icon: 'ti-flask' },
      },
      {
        path: 'integrations',
        loadComponent: () => import('./pages/harness/integrations/integrations.page').then((m) => m.IntegrationsPage),
        menu: { label: 'menu.harness.integrations', icon: 'ti-puzzle' },
      },
      {
        path: 'dsw-workspace',
        loadComponent: () =>
          import('./pages/harness/dsw-workspace/dsw-workspace.page').then((m) => m.DswWorkspacePage),
        menu: { label: 'menu.harness.dswWorkspace', icon: 'ti-layout-sidebar-left-expand' },
      },
      {
        path: 'command-palette',
        loadComponent: () =>
          import('./pages/harness/command-palette/command-palette.page').then((m) => m.CommandPalettePage),
        menu: { label: 'menu.harness.commandPalette', icon: 'ti-command' },
      },
      {
        path: 'memory-skills',
        loadComponent: () =>
          import('./pages/harness/memory-skills/memory-skills.page').then((m) => m.MemorySkillsPage),
        menu: { label: 'menu.harness.memorySkills', icon: 'ti-brain' },
      },
      {
        path: 'workspace-session',
        loadComponent: () =>
          import('./pages/harness/workspace-session/workspace-session.page').then((m) => m.WorkspaceSessionPage),
        menu: { label: 'menu.harness.workspaceSession', icon: 'ti-terminal-2' },
      },
      {
        path: 'recovery',
        loadComponent: () => import('./pages/harness/recovery/recovery.page').then((m) => m.RecoveryPage),
        menu: { label: 'menu.harness.recovery', icon: 'ti-lifebuoy' },
      },
      {
        path: 'runners',
        loadComponent: () => import('./pages/harness/runners/runners.page').then((m) => m.RunnersPage),
        menu: { label: 'menu.harness.runners', icon: 'ti-run' },
      },
      {
        path: 'evals',
        loadComponent: () => import('./pages/harness/evals/evals.page').then((m) => m.EvalsPage),
        menu: { label: 'menu.harness.evals', icon: 'ti-clipboard-check' },
      },
      {
        path: 'eval-run',
        loadComponent: () => import('./pages/harness/eval-run/eval-run.page').then((m) => m.EvalRunPage),
        menu: { label: 'menu.harness.evalRun', icon: 'ti-player-play' },
      },
      {
        path: 'eval-results',
        loadComponent: () =>
          import('./pages/harness/eval-results/eval-results.page').then((m) => m.EvalResultsPage),
        menu: { label: 'menu.harness.evalResults', icon: 'ti-report-analytics' },
      },
    ],
  })
  harness!: IDcfUiRouteConfig;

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
