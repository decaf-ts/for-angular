/**
 * @module lib/engine/contract/route-handlers-contract.spec
 * @description Contract for route handler forwarding through the default page and renderer.
 * @summary Uses generated routes, local decorated models and real renderer materialization to pin
 * the route-over-decoration handler merge and direct-component event path.
 */
import { Component, input, output } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingHarness } from '@angular/router/testing';
import { pk, Repository } from '@decaf-ts/core';
import { CrudOperations, OperationKeys } from '@decaf-ts/db-decorators';
import { Model, model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { TransactionHooks, uielement, uihandlers, uimodel } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { vi } from 'vitest';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfCrudFormComponent } from '../../components/crud-form/crud-form.component';
import { DcfPageComponent } from '../../components/page/page.component';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';
import type { DcfModelDirective } from '../../directives/model/model.directive';
import { provideDecafRoutes } from '../../shared/providers';
import type { CrudEvent, KeyValue } from '../../shared/types';
import { NgxRenderingEngine } from '../NgxRenderingEngine';
import type { IDcfUiRouteConfig } from '../interfaces';

let routeSubmitCalls = 0;
let modelSubmitCalls = 0;
const modelRenderCalls: unknown[] = [];
const transactionHooks: string[] = [];
const handlerBindings: Array<{ receiver: unknown; instance: unknown; role: unknown }> = [];
const routeAction = vi.fn();

/** @description Submit handler assigned by the route. */
class RouteSubmitHandler {
  /** @description Records the directive binding and persists through its repository pipeline. */
  async submit(
    this: DcfModelDirective<Model>,
    event: CrudEvent<Model>,
    _data: KeyValue,
    instance: DcfModelDirective<Model>,
    _role: CrudOperations
  ): Promise<void> {
    routeSubmitCalls++;
    handlerBindings.push({ receiver: this, instance, role: _role });
    await this.submit(event, undefined, false);
  }
}

/** @description Submit handler assigned by model decoration. */
class ModelSubmitHandler {
  /** @description Records the directive binding and persists through its repository pipeline. */
  async submit(
    this: DcfModelDirective<Model>,
    event: CrudEvent<Model>,
    _data: KeyValue,
    instance: DcfModelDirective<Model>,
    _role: CrudOperations
  ): Promise<void> {
    modelSubmitCalls++;
    handlerBindings.push({ receiver: this, instance, role: _role });
    await this.submit(event, undefined, false);
  }
}

/** @description Records transaction lifecycle hooks left on the decorated model. */
class ModelTransactionHandler {
  /** @description Marks the before-create hook. */
  async beforeCreate(model: unknown): Promise<unknown> {
    transactionHooks.push('beforeCreate');
    return model;
  }

  /** @description Marks the after-create hook. */
  async afterCreate(model: unknown): Promise<unknown> {
    transactionHooks.push('afterCreate');
    return model;
  }
}

/** @description Render hook assigned by model decoration. */
class ModelRenderHandler {
  /** @description Records render hook names to prove decorator-only keys survive route merge. */
  render(_component: unknown, name: unknown): void {
    modelRenderCalls.push(name);
  }
}

/** @description Local form model without @uihandlers. */
@model()
@uimodel('ngx-decaf-crud-form', { action: 'submit' })
class RouteHandlerModel extends Model {
  /** @description Generated primary key. */
  @pk({ type: Number })
  id!: number;

  /** @description Required form field. */
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Name', type: 'text' })
  name!: string;

  constructor(args: ModelArg<RouteHandlerModel> = {}) {
    super(args);
  }
}

/** @description Local form model with submit and render handlers from decoration. */
@model()
@uimodel('ngx-decaf-crud-form', { action: 'submit' })
@uihandlers({
  submit: ModelSubmitHandler,
  render: ModelRenderHandler,
  [TransactionHooks.BeforeCreate]: ModelTransactionHandler,
  [TransactionHooks.AfterCreate]: ModelTransactionHandler,
})
class DecoratedRouteHandlerModel extends Model {
  /** @description Generated primary key. */
  @pk({ type: Number })
  id!: number;

  /** @description Required form field. */
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Name', type: 'text' })
  name!: string;

  constructor(args: ModelArg<DecoratedRouteHandlerModel> = {}) {
    super(args);
  }
}

/** @description Form model without a submit handler; the model directive persists its event. */
@model()
@uimodel('ngx-decaf-crud-form')
class DefaultPersistModel extends Model {
  /** @description Generated primary key. */
  @pk({ type: Number })
  id!: number;

  /** @description Required form field. */
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Name', type: 'text' })
  name!: string;

  constructor(args: ModelArg<DefaultPersistModel> = {}) {
    super(args);
  }
}

/** @description Form model whose only handlers are transaction hooks (no submit handler). */
@model()
@uimodel('ngx-decaf-crud-form')
@uihandlers({ [TransactionHooks.BeforeCreate]: ModelTransactionHandler })
class BeforeCreateOnlyHandlerModel extends Model {
  /** @description Generated primary key. */
  @pk({ type: Number })
  id!: number;

  /** @description Required form field. */
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Name', type: 'text' })
  name!: string;

  constructor(args: ModelArg<BeforeCreateOnlyHandlerModel> = {}) {
    super(args);
  }
}

/** @description Form model whose only handler is render (no submit handler). */
@model()
@uimodel('ngx-decaf-crud-form')
@uihandlers({ render: ModelRenderHandler })
class RenderOnlyHandlerModel extends Model {
  /** @description Generated primary key. */
  @pk({ type: Number })
  id!: number;

  /** @description Required form field. */
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Name', type: 'text' })
  name!: string;

  constructor(args: ModelArg<RenderOnlyHandlerModel> = {}) {
    super(args);
  }
}

/** @description Tag-rendered component that emits a handled output and an unhandled one. */
@Component({
  selector: 'route-handler-probe',
  standalone: true,
  template: `<button type="button" data-testid="route-action" (click)="handleRouteAction()">Run route action</button>`,
})
class RouteHandlerProbeComponent {
  /** @description Handler registry hydrated by the rendering engine. */
  readonly handlers = input<Record<string, (...args: unknown[]) => unknown>>({});

  /** @description Output whose key matches a route handler: the engine dispatches and consumes it. */
  readonly routeActionEvent = output<void>();

  /** @description Output with no handler: forwarded through the renderer session sink. */
  readonly bubbleEvent = output<void>();

  /** @description Emits the handled output and the unhandled output. */
  handleRouteAction(): void {
    this.routeActionEvent.emit();
    this.bubbleEvent.emit();
  }
}

const routes: IDcfUiRouteConfig[] = [
  {
    path: 'route-handlers',
    model: RouteHandlerModel,
    handlers: { submit: RouteSubmitHandler },
  },
  {
    path: 'decorated-route-handlers',
    model: DecoratedRouteHandlerModel,
    handlers: { submit: RouteSubmitHandler },
  },
  {
    path: 'decorated-no-route-handlers',
    model: DecoratedRouteHandlerModel,
  },
  {
    path: 'default-persist',
    model: DefaultPersistModel,
  },
  {
    path: 'before-create-only',
    model: BeforeCreateOnlyHandlerModel,
  },
  {
    path: 'render-only',
    model: RenderOnlyHandlerModel,
  },
  {
    path: 'component-route-handlers',
    views: { list: { tag: 'route-handler-probe' } },
    handlers: { routeActionEvent: routeAction },
  },
];

describe('route handlers contract — route data to page to renderer to engine', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    routeSubmitCalls = 0;
    modelSubmitCalls = 0;
    modelRenderCalls.length = 0;
    transactionHooks.length = 0;
    handlerBindings.length = 0;
    routeAction.mockClear();
    registerProductionRendererComponents();
    NgxRenderingEngine.registerComponent('route-handler-probe', RouteHandlerProbeComponent, true);
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true }), provideDecafRoutes(routes)],
    }).compileComponents();
    harness = await RouterTestingHarness.create();
  });

  /** @description Navigates through generated route config and lets the page/renderer settle. */
  async function go(url: string): Promise<HTMLElement> {
    await harness.navigateByUrl(url, DcfPageComponent);
    for (let round = 0; round < 5; round++) {
      harness.fixture.detectChanges();
      await harness.fixture.whenStable();
    }
    return harness.routeNativeElement as HTMLElement;
  }

  /** @description Reads the dynamically rendered CRUD form by its tag. */
  function form(): DcfCrudFormComponent {
    return harness.fixture.debugElement.query(By.css('ngx-decaf-crud-form')).componentInstance as DcfCrudFormComponent;
  }

  /** @description Submits a valid rendered form. */
  async function submitForm(): Promise<void> {
    const component = form();
    component.formGroup?.get('name')?.setValue('Route handler test');
    expect(
      component.formGroup?.valid,
      JSON.stringify({
        handlerKeys: Object.keys(component.handlers()),
        formValue: component.formGroup?.getRawValue(),
        errors: component.formGroup?.get('name')?.errors,
      })
    ).toBe(true);
    await component.submit();
    await harness.fixture.whenStable();
  }

  it('a model route without @uihandlers sends form submit to the route handler', async () => {
    await go('/route-handlers');
    await submitForm();
    expect(routeSubmitCalls).toBe(1);
    expect(handlerBindings[0]?.receiver).toBeInstanceOf(DcfRendererComponent);
    expect(handlerBindings[0]?.instance).toBe(handlerBindings[0]?.receiver);
    expect(handlerBindings[0]?.role).toBe(OperationKeys.CREATE);
    expect((await Repository.forModel(RouteHandlerModel).select().execute()).map((record) => record.name)).toContain(
      'Route handler test'
    );
  });

  it('route submit overrides only that key; model render handler remains active', async () => {
    await go('/decorated-route-handlers');
    expect(modelRenderCalls.length).toBeGreaterThan(0);
    await submitForm();
    expect(routeSubmitCalls).toBe(1);
    expect(modelSubmitCalls).toBe(0);
    expect(handlerBindings[0]?.receiver).toBeInstanceOf(DcfRendererComponent);
    expect(handlerBindings[0]?.instance).toBe(handlerBindings[0]?.receiver);
    expect(handlerBindings[0]?.role).toBe(OperationKeys.CREATE);
    expect(transactionHooks).toEqual(['beforeCreate', 'afterCreate']);
    expect(
      (await Repository.forModel(DecoratedRouteHandlerModel).select().execute()).map((record) => record.name)
    ).toContain('Route handler test');
  });

  it('a component-by-tag route receives route handlers and bubbles its output through the renderer', async () => {
    const element = await go('/component-route-handlers');
    const renderer = harness.fixture.debugElement.query(By.css('ngx-decaf-renderer'))
      .componentInstance as DcfRendererComponent;
    const bubbled: unknown[] = [];
    const subscription = renderer.listenEvent.subscribe((event) => bubbled.push(event));
    (element.querySelector('[data-testid="route-action"]') as HTMLButtonElement).click();
    await harness.fixture.whenStable();
    expect(routeAction).toHaveBeenCalledTimes(1);
    expect(bubbled).toHaveLength(1);
    expect(bubbled[0]).toMatchObject({ name: 'bubbleEvent' });
    subscription.unsubscribe();
  });

  it('a route without handlers keeps the model decorator handler behavior', async () => {
    await go('/decorated-no-route-handlers');
    expect(modelRenderCalls.length).toBeGreaterThan(0);
    expect(Object.keys(form().handlers())).toContain('submit');
    await submitForm();
    expect(modelSubmitCalls).toBe(1);
    expect(routeSubmitCalls).toBe(0);
    expect(handlerBindings[0]?.receiver).toBeInstanceOf(DcfRendererComponent);
    expect(handlerBindings[0]?.instance).toBe(handlerBindings[0]?.receiver);
    expect(transactionHooks).toEqual(['beforeCreate', 'afterCreate']);
    expect(
      (await Repository.forModel(DecoratedRouteHandlerModel).select().execute()).map((record) => record.name)
    ).toContain('Route handler test');
  });

  it('a model without a submit handler still persists through the model directive', async () => {
    await go('/default-persist');
    await submitForm();
    expect((await Repository.forModel(DefaultPersistModel).select().execute()).map((record) => record.name)).toContain(
      'Route handler test'
    );
  });

  it('a model whose only handler is beforeCreate persists and runs the hook', async () => {
    await go('/before-create-only');
    await submitForm();
    expect(transactionHooks).toEqual(['beforeCreate']);
    expect(
      (await Repository.forModel(BeforeCreateOnlyHandlerModel).select().execute()).map((record) => record.name)
    ).toContain('Route handler test');
  });

  it('a model whose only handler is render still persists', async () => {
    await go('/render-only');
    expect(modelRenderCalls.length).toBeGreaterThan(0);
    await submitForm();
    expect(
      (await Repository.forModel(RenderOnlyHandlerModel).select().execute()).map((record) => record.name)
    ).toContain('Route handler test');
  });

  it('route handlers do not leak when the same model is rendered on another route without handlers', async () => {
    await go('/decorated-route-handlers');
    await submitForm();
    const routeCallsBeforeNavigation = routeSubmitCalls;

    await go('/decorated-no-route-handlers');
    await submitForm();
    expect(routeSubmitCalls).toBe(routeCallsBeforeNavigation);
    expect(routeSubmitCalls).toBe(1);
    expect(modelSubmitCalls).toBe(1);
  });
});
