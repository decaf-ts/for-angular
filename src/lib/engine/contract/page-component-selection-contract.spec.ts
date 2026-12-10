/**
 * @module lib/engine/contract/page-component-selection-contract.spec
 * @description Contract for model-owned page renderer selection.
 * @summary Without a view tag, the engine selects the list container from model support. A view
 * tag overrides that selection without a generated route `component` key.
 */
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { pk } from '@decaf-ts/core';
import { Model, model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uilistmodel, uimodel } from '@decaf-ts/ui-decorators';
import { provideTestEngine } from '../../../tests/TestEngine';
import { DcfPageComponent } from '../../components/page/page.component';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';

/** @description CRUD model with list mode used by the page selection contract. */
@model()
@uimodel('ngx-decaf-crud-form')
@uilistmodel('ngx-decaf-list-item')
class PageSelectionModel extends Model {
  @pk({ type: Number })
  id!: number;

  @required()
  name!: string;

  constructor(args: ModelArg<PageSelectionModel> = {}) {
    super(args);
  }
}

describe('page model selection contract', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [provideRouter([]), provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
  });

  async function render(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(DcfPageComponent);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('lets model support select the default list container without a route component pin', async () => {
    const fixture = await render({ modelName: PageSelectionModel.name, route: '/PageSelection' });
    const renderer = fixture.debugElement.query(By.directive(DcfRendererComponent))
      .componentInstance as DcfRendererComponent;
    expect(renderer.tag()).toBeUndefined();
    expect(fixture.nativeElement.querySelector('ngx-decaf-list')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-crud-form')).toBeNull();
  });

  it('forwards the optional list tag override and retains model props', async () => {
    const fixture = await render({
      modelName: PageSelectionModel.name,
      views: { list: { tag: 'ngx-decaf-card', props: { className: 'view-tag' } } },
      route: '/PageSelection',
    });
    const renderer = fixture.debugElement.query(By.directive(DcfRendererComponent))
      .componentInstance as DcfRendererComponent;
    expect(renderer.tag()).toBe('ngx-decaf-card');
    expect(fixture.nativeElement.querySelector('ngx-decaf-card')).toBeTruthy();
  });

  it('renders a supplied model instance through the engine-owned list selection', async () => {
    const fixture = await render({ model: new PageSelectionModel({ id: 1, name: 'one' }) });
    expect(fixture.nativeElement.querySelector('ngx-decaf-list')).toBeTruthy();
  });
});
