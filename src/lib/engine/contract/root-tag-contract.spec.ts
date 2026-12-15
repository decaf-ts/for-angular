/**
 * @module lib/engine/contract/root-tag-contract.spec
 * @description Characterization of which root tag lays children out in columns.
 * @summary A decorated model is rendered by the tag named in its `@uilayout`/`@uimodel`. Observed:
 * `ngx-decaf-layout` as root lays the children out directly, and `ngx-decaf-crud-form` as root embeds a
 * `ngx-decaf-layout` itself (so both give columns). This supersedes lesson L-170, which recorded that
 * `ngx-decaf-crud-form` "renders no columns" locally.
 */
import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilayout, uilayoutprop } from '@decaf-ts/ui-decorators';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';

/** @description Flex root named crud-form with two single-weight fields on one row. */
@uilayout('ngx-decaf-crud-form', true, 1)
@model()
class RootAsCrudForm extends Model {
  /** @description First column. */
  @uielement('ngx-decaf-crud-field', { label: 'a', type: 'text' })
  @uilayoutprop(1)
  a!: string;

  /** @description Second column. */
  @uielement('ngx-decaf-crud-field', { label: 'b', type: 'text' })
  @uilayoutprop(1)
  b!: string;

  constructor(args: ModelArg<RootAsCrudForm> = {}) {
    super(args);
  }
}

/** @description Same fields, root named layout. */
@uilayout('ngx-decaf-layout', true, 1)
@model()
class RootAsLayout extends Model {
  /** @description First column. */
  @uielement('ngx-decaf-crud-field', { label: 'a', type: 'text' })
  @uilayoutprop(1)
  a!: string;

  /** @description Second column. */
  @uielement('ngx-decaf-crud-field', { label: 'b', type: 'text' })
  @uilayoutprop(1)
  b!: string;

  constructor(args: ModelArg<RootAsLayout> = {}) {
    super(args);
  }
}

/** @description Host binding only a model. */
@Component({
  selector: 'ngx-decaf-root-tag-host',
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="source()" />`,
})
class RootTagHostComponent {
  /** @description Rendered model. */
  readonly source = input<Model>();
}

describe('root tag contract — crud-form and layout both lay children out in columns', () => {
  let fixture: ComponentFixture<RootTagHostComponent>;

  beforeEach(async () => {
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [RootTagHostComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
    fixture = TestBed.createComponent(RootTagHostComponent);
  });

  /**
   * @description Renders a model and waits for the async tree.
   * @param {Model} source - The primary model.
   * @return {Promise<void>} Resolves once stable.
   */
  async function render(source: Model): Promise<void> {
    fixture.componentRef.setInput('source', source);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('ngx-decaf-layout as the root renders one flex row with a column per field', async () => {
    await render(new RootAsLayout());
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('ngx-decaf-col').length).toBe(2);
    expect(el.querySelectorAll('.dcf-flex-mode').length).toBe(1);
  });

  it('ngx-decaf-crud-form as the root embeds the layout and renders the same columns', async () => {
    await render(new RootAsCrudForm());
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('ngx-decaf-crud-form')).toBeTruthy();
    expect(el.querySelector('ngx-decaf-crud-form ngx-decaf-layout')).toBeTruthy();
    expect(el.querySelectorAll('ngx-decaf-col').length).toBe(2);
    expect(el.querySelectorAll('.dcf-flex-mode').length).toBe(1);
  });
});
