import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { pk } from '@decaf-ts/core';
import { Model, model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uilistmodel, uimodel } from '@decaf-ts/ui-decorators';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { provideTestEngine } from '../../../tests/TestEngine';
import { DcfRendererComponent } from '../renderer/renderer.component';
import { DcfPageComponent } from './page.component';
import { pageTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

/**
 * @description Spec-local page model fixture.
 * @summary Lib specs must not import app models (standing rule, 2026-10-02): the page inputs only
 * carry the registered class name, so a minimal decorated model with a numeric pk and a required
 * name replaces the previous `CategoryModel` import.
 */
@model()
@uimodel('ngx-decaf-crud-form')
@uilistmodel('ngx-decaf-list-item')
class PageSpecModel extends Model {
  /**
   * @description Numeric primary key.
   */
  @pk({ type: Number })
  id!: number;

  /**
   * @description Required display name.
   */
  @required()
  name!: string;

  constructor(args: ModelArg<PageSpecModel> = {}) {
    super(args);
  }
}

@model()
@uimodel('ngx-decaf-crud-form')
class PageListSpecModel extends Model {
  constructor(args: ModelArg<PageListSpecModel> = {}) {
    super(args);
  }
}

describe('DcfPageComponent', () => {
  it('preserves page input defaults when the router supplies undefined', async () => {
    const fixture = await createPage();
    fixture.componentRef.setInput('fullscreen', undefined);
    fixture.componentRef.setInput('providers', undefined);
    fixture.detectChanges();
    expect(fixture.componentInstance.fullscreen()).toBe(false);
    expect(fixture.componentInstance.providers()).toEqual([]);
    fixture.componentRef.setInput('fullscreen', true);
    fixture.detectChanges();
    expect(fixture.componentInstance.fullscreen()).toBe(true);
  });

  it('keeps container and card in fullscreen and switches the container to its fullscreen mode', async () => {
    const fixture = await createPage();
    const el = fixture.nativeElement as HTMLElement;
    const containerClasses = () => (el.querySelector('ngx-decaf-container .dcf-container') as HTMLElement).classList;
    expect(el.querySelector('ngx-decaf-card')).not.toBeNull();
    expect(el.querySelector('ngx-decaf-renderer')).not.toBeNull();
    expect(containerClasses().contains('min-h-screen')).toBe(false);
    expect((el.querySelector('ion-content') as (HTMLElement & { fullscreen?: boolean }) | null)?.fullscreen).toBe(true);

    fixture.componentRef.setInput('fullscreen', true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(containerClasses().contains('min-h-screen')).toBe(true);
    expect(el.querySelector('ngx-decaf-card')).not.toBeNull();
    expect(el.querySelector('ngx-decaf-card-title')).toBeNull();
    expect(el.querySelector('ngx-decaf-renderer')).not.toBeNull();
    expect((el.querySelector('ion-content') as (HTMLElement & { fullscreen?: boolean }) | null)?.fullscreen).toBe(true);
  });

  it('passes className to the container in both modes', async () => {
    const fixture = await createPage();
    const el = fixture.nativeElement as HTMLElement;
    const containerClasses = () => (el.querySelector('ngx-decaf-container .dcf-container') as HTMLElement).classList;
    fixture.componentRef.setInput('className', 'lc-page');
    fixture.detectChanges();
    expect(containerClasses().contains('lc-page')).toBe(true);

    fixture.componentRef.setInput('fullscreen', true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(containerClasses().contains('lc-page')).toBe(true);
  });

  it('renders one unified renderer inside its themed page root', async () => {
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [provideRouter([]), provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();

    const fixture = TestBed.createComponent(DcfPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement.querySelector('[data-testid="decaf-page"]') as HTMLElement;
    expectSlotRendered(fixture.nativeElement, pageTheme.root);
    expect(root.tagName).toBe('DIV');
    expect(root.classList.contains('dcf-page')).toBe(true);
    expect(fixture.nativeElement.querySelector('ion-content main')).toBeNull();
    expect(fixture.debugElement.queryAll(By.directive(DcfRendererComponent))).toHaveLength(1);
  });

  it('does not nest a <main> landmark inside ion-content (BUG-08-12-2026-04)', async () => {
    const fixture = await createPage();
    const ionContent = fixture.nativeElement.querySelector('ion-content') as HTMLElement;
    expect(ionContent).toBeTruthy();
    expect(ionContent.querySelector('main')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('main')).toHaveLength(0);
    expect(ionContent.querySelector('[data-testid="decaf-page"]')?.tagName).toBe('DIV');
  });

  it('passes page inputs and list globals into the renderer', async () => {
    const fixture = await createPage();
    fixture.componentRef.setInput('modelName', PageSpecModel.name);
    fixture.componentRef.setInput('route', '/Categories');
    fixture.componentRef.setInput('views', { list: { tag: 'ngx-decaf-list' } });
    fixture.detectChanges();

    const renderer = fixture.debugElement.query(By.directive(DcfRendererComponent))
      .componentInstance as DcfRendererComponent;
    expect(renderer.tag()).toBe('ngx-decaf-list');
    expect(renderer.model()).toBe(PageSpecModel.name);
    expect(renderer.globals()).toEqual(expect.objectContaining({ model: PageSpecModel.name, route: '/Categories' }));
    expect(renderer.globals()).not.toHaveProperty('operation');
    expect(fixture.nativeElement.querySelector('ngx-decaf-list')).toBeTruthy();
  });

  it('passes the model name and active operation for the form renderer branch', async () => {
    const fixture = await createPage();
    fixture.componentRef.setInput('modelName', PageSpecModel.name);
    fixture.componentRef.setInput('views', { crud: { tag: 'ngx-decaf-crud-form' } });
    fixture.componentRef.setInput('operation', 'read');
    fixture.componentRef.setInput('modelId', '42');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const renderer = fixture.debugElement.query(By.directive(DcfRendererComponent))
      .componentInstance as DcfRendererComponent;
    expect(renderer.model()).toBe(PageSpecModel.name);
    expect(renderer.globals()).toEqual(expect.objectContaining({ operation: 'read', modelId: '42' }));
    expect(renderer.tag()).toBe('ngx-decaf-crud-form');
    expect(fixture.nativeElement.querySelector('ngx-decaf-crud-form')).toBeTruthy();
  });

  it('renders a form-only model (no @uilistmodel) through the decoration without a pinned component', async () => {
    const fixture = await createPage();
    fixture.componentRef.setInput('modelName', PageListSpecModel.name);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const renderer = fixture.debugElement.query(By.directive(DcfRendererComponent))
      .componentInstance as DcfRendererComponent;
    expect(renderer.tag()).toBeUndefined();
  });

  it('renders a bound model as a lone model and forwards route props into the renderer', async () => {
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [provideRouter([]), provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();

    const fixture = TestBed.createComponent(DcfPageComponent);
    // Routed pages bind inputs before the first change detection, so ngOnInit sees them.
    fixture.componentRef.setInput('modelName', PageSpecModel.name);
    fixture.componentRef.setInput('props', { searchbarPlaceholder: 'props demo' });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const renderer = fixture.debugElement.query(By.directive(DcfRendererComponent))
      .componentInstance as DcfRendererComponent;
    expect(renderer.tag()).toBeUndefined();
    expect(renderer.model()).toBe(PageSpecModel.name);
    expect(renderer.props()).toEqual({ searchbarPlaceholder: 'props demo' });
  });

  it('renders the resolved title after the async resolution and follows title changes', async () => {
    const fixture = await createPage();
    fixture.componentRef.setInput('translatable', false);
    fixture.componentRef.setInput('title', 'First title');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const cardTitle = () => fixture.nativeElement.querySelector('ngx-decaf-card-title') as HTMLElement | null;
    expect(cardTitle()?.textContent?.trim()).toBe('First title');

    fixture.componentRef.setInput('title', 'Second title');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(cardTitle()?.textContent?.trim()).toBe('Second title');

    fixture.componentRef.setInput('title', '');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(cardTitle()).toBeNull();
  });

  it('translates the title through the view pipe only while translatable is true', async () => {
    const fixture = await createPage();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'page.spec.title': 'Translated title' });
    translate.use('en');
    fixture.componentRef.setInput('title', 'page.spec.title');
    fixture.componentRef.setInput('translatable', true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const cardTitle = () => fixture.nativeElement.querySelector('ngx-decaf-card-title') as HTMLElement | null;
    expect(cardTitle()?.textContent?.trim()).toBe('Translated title');

    fixture.componentRef.setInput('translatable', false);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(cardTitle()?.textContent?.trim()).toBe('page.spec.title');
  });

  async function createPage() {
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [provideRouter([]), provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
    const fixture = TestBed.createComponent(DcfPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('DcfPageComponent theme input overrides every theme slot', async () => {
    const fixture = await createPage();
    expectThemeOverrideRendered(fixture);
  });
});

function expectSlotRendered(root: HTMLElement, classes: string): void {
  const tokens = classes.split(' ').filter(Boolean);
  const element = Array.from(root.querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(element, `theme slot rendered: ${classes}`).toBeTruthy();
  for (const token of tokens) expect(element?.classList.contains(token), `theme token: ${token}`).toBe(true);
}
