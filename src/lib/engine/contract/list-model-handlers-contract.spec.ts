/**
 * @module lib/engine/contract/list-model-handlers-contract.spec
 * @description Contract for model and route handlers on model-driven lists and CRUD roots.
 * @summary Pins model handlers on model-driven roots and route-handler precedence on lists.
 */
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingHarness } from '@angular/router/testing';
import { pk } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model, model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uihandlers, uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { DcfListComponent } from '../../components/list/list.component';
import { DcfPageComponent } from '../../components/page/page.component';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { provideDecafRoutes } from '../../shared/providers';
import type { IDcfUiRouteConfig } from '../interfaces';

const modelRenderCalls: unknown[] = [];
const routeRenderCalls: unknown[] = [];

/** @description Model render hook for model-driven roots. */
class ModelRenderProbe {
  render(_component: unknown, name: unknown): void {
    modelRenderCalls.push(name);
  }
}

/** @description Route render hook; it must remain available to a list container. */
class RouteRenderProbe {
  render(_component: unknown, name: unknown): void {
    routeRenderCalls.push(name);
  }
}

/** @description Model carrying list and CRUD decorations plus one model render handler. */
@model()
@uimodel('ngx-decaf-crud-form')
@uilistmodel('ngx-decaf-list-item')
@uihandlers({ render: ModelRenderProbe })
class ListHandlerModel extends Model {
  @pk({ type: Number })
  id!: number;

  @required()
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', { label: 'Name', type: 'text' })
  name!: string;

  constructor(args: ModelArg<ListHandlerModel> = {}) {
    super(args);
  }
}

const routes: IDcfUiRouteConfig[] = [
  { path: 'model-list-handlers', model: ListHandlerModel },
  { path: 'explicit-tag-list-handlers', model: ListHandlerModel, list: { tag: 'ngx-decaf-list' } },
  { path: 'route-list-handlers', model: ListHandlerModel, handlers: { render: RouteRenderProbe } },
  { path: 'model-handler-create', model: ListHandlerModel, operation: OperationKeys.CREATE },
];

describe('model handlers on list container contract', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    modelRenderCalls.length = 0;
    routeRenderCalls.length = 0;
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true }), provideDecafRoutes(routes)],
    }).compileComponents();
    harness = await RouterTestingHarness.create();
  });

  /** @description Navigates through the generated route and lets page/renderer effects settle. */
  async function go(url: string): Promise<void> {
    await harness.navigateByUrl(url, DcfPageComponent);
    for (let round = 0; round < 5; round++) {
      harness.fixture.detectChanges();
      await harness.fixture.whenStable();
    }
  }

  /** @description Reads the dynamically rendered list container by selector. */
  function list(): DcfListComponent<ListHandlerModel> {
    return harness.fixture.debugElement.query(By.css('ngx-decaf-list'))
      .componentInstance as DcfListComponent<ListHandlerModel>;
  }

  it('passes model @uihandlers to a list rendered through the page and renderer', async () => {
    await go('/model-list-handlers');
    const listNode = list();
    expect(listNode).toBeTruthy();
    expect(Object.keys(listNode.handlers())).toEqual(['render']);
    expect(modelRenderCalls.length).toBeGreaterThan(0);
  });

  it('keeps model @uihandlers on the CRUD form', async () => {
    await go('/model-handler-create');
    expect(modelRenderCalls.length).toBeGreaterThan(0);
  });

  it('lets route handlers override matching model handlers on the list node', async () => {
    await go('/route-list-handlers');
    expect(list()).toBeTruthy();
    expect(Object.keys(list().handlers())).toEqual(['render']);
    expect(routeRenderCalls.length).toBeGreaterThan(0);
    expect(modelRenderCalls).toEqual([]);
  });

  it('renders an explicit list tag as a direct component: model @uihandlers are not applied', async () => {
    await go('/explicit-tag-list-handlers');
    expect(list()).toBeTruthy();
    expect(modelRenderCalls).toEqual([]);
    expect(Object.keys(list().handlers())).toEqual([]);
  });
});
