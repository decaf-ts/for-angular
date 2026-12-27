/**
 * @module lib/engine/contract/ngx-rendering-engine-field-definition-parity.spec
 * @description Parity contract for the typed field-definition props consumed by `NgxRenderingEngine`.
 * @summary `AngularFieldDefinition` intersects `IFormComponentProperties`, so a
 * `FieldDefinition<AngularFieldDefinition>['props']` is assignable to `IFormComponentProperties` with no
 * cast. `pages` accepts both a number and `IPagedComponentProperties[]`, `operation` accepts a
 * `CrudOperations` value and any custom string, and the engine keeps its runtime form-shape behavior:
 * array-form (`FormArray`) for positive `pages` or a non-empty page array, scalar form for `undefined`,
 * `0` or `[]`, typed child props register controls, and a custom operation string reaches both props
 * and handlers.
 */
import { Component, EnvironmentInjector, input, ViewChild, ViewContainerRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { CrudOperations, OperationKeys } from '@decaf-ts/db-decorators';
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import type { FieldDefinition, IPagedComponentProperties } from '@decaf-ts/ui-decorators';
import { uielement, uihandlers, uimodel } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfCrudFieldComponent } from '../../components/crud-field/crud-field.component';
import { DcfCrudFormComponent } from '../../components/crud-form/crud-form.component';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';
import { NgxFormService } from '../../services/NgxFormService/NgxFormService';
import type { IFormComponentProperties } from '../../shared/interfaces';
import type { AngularFieldDefinition } from '../../shared/types';
import { NgxRenderingEngine } from '../NgxRenderingEngine';
import type { IDcfRenderResult } from '../interfaces';

type FieldDefinitionProps = FieldDefinition<AngularFieldDefinition>['props'];
type IsAssignable<From, To> = [From] extends [To] ? true : false;
type Assert<T extends true> = T;

// 1. AngularFieldDefinition props are IFormComponentProperties with no cast.
type _AngularFieldDefinitionIsFormProps = Assert<IsAssignable<AngularFieldDefinition, IFormComponentProperties>>;
type _FieldDefinitionPropsAreFormProps = Assert<IsAssignable<FieldDefinitionProps, IFormComponentProperties>>;

// 2. pages accepts a number and IPagedComponentProperties[].
type _PagesAcceptsNumber = Assert<IsAssignable<number, FieldDefinitionProps['pages']>>;
type _PagesAcceptsPagedArray = Assert<IsAssignable<IPagedComponentProperties[], FieldDefinitionProps['pages']>>;
type _PagesIsNumberOrPagedArray = Assert<
  IsAssignable<NonNullable<FieldDefinitionProps['pages']>, number | IPagedComponentProperties[]>
>;

// 3. operation accepts CrudOperations and custom operation strings.
type _OperationAcceptsCrud = Assert<IsAssignable<CrudOperations, FieldDefinitionProps['operation']>>;
type _OperationAcceptsCustomString = Assert<IsAssignable<'publish', FieldDefinitionProps['operation']>>;
type _OperationAcceptsAnyString = Assert<IsAssignable<string, NonNullable<IFormComponentProperties['operation']>>>;

// 4. FieldDefinition props carry required name/path/type/value and accept the two pages shapes.
type RequiredChainProps = Pick<FieldDefinitionProps, 'name' | 'path' | 'type' | 'value'>;
type _ChainPropsAreRequired = Assert<IsAssignable<RequiredChainProps, Required<RequiredChainProps>>>;

const typedFieldProps: Pick<
  FieldDefinitionProps,
  'name' | 'path' | 'type' | 'value' | 'className' | 'pages' | 'operation'
> = {
  name: 'title',
  path: 'title',
  type: 'text',
  value: 'hello',
  className: 'dcf-field',
  pages: [{ title: 'One', description: 'first' }],
  operation: 'publish',
};

const typedNumberPages: Pick<IFormComponentProperties, 'pages'> = { pages: 2 };
const typedPagedArrayPages: Pick<IFormComponentProperties, 'pages'> = {
  pages: [{ title: 'One' }, { title: 'Two' }],
};
const typedCrudOperation: Pick<IFormComponentProperties, 'operation'> = { operation: OperationKeys.CREATE };
const typedCustomOperation: Pick<IFormComponentProperties, 'operation'> = { operation: 'publish' };

const invalidPages: Pick<FieldDefinitionProps, 'pages'> = {
  // @ts-expect-error - pages accepts only a number or an array of page properties
  pages: 'two',
};

const handledRoles: string[] = [];

/** @description Handler recording the role passed through the form submit event. */
class FieldParitySubmitHandler {
  /**
   * @description Records the resolved role of a submit event.
   * @param {unknown} _event - Emitted form event.
   * @param {unknown} _data - Submitted data.
   * @param {unknown} _component - Component that dispatched the event.
   * @param {string} role - Resolved operation role.
   * @return {void}
   */
  submit(_event: unknown, _data: unknown, _component: unknown, role: string): void {
    handledRoles.push(role);
  }
}

/** @description Model with typed fields and a handler used by the parity contract. */
@uimodel('ngx-decaf-crud-form', {})
@uihandlers({ submit: FieldParitySubmitHandler })
@model()
class FieldParityModel extends Model {
  /** @description Text field. */
  @uielement('ngx-decaf-crud-field', { label: 'Name', type: 'text' })
  name!: string;

  /** @description Numeric field. */
  @uielement('ngx-decaf-crud-field', { label: 'Qty', type: 'number' })
  qty!: number;

  constructor(args: ModelArg<FieldParityModel> = {}) {
    super(args);
  }
}

/** @description Host exposing a view container for direct `renderRequest` calls. */
@Component({
  template: '<ng-template #host></ng-template>',
  standalone: true,
})
class RenderHost {
  /** @description Target container for materialized components. */
  @ViewChild('host', { read: ViewContainerRef }) vcr!: ViewContainerRef;
  /** @description TestBed environment injector handed to the engine. */
  readonly injector = TestBed.inject(EnvironmentInjector);
}

/** @description Host binding a model and operation to the public renderer. */
@Component({
  selector: 'ngx-decaf-field-parity-host',
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="source()" [operation]="op()" />`,
})
class FieldParityHostComponent {
  /** @description Rendered model. */
  readonly source = input<Model>();
  /** @description Explicit operation. */
  readonly op = input<string>('');
}

describe('NgxRenderingEngine field-definition typing parity', () => {
  let host: RenderHost;
  let engine: NgxRenderingEngine;
  const results: IDcfRenderResult[] = [];

  beforeEach(async () => {
    results.length = 0;
    handledRoles.length = 0;
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [RenderHost, FieldParityHostComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
    const fixture = TestBed.createComponent(RenderHost);
    fixture.detectChanges();
    host = fixture.componentInstance;
    engine = NgxRenderingEngine.instance();
  });

  afterEach(() => {
    while (results.length) results.pop()?.session.destroy();
  });

  describe('type-level parity', () => {
    it('represents AngularFieldDefinition props as IFormComponentProperties without a cast', () => {
      expect(typedFieldProps.name).toBe('title');
      expect(typedFieldProps.pages).toEqual([{ title: 'One', description: 'first' }]);
      expect(typedFieldProps.operation).toBe('publish');
      expect(typedNumberPages.pages).toBe(2);
      expect(typedPagedArrayPages.pages).toHaveLength(2);
      expect(typedCrudOperation.operation).toBe(OperationKeys.CREATE);
      expect(typedCustomOperation.operation).toBe('publish');
      expect(invalidPages.pages).toBe('two');
    });
  });

  describe('runtime parity', () => {
    /**
     * @description Renders a direct crud-form source with the supplied typed props.
     * @param {Pick<IFormComponentProperties, 'pages'>} props - Typed form props.
     * @param {string} operation - Operation applied to the render.
     * @return {IDcfRenderResult} Materialized form result.
     */
    function renderForm(
      props: Pick<IFormComponentProperties, 'pages'> = {},
      operation: string = OperationKeys.CREATE
    ): IDcfRenderResult {
      const result = engine.renderRequest({
        source: { kind: 'component', component: DcfCrudFormComponent, props },
        operation,
        vcr: host.vcr,
        injector: host.injector,
      });
      results.push(result);
      return result;
    }

    it.each([
      ['positive number', typedNumberPages],
      ['non-empty IPagedComponentProperties[]', typedPagedArrayPages],
    ] as Array<[string, Pick<IFormComponentProperties, 'pages'>]>)('renders array-form when pages is a %s', (_label, props) => {
      const result = renderForm(props);
      expect(result.formGroup).toBeInstanceOf(FormArray);
      expect(result.session.formGroup).toBe(result.formGroup);
    });

    it.each<[string, Pick<IFormComponentProperties, 'pages'>]>([
      ['undefined', {}],
      ['0', { pages: 0 }],
      ['[]', { pages: [] }],
    ])('renders scalar form when pages is %s', (_label, props) => {
      const result = renderForm(props);
      expect(result.formGroup).toBeInstanceOf(FormGroup);
      expect(result.formGroup).not.toBeInstanceOf(FormArray);
      expect(result.session.formGroup).toBe(result.formGroup);
    });

    it('registers child form controls and passes typed props to addControlFromProps without a cast', () => {
      const result = engine.renderRequest({
        source: { kind: 'model', model: new FieldParityModel() },
        operation: OperationKeys.CREATE,
        vcr: host.vcr,
        injector: host.injector,
      });
      results.push(result);

      const form = result.formGroup as FormGroup;
      expect(form).toBeInstanceOf(FormGroup);
      expect(form.get('name')).toBeInstanceOf(FormControl);
      expect(form.get('qty')).toBeInstanceOf(FormControl);

      const children = result.children;
      expect(children.map((child) => child.props.name)).toEqual(['name', 'qty']);
      for (const child of children) {
        expect(typeof child.props.name).toBe('string');
        expect(typeof child.props.path).toBe('string');
        expect(typeof child.props.type).toBe('string');
        expect(child.props).toHaveProperty('value');

        const direct = new FormGroup({});
        NgxFormService.addControlFromProps(direct, child.props);
        expect(direct.get(child.props.name)).toBeInstanceOf(FormControl);
      }
    });

    it('forwards a custom operation string to props, fields, and submit handlers', async () => {
      const engineResult = engine.renderRequest({
        source: { kind: 'model', model: new FieldParityModel() },
        operation: 'publish',
        vcr: host.vcr,
        injector: host.injector,
      });
      results.push(engineResult);
      expect(engineResult.operation).toBe('publish');
      expect(engineResult.inputs['operation']).toBe('publish');

      const fixture = TestBed.createComponent(FieldParityHostComponent);
      try {
        fixture.componentRef.setInput('source', new FieldParityModel());
        fixture.componentRef.setInput('op', 'publish');
        fixture.detectChanges();
        await vi.waitFor(() => {
          fixture.detectChanges();
          expect(fixture.debugElement.queryAll(By.css('ngx-decaf-crud-field'))).toHaveLength(2);
        });

        const form = fixture.debugElement.query(By.css('ngx-decaf-crud-form'))
          .componentInstance as DcfCrudFormComponent;
        const fields = fixture.debugElement
          .queryAll(By.css('ngx-decaf-crud-field'))
          .map((debug) => debug.componentInstance as DcfCrudFieldComponent);
        expect(form.operation()).toBe('publish');
        expect(fields.map((field) => field.operation())).toEqual(['publish', 'publish']);
        expect(Object.keys(form.handlers())).toContain('submit');

        const formGroup = form.resolvedFormGroup;
        formGroup.get('name')?.setValue('Widget');
        formGroup.get('qty')?.setValue(2);
        await form.submit();
        await vi.waitFor(() => expect(handledRoles).toEqual(['publish']));
      } finally {
        fixture.destroy();
      }
    });
  });
});
