/**
 * @module lib/engine/contract/crud-route-contract.spec
 * @description End-to-end characterization: `toAngularRoutes` -> router -> `DcfPageComponent` -> renderer.
 * @summary Drives real navigation through routes generated from a declarative config (default page, RAM
 * adapter): a CRUD route renders the LIST at its path and the CRUD FORM under `:operation`; list
 * view props override the page defaults.
 */
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingHarness } from '@angular/router/testing';
import { pk } from '@decaf-ts/core';
import { Model, model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { provideDecafRoutes } from '../../shared/providers';

/** @description CRUD model with list mode used by the generated routes. */
@model()
@uimodel('ngx-decaf-crud-form')
@uilistmodel('ngx-decaf-list-item')
class CrudRouteThing extends Model {
  /** @description Numeric primary key. */
  @pk({ type: Number })
  id!: number;

  /** @description Required name, shown as the item title. */
  @required()
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', { label: 'name', type: 'text' })
  name!: string;

  constructor(args: ModelArg<CrudRouteThing> = {}) {
    super(args);
  }
}

describe('crud route contract — routes to page to renderer', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        ...provideTestEngine({ withDbAdapter: true }),
        provideDecafRoutes([
          { path: 'Things', model: CrudRouteThing },
          {
            path: 'ThingsWithViews',
            model: CrudRouteThing,
            views: { list: { tag: 'ngx-decaf-list', props: { createButton: false } } },
          },
        ]),
      ],
    }).compileComponents();
    harness = await RouterTestingHarness.create();
  });

  // NOTE: `By.directive(DcfListComponent)` would match the PAGE element, because the page lists the dynamic
  // components in its `providers` (provider tokens are matched too): query by CSS selector instead.
  /**
   * @description Reads `createButton` whether the list holds it as a signal or as an applied raw value.
   * @return {unknown} The effective value.
   */
  function createButtonOf(): unknown {
    const list = harness.fixture.debugElement.query(By.css('ngx-decaf-list')).componentInstance as unknown as {
      createButton: unknown;
    };
    return typeof list.createButton === 'function' ? (list.createButton as () => unknown)() : list.createButton;
  }

  /**
   * @description Navigates and lets the lazy page and its async tree settle.
   * @param {string} url - Target URL.
   * @return {Promise<HTMLElement>} The harness host element.
   */
  async function go(url: string): Promise<HTMLElement> {
    await harness.navigateByUrl(url);
    const el = harness.routeNativeElement as HTMLElement;
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(el.querySelector('ngx-decaf-list, ngx-decaf-crud-form')).toBeTruthy();
    });
    return el;
  }

  it('the CRUD route path renders the LIST and no form', async () => {
    const el = await go('/Things');
    expect(el.querySelector('ngx-decaf-list')).toBeTruthy();
    expect(el.querySelector('ngx-decaf-crud-form')).toBeNull();
  });

  it(':operation renders the CRUD FORM through the model @uimodel tag and no list', async () => {
    const el = await go('/Things/create');
    expect(el.querySelector('ngx-decaf-crud-form')).toBeTruthy();
    expect(el.querySelector('ngx-decaf-list')).toBeNull();
  });

  it('the page list receives the default list props (createButton true, infinite)', async () => {
    await go('/Things');
    expect(createButtonOf()).toBe(true);
  });

  it('views.list.props overrides the default createButton value', async () => {
    await go('/ThingsWithViews');
    expect(createButtonOf()).toBe(false);
  });
});
