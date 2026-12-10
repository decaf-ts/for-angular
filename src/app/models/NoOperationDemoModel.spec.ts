/**
 * @module app/models/NoOperationDemoModel.spec
 * @description Contract for the form-only no-operation demo model.
 */
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingHarness } from '@angular/router/testing';
import { Repository } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { vi } from 'vitest';
import { DcfPageComponent } from '../../lib/components/page/page.component';
import { DcfRendererComponent } from '../../lib/components/renderer/renderer.component';
import type { IDcfUiRouteConfig } from '../../lib/engine/interfaces';
import { NgxRenderingEngine } from '../../lib/engine/NgxRenderingEngine';
import { toAngularRoutes } from '../../lib/engine/routes';
import { provideDecafRoutes } from '../../lib/shared/providers';
import { provideTestEngine, registerProductionRendererComponents } from '../../tests/TestEngine';
import { AppRoutes } from '../AppRoutes';
import { CategoryModel } from './CategoryModel';
import { EmployeeModel } from './EmployeeModel';
import { FieldSetModel } from './FieldSetModel';
import { NoOperationDemoModel } from './NoOperationDemoModel';

describe('NoOperationDemoModel', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true }), provideDecafRoutes(AppRoutes)],
    }).compileComponents();
    harness = await RouterTestingHarness.create();
  });

  it('supports a form but no list and defaults to CREATE', () => {
    expect(NgxRenderingEngine.modelSupport(NoOperationDemoModel)).toEqual({ form: true, list: false });
    expect(NgxRenderingEngine.resolveOperation(NoOperationDemoModel)).toBe(OperationKeys.CREATE);
  });

  it('does not expand a form-only route into CRUD children or pin an operation', () => {
    const [route] = toAngularRoutes([{ path: 'no-operation', model: NoOperationDemoModel }] as IDcfUiRouteConfig[], {});
    expect(route.children).toBeUndefined();
    expect(route.data?.['operation']).toBeUndefined();
    expect(route.data?.['modelName']).toBe(NoOperationDemoModel.name);
  });

  it('renders the default CREATE form on the real route without a rendering error', async () => {
    const page = await navigate('/demos/noOperation');

    expect(page.querySelector('ngx-decaf-crud-form')).toBeTruthy();
    expect(page.querySelector('input[name="name"]')).toBeTruthy();
    expect(page.querySelector('input[name="department"]')).toBeTruthy();
    expect(page.querySelector('ngx-decaf-list')).toBeNull();
    expect(page.querySelector('ngx-decaf-crud-form ngx-decaf-crud-field')).toBeTruthy();
  });

  it('renders the overrides list as a table and its CREATE form', async () => {
    const listPage = await navigate('/demos/overrides');
    expect(listPage.querySelector('ngx-decaf-table')).toBeTruthy();

    const createPage = await navigate('/demos/overrides/create');
    expect(createPage.querySelector('ngx-decaf-crud-form')).toBeTruthy();
    expect(createPage.querySelector('input[name="name"]')).toBeTruthy();
    expect(rendererOnPage().repository.class).toBe(EmployeeModel);
  });

  it('creates and updates fieldsetCrud records through the FieldSet repository', async () => {
    const createPage = await navigate('/demos/fieldsetCrud/create');
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(createPage.querySelector('ngx-decaf-crud-form')).toBeTruthy();
      expect(createPage.querySelector('ngx-decaf-fieldset')).toBeTruthy();
    });
    expect(createPage.querySelector('ngx-decaf-crud-form')).toBeTruthy();
    expect(createPage.querySelector('ngx-decaf-fieldset')).toBeTruthy();

    let renderer = rendererOnPage();
    expect(renderer.repository.class).toBe(FieldSetModel);
    const createResult = await renderer.submit({
      name: ComponentEventNames.Submit,
      data: {
        category: [
          { name: 'Fieldset route child A', sets: 'all' },
          { name: 'Fieldset route child B', sets: 'month' },
        ],
      },
      role: OperationKeys.CREATE,
      component: 'ngx-decaf-crud-form',
    } as never);

    expect(createResult.success).toBe(true);
    expect(createResult.model).toBeInstanceOf(FieldSetModel);
    const created = createResult.model as FieldSetModel;
    expect(await Repository.forModel(FieldSetModel).read(created.id)).toBeTruthy();
    const childRecords = await Repository.forModel(CategoryModel).select().execute();
    expect(childRecords.map((item) => item.name)).toEqual(['Fieldset route child A', 'Fieldset route child B']);

    const updatePage = await navigate(`/demos/fieldsetCrud/update/${created.id}`);
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(updatePage.querySelector('ngx-decaf-fieldset')).toBeTruthy();
      expect(updatePage.textContent).toContain('Fieldset route child A');
      expect(updatePage.textContent).toContain('Fieldset route child B');
    });
    expect(updatePage.querySelector('ngx-decaf-fieldset')).toBeTruthy();
    expect(updatePage.textContent).toContain('Fieldset route child A');
    expect(updatePage.textContent).toContain('Fieldset route child B');
    renderer = rendererOnPage();
    expect(renderer.repository.class).toBe(FieldSetModel);
    await vi.waitFor(() => expect(renderer._data()).toBeInstanceOf(FieldSetModel));
    const hydrated = renderer._data() as FieldSetModel;
    expect(hydrated.category).toHaveLength(2);

    const categories = hydrated.category.map((item) => ({
      id: item.id,
      name: item.name === 'Fieldset route child A' ? 'Fieldset route child A updated' : item.name,
      sets: item.sets,
    }));
    const updateResult = await renderer.submit({
      name: ComponentEventNames.Submit,
      data: { category: categories },
      role: OperationKeys.UPDATE,
      component: 'ngx-decaf-crud-form',
    } as never);

    expect(updateResult.success).toBe(true);
    expect(await Repository.forModel(FieldSetModel).read(created.id)).toBeTruthy();
    const updatedChildren = await Repository.forModel(CategoryModel).select().execute();
    expect(updatedChildren.map((item) => item.name)).toContain('Fieldset route child A updated');
  });

  async function navigate(path: string): Promise<HTMLElement> {
    await harness.navigateByUrl(path, DcfPageComponent);
    await harness.fixture.whenStable();
    harness.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  }

  function rendererOnPage(): DcfRendererComponent {
    return harness.fixture.debugElement.query(By.css('ngx-decaf-renderer')).componentInstance as DcfRendererComponent;
  }
});
