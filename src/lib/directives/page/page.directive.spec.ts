import { Component, model, computed, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, RouterOutlet, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { provideTestEngine, spyTestToast, useEnglishTranslations } from '../../../tests/TestEngine';
import { DcfPageComponent } from '../../components/page/page.component';
import { toAngularRoutes } from '../../engine/routes';
import { uipage, uiroutes } from '../../engine/uidecorators';
import { NgxMenuService } from '../../services/menu/menu.service';
import { NgxTranslateService } from '../../services/translate/translate.service';
import { CrudOperationRoles } from '../../shared/constants';
import type { KeyValue } from '../../shared/types';
import { DcfPageDirective } from './page.directive';

import { pk } from '@decaf-ts/core';
import { Model, type ModelArg, model as modelDecorator } from '@decaf-ts/decorator-validation';
import { uimodel } from '@decaf-ts/ui-decorators';

@modelDecorator()
class PageDirectiveSpecModel extends Model {
  @pk({ type: Number })
  id!: number;

  constructor(args: ModelArg<PageDirectiveSpecModel> = {}) {
    super(args);
  }
}

@uimodel('ngx-decaf-crud-form')
@modelDecorator()
class FormOnlyPageFixture extends Model {
  constructor(args: ModelArg<FormOnlyPageFixture> = {}) {
    super(args);
  }
}

@Component({
  selector: 'app-test-page',
  template: '<div data-testid="page-root"></div>',
  standalone: true,
})
class TestPageComponent extends DcfPageDirective<PageDirectiveSpecModel> {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  override readonly locale = model('Category');
  override readonly modelName = model<string>(PageDirectiveSpecModel.name);
  override readonly route = model<string>('/test-page');
}

/**
 * Consumer pattern from BUG-16-12-2026-03: a page whose `initialize()` override calls
 * `resolveState()` after `super.initialize()`. Without the one-time initialization guard in
 * `resolveState` this re-entered `initialize()` unboundedly and re-ran `refresh()`.
 */
@Component({
  selector: 'app-reentrant-page',
  template: '<div data-testid="reentrant-page-root"></div>',
  standalone: true,
})
class ReentrantInitPageComponent extends DcfPageDirective<PageDirectiveSpecModel> {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  initializeRuns = 0;

  override readonly locale = model('Category');
  override readonly modelName = model<string>(PageDirectiveSpecModel.name);
  override readonly route = model<string>('/test-page');

  override async initialize(): Promise<void> {
    this.initializeRuns++;
    await super.initialize();
    await this.resolveState(OperationKeys.CREATE);
  }
}

describe('DcfPageDirective', () => {
  let fixture: ComponentFixture<TestPageComponent>;
  let component: TestPageComponent;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestPageComponent, TranslateModule.forRoot()],
      providers: [
        provideTestEngine({ withDbAdapter: true }),
        provideRouter([
          { path: 'test-page', component: TestPageComponent, data: { modelName: PageDirectiveSpecModel.name } },
          {
            path: 'test-page/:operation',
            component: TestPageComponent,
            data: { modelName: PageDirectiveSpecModel.name },
          },
          {
            path: 'test-page/:operation/:modelId',
            component: TestPageComponent,
            data: { modelName: PageDirectiveSpecModel.name },
          },
        ]),
      ],
    }).compileComponents();

    useEnglishTranslations(TestBed.inject(TranslateService));
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(TestPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => vi.restoreAllMocks());

  it('resolves the numeric primary key lazily from the declared modelName', () => {
    expect(component.modelName()).toBe(PageDirectiveSpecModel.name);
    // Resolution is lazy by design: the pk/pkType pair fills on the first repository access
    // (the repository getter), never during bare initialization.
    void component.repository;
    expect(component.pk()).toBe('id');
    expect(component.pkType()).toBe('Number');
  });

  it('resolves an absent or unknown operation as list state', async () => {
    await component.resolveState();
    await component.resolveState('unknown', '7');

    expect(component.isList()).toBe(true);
    expect(component.crud()['globals']).toEqual(expect.objectContaining({ operation: '', modelId: '' }));
  });

  it('clears the loaded record when returning to list state (browser back)', async () => {
    // A CRUD view holds the loaded record on the `model` input; the list branch of resolveState
    // must reset it, or the list re-render materializes the model's field children as form
    // controls carrying the loaded values (BUG-03-10-2026-01: popstate list render explosion).
    await component.resolveState(OperationKeys.CREATE);
    expect(component.model()).toBeInstanceOf(PageDirectiveSpecModel);

    await component.resolveState();

    expect(component.isList()).toBe(true);
    expect(component.model()).toBeUndefined();
  });

  it('resolves CREATE state and exposes a fresh page fixture instance', async () => {
    await component.resolveState(OperationKeys.CREATE);

    expect(component.isList()).toBe(false);
    expect(component.crud()['globals']).toEqual(
      expect.objectContaining({ operation: OperationKeys.CREATE, modelId: '' })
    );
    expect(component.model()).toBeInstanceOf(PageDirectiveSpecModel);
  });

  it('re-emits a list create event to the host page (navigation is the host concern)', async () => {
    const emitted: unknown[] = [];
    component.listenEvent.subscribe((event) => emitted.push(event));

    await component.handleEvent({ name: ComponentEventNames.Click, role: OperationKeys.CREATE });

    expect(emitted).toHaveLength(1);
    expect((emitted[0] as KeyValue)['role']).toBe(OperationKeys.CREATE);
  });

  it('re-emits a back event to the host page', async () => {
    const emitted: unknown[] = [];
    component.listenEvent.subscribe((event) => emitted.push(event));

    await component.handleEvent({ name: 'back' });

    expect(emitted).toHaveLength(1);
    expect((emitted[0] as KeyValue)['name']).toBe('back');
  });

  it('derives the page base from the current operation and model id when basePath is empty', () => {
    const pageWithFallback = component as unknown as { basePath: string };
    Object.defineProperty(pageWithFallback, 'basePath', { value: '' });
    vi.spyOn(router, 'url', 'get').mockReturnValue('/test-page/delete/7');

    component.navigateBack();

    expect(router.navigateByUrl).toHaveBeenCalledWith('/test-page');
  });

  it('exposes the expected form globals', () => {
    expect(component.crud()['globals']).toEqual({
      operation: '',
      operations: component.allowedOperations,
      modelId: '',
      allowClear: false,
    });
  });

  it('filters blocked operations from list and CRUD globals without changing URL operations', async () => {
    fixture.componentRef.setInput('blockOperations', [OperationKeys.DELETE]);
    const allowed = CrudOperationRoles.filter((operation) => operation !== OperationKeys.DELETE);

    expect(component.list()['globals']?.['operations']).toEqual(allowed);
    expect(component.crud()['globals']?.['operations']).toEqual(allowed);
    expect(component.allowedOperations).toBe(CrudOperationRoles);

    vi.spyOn(component, 'refresh').mockResolvedValue(undefined);
    await component.resolveState(OperationKeys.DELETE, '42');
    expect(component.resolvedOperation()).toBe(OperationKeys.DELETE);
    expect(component.isList()).toBe(false);

    fixture.componentRef.setInput('route', '');
    vi.spyOn(router, 'url', 'get').mockReturnValue('/test-page/delete/42');
    component.navigateBack();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/test-page');
  });

  it('hides the operation that @uipage blocks once the route binds it', async () => {
    @uiroutes()
    class BlockedPageRoutes {
      @uipage({ path: 'blocked', blockOperations: [OperationKeys.DELETE] })
      blocked!: unknown;
    }
    const routes = toAngularRoutes(BlockedPageRoutes, { pageComponent: async () => TestPageComponent });
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TestPageComponent, TranslateModule.forRoot()],
      providers: [provideTestEngine({ withDbAdapter: true }), provideRouter(routes, withComponentInputBinding())],
    });
    vi.restoreAllMocks();
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/blocked', TestPageComponent);

    const allowed = CrudOperationRoles.filter((operation) => operation !== OperationKeys.DELETE);
    expect(page.list()['globals']?.['operations']).toEqual(allowed);
    expect(page.crud()['globals']?.['operations']).toEqual(allowed);
  });

  it('keeps every page operation when blockOperations is empty or undefined', () => {
    expect(component.list()['globals']?.['operations']).toEqual(CrudOperationRoles);
    expect(component.crud()['globals']?.['operations']).toEqual(CrudOperationRoles);
    for (const blocked of [[], undefined]) {
      fixture.componentRef.setInput('blockOperations', blocked);
      expect(component.list()['globals']?.['operations']).toEqual(CrudOperationRoles);
      expect(component.crud()['globals']?.['operations']).toEqual(CrudOperationRoles);
    }
  });

  it('keeps CREATE enabled in the list config only when it is not blocked', () => {
    fixture.componentRef.setInput('blockOperations', [OperationKeys.CREATE]);
    expect(component.list()['globals']).toEqual(
      expect.objectContaining({
        createButton: true,
        operations: CrudOperationRoles.filter((operation) => operation !== OperationKeys.CREATE),
      })
    );
  });

  it('exposes the expected list properties', () => {
    expect(component.list()['globals']).toEqual({
      model: PageDirectiveSpecModel.name,
      operations: component.allowedOperations,
      type: 'infinite',
      createButton: true,
      route: '/test-page',
    });
  });

  it('treats a form-only model without operation as CREATE', () => {
    component.modelName.set(FormOnlyPageFixture.name);

    expect(component.view()['globals']).toEqual({
      operation: OperationKeys.CREATE,
      operations: component.allowedOperations,
      modelId: '',
      allowClear: false,
    });
    expect(component.view()['globals']).not.toHaveProperty('type');
    expect(component.view()['globals']).not.toHaveProperty('createButton');
    expect(component.isList()).toBe(false);

    component.modelName.set(PageDirectiveSpecModel.name);
    expect(component.view()['globals']).toEqual(component.list()['globals']);
    expect(component.isList()).toBe(true);
  });

  it('resolves CRUD and list page title keys', async () => {
    expect(component.pageTitle).toBe('Category.title');

    await component.resolveState(OperationKeys.CREATE);
    expect(component.pageTitle).toBe('Category.create');
  });

  it('submits a successful event and goes back through Location', async () => {
    spyTestToast();
    const back = vi.spyOn(component.location, 'back');
    const result = await component.submit(
      {
        name: ComponentEventNames.Submit,
        component: 'DcfCrudFormComponent',
        data: { name: 'Category redirect test', sets: 'all' },
        role: OperationKeys.CREATE,
      } as never,
      undefined,
      true
    );

    expect(result.success).toBe(true);
    expect(back).toHaveBeenCalledTimes(1);
  });

  it('does not navigate after a successful submit when redirect is false', async () => {
    spyTestToast();
    const back = vi.spyOn(component.location, 'back');
    const result = await component.submit({
      name: ComponentEventNames.Submit,
      component: 'DcfCrudFormComponent',
      data: { name: 'Category no redirect test', sets: 'all' },
      role: OperationKeys.CREATE,
    } as never);

    expect(result.success).toBe(true);
    expect(back).not.toHaveBeenCalled();
  });

  it('uses route-bound model and route inputs to build list globals', () => {
    fixture.componentRef.setInput('route', '/test-page');
    fixture.detectChanges();

    expect(component.modelName()).toBe(PageDirectiveSpecModel.name);
    expect(component.isList()).toBe(true);
    expect(component.view()['globals']).toEqual(
      expect.objectContaining({ model: PageDirectiveSpecModel.name, route: '/test-page' })
    );
  });

  it('uses operation and record inputs to switch globals to the form contract', async () => {
    await component.resolveState(OperationKeys.READ, '42');

    expect(component.isList()).toBe(false);
    expect(component.view()['globals']).toEqual(
      expect.objectContaining({ operation: OperationKeys.READ, modelId: '42' })
    );
  });

  it('absorbs a resolveState re-entry from a subclass initialize() override (BUG-16-12-2026-03)', async () => {
    const reentrantFixture = TestBed.createComponent(ReentrantInitPageComponent);
    const reentrant = reentrantFixture.componentInstance;
    const refreshSpy = vi.spyOn(reentrant, 'refresh');

    await reentrant.initialize();

    expect(reentrant.initializeRuns).toBe(1);
    expect(refreshSpy).toHaveBeenCalledTimes(1);
    expect(reentrant.model()).toBeInstanceOf(PageDirectiveSpecModel);
  });

  it('still runs initialize() when the first resolveState hits a fresh page', async () => {
    const freshFixture = TestBed.createComponent(TestPageComponent);
    const fresh = freshFixture.componentInstance;
    const initSpy = vi.spyOn(fresh, 'initialize');

    expect(fresh.initialized()).toBe(false);

    await fresh.resolveState();

    expect(initSpy).toHaveBeenCalledTimes(1);
    expect(fresh.initialized()).toBe(true);
  });

  it('does not re-initialize an initialized page while resolving state', async () => {
    await component.resolveState(OperationKeys.CREATE);
    const initSpy = vi.spyOn(component, 'initialize');
    const refreshSpy = vi.spyOn(component, 'refresh').mockResolvedValue(undefined);

    await component.resolveState(OperationKeys.READ, '42');
    await component.resolveState();

    expect(initSpy).not.toHaveBeenCalled();
    expect(refreshSpy).toHaveBeenCalledTimes(1);
    expect(component.isList()).toBe(true);
    expect(component.model()).toBeUndefined();
  });
});

@Component({ selector: 'app-route-page-test', standalone: true, template: '' })
class RouteDataPageComponent extends DcfPageDirective<PageDirectiveSpecModel> {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});
}

@Component({
  selector: 'app-route-page-host',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
class RouteDataHostComponent {}

describe('DcfPageDirective generated route data', () => {
  let fixture: ComponentFixture<RouteDataHostComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouteDataHostComponent],
      providers: [
        provideTestEngine({ withDbAdapter: true }),
        provideRouter(
          [
            {
              path: 'pages',
              component: RouteDataPageComponent,
              data: {
                modelName: PageDirectiveSpecModel.name,
                views: { list: { tag: 'route-list' } },
              },
            },
            {
              path: 'records',
              component: RouteDataPageComponent,
              data: { modelName: PageDirectiveSpecModel.name, operation: OperationKeys.READ, modelId: '42' },
            },
          ],
          withComponentInputBinding()
        ),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(RouteDataHostComponent);
    fixture.detectChanges();
  });

  it('reads route data and exposes list configuration', async () => {
    await router.navigateByUrl('/pages');
    await fixture.whenStable();
    fixture.detectChanges();

    const page = fixture.debugElement.query(By.directive(RouteDataPageComponent))
      .componentInstance as RouteDataPageComponent;
    expect(page.modelName()).toBe(PageDirectiveSpecModel.name);
    expect(page.view()['globals']).toEqual(expect.objectContaining({ model: PageDirectiveSpecModel.name }));
    expect(page.views()?.list?.tag).toBe('route-list');
  });

  it('reads fixed operation and modelId for a single-record route', async () => {
    await router.navigateByUrl('/records');
    await fixture.whenStable();
    fixture.detectChanges();

    const page = fixture.debugElement.query(By.directive(RouteDataPageComponent))
      .componentInstance as RouteDataPageComponent;
    expect(page.currentOperation()).toBe(OperationKeys.READ);
    expect(page.modelId()).toBe('42');
    expect(page.isList()).toBe(false);
  });
});

describe('DcfPageDirective title resolution', () => {
  let setPageTitle: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    setPageTitle = vi.fn();
  });

  it('translates an explicit full key without applying the component locale', async () => {
    const fixture = await createPage({ 'menu.features.codeEditor': 'Code Editor' });
    fixture.componentRef.setInput('locale', 'component.dcf_page');
    fixture.componentRef.setInput('title', 'menu.features.codeEditor');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.title()).toBe('menu.features.codeEditor');
    expect(fixture.componentInstance.locale()).toBe('component.dcf_page');
    expect(fixture.componentInstance.finalTile).toBe('Code Editor');
    expect(setPageTitle).toHaveBeenCalledWith('Code Editor');
  });

  it('resolves the locale title when the route has no explicit title', async () => {
    const fixture = await createPage({ 'page.spec.title': 'Page title' });
    fixture.componentRef.setInput('locale', 'page.spec');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(setPageTitle).toHaveBeenCalledWith('Page title');
  });

  it('resolves the locale operation title when the route has an operation', async () => {
    const fixture = await createPage({ 'page.spec.update': 'Update page' });
    fixture.componentRef.setInput('locale', 'page.spec');
    fixture.componentRef.setInput('operation', 'update');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(setPageTitle).toHaveBeenCalledWith('Update page');
  });

  it('leaves an unresolved translation empty for the menu service fallback', async () => {
    const fixture = await createPage({});
    fixture.componentRef.setInput('locale', 'page.spec');
    fixture.componentRef.setInput('title', 'missing.title');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(setPageTitle).toHaveBeenCalledWith('');
  });

  async function createPage(translations: Record<string, string>) {
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        provideTestEngine({ withDbAdapter: true }),
        {
          provide: NgxTranslateService,
          useValue: { phrase: vi.fn(async (key: string) => translations[key] ?? key) },
        },
        { provide: NgxMenuService, useValue: { setPageTitle } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(DcfPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }
});
