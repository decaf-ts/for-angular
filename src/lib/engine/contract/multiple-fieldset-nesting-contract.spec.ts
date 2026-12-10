import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormArray, FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { pk } from '@decaf-ts/core';
import { list, model, Model } from '@decaf-ts/decorator-validation';
import { uichild, uielement, uimodel } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { provideIonicAngular } from '@ionic/angular';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfFieldsetComponent } from '../../components/fieldset/fieldset.component';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';
import { NgxRenderingEngine } from '../NgxRenderingEngine';
import type { RenderDefinition } from '../types';
import type { FormParent } from '../../shared/types';

@uimodel('', {})
@model()
class ProductFieldsFixture extends Model {
  @uielement('ngx-decaf-crud-field')
  code!: string;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

@uimodel('', {})
@model()
class StrengthFixture extends Model {
  @uielement('ngx-decaf-crud-field')
  amount!: string;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

@uimodel('', {})
@model()
class MarketFixture extends Model {
  @uielement('ngx-decaf-crud-field')
  market!: string;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

@uimodel('', {})
@model()
class DocumentFixture extends Model {
  @pk({ type: Number })
  id!: number;

  @uielement('ngx-decaf-crud-field')
  title!: string;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

@uimodel('ngx-decaf-crud-form', {})
@model()
class EpiFixture extends Model {
  @uichild(DocumentFixture.name, 'ngx-decaf-list', { name: 'document', multiple: false })
  document!: DocumentFixture;

  @list(StrengthFixture, 'Array')
  @uichild(StrengthFixture.name, 'ngx-decaf-fieldset', { name: 'strengths', multiple: true }, true)
  strengths!: StrengthFixture;

  @list(MarketFixture, 'Array')
  @uichild(MarketFixture.name, 'ngx-decaf-fieldset', { name: 'markets', multiple: true }, true)
  markets!: MarketFixture;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

@Component({
  selector: 'ngx-decaf-spec-switcher',
  standalone: true,
  imports: [DcfRendererComponent],
  template: `
    @for (child of children(); track $index) {
      <ngx-decaf-renderer
        [tag]="child.tag"
        [parentForm]="parentForm()"
        [children]="child.children || []"
        [operation]="operation()"
        [globals]="{ props: child.props, operation: operation() }"
      />
    }
  `,
})
class SwitcherFixture {
  readonly children = input<RenderDefinition[]>([]);
  readonly parentForm = input<FormParent>();
  readonly operation = input<string>('');
}

@uimodel('ngx-decaf-crud-form', {})
@model()
class RootFixture extends Model {
  @uichild(ProductFieldsFixture.name, 'ngx-decaf-fieldset', { name: 'product', multiple: false })
  product!: ProductFieldsFixture;

  @uichild(EpiFixture.name, 'ngx-decaf-spec-switcher', { name: 'epi' })
  epi!: EpiFixture;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

@Component({
  standalone: true,
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="model" [operation]="'update'" />`,
})
class HostFixture {
  readonly model = new RootFixture();
}

describe('nested multiple fieldset rendering contract', () => {
  beforeEach(async () => {
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [HostFixture, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true }), provideIonicAngular(), provideRouter([])],
    }).compileComponents();
    const rendererFixture = TestBed.createComponent(DcfRendererComponent);
    const rendererEngine = (rendererFixture.componentInstance as unknown as { engine: NgxRenderingEngine }).engine;
    const rendererEngineClass = rendererEngine.constructor as typeof NgxRenderingEngine;
    rendererEngineClass.registerComponent('ngx-decaf-spec-switcher', SwitcherFixture, true);
    rendererFixture.destroy();
  });

  it('keeps multiple collections as arrays and isolates their enabled state', async () => {
    const fixture = TestBed.createComponent(HostFixture);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      const form = fixture.debugElement.query(By.css('ngx-decaf-crud-form'))?.componentInstance as
        | { formGroup?: FormGroup }
        | undefined;
      const renderedFieldsets = fixture.debugElement
        .queryAll(By.css('ngx-decaf-fieldset'))
        .map((node) => node.componentInstance as DcfFieldsetComponent);
      expect(form?.formGroup?.get('epi.strengths')).toBeInstanceOf(FormArray);
      expect(renderedFieldsets.some((fieldset) => fieldset.childOf() === 'epi.strengths')).toBe(true);
      expect(renderedFieldsets.some((fieldset) => fieldset.childOf() === 'epi.markets')).toBe(true);
      expect(renderedFieldsets.some((fieldset) => fieldset.childOf() === 'product')).toBe(true);
    });

    const fieldsets = fixture.debugElement
      .queryAll(By.css('ngx-decaf-fieldset'))
      .map((node) => node.componentInstance as DcfFieldsetComponent);
    const strength = fieldsets.find((fieldset) => fieldset.childOf() === 'epi.strengths');
    const market = fieldsets.find((fieldset) => fieldset.childOf() === 'epi.markets');
    const product = fieldsets.find((fieldset) => fieldset.childOf() === 'product');
    const root = fixture.debugElement.query(By.css('ngx-decaf-crud-form')).componentInstance.formGroup as FormGroup;
    const productGroup = root.get('product') as FormGroup;
    const productCode = root.get('product.code');
    const strengths = root.get('epi.strengths') as FormArray;
    const markets = root.get('epi.markets') as FormArray;

    expect(strength).toBeTruthy();
    expect(market).toBeTruthy();
    expect(product).toBeTruthy();
    expect(strength?.operation()).toBe('update');
    expect(market?.operation()).toBe('update');
    expect(product?.operation()).toBe('update');
    expect(strengths).toBeInstanceOf(FormArray);
    expect(markets).toBeInstanceOf(FormArray);
    expect(root.get('epi.document')).toBeInstanceOf(FormGroup);
    expect(root.enabled).toBe(true);
    expect(productGroup.enabled).toBe(true);
    expect(productCode?.enabled).toBe(true);

    const marketsWasDisabled = markets.disabled;
    const documentWasEnabled = root.get('epi.document')?.enabled;
    await strength!.handleCreateItem();

    expect(productGroup.enabled).toBe(true);
    expect(productCode?.enabled).toBe(true);
    expect(markets.disabled).toBe(marketsWasDisabled);
    expect(root.get('epi.document')?.enabled).toBe(documentWasEnabled);
    expect(strengths.at(0).enabled).toBe(true);

    const strengthsFirstRowWasEnabled = strengths.at(0).enabled;
    await market!.handleCreateItem();

    expect(productGroup.enabled).toBe(true);
    expect(productCode?.enabled).toBe(true);
    expect(strengths.at(0).enabled).toBe(strengthsFirstRowWasEnabled);
    expect(root.get('epi.document')?.enabled).toBe(documentWasEnabled);
  });
});
