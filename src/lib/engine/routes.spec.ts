import { TestBed } from '@angular/core/testing';
import { withComponentInputBinding, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { pk } from '@decaf-ts/core';
import { TranslateModule } from '@ngx-translate/core';
import { Model, model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uielement, uimodel } from '@decaf-ts/ui-decorators';
import { DcfPageComponent } from '../components/page/page.component';
import { provideTestEngine } from '../../tests/TestEngine';
import { toAngularRoutes } from './routes';

@model()
@uimodel('ngx-decaf-crud-form')
class LazyRouteFormFixture extends Model {
  @pk({ type: Number })
  id!: number;

  @required()
  @uielement('ngx-decaf-crud-field', { type: 'text', label: 'Username' })
  username!: string;

  constructor(args: ModelArg<LazyRouteFormFixture> = {}) {
    super(args);
  }
}

const lazyFixtureLoader = () => Promise.resolve(LazyRouteFormFixture);

describe('toAngularRoutes model loading', () => {
  it('resolves lazy model names through route data while eager models keep modelName', async () => {
    const [lazy, eager] = toAngularRoutes(
      [
        { path: 'lazy', model: lazyFixtureLoader, resolve: { existing: () => 'kept' } },
        { path: 'eager', model: LazyRouteFormFixture },
      ],
      { pageComponent: () => Promise.resolve(DcfPageComponent) }
    );

    expect(lazy.data).not.toHaveProperty('modelLoader');
    expect(lazy.data).not.toHaveProperty('modelName');
    expect(lazy.resolve?.['existing']).toBeDefined();
    const resolveModelName = lazy.resolve?.['modelName'] as (() => Promise<string>) | undefined;
    expect(typeof resolveModelName).toBe('function');
    expect(await resolveModelName?.()).toBe(LazyRouteFormFixture.name);
    expect(eager.data?.['modelName']).toBe(LazyRouteFormFixture.name);
    expect(eager.resolve).toBeUndefined();
  });

  it('passes merged views as the only route view data', () => {
    const listModel = () => Promise.resolve(LazyRouteFormFixture);
    const views = { list: { model: listModel, props: { createButton: false } } };
    const [route] = toAngularRoutes(
      [
        {
          path: 'list-model',
          model: LazyRouteFormFixture,
          views,
        },
      ],
      { pageComponent: () => Promise.resolve(DcfPageComponent) }
    );
    expect(route.data?.['views']).toEqual({ list: views.list, crud: undefined });
    expect(route.data?.['modelName']).toBe(LazyRouteFormFixture.name);
    expect(route.data).not.toHaveProperty('model');
    expect(route.data).not.toHaveProperty('listModel');
    expect(route.data).not.toHaveProperty('listProps');
  });

  it('lazy model route resolves modelName before activation', async () => {
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [
        provideTestEngine({ withDbAdapter: true }),
        provideRouter(
          toAngularRoutes([{ path: 'lazy-form', model: lazyFixtureLoader }], {
            pageComponent: () => Promise.resolve(DcfPageComponent),
          }),
          withComponentInputBinding()
        ),
      ],
    }).compileComponents();

    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/lazy-form', DcfPageComponent);
    for (let round = 0; round < 5; round++) {
      harness.fixture.detectChanges();
      await harness.fixture.whenStable();
    }
    harness.fixture.detectChanges();

    expect(page.modelName()).toBe(LazyRouteFormFixture.name);
    expect(harness.routeNativeElement?.querySelector('ngx-decaf-crud-form')).toBeTruthy();
    expect(harness.routeNativeElement?.querySelector('ngx-decaf-crud-field input[name="username"]')).toBeTruthy();
  });
});
