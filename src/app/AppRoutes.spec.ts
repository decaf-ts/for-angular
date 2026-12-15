/**
 * @module app/AppRoutes.spec
 * @description Transformation contract of the demo route table.
 * @summary Locks the current login route and the lazy model loader transformation. Uses
 * `LoginForm.name` (L-086: esbuild renames colliding classes in the spec bundle).
 */
import type { Constructor } from '@decaf-ts/decoration';
import { isModelLoader } from '../lib/engine/decorators';
import type { IDcfUiRouteConfig } from '../lib/engine/interfaces';
import { NgxRenderingEngine } from '../lib/engine/NgxRenderingEngine';
import { toAngularRoutes } from '../lib/engine/routes';
import { uiPagesOf } from '../lib/engine/uidecorators';
import type { ModelLoader } from '../lib/engine/uidecorators/types';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { AccessRoutes, AppRoutes } from './AppRoutes';
import { LoginForm } from './forms/LoginForm';
import { CategoryModel } from './models/CategoryModel';
import { CronSelectorPageModel } from './models/CronSelectorPageModel';
import { EmployeeModel } from './models/EmployeeModel';
import { FeatureFlagsHeaderModel, FeatureFlagsPageModel } from './models/FeatureFlagsPageModel';
import { MedicationScheduleModel } from './models/MedicationScheduleModel';
import { SteppedForm } from './forms/SteppedForm';
import { UserRequestPageModel } from './models/UserRequestPageModel';
import { Model } from '@decaf-ts/decorator-validation';
import { NoOperationDemoModel } from './models/NoOperationDemoModel';
import { StoryboardPageModel } from './models/StoryboardPageModel';

describe('AppRoutes — login variants', () => {
  const routes = toAngularRoutes(AppRoutes as never as Parameters<typeof toAngularRoutes>[0], {});
  const byPath = (path: string) => routes.find((route) => route.path === path)!;
  const nestedByPath = (path: string) => {
    const visit = (items: typeof routes): (typeof routes)[number] | undefined => {
      for (const route of items) {
        if (route.path === path) return route;
        const child = visit(route.children ?? []);
        if (child) return child;
      }
      return undefined;
    };
    return visit(routes);
  };
  const resolveModelName = (route: (typeof routes)[number]): Promise<string> => {
    const resolver = route.resolve?.['modelName'] as (() => Promise<string>) | undefined;
    expect(typeof resolver).toBe('function');
    return resolver!();
  };

  it('the recommended form-only route pins nothing: the decoration decides', () => {
    const login = toAngularRoutes([{ path: 'login', model: LoginForm, showMenu: false }] as IDcfUiRouteConfig[], {})[0];
    expect(login.data).toEqual({
      modelName: LoginForm.name,
      route: '/login',
      showMenu: false,
    });
    expect(login.data).not.toHaveProperty('component');
    expect(login.data).not.toHaveProperty('operation');
    expect(login.loadComponent).toBeDefined();
  });

  it('the actual lazy loader resolves modelName without data.modelLoader or a component pin', async () => {
    const variant = byPath('login');
    expect(variant).toBeTruthy();
    expect(variant.data).not.toHaveProperty('modelLoader');
    expect(variant.data).not.toHaveProperty('modelName');
    expect(variant.data).toEqual({ showMenu: false, showHeader: false });
    expect(variant.loadComponent).toBeDefined();
    expect(variant.children).toBeUndefined();
  });

  it('the fieldset route resolves FieldSetModel lazily and declares no list view', async () => {
    const fieldset = nestedByPath('fieldset')!;
    const modelNameResolver = fieldset.resolve?.['modelName'];
    expect(typeof modelNameResolver).toBe('function');
    const expectedModelName = await import('./models/FieldSetModel').then((m) => m.FieldSetModel.name);
    expect(await (modelNameResolver as () => Promise<string>)()).toBe(expectedModelName);
    expect(fieldset.data).not.toHaveProperty('views');
    expect(fieldset.data).not.toHaveProperty('model');
    expect(fieldset.data).not.toHaveProperty('modelName');
  });

  it('the overrides demo combines shorthand list and nested CRUD view props', async () => {
    const route = nestedByPath('overrides')!;
    expect(route.data).not.toHaveProperty('modelName');
    expect(await resolveModelName(route)).toBe(EmployeeModel.name);
    expect(route.data?.['views']).toEqual({
      list: { tag: 'ngx-decaf-table', props: { showSearchbar: false } },
      crud: { props: { helperText: 'demo.overrides.formHint' } },
    });
    expect(route.menu?.label).toBe('menu.demos.overrides');
  });

  it('the fieldset CRUD demo lists Category and lazily selects FieldSetModel for CRUD', async () => {
    const route = nestedByPath('fieldsetCrud')!;
    expect(route.data).not.toHaveProperty('modelName');
    expect(await resolveModelName(route)).toBe(CategoryModel.name);
    expect(typeof route.data?.['views']?.crud?.model).toBe('function');
    expect(route.menu?.label).toBe('menu.demos.fieldsetCrud');
    expect(route.children?.map((child) => child.path)).toEqual(['', ':operation', ':operation/:modelId']);
  });

  it('the no-operation demo keeps a form-only route without operation or CRUD children', async () => {
    const route = nestedByPath('noOperation')!;
    expect(route.data).not.toHaveProperty('modelName');
    expect(await resolveModelName(route)).toBe(NoOperationDemoModel.name);
    expect(route.data?.['operation']).toBeUndefined();
    expect(route.children).toBeUndefined();
    expect(route.menu?.label).toBe('menu.demos.noOperation');
  });

  it('wires graph and workflow routes to their pages and preserves operations', async () => {
    const contracts = [
      ['graph', 'GraphPage', undefined],
      ['diagrams', 'DiagramsPage', undefined],
      ['graph/create', 'GraphPage', OperationKeys.CREATE],
      ['graph/read/:workflowId', 'GraphPage', OperationKeys.READ],
      ['graph/update/:workflowId', 'GraphPage', OperationKeys.UPDATE],
      ['workflows', 'WorkflowListPage', undefined],
      ['workflows/:workflowId/runs', 'WorkflowExecutionListPage', undefined],
      ['workflows/:workflowId', 'GraphPage', OperationKeys.READ],
    ] as const;

    for (const [path, componentName, operation] of contracts) {
      const route = nestedByPath(path)!;
      expect(route).toBeTruthy();
      const component = (await route.loadComponent?.()) as { name?: string };
      expect(component.name?.replace(/^_+/, '')).toBe(componentName);
      expect(route.data?.['operation']).toBe(operation);
    }

    expect(nestedByPath('graph')?.menu?.label).toBe('menu.features.graph');
    expect(nestedByPath('diagrams')?.menu?.label).toBe('menu.features.diagrams');
    expect(nestedByPath('workflows')?.menu?.label).toBe('menu.features.workflows');
    for (const path of contracts
      .map(([routePath]) => routePath)
      .filter((path) => path !== 'graph' && path !== 'diagrams' && path !== 'workflows')) {
      expect(nestedByPath(path)?.menu).toBeUndefined();
    }
  });

  it('wires the parameterized model page at absolute /model URLs ahead of the not-found route', async () => {
    const notFound = routes.findIndex((route) => route.path === '**');
    for (const path of ['model/:modelName', 'model/:modelName/:operation', 'model/:modelName/:operation/:modelId']) {
      const route = byPath(path);
      expect(route, path).toBeTruthy();
      expect(routes.indexOf(route)).toBeLessThan(notFound);
      expect(route.menu).toBeUndefined();
      const component = (await route.loadComponent?.()) as { name?: string };
      expect(component.name?.replace(/^_+/, '')).toBe('ModelPage');
    }
  });

  it('wires the cron-selector page and medication-schedule route under models', async () => {
    const cron = nestedByPath('cron-selector')!;
    const cronComponent = (await cron.loadComponent?.()) as { name?: string };
    expect(cronComponent.name?.replace(/^_+/, '')).toBe('CronSelectorPage');
    expect(cron.menu).toEqual({ label: 'menu.features.cronSelector', icon: 'ti-clock-cog' });

    const features = routes.find((route) => route.menu?.label === 'menu.features.label')!;
    expect(features.children?.some((child) => child.path === 'medication-schedule')).toBe(false);

    const models = routes.find((route) => route.menu?.label === 'menu.features.models')!;
    const medication = models.children?.find((route) => route.path === 'medication-schedule')!;
    expect(medication.data).not.toHaveProperty('modelName');
    expect(await resolveModelName(medication)).toBe(MedicationScheduleModel.name);
    expect(medication.menu).toEqual({ label: 'menu.features.medicationSchedule', icon: 'ti-pill' });
    expect(medication.data?.['route']).toBe('/models/medication-schedule');
    // Lazy model: a resolver loads `MedicationScheduleModel` (and the components it lists) at
    // navigation; the route itself declares no component list.
    expect(medication.providers).toBeUndefined();
    expect(typeof medication.resolve?.['modelName']).toBe('function');
    expect(medication.children?.map((child) => child.path)).toEqual(['', ':operation', ':operation/:modelId']);
    for (const child of medication.children ?? []) expect(child.menu).toBeUndefined();

    expect(models.children?.map((child) => child.path)).toEqual([
      'kanban',
      'scrum-model',
      'math-model',
      'barcode-model',
      'gantt-model',
      'code-editor-model',
      'charts-model',
      'storyboard',
      'medication-schedule',
      'cron-selector-model',
      'feature-flags-model',
      'steps-form-model',
      'user-request-model',
    ]);

    const cronModel = models.children?.find((child) => child.path === 'cron-selector-model');
    expect(cronModel?.path).toBe('cron-selector-model');
    expect(cronModel?.data).not.toHaveProperty('modelName');
    expect(await resolveModelName(cronModel!)).toBe(CronSelectorPageModel.name);
    expect(cronModel?.menu).toEqual({ label: 'menu.features.cronSelector', icon: 'ti-clock-cog' });
    expect(cronModel?.data?.['route']).toBe('/models/cron-selector-model');
    // Lazy model: a resolver loads `CronSelectorPageModel` (and the components it lists) at
    // navigation; the route itself declares no component list.
    expect(cronModel?.providers).toBeUndefined();
    expect(typeof cronModel?.resolve?.['modelName']).toBe('function');
    expect(cronModel?.data?.['title']).toBeUndefined();

    const modelMetadata = Model as unknown as {
      uiElementOf: (model: object, property: string) => { tag?: string; props?: Record<string, unknown> } | undefined;
    };
    expect(modelMetadata.uiElementOf(CronSelectorPageModel, 'title')).toMatchObject({
      tag: 'ngx-decaf-card-title',
      props: { content: 'cron_selector.title', translatable: true },
    });
    expect(modelMetadata.uiElementOf(CronSelectorPageModel, 'currentCron')).toMatchObject({
      tag: 'app-cron-current',
      props: { labelKey: 'cron_selector.current_cron' },
    });
  });

  it('wires the feature-flags page under features and feature-flags-model under models', async () => {
    const featureFlags = nestedByPath('feature-flags')!;
    const featureFlagsComponent = (await featureFlags.loadComponent?.()) as { name?: string };
    expect(featureFlagsComponent.name?.replace(/^_+/, '')).toBe('FeatureFlagsPage');
    expect(featureFlags.menu).toEqual({ label: 'menu.features.featureFlags', icon: 'ti-flag' });

    const models = routes.find((route) => route.menu?.label === 'menu.features.models')!;
    const featureFlagsModel = models.children?.find((route) => route.path === 'feature-flags-model')!;
    expect(featureFlagsModel).toBeTruthy();
    expect(featureFlagsModel.data).not.toHaveProperty('modelName');
    expect(await resolveModelName(featureFlagsModel)).toBe(FeatureFlagsPageModel.name);
    expect(featureFlagsModel.menu).toEqual({ label: 'menu.features.featureFlags', icon: 'ti-flag' });
    expect(featureFlagsModel.data?.['route']).toBe('/models/feature-flags-model');
    // Lazy model: a resolver loads `FeatureFlagsPageModel` (and the components it lists) at
    // navigation; the route itself declares no component list.
    expect(featureFlagsModel.providers).toBeUndefined();
    expect(typeof featureFlagsModel.resolve?.['modelName']).toBe('function');
    expect(featureFlagsModel.data?.['title']).toBeUndefined();

    const modelMetadata = Model as unknown as {
      uiElementOf: (model: object, property: string) => { tag?: string; props?: Record<string, unknown> } | undefined;
    };
    expect(modelMetadata.uiElementOf(FeatureFlagsHeaderModel, 'title')).toMatchObject({
      tag: 'ngx-decaf-card-title',
      props: { content: 'featureFlags.title', translatable: true },
    });
  });

  it('wires the steps-form and user-request pages under features and their model routes under models', async () => {
    const stepsForm = nestedByPath('steps-form')!;
    expect(((await stepsForm.loadComponent?.()) as { name?: string }).name?.replace(/^_+/, '')).toBe('StepsFormPage');
    const userRequest = nestedByPath('user-request')!;
    expect(((await userRequest.loadComponent?.()) as { name?: string }).name?.replace(/^_+/, '')).toBe(
      'UserRequestPage'
    );

    const models = routes.find((route) => route.menu?.label === 'menu.features.models')!;
    const stepsModel = models.children?.find((route) => route.path === 'steps-form-model')!;
    expect(await resolveModelName(stepsModel)).toBe(SteppedForm.name);
    const userRequestModel = models.children?.find((route) => route.path === 'user-request-model')!;
    expect(await resolveModelName(userRequestModel)).toBe(UserRequestPageModel.name);
  });

  it('wires the storyboard model page with the feature menu entry', async () => {
    const route = nestedByPath('storyboard')!;

    expect(route.data).not.toHaveProperty('modelName');
    expect(await resolveModelName(route)).toBe(StoryboardPageModel.name);
    expect(route.menu?.label).toBe('menu.features.storyboard');
    expect(route.menu?.icon).toBe('ti-help-circle');
  });

  it('resolves every lazy route model and matches eager decoration for CRUD children and operation', async () => {
    const declaredLoaders = new Map<string, ModelLoader>();
    const join = (parent: string, child: string) => (!child ? parent : !parent ? child : `${parent}/${child}`);
    type DeclaredEntry = {
      prop?: string;
      config: ReturnType<typeof uiPagesOf>[number]['config'] | IDcfUiRouteConfig;
    };
    const collectDeclared = (configs: DeclaredEntry[], parentPath: string) => {
      for (const { prop, config } of configs) {
        const fullPath = join(parentPath, config.path ?? prop ?? '');
        const model = config.model ?? (config.page as Record<string, unknown> | undefined)?.['model'];
        if (model !== undefined) {
          expect(isModelLoader(model), `/${fullPath} model must be an arrow loader`).toBe(true);
          declaredLoaders.set(`/${fullPath}`, model as ModelLoader);
        }
        const routeConfig = config as IDcfUiRouteConfig;
        for (const viewModel of [
          routeConfig.list?.model,
          routeConfig.crud?.model,
          routeConfig.views?.list?.model,
          routeConfig.views?.crud?.model,
        ]) {
          if (viewModel !== undefined) {
            expect(isModelLoader(viewModel), `/${fullPath} view model must be an arrow loader`).toBe(true);
          }
        }
        if (config.children !== undefined) {
          const childEntries: DeclaredEntry[] = Array.isArray(config.children)
            ? config.children.map((child) => ({ config: child }))
            : uiPagesOf(config.children);
          collectDeclared(childEntries, fullPath);
        }
      }
    };
    collectDeclared(uiPagesOf(AppRoutes), '');

    const lazyRoutes: Array<{ fullPath: string; route: (typeof routes)[number] }> = [];
    const collectTransformed = (items: typeof routes, parentPath: string) => {
      for (const route of items) {
        const fullPath = join(parentPath, route.path ?? '');
        expect(route.data ?? {}, `/${fullPath} must not carry eager data.modelName`).not.toHaveProperty('modelName');
        if (route.resolve?.['modelName'] !== undefined) {
          lazyRoutes.push({ fullPath: `/${fullPath}`, route });
        }
        if (route.children) {
          collectTransformed(route.children, fullPath);
        }
      }
    };
    collectTransformed(routes, '');

    // 28 loaders: the previous 27 plus builders/dashboard, now a lazy component-model route
    // (`BuilderDashboardModel` loader).
    // 29: plus /dashboard, now a lazy model route (`DashboardLayout` loader, TICKET-08-12-2026-02).
    // 28: minus calendar-model, whose route was removed.
    // 29: plus /handlers/visibility (`SiblingVisibilityDemoModel` loader, TICKET-14-12-2026-11).
    expect(declaredLoaders.size).toBe(29);
    expect(lazyRoutes).toHaveLength(declaredLoaders.size);

    for (const { fullPath, route } of lazyRoutes) {
      const loader = declaredLoaders.get(fullPath)!;
      expect(loader, `${fullPath} declared loader`).toBeDefined();

      const ctor = (await loader()) as Constructor<Model>;
      const resolvedName = await resolveModelName(route);
      expect(resolvedName, `${fullPath} resolve.modelName`).toBe(ctor.name);
      expect(Model.get(resolvedName), `${fullPath} Model.get`).toBe(ctor);

      const support = NgxRenderingEngine.modelSupport(ctor);
      const decoratedOperation = NgxRenderingEngine.getDecoratedOperation(ctor);
      expect(support, `${fullPath} modelSupport`).toBeDefined();

      const expectedCrud = !decoratedOperation && (!support!.form || support!.list);
      expect(
        route.children?.map((child) => child.path),
        `${fullPath} CRUD children`
      ).toEqual(expectedCrud ? ['', ':operation', ':operation/:modelId'] : undefined);
      expect(route.data?.['operation'], `${fullPath} data.operation`).toBe(decoratedOperation);
    }
  });

  it('the route table stays lazy: no config declares route providers', () => {
    // Route `providers` have no registry effect (`RouteReservedKeys` in routes.ts forwards them to
    // Angular's route injector only): the components a render tree uses register from the model and
    // page chunks their lazy loaders evaluate. A declared `providers` key therefore signals a stale
    // eager route.
    const join = (parent: string, child: string) => (!child ? parent : !parent ? child : `${parent}/${child}`);
    type DeclaredEntry = {
      prop?: string;
      config: ReturnType<typeof uiPagesOf>[number]['config'];
    };
    const walk = (configs: DeclaredEntry[], parentPath: string) => {
      for (const { prop, config } of configs) {
        const fullPath = join(parentPath, config.path ?? prop ?? '');
        expect(config['providers'], `/${fullPath} must not declare route providers`).toBeUndefined();
        if (config.children !== undefined) {
          const childEntries: DeclaredEntry[] = Array.isArray(config.children)
            ? config.children.map((child) => ({ config: child }))
            : uiPagesOf(config.children);
          walk(childEntries, fullPath);
        }
      }
    };
    walk(uiPagesOf(AppRoutes), '');

    const builders = nestedByPath('builders')!;
    const dashboard = builders.children?.find((child) => child.path === 'dashboard')!;
    expect(typeof dashboard.resolve?.['modelName']).toBe('function');
    expect(dashboard.providers).toBeUndefined();
  });

  it('the builders group stays in the main menu block: no footer flag on its menu metadata', () => {
    const builders = nestedByPath('builders')!;
    expect(builders).toBeTruthy();
    // The custom app menu footer (app.config provideDecafMenu footer) replaced the
    // `footer: true` route flag; the group renders in the scrollable main block again.
    expect(builders.menu).toEqual({ label: 'menu.builders.label', icon: 'layers-union' });
    expect(builders.menu?.['footer']).toBeUndefined();
  });

  it('does not expose the removed fixed-operation variant', () => {
    expect(byPath('login-operation')).toBeUndefined();
  });

  it('does not expose the removed dedicated-page variant', () => {
    expect(byPath('login-page')).toBeUndefined();
  });

  it('does not expose the removed tag-pin variant', () => {
    expect(byPath('login-component')).toBeUndefined();
  });

  it('C19: migrated access declarations preserve demo route values', () => {
    const accessRoutes = toAngularRoutes(AccessRoutes as never as Parameters<typeof toAngularRoutes>[0], {});
    const reports = accessRoutes.find((route) => route.path === 'reports')!;
    const demos = byPath('demos');
    const routeKey = (route: (typeof routes)[number], key: string) =>
      (route as unknown as Record<string, unknown>)[key];

    expect(routeKey(reports, 'requires')).toBe('reports.view');
    expect(routeKey(demos, 'roles')).toEqual(['unit.reader']);
    expect(routeKey(demos, 'namespaces')).toEqual(['unit']);
    expect(demos.canActivate).toBeUndefined();
    for (const child of demos.children ?? []) {
      expect(routeKey(child, 'roles')).toEqual(['unit.reader']);
      expect(routeKey(child, 'namespaces')).toEqual(['unit']);
    }
  });
});

describe('AppRoutes — harness demo pages', () => {
  const routes = toAngularRoutes(AppRoutes as never as Parameters<typeof toAngularRoutes>[0], {});
  const harness = routes.find((route) => route.path === 'harness')!;

  it('registers the harness group with its menu label and icon', () => {
    expect(harness).toBeTruthy();
    expect(harness.menu).toEqual({ label: 'menu.harness.label', icon: 'ti-robot' });
    expect(harness.providers).toBeUndefined();
  });

  it('lazily wires the harness demo pages with menu labels', async () => {
    const expected = [
      {
        path: 'workflow-canvas',
        label: 'menu.harness.workflowCanvas',
        load: () => import('./pages/harness/workflow-canvas/workflow-canvas.page'),
        className: 'WorkflowCanvasPage',
      },
      {
        path: 'agent-hierarchy',
        label: 'menu.harness.agentHierarchy',
        load: () => import('./pages/harness/agent-hierarchy/agent-hierarchy.page'),
        className: 'AgentHierarchyPage',
      },
      {
        path: 'workspaces',
        label: 'menu.harness.workspaces',
        load: () => import('./pages/harness/workspaces/workspaces.page'),
        className: 'WorkspacesPage',
      },
      {
        path: 'board',
        label: 'menu.harness.board',
        load: () => import('./pages/harness/board/board.page'),
        className: 'BoardPage',
      },
      {
        path: 'projects',
        label: 'menu.harness.projects',
        load: () => import('./pages/harness/projects/projects.page'),
        className: 'ProjectsPage',
      },
      {
        path: 'providers',
        label: 'menu.harness.providers',
        load: () => import('./pages/harness/providers/providers.page'),
        className: 'ProvidersPage',
      },
      {
        path: 'agentic-run',
        label: 'menu.harness.agenticRun',
        load: () => import('./pages/harness/agentic-run/agentic-run.page'),
        className: 'AgenticRunPage',
      },
      {
        path: 'prompt-eval',
        label: 'menu.harness.promptEval',
        load: () => import('./pages/harness/prompt-eval/prompt-eval.page'),
        className: 'PromptEvalPage',
      },
      {
        path: 'integrations',
        label: 'menu.harness.integrations',
        load: () => import('./pages/harness/integrations/integrations.page'),
        className: 'IntegrationsPage',
      },
      {
        path: 'dsw-workspace',
        label: 'menu.harness.dswWorkspace',
        load: () => import('./pages/harness/dsw-workspace/dsw-workspace.page'),
        className: 'DswWorkspacePage',
      },
      {
        path: 'command-palette',
        label: 'menu.harness.commandPalette',
        load: () => import('./pages/harness/command-palette/command-palette.page'),
        className: 'CommandPalettePage',
      },
      {
        path: 'memory-skills',
        label: 'menu.harness.memorySkills',
        load: () => import('./pages/harness/memory-skills/memory-skills.page'),
        className: 'MemorySkillsPage',
      },
      {
        path: 'workspace-session',
        label: 'menu.harness.workspaceSession',
        load: () => import('./pages/harness/workspace-session/workspace-session.page'),
        className: 'WorkspaceSessionPage',
      },
      {
        path: 'recovery',
        label: 'menu.harness.recovery',
        load: () => import('./pages/harness/recovery/recovery.page'),
        className: 'RecoveryPage',
      },
      {
        path: 'runners',
        label: 'menu.harness.runners',
        load: () => import('./pages/harness/runners/runners.page'),
        className: 'RunnersPage',
      },
      {
        path: 'evals',
        label: 'menu.harness.evals',
        load: () => import('./pages/harness/evals/evals.page'),
        className: 'EvalsPage',
      },
      {
        path: 'eval-run',
        label: 'menu.harness.evalRun',
        load: () => import('./pages/harness/eval-run/eval-run.page'),
        className: 'EvalRunPage',
      },
      {
        path: 'eval-results',
        label: 'menu.harness.evalResults',
        load: () => import('./pages/harness/eval-results/eval-results.page'),
        className: 'EvalResultsPage',
      },
    ];
    expect(harness.children?.map((child) => child.path)).toEqual(expected.map((entry) => entry.path));
    for (const [index, entry] of expected.entries()) {
      const child = harness.children![index];
      expect(child.menu?.label).toBe(entry.label);
      expect(typeof child.loadComponent).toBe('function');
      const [loaded, module] = await Promise.all([
        (child.loadComponent as () => Promise<unknown>)(),
        entry.load(),
      ]);
      expect(loaded).toBe((module as Record<string, unknown>)[entry.className]);
    }
  });
});
