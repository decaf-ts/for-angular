/**
 * @module lib/engine/contract/form-display-elements-contract.spec
 * @description Contract: an `@uielement` that cannot receive a form control adds no empty key to the form data.
 * @summary Every real field keeps its control and its key, blank or not. A display element (no `formControl`
 * input) keeps its control, so a model value it shows still round-trips, but its empty value is not emitted.
 */
import { Component, EnvironmentInjector, Type, ViewChild, ViewContainerRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { list, model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uielement, uimodel, uipageprop } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfBadgeComponent } from '../../components/badge/badge.component';
import { DcfButtonComponent } from '../../components/button/button.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../components/card/card.component';
import { DcfCrudWizardComponent } from '../../components/crud-wizard/crud-wizard.component';
import { DcfCrudFormComponent } from '../../components/crud-form/crud-form.component';
import { DcfFieldsetComponent } from '../../components/fieldset/fieldset.component';
import { DcfFileUploadComponent } from '../../components/file-upload/file-upload.component';
import { DcfMultiInputComponent } from '../../components/form-elements/multi-input/multi-input.component';
import { DcfSectionComponent } from '../../components/section/section.component';
import { NgxFormService } from '../../services/NgxFormService/NgxFormService';
import type { IFormComponentProperties } from '../../shared/interfaces';
import { NgxRenderingEngine } from '../NgxRenderingEngine';
import type { IDcfRenderResult } from '../interfaces';
import type { RenderDefinition } from '../types';

/** @description Custom field that receives its control through a plain public property. */
@Component({ selector: 'ngx-decaf-spec-plain-field', standalone: true, template: '' })
class PlainFieldFixture {
  formControl?: FormControl = undefined;
}

/** @description Nested model with one field and one display element. */
@uimodel('', {})
@model()
class DisplayRowFixture extends Model {
  @uielement('ngx-decaf-badge', {})
  status!: string;

  @uielement('ngx-decaf-crud-field', {})
  qty!: string;

  constructor(args: ModelArg<DisplayRowFixture> = {}) {
    super(args);
    Model.fromModel(this, args);
  }
}

/** @description Form mixing every kind of field with display elements. */
@uimodel('ngx-decaf-crud-form', {})
@model()
class DisplayFormFixture extends Model {
  @uielement('ngx-decaf-crud-field', {})
  text!: string;

  @uielement('ngx-decaf-crud-field', {})
  amount!: number;

  @uielement('ngx-decaf-crud-field', { type: 'date' })
  day!: Date;

  @uielement('ngx-decaf-crud-field', { type: 'checkbox' })
  agree!: boolean;

  @uielement('ngx-decaf-crud-field', { type: 'select', options: [{ text: 'a', value: 'a' }] })
  choice!: string;

  @uielement('ngx-decaf-crud-field', { type: 'radio', options: [{ text: 'a', value: 'a' }] })
  option!: string;

  @uielement('ngx-decaf-crud-field', { type: 'file' })
  file!: string;

  @list(String, 'Array')
  @uielement('ngx-decaf-multi-input', {})
  tags!: string[];

  @uielement('ngx-decaf-file-upload', {})
  upload!: string;

  @uielement('ngx-decaf-card-title', { content: 'x' })
  heading!: string;

  @uielement('ngx-decaf-badge', { content: 'x' })
  badge!: string;

  @uielement('ngx-decaf-badge', { content: 'x' })
  flag!: boolean;

  @uielement('ngx-decaf-button', { text: 'x' })
  button!: string;

  @uielement('ngx-decaf-button', { text: 'x', type: 'submit' })
  submitButton!: string;

  @uielement('ngx-decaf-card', { title: 'x' })
  card!: string;

  @uielement('ngx-decaf-section', {})
  section!: string;

  @uielement('ngx-decaf-spec-plain-field', {})
  plain!: string;

  constructor(args: ModelArg<DisplayFormFixture> = {}) {
    super(args);
    Model.fromModel(this, args);
  }
}

/** @description Wizard whose first page holds only a display element. */
@uimodel('ngx-decaf-crud-wizard', { pages: 2 })
@model()
class DisplayWizardFixture extends Model {
  @uielement('ngx-decaf-card-title', { content: 'x' })
  @uipageprop(1)
  intro!: string;

  @uielement('ngx-decaf-crud-field', {})
  @uipageprop(2)
  name!: string;

  constructor(args: ModelArg<DisplayWizardFixture> = {}) {
    super(args);
  }
}

/** @description Confirmation form with no field at all. */
@uimodel('ngx-decaf-crud-form', {})
@model()
class DisplayOnlyFixture extends Model {
  @uielement('ngx-decaf-badge', { content: 'Are you sure?' })
  message!: string;

  constructor(args: ModelArg<DisplayOnlyFixture> = {}) {
    super(args);
  }
}

/** @description Form owning a single nested model and a collection. */
@uimodel('ngx-decaf-crud-form', {})
@model()
class DisplayParentFixture extends Model {
  @uichild(DisplayRowFixture.name, 'ngx-decaf-fieldset', {})
  one!: DisplayRowFixture;

  @list(DisplayRowFixture, 'Array')
  @uichild(DisplayRowFixture.name, 'ngx-decaf-fieldset', { multiple: true }, true)
  rows!: DisplayRowFixture[];

  constructor(args: ModelArg<DisplayParentFixture> = {}) {
    super(args);
    Model.fromModel(this, args);
  }
}

@Component({ template: '<ng-template #host></ng-template>', standalone: true })
class RenderHost {
  @ViewChild('host', { read: ViewContainerRef }) vcr!: ViewContainerRef;
  readonly injector = TestBed.inject(EnvironmentInjector);
}

const FIELDS: Array<[string, unknown, unknown]> = [
  ['text', 'abc', 'abc'],
  ['amount', '5', 5],
  ['day', '2026-01-02', expect.any(Date)],
  ['agree', true, true],
  ['choice', 'a', 'a'],
  ['option', 'a', 'a'],
  ['file', 'f', 'f'],
  ['tags', ['x'], ['x']],
  ['upload', 'u', 'u'],
];
const DISPLAY = ['heading', 'badge', 'flag', 'button', 'submitButton', 'card', 'section'];

describe('display elements in the form data contract', () => {
  let host: RenderHost;
  let results: IDcfRenderResult[];
  let fixture: ComponentFixture<RenderHost>;

  beforeEach(async () => {
    results = [];
    registerProductionRendererComponents();
    const components: Record<string, Type<unknown>> = {
      'ngx-decaf-badge': DcfBadgeComponent,
      'ngx-decaf-button': DcfButtonComponent,
      'ngx-decaf-card': DcfCardComponent,
      'ngx-decaf-card-title': DcfCardTitleComponent,
      'ngx-decaf-crud-wizard': DcfCrudWizardComponent,
      'ngx-decaf-fieldset': DcfFieldsetComponent,
      'ngx-decaf-file-upload': DcfFileUploadComponent,
      'ngx-decaf-multi-input': DcfMultiInputComponent,
      'ngx-decaf-section': DcfSectionComponent,
      'ngx-decaf-spec-plain-field': PlainFieldFixture,
    };
    for (const [tag, component] of Object.entries(components))
      NgxRenderingEngine.registerComponent(tag, component, true);
    await TestBed.configureTestingModule({
      imports: [RenderHost, TranslateModule.forRoot()],
      providers: [...provideTestEngine()],
    }).compileComponents();
    fixture = TestBed.createComponent(RenderHost);
    fixture.detectChanges();
    host = fixture.componentInstance;
  });

  afterEach(() => results.forEach((result) => result.session.destroy()));

  function render(source: Model, operation: string = 'create'): IDcfRenderResult {
    const result = NgxRenderingEngine.instance().renderRequest({
      source: { kind: 'model', model: source },
      operation,
      vcr: host.vcr,
      injector: host.injector,
    });
    results.push(result);
    return result;
  }

  it.each(FIELDS)('keeps the %s field: control, typed value and blank key', (name, typed, emitted) => {
    const form = render(new DisplayFormFixture()).formGroup as FormGroup;
    expect(form.get(name)).toBeInstanceOf(FormControl);
    expect(Object.keys(NgxFormService.getFormData(form))).toContain(name);
    form.get(name)?.setValue(typed);
    expect(NgxFormService.getFormData(form)[name]).toEqual(emitted);
    form.get(name)?.setValue(null);
    expect(Object.keys(NgxFormService.getFormData(form))).toContain(name);
  });

  it.each(DISPLAY)('emits no empty key for the %s display element', (name) => {
    const form = render(new DisplayFormFixture()).formGroup as FormGroup;
    expect(Object.keys(NgxFormService.getFormData(form))).not.toContain(name);
    NgxFormService.reset(form);
    expect(Object.keys(NgxFormService.getFormData(form))).not.toContain(name);
  });

  it('keeps a model value shown by a display element on update', () => {
    const form = render(new DisplayFormFixture({ text: 't', badge: 'active' }), 'update').formGroup as FormGroup;
    expect(NgxFormService.getFormData(form)).toMatchObject({ text: 't', badge: 'active' });
  });

  it('never drops a typed or cleared value of a field bound through a plain property', () => {
    const form = render(new DisplayFormFixture()).formGroup as FormGroup;
    form.get('plain')?.setValue('typed');
    expect(NgxFormService.getFormData(form)['plain']).toBe('typed');
    form.get('plain')?.setValue('');
    expect(NgxFormService.getFormData(form)['plain']).toBe('');
  });

  function renderNested(): FormGroup {
    const form: FormGroup = new FormGroup({});
    const register = (childOf: string, name: string, tag: string, multiple: boolean): void => {
      const owner = { tag: 'ngx-decaf-fieldset', props: { childOf, multiple, name: childOf } };
      const child = { tag, props: { name, childOf, path: `${childOf}.${name}`, type: 'text' } };
      const result = NgxRenderingEngine.instance().renderRequest({
        source: {
          kind: 'component',
          component: 'ngx-decaf-fieldset',
          props: owner.props,
          children: [child as unknown as RenderDefinition],
        },
        operation: 'update',
        parentForm: form,
        vcr: host.vcr,
        injector: host.injector,
      });
      results.push(result);
    };
    for (const [childOf, multiple] of [
      ['one', false],
      ['rows', true],
    ] as Array<[string, boolean]>) {
      register(childOf, 'status', 'ngx-decaf-badge', multiple);
      register(childOf, 'qty', 'ngx-decaf-crud-field', multiple);
    }
    form.enable();
    return form;
  }

  it('keeps nested and collection values, and adds no empty key for a new row', () => {
    const form = renderNested();
    const rows = form.get('rows') as FormArray;
    form.get('one')?.setValue({ status: 'open', qty: '1' });
    rows.at(0).setValue({ status: 'open', qty: '1' });
    NgxFormService.addGroupToParent(rows);
    rows.at(1).get('qty')?.setValue('2');

    expect(NgxFormService.getFormData(form)).toEqual({
      one: { status: 'open', qty: '1' },
      rows: [{ status: 'open', qty: '1' }, { qty: '2' }],
    });
    rows.disable();
    expect(NgxFormService.getFormData(form)['rows']).toEqual([{ status: 'open', qty: '1' }, { qty: '2' }]);
  });

  it.each(['added', 'added and reset'])('never emits an untouched trailing row (%s)', (state) => {
    const form = renderNested();
    const rows = form.get('rows') as FormArray;
    rows.at(0).setValue({ status: 'open', qty: '1' });
    NgxFormService.addGroupToParent(rows);
    if (state === 'added and reset') NgxFormService.reset(rows.at(1) as FormGroup);
    expect(NgxFormService.getFormData(form)['rows']).toEqual([{ status: 'open', qty: '1' }]);
    rows.disable();
    expect(NgxFormService.getFormData(form)['rows']).toEqual([{ status: 'open', qty: '1' }]);
  });

  describe('form reset', () => {
    it('keeps the stored value of a display element and clears every field, also a plain property one', async () => {
      const source = new DisplayFormFixture({ text: 't', badge: 'active', plain: 'p' });
      const form = render(source, 'update').formGroup as FormGroup;
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.debugElement.query(By.directive(PlainFieldFixture))).toBeTruthy();
      });
      NgxFormService.reset(form);
      expect(form.pristine && form.untouched).toBe(true);
      const data = NgxFormService.getFormData(form);
      expect(data).toMatchObject({ text: '', badge: 'active', plain: '' });
      expect(Model.merge(source, data as never, DisplayFormFixture)).toMatchObject({ badge: 'active' });
    });

    it('keeps the display value of a nested model', () => {
      const form = renderNested();
      form.get('one')?.setValue({ status: 'open', qty: '1' });
      NgxFormService.reset(form);
      expect(NgxFormService.getFormData(form)['one']).toEqual({ status: 'open', qty: '' });
    });

    it('still leaves a cleared disabled nested model out of the form data', () => {
      const form = renderNested();
      form.get('one')?.setValue({ status: 'open', qty: '1' });
      form.get('one')?.disable();
      NgxFormService.reset(form);
      expect(NgxFormService.getFormData(form)).not.toHaveProperty('one');
    });

    it.each([false, true])('still drops cleared collection rows (disabled: %s)', (disabled) => {
      const form = renderNested();
      const rows = form.get('rows') as FormArray;
      rows.at(0).setValue({ status: 'open', qty: '1' });
      NgxFormService.addGroupToParent(rows);
      rows.at(1).setValue({ status: 'closed', qty: '2' });
      if (disabled) rows.disable();
      NgxFormService.reset(form);
      expect(NgxFormService.getFormData(form)).not.toHaveProperty('rows');
    });
  });

  it('keeps wizard page positions when a page has only display elements', () => {
    const pages = render(new DisplayWizardFixture()).formGroup as FormArray;
    expect(pages.length).toBe(2);
    expect(pages.at(1).get('name')).toBeInstanceOf(FormControl);
    expect(NgxFormService.getFormData(pages as unknown as FormGroup)).toEqual({ '0': {}, '1': { name: undefined } });
  });

  it('still emits submit for a form that has only display elements', async () => {
    const form = render(new DisplayOnlyFixture()).instance as DcfCrudFormComponent;
    const events: unknown[] = [];
    form.submitEvent.subscribe((event) => events.push(event.data));
    await form.submit();
    expect(events).toEqual([{}]);
  });

  it.each([
    ['field first', ['ngx-decaf-crud-field', 'ngx-decaf-badge']],
    ['display first', ['ngx-decaf-badge', 'ngx-decaf-crud-field']],
  ])('lets the field win when both share one control (%s)', (_label, tags) => {
    const result = NgxRenderingEngine.instance().renderRequest({
      source: {
        kind: 'component',
        component: DcfCrudFormComponent,
        children: tags.map((tag) => ({ tag, props: { name: 'code', path: 'code' } }) as unknown as RenderDefinition),
      },
      operation: 'create',
      vcr: host.vcr,
      injector: host.injector,
    });
    results.push(result);
    expect(Object.keys(NgxFormService.getFormData(result.formGroup as FormGroup))).toContain('code');
  });

  it('treats an unregistered tag and a direct service call as a field', () => {
    const result = NgxRenderingEngine.instance().renderRequest({
      source: {
        kind: 'component',
        component: DcfCrudFormComponent,
        children: [
          { tag: 'ngx-decaf-spec-unknown', props: { name: 'code', path: 'code' } } as unknown as RenderDefinition,
        ],
      },
      operation: 'create',
      vcr: host.vcr,
      injector: host.injector,
    });
    results.push(result);
    expect(Object.keys(NgxFormService.getFormData(result.formGroup as FormGroup))).toContain('code');

    const form = new FormGroup({});
    NgxFormService.addControlFromProps(form, { name: 'direct', path: 'direct' } as IFormComponentProperties);
    expect(Object.keys(NgxFormService.getFormData(form))).toContain('direct');
  });

  it.each(['read', 'delete'])('creates no form group on %s', (operation) => {
    expect(render(new DisplayFormFixture(), operation).formGroup).toBeUndefined();
  });
});
