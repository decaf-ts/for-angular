import { Component, inject, Injector, ViewChild, ViewContainerRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Metadata } from '@decaf-ts/decoration';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { RenderingEngine, UIKeys } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { DcfCrudFieldComponent } from '../../lib/components/crud-field/crud-field.component';
import { DcfCrudFormComponent } from '../../lib/components/crud-form/crud-form.component';
import { DcfRendererComponent } from '../../lib/components/renderer/renderer.component';
import { NgxRenderingEngine } from '../../lib/engine/NgxRenderingEngine';
import { NgxFormService } from '../../lib/services/NgxFormService/NgxFormService';
import type { IFormComponentProperties } from '../../lib/shared/interfaces';
import { registerProductionRendererComponents } from '../../tests/TestEngine';
import { DemoModel } from './DemoModel';

/**
 * Builds a control the same way the rendering engine does for a DemoModel field:
 * flat decorator-driven props -> NgxFormService.addControlFromProps -> ValidatorFactory validators.
 */
function controlFor(props: Record<string, unknown>): FormControl {
  const form = NgxFormService.addControlFromProps(new FormGroup({}), {
    name: 'field',
    path: 'field',
    ...props,
  } as unknown as IFormComponentProperties) as FormGroup;
  return form.get('field') as FormControl;
}

/**
 * @description Fixture model exercising getFormData's checkbox coercion by declared design type.
 * @summary NgxFormService.getFormData now resolves the checkbox coercion type via
 * `Metadata.type(model.constructor, key)?.name` from a passed model instance, rather than a
 * `designType` prop the engine no longer stamps (annotateDesignTypes removed). DemoModel itself
 * has no string-typed boolean-like field, so this tiny local fixture covers both branches
 * (`Boolean` and `String`) directly.
 * @class DesignTypeCheckboxFixture
 */
@model()
class DesignTypeCheckboxFixture extends Model {
  @required()
  agree!: boolean;

  @required()
  legacy!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

describe('DemoModel validation', () => {
  beforeAll(() => {
    try {
      RenderingEngine.register(new NgxRenderingEngine());
    } catch {
      // 'angular' flavour already registered by another suite sharing this worker
    }
  });

  it('registers the validation decorators for every showcased validator', () => {
    const meta = Metadata.get(DemoModel) as { validation?: Record<string, Record<string, unknown>> };
    const validation = meta?.validation ?? {};

    expect(validation['name']).toMatchObject({ required: expect.anything(), minlength: { minlength: 5 } });
    expect(validation['id']).toMatchObject({ min: { min: 1 }, max: { max: 100 } });
    expect(validation['email']).toMatchObject({ required: expect.anything(), email: { pattern: expect.anything() } });
    expect(validation['website']).toMatchObject({ url: { pattern: expect.anything() } });
    expect(validation['password']).toMatchObject({
      required: expect.anything(),
      password: { pattern: expect.anything() },
    });
    // The secret match is a form-level `equals` prop, not a model `@eq`: `user` is a
    // `@oneToOne` relation replaced by its pk on create, so a model-level path cannot resolve.
    expect(validation['password']).not.toHaveProperty('equals');
    expect(validation['birthdate']).toMatchObject({ required: expect.anything(), date: { format: 'yyyy-MM-dd' } });
    expect(validation['gender']).toMatchObject({ required: expect.anything() });
    expect(validation['contact']).toMatchObject({ required: expect.anything() });
    expect(validation['agree']).toMatchObject({ required: expect.anything() });
    // @list(String) — required to unblock app bootstrap; asserted separately below.
    expect(validation['tags']).toMatchObject({ list: expect.anything() });
  });

  it('enforces required and minlength on name at the boundaries', () => {
    const empty = controlFor({ type: 'text', required: true, minlength: 5 });
    empty.setValue('');
    expect(Object.keys(empty.errors ?? {})).toEqual(expect.arrayContaining(['required', 'minlength']));

    const short = controlFor({ type: 'text', required: true, minlength: 5 });
    short.setValue('abc');
    expect(short.errors).toEqual({ minlength: true });

    const valid = controlFor({ type: 'text', required: true, minlength: 5 });
    valid.setValue('abcde');
    expect(valid.errors).toBeNull();
  });

  it('enforces min 1 and max 100 on id at both boundaries', () => {
    const below = controlFor({ type: 'number', min: 1, max: 100 });
    below.setValue(0);
    expect(below.errors).toEqual({ min: true });

    const above = controlFor({ type: 'number', min: 1, max: 100 });
    above.setValue(101);
    expect(above.errors).toEqual({ max: true });

    const lowerBound = controlFor({ type: 'number', min: 1, max: 100 });
    lowerBound.setValue(1);
    expect(lowerBound.errors).toBeNull();

    const upperBound = controlFor({ type: 'number', min: 1, max: 100 });
    upperBound.setValue(100);
    expect(upperBound.errors).toBeNull();
  });

  it('enforces required and the email pattern on email', () => {
    // An untouched control keeps its undefined value, so only required applies until a value
    // is entered; the pattern then takes over.
    const empty = controlFor({ type: 'email', required: true });
    expect(empty.errors).toEqual({ required: true });

    const invalid = controlFor({ type: 'email', required: true });
    invalid.setValue('not-an-email');
    expect(invalid.errors).toEqual({ email: true });

    const valid = controlFor({ type: 'email', required: true });
    valid.setValue('person@example.test');
    expect(valid.errors).toBeNull();
  });

  it('leaves the optional website empty-valid and rejects non-URLs', () => {
    // The untouched control keeps its undefined value, which every validator skips.
    const empty = controlFor({ type: 'url' });
    expect(empty.errors).toBeNull();

    const invalid = controlFor({ type: 'url' });
    invalid.setValue('not-a-url');
    expect(invalid.errors).toEqual({ url: true });

    const valid = controlFor({ type: 'url' });
    valid.setValue('https://example.test');
    expect(valid.errors).toBeNull();
  });

  it('validates password strength and the form-level equals(user.secret) cross-field match', () => {
    const buildGroup = (password: string, secret: string) => {
      const passwordControl = controlFor({ type: 'password', required: true, equals: 'user.secret' });
      const form = new FormGroup({
        password: passwordControl,
        user: new FormGroup({ secret: new FormControl(secret) }),
      });
      passwordControl.setValue(password);
      return passwordControl;
    };

    expect(buildGroup('weak', 'weak').errors).toEqual({ password: true });
    expect(buildGroup('Str0ng!pw', 'other').errors).toEqual({ equals: true });
    expect(buildGroup('Str0ng!pw', 'Str0ng!pw').errors).toBeNull();
  });

  it('enforces required on the birthdate and keeps valid dates clean', () => {
    const empty = controlFor({ type: 'date', format: 'yyyy-MM-dd', required: true });
    expect(empty.errors).toEqual({ required: true });

    const valid = controlFor({ type: 'date', format: 'yyyy-MM-dd', required: true });
    valid.setValue('2026-01-15');
    expect(valid.errors).toBeNull();

    // Characterization: a garbage string parses to an Invalid Date, which still satisfies
    // the required (object) and generic type (constructor Date) checks — the @date format is
    // only enforced while creating the initial control, not while editing.
    const garbage = controlFor({ type: 'date', format: 'yyyy-MM-dd', required: true });
    garbage.setValue('not-a-date');
    expect(garbage.errors).toBeNull();
  });

  it('enforces required on the checkbox, select and agree fields', () => {
    const gender = controlFor({ type: 'checkbox', required: true });
    expect(gender.errors).toEqual({ required: true });

    const contact = controlFor({ type: 'select', required: true });
    expect(contact.errors).toEqual({ required: true });

    const agree = controlFor({ type: 'checkbox', required: true });
    expect(agree.errors).toEqual({ required: true });
  });

  it('submits checkbox values using the declared model design type', () => {
    const booleanProps = { type: 'checkbox', value: true };
    const stringProps = { type: 'checkbox', value: 'true' };
    const booleanControl = controlFor(booleanProps);
    const stringControl = controlFor(stringProps);
    const form = new FormGroup({ agree: booleanControl, legacy: stringControl });
    const fixtureModel = new DesignTypeCheckboxFixture();

    expect(Metadata.type(DesignTypeCheckboxFixture, 'agree')).toBe(Boolean);
    expect(Metadata.type(DesignTypeCheckboxFixture, 'legacy')).toBe(String);
    expect(NgxFormService.getFormData(form, fixtureModel)).toEqual({ agree: true, legacy: 'true' });

    booleanControl.setValue(false);
    stringControl.setValue(false);
    expect(NgxFormService.getFormData(form, fixtureModel)).toEqual({ agree: false, legacy: 'false' });
  });

  it('renders both nested groups as fieldsets and routes file and multi-select fields through crud-field', () => {
    const decorationOf = (prop: string): Record<string, { tag?: string; props?: Record<string, unknown> }> =>
      (Model as unknown as { uiDecorationOf: (m: never, p: string) => never }).uiDecorationOf(DemoModel as never, prop);

    expect(decorationOf('category')[UIKeys.CHILD]?.tag).toBe('ngx-decaf-fieldset');
    expect(decorationOf('user')[UIKeys.CHILD]?.tag).toBe('ngx-decaf-fieldset');

    // avatar reaches ngx-decaf-file-upload through the crud-field dispatch (file + multiple)
    const avatar = decorationOf('avatar')[UIKeys.ELEMENT];
    expect(avatar?.tag).toBe('ngx-decaf-crud-field');
    expect(avatar?.props).toMatchObject({ type: 'file', multiple: true });

    // document reaches ngx-decaf-file-input through the crud-field dispatch (file, single)
    const document = decorationOf('document')[UIKeys.ELEMENT];
    expect(document?.tag).toBe('ngx-decaf-crud-field');
    expect(document?.props).toMatchObject({ type: 'file' });
    expect(document?.props).not.toHaveProperty('multiple', true);

    // tags reaches ngx-decaf-multi-select through the crud-field dispatch (select + multiple)
    const tags = decorationOf('tags')[UIKeys.ELEMENT];
    expect(tags?.tag).toBe('ngx-decaf-crud-field');
    expect(tags?.props).toMatchObject({ type: 'select', multiple: true });

    // The password/secret match lives on the rendered field props, feeding the form validator.
    expect(decorationOf('password')[UIKeys.ELEMENT]?.props).toMatchObject({ equals: 'user.secret' });
  });
});

/**
 * @description Empty standalone host providing the engine render insertion point.
 * @class EngineHost
 */
@Component({
  selector: 'demo-engine-host',
  standalone: true,
  template: '<div #host></div>',
})
class EngineHost {
  @ViewChild('host', { read: ViewContainerRef }) vcr!: ViewContainerRef;
  readonly injector = inject(Injector);
}

describe('DemoModel submission (ngx-form-service-lean characterization)', () => {
  // Characterization suite: the literal payloads below were captured from the implementation
  // BEFORE the NgxFormService lean refactor. Do not update them from refactored code.

  let hostFixture: ComponentFixture<EngineHost>;

  beforeAll(() => {
    try {
      RenderingEngine.register(new NgxRenderingEngine());
    } catch {
      // 'angular' flavour already registered by another suite sharing this worker
    }
    registerProductionRendererComponents();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EngineHost, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    hostFixture = TestBed.createComponent(EngineHost);
    hostFixture.detectChanges();
  });

  /**
   * Renders a real DemoModel crud-form through the engine. Field components materialize during
   * change detection, which is when the engine registers their controls into the form group.
   * @param model - Model instance backing the form.
   * @param operation - Operation driving visibility (CREATE keeps @hideOn(UPDATE) fields).
   * @return The crud-form component and its resolved form group.
   */
  async function renderDemoForm(model: DemoModel, operation: OperationKeys) {
    const engine = NgxRenderingEngine.instance();
    const result = engine.renderRequest({
      source: { kind: 'model', model } as never,
      operation,
      // hideOn filtering reads the operation from the globals bag (L-093)
      globals: { operation },
      injector: hostFixture.componentInstance.injector,
      vcr: hostFixture.componentInstance.vcr,
    });
    for (let round = 0; round < 6; round++) {
      hostFixture.detectChanges();
      await hostFixture.whenStable();
    }
    hostFixture.detectChanges();
    return { crudForm: result.instance as unknown as DcfCrudFormComponent, form: result.formGroup as FormGroup };
  }

  /**
   * Subscribes the real submitEvent and drives one real component submission.
   * @param crudForm - The rendered crud-form component.
   * @return The captured submit events.
   */
  async function submitOnce(crudForm: DcfCrudFormComponent): Promise<Array<Record<string, unknown>>> {
    const events: Array<Record<string, unknown>> = [];
    crudForm.submitEvent.subscribe((e) => events.push(e as unknown as Record<string, unknown>));
    await crudForm.submit();
    return events;
  }

  /**
   * Serializes a payload for the characterization console dump (dates kept readable).
   */
  function dump(label: string, value: unknown): void {
    console.log(
      label,
      JSON.stringify(value, (_k, v) => (v instanceof Date ? v.toISOString() : v))
    );
  }

  function tree(group: FormGroup): unknown {
    return Object.fromEntries(
      Object.entries(group.controls).map(([key, control]) => [
        key,
        control instanceof FormGroup
          ? tree(control)
          : control.constructor.name === 'FormArray'
            ? ['array', ...(control as never as { controls: FormGroup[] }).controls.map(tree)]
            : 'control',
      ])
    );
  }

  function controlsByPath(group: FormGroup, prefix = ''): Map<string, unknown> {
    const controls = new Map<string, unknown>();
    for (const [key, control] of Object.entries(group.controls)) {
      const path = prefix ? `${prefix}.${key}` : key;
      controls.set(path, control);
      if (control instanceof FormGroup) {
        for (const [childPath, child] of controlsByPath(control, path)) controls.set(childPath, child);
      }
    }
    return controls;
  }

  it('characterizes DemoModel CREATE form tree', async () => {
    const { form } = await renderDemoForm(new DemoModel(), OperationKeys.CREATE);
    expect(tree(form)).toEqual({
      id: 'control',
      name: 'control',
      gender: 'control',
      contact: 'control',
      category: { name: 'control', sets: 'control', description: 'control' },
      birthdate: 'control',
      email: 'control',
      website: 'control',
      password: 'control',
      avatar: 'control',
      document: 'control',
      tags: 'control',
      user: {
        id: 'control',
        username: 'control',
        secret: 'control',
        category: { name: 'control', sets: 'control', description: 'control' },
      },
      agree: 'control',
    });
  });

  it('binds each crud-field to its root control', async () => {
    const { form } = await renderDemoForm(new DemoModel(), OperationKeys.CREATE);
    const fields = hostFixture.debugElement.queryAll(By.directive(DcfCrudFieldComponent));
    const paths = fields.map((de) => {
      const field = de.injector.get(DcfCrudFieldComponent);
      return field.path() || field.name();
    });
    // Single publication preserves nested fields; republishing used to destroy their fieldsets.
    expect(paths).toEqual([
      '',
      'id',
      'name',
      'gender',
      'contact',
      'category.name',
      'category.sets',
      'category.description',
      'birthdate',
      'email',
      'website',
      'password',
      'avatar',
      'document',
      'tags',
      'user.id',
      'user.username',
      'user.secret',
      'agree',
    ]);
    let resolved = 0;
    for (const de of fields) {
      const field = de.injector.get(DcfCrudFieldComponent);
      const path = field.path() || field.name();
      if (form.get(path)) {
        expect(field.formControl()).toBe(form.get(path));
        resolved++;
      }
    }
    expect(resolved).toBeGreaterThanOrEqual(10);
  });

  it('keeps simultaneous renders on disjoint form groups', async () => {
    const first = await renderDemoForm(new DemoModel(), OperationKeys.CREATE);
    const firstControls = controlsByPath(first.form);
    const second = await renderDemoForm(new DemoModel(), OperationKeys.CREATE);
    expect(second.form).not.toBe(first.form);
    const secondControls = controlsByPath(second.form);
    for (const [path, control] of firstControls) expect(secondControls.get(path)).not.toBe(control);
  });

  it('re-render binds a fresh form group', async () => {
    const model = new DemoModel();
    const rendererRef = hostFixture.componentInstance.vcr.createComponent(DcfRendererComponent);
    rendererRef.setInput('model', model);
    rendererRef.setInput('operation', OperationKeys.CREATE);

    const settleRenderer = async () => {
      for (let round = 0; round < 6; round++) {
        hostFixture.detectChanges();
        await hostFixture.whenStable();
      }
      hostFixture.detectChanges();
    };
    const crudFormInstance = () =>
      hostFixture.debugElement.query(By.directive(DcfCrudFormComponent)).injector.get(DcfCrudFormComponent);

    await settleRenderer();
    const firstCrudForm = crudFormInstance();
    const firstForm = firstCrudForm.formGroup as FormGroup;
    const previous = new Set(controlsByPath(firstForm).values());
    expect(previous.size).toBeGreaterThan(0);

    rendererRef.setInput('globals', { operation: OperationKeys.CREATE, rerender: true });
    await settleRenderer();

    const secondCrudForm = crudFormInstance();
    const secondForm = secondCrudForm.formGroup as FormGroup;
    expect(secondCrudForm).not.toBe(firstCrudForm);
    expect(secondForm).not.toBe(firstForm);
    for (const control of controlsByPath(secondForm).values()) expect(previous.has(control)).toBe(false);
  });

  it('does not create a form group on read and delete', async () => {
    for (const operation of [OperationKeys.READ, OperationKeys.DELETE]) {
      const { form } = await renderDemoForm(new DemoModel(), operation);
      expect(form).toBeUndefined();
    }
  });

  it('submits DemoModel CREATE with exact payload', async () => {
    const model = new DemoModel();
    const { crudForm, form } = await renderDemoForm(model, OperationKeys.CREATE);

    dump('C7KEYS', Object.keys(form.controls ?? {}));
    expect(form.get('id')).toBeInstanceOf(FormControl);
    expect(form.get('agree')).toBeInstanceOf(FormControl);
    expect(form.get('category')).toBeInstanceOf(FormGroup);
    expect(form.get('user')).toBeInstanceOf(FormGroup);

    form.get('id')?.setValue(7);
    form.get('name')?.setValue('Ada Lovelace');
    form.get('gender')?.setValue('Female');
    form.get('contact')?.setValue('morning');
    form.get('category.id')?.setValue(1);
    form.get('category.name')?.setValue('SciFi');
    form.get('category.sets')?.setValue('all');
    form.get('birthdate')?.setValue('2026-01-15');
    form.get('email')?.setValue('ada@example.test');
    form.get('website')?.setValue('https://example.test');
    form.get('password')?.setValue('Str0ng!pw');
    form.get('user.id')?.setValue(2);
    form.get('user.username')?.setValue('ada');
    form.get('user.secret')?.setValue('Str0ng!pw');
    // UserModel nests a required category group: the form stays invalid until it is filled.
    form.get('user.category.name')?.setValue('SciFi');
    form.get('user.category.sets')?.setValue('all');
    // the checkbox component submits the changeEvent payload string, not a raw boolean
    form.get('agree')?.setValue('true');
    form.get('tags')?.setValue(['urgent', 'review']);
    // avatar/document stay untouched: the file input no longer binds formControlName (the DOM only
    // accepts '' on a native file input), but the test does not choose a file — their null baseline is frozen below.

    const events = await submitOnce(crudForm);

    expect(events.length).toBe(1);
    const data = events[0]?.['data'] as Record<string, unknown>;
    expect(data).toEqual({
      id: 7,
      name: 'Ada Lovelace',
      gender: 'Female',
      contact: 'morning',
      birthdate: new Date('2026-01-15T00:00:00'),
      email: 'ada@example.test',
      website: 'https://example.test',
      password: 'Str0ng!pw',
      avatar: undefined,
      document: undefined,
      tags: ['urgent', 'review'],
      agree: true, // Boolean design type submits a real boolean (D-001)
      category: { name: 'SciFi', sets: 'all', description: undefined }, // category.id hidden on CREATE
      // UserModel nests its own required category; it rides along in the submitted data.
      user: {
        id: 2,
        username: 'ada',
        secret: 'Str0ng!pw',
        category: { name: 'SciFi', sets: 'all', description: undefined },
      },
    });
    expect(data['birthdate']).toBeInstanceOf(Date);
    expect('avatar' in data).toBe(true);
    expect(data['avatar']).toBeUndefined();
    expect('document' in data).toBe(true);
    expect(data['document']).toBeUndefined();
    expect('createdAt' in data).toBe(false);
  });

  it('submits DemoModel UPDATE with exact payload', async () => {
    const model = new DemoModel({
      id: 7,
      name: 'Ada Lovelace',
      gender: 'Female',
      contact: 'morning',
      category: { id: 1, name: 'SciFi', sets: 'all' },
      birthdate: new Date('2025-06-01T00:00:00'),
      email: 'ada@example.test',
      website: 'https://example.test',
      password: 'Str0ng!pw',
      user: { id: 2, username: 'ada', secret: 'Str0ng!pw', category: { name: 'SciFi', sets: 'all' } },
      agree: true,
      tags: ['urgent', 'review'],
    });
    const { crudForm, form } = await renderDemoForm(model, OperationKeys.UPDATE);

    // @hideOn(UPDATE) removed agree; the readonly pk renders no control (L-078)
    expect(form.get('agree')).toBeNull();
    expect(Object.keys((form.get('category') as FormGroup)?.controls ?? {})).toEqual(['name', 'sets', 'description']);

    const events = await submitOnce(crudForm);
    expect(events.length).toBe(1);
    const data = events[0]?.['data'] as Record<string, unknown>;
    expect(data).toEqual({
      id: 7, // readonly pk control keeps submitting its value (L-078)
      name: 'Ada Lovelace',
      gender: 'Female',
      contact: 'morning',
      birthdate: new Date('2025-06-01T00:00:00'),
      email: 'ada@example.test',
      website: 'https://example.test',
      password: 'Str0ng!pw',
      avatar: undefined,
      document: undefined,
      tags: ['urgent', 'review'],
      category: { name: 'SciFi', sets: 'all', description: undefined }, // untouched optional textarea
      // UserModel nests its own required category; it rides along in the submitted data.
      user: {
        id: 2,
        username: 'ada',
        secret: 'Str0ng!pw',
        category: { name: 'SciFi', sets: 'all', description: undefined },
      },
    });
    expect(data['birthdate']).toBeInstanceOf(Date);
    expect('agree' in data).toBe(false);
    expect('createdAt' in data).toBe(false);
  });
});
