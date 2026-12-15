/**
 * @module lib/engine/contract/views-route-contract.spec
 * @description Contract for route-specific list model selection.
 * @summary Exercises list and CRUD view model sources through generated routes, the default page,
 * renderer and repositories.
 */
import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingHarness } from '@angular/router/testing';
import { Repository, pk } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model, model, required, type type ModelArg } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { vi } from 'vitest';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfCrudFieldComponent } from '../../components/crud-field/crud-field.component';
import { DcfPageComponent } from '../../components/page/page.component';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';
import { provideDecafRoutes } from '../../shared/providers';
import type { CrudEvent } from '../../shared/types';
import { Dynamic } from '../decorators';

@model()
@uimodel('ngx-decaf-crud-form')
@uilistmodel('ngx-decaf-list-item')
class ListRouteForm extends Model {
  @pk({ type: Number })
  id!: number;

  @required()
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', { type: 'text', label: 'name' })
  name!: string;

  constructor(args: ModelArg<ListRouteForm> = {}) {
    super(args);
  }
}

@model()
@uimodel('ngx-decaf-crud-form')
@uilistmodel('ngx-decaf-list-item')
class ListRouteTarget extends Model {
  @pk({ type: Number })
  id!: number;

  @required()
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', { type: 'text', label: 'name' })
  name!: string;

  constructor(args: ModelArg<ListRouteTarget> = {}) {
    super(args);
  }
}

/** @description Visible CRUD tag override used to prove model-backed CRUD selection. */
@Dynamic()
@Component({
  selector: 'app-view-contract-form',
  standalone: true,
  template: '<div data-testid="view-contract-form">{{ model()?.name }}:{{ operation() }}</div>',
})
class ViewContractFormComponent {
  readonly model = input<ListRouteTarget>();
  readonly operation = input<string>();
  readonly allowClear = input<boolean>();
  readonly className = input<string>();
}

let targetLoaderCalls = 0;
const targetLoader = () => {
  targetLoaderCalls++;
  return Promise.resolve(ListRouteTarget);
};
let delayedLoaderCalls = 0;
let crudLoaderCalls = 0;
let completeDelayedLoader: ((model: typeof ListRouteTarget) => void) | undefined;
const delayedTargetLoader = () => {
  delayedLoaderCalls++;
  return new Promise<typeof ListRouteTarget>((resolve) => (completeDelayedLoader = resolve));
};
const routeModelLoader = () => Promise.resolve(ListRouteForm);
const crudTargetLoader = () => {
  crudLoaderCalls++;
  return Promise.resolve(ListRouteTarget);
};
const routes = [
  { path: 'default-list', model: () => Promise.resolve(ListRouteTarget) },
  { path: 'list-class', model: routeModelLoader, views: { list: { model: ListRouteTarget } } },
  { path: 'list-instance', model: routeModelLoader, views: { list: { model: new ListRouteTarget() } } },
  { path: 'list-loader', model: routeModelLoader, views: { list: { model: targetLoader } } },
  { path: 'list-name', model: routeModelLoader, views: { list: { model: ListRouteTarget.name } } },
  {
    path: 'list-tag-props',
    model: () => Promise.resolve(ListRouteTarget),
    views: { list: { tag: 'ngx-decaf-list', props: { createButton: false } } },
  },
  { path: 'delayed-list', model: routeModelLoader, views: { list: { model: delayedTargetLoader } } },
  { path: 'crud-class', model: routeModelLoader, crud: { model: ListRouteTarget } },
  { path: 'crud-instance', model: routeModelLoader, crud: { model: new ListRouteTarget() } },
  { path: 'crud-loader', model: routeModelLoader, crud: { model: crudTargetLoader } },
  { path: 'crud-name', model: routeModelLoader, crud: { model: ListRouteTarget.name } },
  {
    path: 'crud-tag',
    model: routeModelLoader,
    crud: {
      tag: 'app-view-contract-form',
      model: ListRouteTarget,
      props: { allowClear: true, className: 'crud-view-props' },
    },
  },
  {
    path: 'list-to-crud',
    model: ListRouteTarget,
    list: { model: ListRouteTarget },
    crud: { model: ListRouteForm },
  },
];

describe('views route contract', () => {
  let harness: RouterTestingHarness;
  let nextId = 10;
  let recordLabels: [string, string];

  beforeEach(async () => {
    targetLoaderCalls = 0;
    delayedLoaderCalls = 0;
    crudLoaderCalls = 0;
    completeDelayedLoader = undefined;
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true }), provideDecafRoutes(routes)],
    }).compileComponents();
    const repository = Repository.forModel(ListRouteTarget);
    const startId = nextId;
    nextId += 2;
    recordLabels = [`Target record ${startId}`, `Target record ${startId + 1}`];
    await repository.create(new ListRouteTarget({ id: startId, name: recordLabels[0] }));
    await repository.create(new ListRouteTarget({ id: startId + 1, name: recordLabels[1] }));
    harness = await RouterTestingHarness.create();
  });

  async function go(url: string): Promise<HTMLElement> {
    await harness.navigateByUrl(url, DcfPageComponent);
    for (let round = 0; round < 5; round++) {
      harness.fixture.detectChanges();
      await harness.fixture.whenStable();
    }
    harness.fixture.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  }

  async function waitForListItems(): Promise<{ route: () => string }> {
    const list = harness.fixture.debugElement.query(By.css('ngx-decaf-list')).componentInstance as {
      items: () => Model[];
      route: () => string;
    };
    await vi.waitFor(() => expect(list.items().length).toBeGreaterThan(0));
    harness.fixture.detectChanges();
    return list;
  }

  for (const path of ['list-class', 'list-instance', 'list-loader', 'list-name']) {
    it(`${path} renders the selected model's repository records through the list`, async () => {
      const element = await go(`/${path}`);
      const list = await waitForListItems();
      expect(element.querySelector('ngx-decaf-list')).toBeTruthy();
      expect(element.querySelector('.dcf-list-create')).toBeTruthy();
      expect(list.route()).toBe(`/${path}`);
      expect(element.textContent).toContain(recordLabels[0]);
      expect(element.textContent).toContain(recordLabels[1]);
      expect(element.textContent).not.toContain('ListRouteForm');
    });
  }

  it('binds raw views to the page input and leaves tag/props-only list behavior unchanged', async () => {
    const element = await go('/list-tag-props');
    const page = harness.routeDebugElement?.componentInstance as DcfPageComponent;
    const list = await waitForListItems();
    expect(page.views()).toEqual({ list: { tag: 'ngx-decaf-list', props: { createButton: false } } });
    expect(element.querySelector('ngx-decaf-list')).toBeTruthy();
    expect(element.querySelector('.dcf-list-create')).toBeNull();
    expect(list.route()).toBe('/list-tag-props');
    expect(element.textContent).toContain(recordLabels[0]);
    expect(element.textContent).toContain(recordLabels[1]);
  });

  it('leaves a route without views.list.model on its existing route model', async () => {
    const element = await go('/default-list');
    await waitForListItems();
    expect(element.querySelector('ngx-decaf-list')).toBeTruthy();
    expect(element.textContent).toContain(recordLabels[0]);
    expect(element.textContent).toContain(recordLabels[1]);
  });

  it('keeps CRUD operations on the route model and ignores the list model', async () => {
    const element = await go('/list-loader/create');
    expect(element.querySelector('ngx-decaf-crud-form')).toBeTruthy();
    expect(element.querySelector('ngx-decaf-list')).toBeNull();
    expect(element.querySelector('input[name="name"]')).toBeTruthy();
    expect(targetLoaderCalls).toBe(0);
  });

  it('keeps update operation on the route model when the list model is configured', async () => {
    const element = await go('/list-loader/update/999');
    expect(element.querySelector('ngx-decaf-crud-form')).toBeTruthy();
    expect(element.querySelector('ngx-decaf-list')).toBeNull();
    expect(targetLoaderCalls).toBe(0);
  });

  for (const operation of ['create', 'read', 'update', 'delete']) {
    it(`uses the crud tag override for ${operation}`, async () => {
      const id = nextId + 1000;
      await Repository.forModel(ListRouteTarget).create(new ListRouteTarget({ id, name: `Crud target ${id}` }));
      const suffix = operation === 'create' ? operation : `${operation}/${id}`;
      const element = await go(`/crud-tag/${suffix}`);
      expect(element.querySelector('app-view-contract-form')).toBeTruthy();
      expect(element.querySelector('ngx-decaf-crud-form')).toBeNull();
    });
  }

  it('passes crud view props after page defaults', async () => {
    await go('/crud-tag/create');
    const component = harness.fixture.debugElement.query(By.css('app-view-contract-form'))
      .componentInstance as ViewContractFormComponent;
    expect(component.allowClear()).toBe(true);
    expect(component.className()).toBe('crud-view-props');
  });

  for (const operation of [OperationKeys.READ, OperationKeys.UPDATE]) {
    it(`loads a crud override through its repository in ${operation}`, async () => {
      const id = nextId + 2000 + (operation === OperationKeys.UPDATE ? 1 : 0);
      const record = new ListRouteTarget({ id, name: `Loaded crud target ${id}` });
      await Repository.forModel(ListRouteTarget).create(record);
      await go(`/crud-class/${operation}/${id}`);
      const renderer = harness.fixture.debugElement.query(By.css('ngx-decaf-renderer'))
        .componentInstance as DcfRendererComponent;
      expect(renderer.repository.class).toBe(ListRouteTarget);
      await vi.waitFor(() =>
        expect(
          harness.fixture.debugElement
            .queryAll(By.css('ngx-decaf-crud-field'))
            .map((field) => (field.componentInstance as DcfCrudFieldComponent).value())
        ).toContain(record.name)
      );

      if (operation === OperationKeys.UPDATE) {
        const result = await renderer.submit({
          name: ComponentEventNames.Submit,
          data: { name: 'Updated through crud view' },
          role: OperationKeys.UPDATE,
          component: 'ngx-decaf-crud-form',
        } as unknown as CrudEvent<ListRouteTarget>);
        expect(result.success).toBe(true);
        expect((await Repository.forModel(ListRouteTarget).read(id))?.name).toBe('Updated through crud view');
        await expect(Repository.forModel(ListRouteForm).read(id)).rejects.toThrow();
      }
    });
  }

  for (const path of ['crud-class', 'crud-instance', 'crud-loader', 'crud-name']) {
    it(`resolves crud.model from a ${path.replace('crud-', '')} source`, async () => {
      const element = await go(`/${path}/create`);
      const renderer = harness.fixture.debugElement.query(By.css('ngx-decaf-renderer'))
        .componentInstance as DcfRendererComponent;
      expect(element.querySelector('ngx-decaf-crud-form')).toBeTruthy();
      const renderedModel = renderer.model();
      expect(typeof renderedModel === 'string' ? renderedModel : renderedModel?.constructor.name).toBe(
        ListRouteTarget.name
      );
      if (path === 'crud-loader') expect(crudLoaderCalls).toBe(1);
    });
  }

  it('switches the same page renderer to the crud repository after list-to-create input changes', async () => {
    const fixture = TestBed.createComponent(DcfPageComponent);
    fixture.componentRef.setInput('modelName', ListRouteTarget.name);
    fixture.componentRef.setInput('route', '/list-to-crud');
    fixture.componentRef.setInput('views', {
      list: { model: ListRouteTarget },
      crud: { model: ListRouteForm },
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect((fixture.componentInstance as DcfPageComponent).view().model).toBe(ListRouteTarget.name);
    const renderer = fixture.debugElement.query(By.css('ngx-decaf-renderer')).componentInstance as DcfRendererComponent;
    expect(fixture.nativeElement.querySelector('ngx-decaf-list')).toBeTruthy();
    expect(renderer.repository.class).toBe(ListRouteTarget);

    fixture.componentRef.setInput('operation', OperationKeys.CREATE);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect((fixture.componentInstance as DcfPageComponent).view().model).toBe(ListRouteForm.name);
    const renderedModel = renderer.model();
    expect(typeof renderedModel === 'string' ? renderedModel : renderedModel?.constructor.name).toBe(
      ListRouteForm.name
    );
    expect(renderer.repository.class).toBe(ListRouteForm);

    const result = await renderer.submit({
      name: ComponentEventNames.Submit,
      data: { name: 'Saved through crud view' },
      role: OperationKeys.CREATE,
      component: 'app-view-contract-form',
    } as unknown as CrudEvent<ListRouteForm>);
    expect(result.success).toBe(true);
    expect(result.model).toBeInstanceOf(ListRouteForm);
    const id = (result.model as ListRouteForm).id;
    expect(await Repository.forModel(ListRouteForm).read(id)).toBeTruthy();
    await expect(Repository.forModel(ListRouteTarget).read(id)).rejects.toThrow();
  });

  it('resolves a list loader once across list rendering', async () => {
    await go('/list-loader');
    await waitForListItems();
    expect(targetLoaderCalls).toBe(1);
    await go('/list-loader/create');
    await go('/list-loader/update');
    expect(targetLoaderCalls).toBe(1);
  });

  it('discards a loader result completed after param-only navigation to CRUD mode', async () => {
    const listNavigation = harness.navigateByUrl('/delayed-list', DcfPageComponent);
    await vi.waitFor(() => expect(delayedLoaderCalls).toBe(1));
    await harness.navigateByUrl('/delayed-list/create', DcfPageComponent);
    completeDelayedLoader?.(ListRouteTarget);
    await listNavigation;
    for (let round = 0; round < 5; round++) {
      harness.fixture.detectChanges();
      await harness.fixture.whenStable();
    }
    expect(harness.routeNativeElement?.querySelector('ngx-decaf-crud-form')).toBeTruthy();
    expect(delayedLoaderCalls).toBe(1);
  });
});
