import { HttpBackend, HttpEvent, HttpRequest, HttpResponse } from '@angular/common/http';
import { Component, Type, computed, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { readFileSync } from 'fs';
import { join } from 'path';
import { provideRouter } from '@angular/router';
import { RenderingEngine } from '@decaf-ts/ui-decorators';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { firstValueFrom, Observable, of } from 'rxjs';
import enCatalog from '../../../assets/i18n/en.json';
import ptCatalog from '../../../assets/i18n/pt.json';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { provideDecafI18nConfig } from '../../i18n';
import { NgxFormService } from '../../services/NgxFormService/NgxFormService';
import type { IFormComponentProperties } from '../../shared/interfaces';
import { DcfInputFieldComponent } from '../../components/form-elements/input-field/input-field.component';
import { DcfSelectComponent } from '../../components/form-elements/select/select.component';
import { DcfTextAreaComponent } from '../../components/form-elements/text-area/text-area.component';
import { DcfDatePickerComponent } from '../../components/form-elements/date-picker/date-picker.component';
import { DcfMultiSelectComponent } from '../../components/form-elements/multi-select/multi-select.component';
import { DcfTimePickerComponent } from '../../components/form-elements/time-picker/time-picker.component';
import { DcfPasswordFieldComponent } from '../../components/form-elements/password-field/password-field.component';
import { DcfFileInputComponent } from '../../components/form-elements/file-input/file-input.component';
import { DcfCheckboxComponent } from '../../components/form-elements/checkbox/checkbox.component';
import { DcfRadioComponent } from '../../components/form-elements/radio/radio.component';
import { DcfMultiInputComponent } from '../../components/form-elements/multi-input/multi-input.component';
import { DcfRangeComponent } from '../../components/form-elements/range/range.component';
import { DcfCrudFieldComponent } from '../../components/crud-field/crud-field.component';
import { inputFieldTheme } from '../../components/form-elements/input-field/theme';
import { textAreaTheme } from '../../components/form-elements/text-area/theme';
import { datePickerTheme } from '../../components/form-elements/date-picker/theme';
import { timePickerTheme } from '../../components/form-elements/time-picker/theme';
import { selectTheme } from '../../components/form-elements/select/theme';
import { passwordFieldTheme } from '../../components/form-elements/password-field/theme';
import { multiSelectTheme } from '../../components/form-elements/multi-select/theme';
import { DcfFormFieldDirective } from './form-field.directive';
import { formFieldTheme } from './config';
import { DCF_CRUD_FIELD_HOST } from '../../shared/tokens';

/**
 * Serves the real application translation catalogs so the production loader wiring
 * (I18nLoaderFactory -> I18nLoader -> deep merge with the library bundled catalog)
 * runs against real data without touching the network.
 */
class FakeCatalogBackend implements HttpBackend {
  handle(request: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    const body = request.url.endsWith('pt.json') ? ptCatalog : request.url.endsWith('en.json') ? enCatalog : {};
    return of(new HttpResponse({ body }));
  }
}

@Component({
  template: '',
  standalone: true,
})
class TestFieldComponent extends DcfFormFieldDirective {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});
}

/** Field families rendered by every form-field host below. */
const FIELD_COMPONENTS = [
  DcfInputFieldComponent,
  DcfSelectComponent,
  DcfTextAreaComponent,
  DcfDatePickerComponent,
  DcfMultiSelectComponent,
  DcfTimePickerComponent,
  DcfPasswordFieldComponent,
  DcfFileInputComponent,
  DcfCheckboxComponent,
  DcfRadioComponent,
];

@Component({
  standalone: true,
  imports: [...FIELD_COMPONENTS],
  template: `
    <ngx-decaf-input name="name" label="Name" [value]="'value'" [clearInput]="true" />
    <ngx-decaf-select
      name="select"
      label="Select"
      [native]="true"
      [value]="'a'"
      [options]="[{ value: 'a', text: 'A' }]"
      [clearInput]="true"
    />
    <ngx-decaf-text-area name="notes" label="Notes" [value]="'value'" [clearInput]="true" />
    <ngx-decaf-date-picker name="date" label="Date" [value]="'2026-11-12'" [clearInput]="true" />
    <ngx-decaf-time-picker name="time" label="Time" [value]="'12:30'" [clearInput]="true" />
    <ngx-decaf-password-field name="password" label="Password" [value]="'secret'" [clearInput]="true" />
    <ngx-decaf-file-input name="file" label="File" />
    <ngx-decaf-checkbox name="checkbox" label="Checkbox" />
    <ngx-decaf-checkbox name="switch" label="Switch" [switcher]="true" />
    <ngx-decaf-radio name="radio" label="Radio" [options]="[{ value: 'a', text: 'A' }]" />
    <ngx-decaf-multi-select name="tags" label="Tags" [options]="[{ value: 'a', text: 'A' }]" />
  `,
})
class FormFieldFocusHostComponent {}

/**
 * The same field families without `name` or `for`: the standalone usage of a kit field on a page,
 * where the control id falls back to the generated uid (BUG-23-11-2026-10).
 */
@Component({
  standalone: true,
  imports: [...FIELD_COMPONENTS],
  template: `
    <ngx-decaf-input label="Name" />
    <ngx-decaf-select label="Native select" [native]="true" [options]="[{ value: 'a', text: 'A' }]" />
    <ngx-decaf-select label="Custom select" [options]="[{ value: 'a', text: 'A' }]" />
    <ngx-decaf-text-area label="Notes" />
    <ngx-decaf-date-picker label="Date" />
    <ngx-decaf-time-picker label="Time" />
    <ngx-decaf-password-field label="Password" />
    <ngx-decaf-file-input label="File" />
    <ngx-decaf-checkbox label="Checkbox" />
    <ngx-decaf-checkbox label="Switch" [switcher]="true" />
    <ngx-decaf-radio label="Radio" [options]="[{ value: 'a', text: 'A' }]" />
    <ngx-decaf-multi-select label="Tags" [options]="[{ value: 'a', text: 'A' }]" />
  `,
})
class StandaloneFieldsHostComponent {}

/**
 * Two instances of every field family sharing ONE name per pair — the duplicate-id case the
 * `name()`-derived error/helper ids used to break (TICKET-11-12-2026-05 item 5). Every field
 * renders in error AND with a helper, so both ids exist and are referenced per instance.
 */
@Component({
  standalone: true,
  imports: [
    DcfInputFieldComponent,
    DcfSelectComponent,
    DcfCheckboxComponent,
    DcfDatePickerComponent,
    DcfFileInputComponent,
    DcfMultiInputComponent,
    DcfRangeComponent,
  ],
  template: `
    <ngx-decaf-input name="shared" label="One" hint="Hint one" [formControl]="controls['shared']" />
    <ngx-decaf-input name="shared" label="Two" hint="Hint two" [formControl]="controls['shared']" />
    <ngx-decaf-select
      name="shared-select"
      label="One"
      hint="Hint one"
      [formControl]="controls['shared-select']"
      [options]="[{ value: 'a', text: 'A' }]"
    />
    <ngx-decaf-select
      name="shared-select"
      label="Two"
      hint="Hint two"
      [formControl]="controls['shared-select']"
      [options]="[{ value: 'a', text: 'A' }]"
    />
    <ngx-decaf-checkbox name="shared-check" label="One" hint="Hint one" [formControl]="controls['shared-check']" />
    <ngx-decaf-checkbox name="shared-check" label="Two" hint="Hint two" [formControl]="controls['shared-check']" />
    <ngx-decaf-date-picker name="shared-date" label="One" hint="Hint one" [formControl]="controls['shared-date']" />
    <ngx-decaf-date-picker name="shared-date" label="Two" hint="Hint two" [formControl]="controls['shared-date']" />
    <ngx-decaf-file-input name="shared-file" label="One" hint="Hint one" [formControl]="controls['shared-file']" />
    <ngx-decaf-file-input name="shared-file" label="Two" hint="Hint two" [formControl]="controls['shared-file']" />
    <ngx-decaf-multi-input name="shared-multi" label="One" hint="Hint one" [formControl]="controls['shared-multi']" />
    <ngx-decaf-multi-input name="shared-multi" label="Two" hint="Hint two" [formControl]="controls['shared-multi']" />
    <ngx-decaf-range name="shared-range" label="One" hint="Hint one" [formControl]="controls['shared-range']" />
    <ngx-decaf-range name="shared-range" label="Two" hint="Hint two" [formControl]="controls['shared-range']" />
  `,
})
class DuplicateFieldNamesHostComponent {
  /** Required touched controls so every field renders a REAL validation message: with an empty
   * error text `ngx-decaf-field-error` renders nothing and the error id would dangle. */
  readonly controls: Record<string, FormControl> = Object.fromEntries(
    ['shared', 'shared-select', 'shared-check', 'shared-date', 'shared-file', 'shared-multi', 'shared-range'].map(
      (name) => {
        const control = new FormControl('', { validators: Validators.required });
        control.markAsTouched();
        return [name, control];
      }
    )
  );
}

/**
 * The wrapped case: two crud-fields per name pair. The wrapper renders the shared error and
 * helper, so the ids the wrapper draws and the ids the inner control references must come from
 * the SAME crud-field instance (the shared scheme's `fieldDomId` reads the host's `inputId`).
 * Covers every family the crud-field can render (the pickers, range and multi-input are not
 * crud-field types and stay covered by the standalone host above).
 */
@Component({
  standalone: true,
  imports: [DcfCrudFieldComponent],
  template: `
    <ngx-decaf-crud-field
      name="shared"
      label="One"
      type="text"
      helperText="Hint one"
      [formControl]="controls['shared']"
    />
    <ngx-decaf-crud-field
      name="shared"
      label="Two"
      type="text"
      helperText="Hint two"
      [formControl]="controls['shared']"
    />
    <ngx-decaf-crud-field
      name="shared-select"
      label="One"
      type="select"
      helperText="Hint one"
      [formControl]="controls['shared-select']"
      [options]="[{ value: 'a', text: 'A' }]"
    />
    <ngx-decaf-crud-field
      name="shared-select"
      label="Two"
      type="select"
      helperText="Hint two"
      [formControl]="controls['shared-select']"
      [options]="[{ value: 'a', text: 'A' }]"
    />
    <ngx-decaf-crud-field
      name="shared-radio"
      label="One"
      type="radio"
      helperText="Hint one"
      [formControl]="controls['shared-radio']"
      [options]="[{ value: 'a', text: 'A' }]"
    />
    <ngx-decaf-crud-field
      name="shared-radio"
      label="Two"
      type="radio"
      helperText="Hint two"
      [formControl]="controls['shared-radio']"
      [options]="[{ value: 'a', text: 'A' }]"
    />
    <ngx-decaf-crud-field
      name="shared-check"
      label="One"
      type="checkbox"
      helperText="Hint one"
      [formControl]="controls['shared-check']"
    />
    <ngx-decaf-crud-field
      name="shared-check"
      label="Two"
      type="checkbox"
      helperText="Hint two"
      [formControl]="controls['shared-check']"
    />
    <ngx-decaf-crud-field
      name="shared-file"
      label="One"
      type="file"
      helperText="Hint one"
      [formControl]="controls['shared-file']"
    />
    <ngx-decaf-crud-field
      name="shared-file"
      label="Two"
      type="file"
      helperText="Hint two"
      [formControl]="controls['shared-file']"
    />
  `,
})
class WrappedDuplicateFieldNamesHostComponent {
  /** Required touched controls: the wrappers render the real validation message (see above). */
  readonly controls: Record<string, FormControl> = Object.fromEntries(
    ['shared', 'shared-select', 'shared-radio', 'shared-check', 'shared-file'].map((name) => {
      const control = new FormControl('', { validators: Validators.required });
      control.markAsTouched();
      return [name, control];
    })
  );
}

interface FieldCase {
  /** Field properties handed to NgxFormService.addControlFromProps. */
  props: Record<string, unknown>;
  /** The invalid control value. */
  value: unknown;
  /** Directive inputs that carry the interpolation arguments (min, equals, lessThan, ...). */
  inputs?: Record<string, unknown>;
  /** Sibling values rendered as a parent FormGroup for comparison validators. */
  siblings?: Record<string, unknown>;
}

interface FieldErrorCase extends FieldCase {
  /** The exact final text getErrors() must produce, placeholders already replaced. */
  expected: string;
}

describe('DcfFormFieldDirective error messages', () => {
  let fixture: ComponentFixture<TestFieldComponent>;
  let component: TestFieldComponent;

  beforeAll(() => {
    try {
      RenderingEngine.register(new NgxRenderingEngine());
    } catch {
      // 'angular' flavour already registered by another suite sharing this worker
    }
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestFieldComponent],
      providers: [
        provideRouter([]),
        ...provideDecafI18nConfig(),
        { provide: HttpBackend, useClass: FakeCatalogBackend },
      ],
    }).compileComponents();
    // The fake backend resolves synchronously, so the real loader chain settles in a microtask.
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
    fixture = TestBed.createComponent(TestFieldComponent);
    component = fixture.componentInstance;
  });

  /**
   * Builds the production chain for one field: rendering-engine-shaped props ->
   * NgxFormService.addControlFromProps (ValidatorFactory validators) -> directive getErrors() ->
   * TranslateService with the real parser interpolating the real catalogs.
   * Every expectation below is an exact string, so a raw "{0}" placeholder or an
   * untranslated "errors.<key>" can never satisfy these assertions.
   */
  function renderField({ props, value, inputs = {}, siblings }: FieldCase): string | undefined {
    const form = NgxFormService.addControlFromProps(new FormGroup({}), {
      name: 'field',
      path: 'field',
      ...props,
    } as unknown as IFormComponentProperties) as FormGroup;
    const control = form.get('field') as FormControl;
    if (siblings) {
      const controls: Record<string, FormControl> = { field: control };
      for (const [name, siblingValue] of Object.entries(siblings)) controls[name] = new FormControl(siblingValue);
      const parent = new FormGroup(controls);
      expect(parent.get('field')).toBe(control);
    }
    control.setValue(value);
    control.markAsDirty();
    fixture.componentRef.setInput('formControl', control);
    for (const [key, inputValue] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, inputValue);
    }
    fixture.detectChanges();
    return component.getErrors() as string | undefined;
  }

  describe('errorPrefix input', () => {
    it('removes the prefix when errorPrefix is an empty string', () => {
      const message = renderField({
        props: { name: 'field', path: 'field', type: 'text', required: true },
        value: '',
        inputs: { errorPrefix: '' },
      });

      expect(message).toBe('This field is required.');
      expect(component.errorMessage).toBe('This field is required.');
      expect(component.error()).toBe(true);
    });

    it('renders a custom prefix verbatim in front of the resolved message', () => {
      const message = renderField({
        props: { name: 'field', path: 'field', type: 'text', required: true },
        value: '',
        inputs: { errorPrefix: '→ ' },
      });

      expect(message).toBe('→ This field is required.');
      expect(component.errorMessage).toBe('→ This field is required.');
    });
  });

  describe('multiple form groups', () => {
    it('preserves HEAD parent resolution and non-multiple FormArray active-group behavior', () => {
      const parentArray = new FormArray([new FormControl('value')]);
      const control = parentArray.at(0) as FormControl;
      fixture.componentRef.setInput('formControl', control);
      fixture.detectChanges();
      expect(component.resolvedFormGroup).toBe(parentArray);

      fixture.componentRef.setInput('formControl', undefined);
      fixture.componentRef.setInput('multiple', false);
      fixture.componentRef.setInput('formGroup', parentArray);
      fixture.detectChanges();
      expect(component.activeFormGroup).toBe(parentArray);
    });

    it.each(['READ', 'DELETE'])('resolves no group without throwing for %s', (operation) => {
      fixture.componentRef.setInput('operation', operation);
      fixture.componentRef.setInput('multiple', true);
      fixture.detectChanges();

      expect(() => component.resolvedFormGroup).not.toThrow();
      expect(component.resolvedFormGroup).toBeFalsy();
    });

    it.each(['CREATE', 'UPDATE'])('resolves the active FormArray item for %s', (operation) => {
      const item = new FormGroup({ field: new FormControl('value') });
      fixture.componentRef.setInput('operation', operation);
      fixture.componentRef.setInput('multiple', true);
      fixture.componentRef.setInput('path', 'field');
      fixture.componentRef.setInput('formGroup', new FormArray([item]));
      fixture.detectChanges();

      expect(component.resolvedFormGroup).toBe(item);
    });
  });

  it.each<FieldErrorCase>([
    {
      props: { name: 'field', path: 'field', type: 'text', required: true },
      value: '',
      expected: '* This field is required.',
    },
    {
      props: { name: 'field', path: 'field', type: 'number', min: 1 },
      value: 0,
      inputs: { min: 1 },
      expected: '* The minimum value for this field is 1.',
    },
    {
      props: { name: 'field', path: 'field', type: 'number', max: 100 },
      value: 101,
      inputs: { max: 100 },
      expected: '* The maximum value for this field is 100.',
    },
    {
      props: { name: 'field', path: 'field', type: 'text', minlength: 5 },
      value: 'abc',
      inputs: { minlength: 5 },
      expected: '* The minimum length for this field is 5.',
    },
    {
      props: { name: 'field', path: 'field', type: 'text', maxlength: 3 },
      value: 'abcd',
      inputs: { maxlength: 3 },
      expected: '* The maximum length for this field is 3.',
    },
    {
      props: { name: 'field', path: 'field', type: 'text', pattern: '^[A-Z]+$' },
      value: 'lowercase',
      inputs: { pattern: '^[A-Z]+$' },
      expected: '* The provided value does not match the pattern.',
    },
    {
      props: { name: 'field', path: 'field', type: 'email' },
      value: 'not-an-email',
      expected: '* This field must be a valid email address.',
    },
    {
      props: { name: 'field', path: 'field', type: 'url' },
      value: 'not-a-url',
      expected: '* This field must be a valid URL.',
    },
    {
      props: { name: 'field', path: 'field', type: 'password' },
      value: 'weak',
      expected:
        '* Password must be at least 8 characters and contain one of number, lower and upper case letters, and special character (@$!%*?&_-.,)',
    },
    {
      // Regression pin (BUG-11-12-2026-05): the model-derived shape declares `type` before
      // `required`, so the type/pattern validator is registered first. On an EMPTY value the
      // required message must still be the one shown.
      props: { name: 'field', path: 'field', type: 'password', required: true },
      value: '',
      expected: '* This field is required.',
    },
    {
      props: { name: 'field', path: 'field', type: 'number', step: 5 },
      value: 12,
      inputs: { step: 5 },
      expected: '* This field must be a multiple of 5.',
    },
    {
      props: { name: 'field', path: 'field', type: 'date', date: { format: 'yyyy-MM-dd' } },
      value: 'not-a-date',
      expected: '* This field must be a valid date.',
    },
    {
      props: { name: 'field', path: 'field', type: 'text', equals: 'password' },
      value: 'other',
      inputs: { equals: 'password' },
      siblings: { password: 'secret123' },
      expected: '* This field must be equal to field password',
    },
    {
      props: { name: 'field', path: 'field', type: 'text', different: 'username' },
      value: 'taken',
      inputs: { different: 'username' },
      siblings: { username: 'taken' },
      expected: '* This field must be different from field username',
    },
    {
      props: { name: 'field', path: 'field', type: 'number', lessThan: 'start' },
      value: 15,
      inputs: { lessThan: 'start' },
      siblings: { start: 10 },
      expected: '* This field must be less than field start',
    },
    {
      props: { name: 'field', path: 'field', type: 'number', lessThanOrEqual: 'start' },
      value: 15,
      inputs: { lessThanOrEqual: 'start' },
      siblings: { start: 10 },
      expected: '* This field must be less than or equal to field start',
    },
    {
      props: { name: 'field', path: 'field', type: 'number', greaterThan: 'start' },
      value: 5,
      inputs: { greaterThan: 'start' },
      siblings: { start: 10 },
      expected: '* This field must be greater than field start',
    },
    {
      props: { name: 'field', path: 'field', type: 'number', greaterThanOrEqual: 'start' },
      value: 5,
      inputs: { greaterThanOrEqual: 'start' },
      siblings: { start: 10 },
      expected: '* This field must be greater than or equal to field start',
    },
    {
      props: { name: 'field', path: 'field', type: 'text', enum: ['morning', 'evening'] },
      value: 'night',
      expected: '* This field must be one of the allowed values.',
    },
    // Characterization: ListValidator currently flags any non-empty value because the
    // factory passes { list: { clazz } } while the validator reads options.clazz
    // (documented defect; see ValidatorFactory.spec.ts).
    {
      props: { name: 'field', path: 'field', type: 'text', list: { clazz: ['String'] } },
      value: ['a', 'b'],
      expected: '* This field contains invalid values.',
    },
  ])('renders the final translated message: $expected', ({ expected, ...fieldCase }) => {
    const message = renderField(fieldCase);

    expect(message).toBe(expected);
    // Explicit guarantees for the whole battery: no raw placeholder, no untranslated key.
    expect(message).not.toContain('{0}');
    expect(message).not.toContain('errors.');
  });

  it.each<{
    name: string;
    props: Record<string, unknown>;
    value: unknown;
    inputs?: Record<string, unknown>;
    siblings?: Record<string, unknown>;
  }>([
    {
      name: 'required passes when the field is filled',
      props: { name: 'field', path: 'field', type: 'text', required: true },
      value: 'filled',
    },
    {
      name: 'min passes on the exact boundary value',
      props: { name: 'field', path: 'field', type: 'number', min: 5 },
      value: 5,
      inputs: { min: 5 },
    },
    {
      name: 'max passes on the exact boundary value',
      props: { name: 'field', path: 'field', type: 'number', max: 100 },
      value: 100,
      inputs: { max: 100 },
    },
    {
      name: 'minlength passes on the exact boundary length',
      props: { name: 'field', path: 'field', type: 'text', minlength: 5 },
      value: 'abcde',
      inputs: { minlength: 5 },
    },
    {
      name: 'email passes for a valid address',
      props: { name: 'field', path: 'field', type: 'email' },
      value: 'person@example.test',
    },
    {
      name: 'password passes for a strong password',
      props: { name: 'field', path: 'field', type: 'password' },
      value: 'Str0ng!pw',
    },
    {
      name: 'lessThanOrEqual passes when equal to the comparison field',
      props: { name: 'field', path: 'field', type: 'number', lessThanOrEqual: 'start' },
      value: 10,
      inputs: { lessThanOrEqual: 'start' },
      siblings: { start: 10 },
    },
    {
      name: 'greaterThanOrEqual passes when equal to the comparison field',
      props: { name: 'field', path: 'field', type: 'number', greaterThanOrEqual: 'start' },
      value: 10,
      inputs: { greaterThanOrEqual: 'start' },
      siblings: { start: 10 },
    },
    {
      name: 'equals passes when both fields match',
      props: { name: 'field', path: 'field', type: 'text', equals: 'password' },
      value: 'secret123',
      inputs: { equals: 'password' },
      siblings: { password: 'secret123' },
    },
  ])('$name', ({ props, value, inputs, siblings }) => {
    expect(renderField({ props, value, inputs, siblings })).toBeUndefined();
    expect(component.error()).toBe(false);
    expect(component.errorMessage).toBeUndefined();
  });

  it('renders a custom validationMessage without translating it', () => {
    const message = renderField({
      props: {
        name: 'field',
        path: 'field',
        type: 'text',
        subType: 'email',
        validationMessage: 'Please enter a valid work email',
      },
      value: 'not-an-email',
    });

    expect(message).toBe('* Please enter a valid work email');
    expect(component.error()).toBe(true);
  });

  it('renders a custom validationMessage without a subType from the field own type validation', () => {
    const message = renderField({
      props: {
        name: 'field',
        path: 'field',
        type: 'email',
        validationMessage: 'Please enter a valid email address',
      },
      value: 'not-an-email',
    });

    expect(message).toBe('* Please enter a valid email address');
    expect(component.error()).toBe(true);
  });

  it('keeps the translated required message when a validationMessage is set without a subType', () => {
    const message = renderField({
      props: {
        name: 'field',
        path: 'field',
        type: 'text',
        required: true,
        validationMessage: 'Custom message that must not leak into required',
      },
      value: '',
    });

    expect(message).toBe('* This field is required.');
    expect(component.error()).toBe(true);
  });

  it('localizes messages when the active language is pt', async () => {
    const translate = TestBed.inject(TranslateService);
    await firstValueFrom(translate.use('pt'));

    const message = renderField({
      props: { name: 'field', path: 'field', type: 'text', required: true },
      value: '',
    });

    expect(message).toBe('* Este campo é obrigatório.');
    expect(message).not.toContain('errors.');
    await firstValueFrom(translate.use('en'));
  });

  describe('formFieldTheme contract', () => {
    it('should compose elementClass from the theme base, default state and caller classes', () => {
      fixture.componentRef.setInput('className', 'extra-class');
      fixture.detectChanges();
      for (const token of formFieldTheme.base.split(' ')) {
        expect(component.elementClass).toContain(token);
      }
      for (const token of formFieldTheme.default.split(' ')) {
        expect(component.elementClass).toContain(token);
      }
      expect(component.elementClass).toContain('extra-class');
    });

    it('should carry the AA placeholder palette, never gray-400 or white/30 (owner decision 2026-12-10)', () => {
      expect(formFieldTheme.base).toContain('placeholder:text-gray-500');
      expect(formFieldTheme.base).toContain('dark:placeholder:text-white/50');
      expect(formFieldTheme.base).not.toContain('placeholder:text-gray-400');
      expect(formFieldTheme.base).not.toContain('placeholder:text-white/30');
      // The disabled state is exempt from the placeholder rule but keeps its own text color.
      expect(formFieldTheme.disabled).toContain('dark:text-gray-400');
    });

    it('should swap the state classes from the theme per disabled, error and success inputs', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      for (const token of formFieldTheme.disabled.split(' ')) {
        expect(component.elementClass).toContain(token);
      }

      fixture.componentRef.setInput('disabled', false);
      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      for (const token of formFieldTheme.error.split(' ')) {
        expect(component.elementClass).toContain(token);
      }

      fixture.componentRef.setInput('error', false);
      fixture.componentRef.setInput('success', true);
      fixture.detectChanges();
      for (const token of formFieldTheme.success.split(' ')) {
        expect(component.elementClass).toContain(token);
      }
    });
  });
});

describe('form-field focus', () => {
  const variables = readFileSync(join(process.cwd(), 'src/assets/theme/variables.scss'), 'utf8');
  const token = (name: string): string => {
    const value = variables.match(new RegExp(`\\$dcf-color-${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
    if (!value) throw new Error(`Missing $dcf-color-${name} in variables.scss`);
    return value;
  };
  const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
  const gray = (name: 'gray-900' | 'gray-950'): string => {
    const value = coreCss.match(new RegExp(`--color-${name}:oklch\\(([\\d.]+)%\\s+([\\d.]+)\\s+([\\d.]+)\\)`));
    if (!value) throw new Error(`Missing --color-${name} in core.css`);
    const [, lightness, chroma, hue] = value;
    const L = Number(lightness) / 100;
    const C = Number(chroma);
    const radians = (Number(hue) * Math.PI) / 180;
    const a = C * Math.cos(radians);
    const b = C * Math.sin(radians);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const channels = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ].map((value) => {
      const srgb = value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055;
      return Math.max(0, Math.min(255, Math.round(srgb * 255)));
    });
    return `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
  };
  const luminance = (hex: string): number => {
    const channels = [0, 2, 4].map((offset) => parseInt(hex.slice(offset + 1, offset + 3), 16) / 255);
    const linear = channels.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const contrast = (foreground: string, background: string): number => {
    const [a, b] = [luminance(foreground), luminance(background)].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  };
  const oklchMix = (hex: string, pct: number, toward: string): string => {
    // CSS color-mix(in oklch, hex pct, toward) — how the primary scale steps resolve
    // (src/tailwind.theme.css `@theme inline`, e.g. --color-primary-300 mixes 50% into white).
    const toOklch = (value: string): [number, number, number] => {
      const channels = [0, 2, 4].map((offset) => parseInt(value.slice(offset + 1, offset + 3), 16) / 255);
      const linear = channels.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      const l = Math.cbrt(0.4122214708 * linear[0] + 0.5363325363 * linear[1] + 0.0514459929 * linear[2]);
      const m = Math.cbrt(0.2119034982 * linear[0] + 0.6806995451 * linear[1] + 0.1073969566 * linear[2]);
      const s = Math.cbrt(0.0883024619 * linear[0] + 0.2817188376 * linear[1] + 0.6299787005 * linear[2]);
      const lab = [
        0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
      ];
      const c = Math.hypot(lab[1], lab[2]);
      let h = (Math.atan2(lab[2], lab[1]) * 180) / Math.PI;
      if (h < 0) h += 360;
      return [lab[0], c, h];
    };
    const from = toOklch(hex);
    const to = toOklch(toward);
    const p = pct / 100;
    const chroma = from[1] + (to[1] - from[1]) * p;
    const hue = to[1] < 1e-4 ? from[2] : from[2] + (to[2] - from[2]) * p; // the achromatic side carries no hue
    const lightness = from[0] + (to[0] - from[0]) * p;
    const radians = (hue * Math.PI) / 180;
    const a = chroma * Math.cos(radians);
    const b = chroma * Math.sin(radians);
    const lCubed = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const mCubed = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const sCubed = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const channels = [
      4.0767416621 * lCubed - 3.3077115913 * mCubed + 0.2309699292 * sCubed,
      -1.2684380046 * lCubed + 2.6097574011 * mCubed - 0.3413193965 * sCubed,
      -0.0041960863 * lCubed - 0.7034186147 * mCubed + 1.707614701 * sCubed,
    ].map((value) => {
      const srgb = value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055;
      return Math.max(0, Math.min(255, Math.round(srgb * 255)));
    });
    return `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
  };

  function compiledRule(className: string): string {
    const selector = `.${className.replaceAll(':', '\\:')}`;
    const start = coreCss.indexOf(selector);
    if (start < 0) throw new Error(`Missing compiled utility ${className}`);
    const end = coreCss.indexOf('}', start);
    return coreCss.slice(start, end + 1);
  }

  function compiledOutline(
    element: HTMLElement,
    variant = 'focus-visible'
  ): { outlineStyle: string; outlineWidth: string } {
    element.focus();
    const className = `${variant}:outline-2`;
    expect(element.classList.contains(className)).toBe(true);
    const rule = compiledRule(className);
    expect(rule).toContain('outline-style:var(--tw-outline-style)');
    expect(coreCss).toContain('--tw-outline-style:solid');
    const width = Number(rule.match(/outline-width:(\d+)px/)?.[1]);
    return { outlineStyle: 'solid', outlineWidth: `${width}px` };
  }

  it('the shared field classes keep a strong focus border and the ring, with no second outline', () => {
    // WCAG 2.2 AA non-text contrast: the focused border must reach >= 3:1 against adjacent colours.
    const lightRatio = contrast(token('primary'), '#ffffff'); // focus:border-primary-500
    const darkRatio = contrast(oklchMix(token('primary'), 50, '#ffffff'), gray('gray-900')); // dark:focus:border-primary-300 over the dark surface
    expect(lightRatio).toBeGreaterThanOrEqual(3);
    expect(darkRatio).toBeGreaterThanOrEqual(3);
    expect(formFieldTheme.base).not.toContain('focus-visible:outline');
    expect(formFieldTheme.base).toContain('focus:outline-hidden');
    expect(formFieldTheme.base).toContain('focus:ring-3');
    expect(formFieldTheme.default).toContain('focus:border-primary-500');
    expect(formFieldTheme.default).toContain('dark:focus:border-primary-300');
    expect(formFieldTheme.default).toContain('focus:ring-primary-500/20');
  });

  it('owns the dark surface in the state entries, so a state class always beats the base', () => {
    // The text input is the reference: gray-900 enabled, gray-800 disabled, never gray-950.
    expect(formFieldTheme.base).not.toContain('dark:bg-');
    for (const state of [formFieldTheme.default, formFieldTheme.error, formFieldTheme.success]) {
      expect(state).toContain('dark:bg-gray-900');
      expect(state).not.toContain('dark:bg-gray-950');
    }
    expect(formFieldTheme.disabled).toContain('dark:bg-gray-800');
  });

  it('puts the focus indicator on the focusable control of every field family', async () => {
    await TestBed.configureTestingModule({
      imports: [FormFieldFocusHostComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(FormFieldFocusHostComponent);
    fixture.detectChanges();

    const selectors = [
      'ngx-decaf-input input',
      'ngx-decaf-select [role="combobox"][tabindex="0"]',
      'ngx-decaf-text-area textarea',
      'ngx-decaf-date-picker input',
      'ngx-decaf-multi-select [role="combobox"][tabindex="0"]',
    ];
    for (const selector of selectors) {
      const control = fixture.nativeElement.querySelector(selector) as HTMLElement | null;
      expect(control, selector).not.toBeNull();
    }
    expect(fixture.nativeElement.querySelector('ngx-decaf-input label')?.className).not.toContain(
      'focus-visible:outline'
    );
    fixture.destroy();
  });

  it('focuses the text-like families without a second outline, keeping the strong border and ring', async () => {
    await TestBed.configureTestingModule({
      imports: [FormFieldFocusHostComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(FormFieldFocusHostComponent);
    fixture.detectChanges();
    const selectors = [
      'ngx-decaf-input input',
      'ngx-decaf-text-area textarea',
      'ngx-decaf-select [role="combobox"][tabindex="0"]',
      'ngx-decaf-date-picker input',
      'ngx-decaf-time-picker input',
      'ngx-decaf-password-field input',
      'ngx-decaf-file-input input[type="file"]',
    ];
    for (const selector of selectors) {
      const control = fixture.nativeElement.querySelector(selector) as HTMLElement | null;
      expect(control, selector).not.toBeNull();
      control!.focus();
      expect(control!.classList.contains('focus-visible:outline-2'), selector).toBe(false);
      expect(control!.className, selector).toContain('focus:outline-hidden');
      expect(control!.className, selector).toContain('focus:border-primary-500');
      expect(control!.className, selector).toContain('dark:focus:border-primary-300');
      expect(control!.className, selector).toContain('focus:ring-3');
    }
    const combobox = fixture.nativeElement.querySelector(
      'ngx-decaf-multi-select [role="combobox"][tabindex="0"]'
    ) as HTMLElement | null;
    expect(combobox).not.toBeNull();
    combobox!.focus();
    expect(combobox!.classList.contains('focus-visible:outline-2')).toBe(false);
    // The combobox IS the bordered trigger box: a ring on a child never matches while the
    // parent element holds focus (BUG-10-12-2026-03).
    expect(combobox!.className).toContain('focus:outline-hidden');
    expect(combobox!.className).toContain('focus:border-primary-500');
    expect(combobox!.className).toContain('dark:focus:border-primary-300');
    expect(combobox!.className).toContain('focus:ring-3');
    fixture.destroy();
  });

  it('keeps a solid outline of at least 2px on the controls that have no border of their own', async () => {
    await TestBed.configureTestingModule({
      imports: [FormFieldFocusHostComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(FormFieldFocusHostComponent);
    fixture.detectChanges();
    const selectors = [
      'ngx-decaf-checkbox:not([name="switch"]) input[type="checkbox"]',
      'ngx-decaf-radio input[type="radio"]',
      'ngx-decaf-checkbox[name="switch"] input[type="checkbox"]',
    ];
    for (const selector of selectors) {
      const control = fixture.nativeElement.querySelector(selector) as HTMLElement | null;
      expect(control, selector).not.toBeNull();
      const lightOutline = compiledOutline(control!);
      expect(lightOutline.outlineStyle, selector).toBe('solid');
      expect(parseFloat(lightOutline.outlineWidth), selector).toBeGreaterThanOrEqual(2);
    }
    const switchInput = fixture.nativeElement.querySelector(
      'ngx-decaf-checkbox[name="switch"] input'
    ) as HTMLInputElement;
    const switchTrack = switchInput.nextElementSibling as HTMLElement;
    const switchOutline = compiledOutline(switchInput);
    expect(switchOutline.outlineStyle).toBe('solid');
    expect(parseFloat(switchOutline.outlineWidth)).toBeGreaterThanOrEqual(2);
    expect(switchInput.nextElementSibling).toBe(switchTrack);
    const trackOutline = compiledOutline(switchTrack, 'peer-focus-visible');
    expect(trackOutline.outlineStyle).toBe('solid');
    expect(parseFloat(trackOutline.outlineWidth)).toBeGreaterThanOrEqual(2);
    fixture.destroy();
  });

  it('resolves a visible outline for the checkbox, the switch and the radio with the compiled stylesheet', async () => {
    await TestBed.configureTestingModule({
      imports: [FormFieldFocusHostComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(FormFieldFocusHostComponent);
    fixture.detectChanges();
    for (const selector of ['ngx-decaf-checkbox:not([name="switch"]) input', 'ngx-decaf-radio input']) {
      const control = fixture.nativeElement.querySelector(selector) as HTMLElement;
      const outline = compiledOutline(control);
      expect(outline.outlineStyle, selector).toBe('solid');
      expect(parseFloat(outline.outlineWidth), selector).toBeGreaterThanOrEqual(2);
    }
    const switchInput = fixture.nativeElement.querySelector(
      'ngx-decaf-checkbox[name="switch"] input'
    ) as HTMLInputElement;
    switchInput.focus();
    const track = switchInput.nextElementSibling as HTMLElement;
    expect(switchInput.nextElementSibling).toBe(track);
    const outline = compiledOutline(track, 'peer-focus-visible');
    expect(outline.outlineStyle).toBe('solid');
    expect(parseFloat(outline.outlineWidth)).toBeGreaterThanOrEqual(2);
    fixture.destroy();
  });

  it('gives every inner action button a resolved focus outline and an icon colour with 3:1 contrast in light and dark', async () => {
    await TestBed.configureTestingModule({
      imports: [FormFieldFocusHostComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(FormFieldFocusHostComponent);
    fixture.detectChanges();
    const actionSelectors = [
      'ngx-decaf-input button',
      'ngx-decaf-text-area button',
      'ngx-decaf-date-picker button',
      'ngx-decaf-time-picker button',
      'ngx-decaf-select button',
      'ngx-decaf-password-field button',
      'ngx-decaf-multi-select button',
    ];
    const controls = actionSelectors.flatMap((selector) => {
      const buttons = Array.from(fixture.nativeElement.querySelectorAll(selector)) as HTMLButtonElement[];
      expect(buttons.length, selector).toBe(selector === 'ngx-decaf-password-field button' ? 2 : 1);
      return buttons;
    });
    const actionClasses = [
      inputFieldTheme.clearButton,
      textAreaTheme.clearButton,
      datePickerTheme.clearButton,
      timePickerTheme.clearButton,
      selectTheme.clearButton,
      passwordFieldTheme.clearIcon,
      passwordFieldTheme.toggleIcon,
      multiSelectTheme.chevronButton,
    ];
    const lightContrast = contrast(token('primary-shade'), '#ffffff');
    const lightHoverContrast = contrast(token('primary'), '#ffffff');
    const darkContrast = contrast(token('primary-tint'), gray('gray-950'));
    expect(lightContrast).toBeGreaterThanOrEqual(3);
    expect(lightHoverContrast).toBeGreaterThanOrEqual(3);
    expect(darkContrast).toBeGreaterThanOrEqual(3);
    expect(actionClasses).toHaveLength(controls.length);
    expect(
      actionClasses.every(
        (classes) => classes.includes('text-primary-shade') && classes.includes('dark:text-primary-tint')
      )
    ).toBe(true);
    expect(
      actionClasses
        .filter((classes) => classes.includes('hover:text-primary'))
        .every((classes) => classes.includes('dark:hover:text-primary-tint'))
    ).toBe(true);
    for (const [index, button] of controls.entries()) {
      expect(button.className).toContain('focus-visible:outline-2');
      expect(button.className).toContain('dark:focus-visible:outline-primary-tint');
      for (const className of actionClasses[index].split(/\s+/).filter(Boolean)) {
        expect(button.classList).toContain(className);
      }
      const outline = compiledOutline(button);
      expect(outline.outlineStyle).toBe('solid');
      expect(parseFloat(outline.outlineWidth)).toBeGreaterThanOrEqual(2);
    }
    fixture.destroy();
  });
});

describe('form-field id associations', () => {
  /** Elements a `<label for>` may point at: labelable controls and the custom combobox triggers. */
  const CONTROL_SELECTOR = 'input, select, textarea, button, [role="combobox"]';
  /**
   * Attributes that reference another element through its id. `aria-controls` and
   * `aria-activedescendant` are not audited yet: the multi-select trigger keeps `aria-controls` on
   * a listbox that renders only while open (found 2026-11-23, not fixed here). Add them once fixed.
   */
  const ID_REFERENCES = ['for', 'aria-describedby', 'aria-labelledby'];
  const FIELD_HOST_SELECTOR =
    'ngx-decaf-input, ngx-decaf-select, ngx-decaf-text-area, ngx-decaf-date-picker, ' +
    'ngx-decaf-time-picker, ngx-decaf-password-field, ngx-decaf-file-input, ngx-decaf-checkbox, ' +
    'ngx-decaf-radio, ngx-decaf-multi-select';

  /**
   * Audits the ids of a rendered tree.
   * @param root - Element whose subtree is scanned.
   * @return Ids rendered on more than one element, and references whose target is not rendered.
   */
  function auditIds(root: HTMLElement): { duplicates: string[]; dangling: string[] } {
    const duplicates: string[] = [];
    const seen = new Set<string>();
    for (const element of root.querySelectorAll('[id]')) {
      if (seen.has(element.id) && !duplicates.includes(element.id)) duplicates.push(element.id);
      seen.add(element.id);
    }
    const dangling: string[] = [];
    for (const attribute of ID_REFERENCES) {
      for (const element of root.querySelectorAll(`[${attribute}]`)) {
        for (const id of (element.getAttribute(attribute) ?? '').split(/\s+/).filter(Boolean)) {
          if (!seen.has(id)) dangling.push(`${attribute}="${id}"`);
        }
      }
    }
    return { duplicates, dangling };
  }

  /**
   * Renders one field host with the production translation and router wiring.
   * @param host - Field host component.
   * @return The rendered fixture.
   */
  async function render<T>(host: Type<T>): Promise<ComponentFixture<T>> {
    await TestBed.configureTestingModule({
      imports: [host, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(host);
    fixture.detectChanges();
    return fixture;
  }

  it('derives the control id from for, then from name and uid, and never from the bare uid', async () => {
    const fixture = await render(TestFieldComponent);
    const field = fixture.componentInstance;

    expect(field.inputId()).toBe(`${field.uid()}-control`);
    fixture.componentRef.setInput('name', 'email');
    expect(field.inputId()).toBe(`email-${field.uid()}`);
    fixture.componentRef.setInput('for', 'custom-target');
    expect(field.inputId()).toBe('custom-target');
  });

  it('derives the error and helper ids from the crud-field host inputId when hosted, own inputId otherwise', async () => {
    const fixture = await render(TestFieldComponent);
    const field = fixture.componentInstance;

    expect(field.errorDomId()).toBe(`${field.inputId()}-error`);
    expect(field.helperDomId()).toBe(`${field.inputId()}-helper`);

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TestFieldComponent],
      providers: [provideRouter([]), { provide: DCF_CRUD_FIELD_HOST, useValue: { inputId: () => 'host-base' } }],
    }).compileComponents();
    const hosted = TestBed.createComponent(TestFieldComponent);
    expect(hosted.componentInstance.errorDomId()).toBe('host-base-error');
    expect(hosted.componentInstance.helperDomId()).toBe('host-base-helper');
    hosted.destroy();
  });

  describe.each([
    ['named', FormFieldFocusHostComponent],
    ['standalone', StandaloneFieldsHostComponent],
  ] as const)('%s fields', (_case, host) => {
    it('keeps the host uid off every inner element and renders no repeated id', async () => {
      const root = (await render(host)).nativeElement as HTMLElement;

      const fieldHosts = Array.from(root.querySelectorAll<HTMLElement>(FIELD_HOST_SELECTOR));
      expect(fieldHosts.length).toBeGreaterThan(0);
      for (const fieldHost of fieldHosts) {
        expect(fieldHost.id, fieldHost.tagName).toBeTruthy();
        expect(fieldHost.querySelectorAll(`[id="${fieldHost.id}"]`), fieldHost.tagName).toHaveLength(0);
      }
      expect(auditIds(root).duplicates).toEqual([]);
    });

    it('resolves every for and aria id reference to a rendered element', async () => {
      const root = (await render(host)).nativeElement as HTMLElement;

      expect(auditIds(root).dangling).toEqual([]);
    });

    it('points every label for at a control of its own field, never at a field host', async () => {
      const root = (await render(host)).nativeElement as HTMLElement;

      const labels = Array.from(root.querySelectorAll<HTMLElement>('label[for]'));
      expect(labels.length).toBeGreaterThan(0);
      for (const label of labels) {
        const target = root.querySelector(`[id="${label.getAttribute('for')}"]`) as HTMLElement | null;
        expect(target, label.outerHTML).not.toBeNull();
        expect(target!.matches(CONTROL_SELECTOR), label.outerHTML).toBe(true);
        expect(target!.closest(FIELD_HOST_SELECTOR), label.outerHTML).toBe(label.closest(FIELD_HOST_SELECTOR));
      }
    });
  });

  describe('field instance id scheme', () => {
    /** The audit selector plus the two families the shared audit list above does not carry. */
    const SCHEME_FIELD_HOST_SELECTOR = `${FIELD_HOST_SELECTOR}, ngx-decaf-multi-input, ngx-decaf-range`;

    /**
     * Every `aria-describedby` reference of the tree must resolve to an element rendered inside
     * the field scope the describing control belongs to — never to a same-named sibling's block.
     * @param root - Rendered tree root.
     * @param scopeSelector - Closest enclosing element that owns the referenced blocks.
     */
    function expectDescribedInsideOwnScope(root: HTMLElement, scopeSelector: string): void {
      const describedElements = Array.from(root.querySelectorAll<HTMLElement>('[aria-describedby]'));
      expect(describedElements.length).toBeGreaterThan(0);
      for (const described of describedElements) {
        const ids = (described.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
        expect(ids.length, described.tagName).toBeGreaterThan(0);
        const scope = (described.closest(scopeSelector) ??
          described.closest(SCHEME_FIELD_HOST_SELECTOR)) as HTMLElement | null;
        expect(scope, described.tagName).not.toBeNull();
        for (const id of ids) {
          expect(scope!.querySelector(`[id="${id}"]`), `${described.tagName} -> ${id}`).not.toBeNull();
        }
      }
    }

    it('keeps two same-name fields error/helper ids unique and resolvable inside their own field', async () => {
      const root = (await render(DuplicateFieldNamesHostComponent)).nativeElement as HTMLElement;

      const audit = auditIds(root);
      expect(audit.duplicates, audit.duplicates.join(', ')).toEqual([]);
      expect(audit.dangling, audit.dangling.join(', ')).toEqual([]);
      expectDescribedInsideOwnScope(root, SCHEME_FIELD_HOST_SELECTOR);
    });

    it('keeps the wrapped ids on the crud-field instance the inner control belongs to', async () => {
      const root = (await render(WrappedDuplicateFieldNamesHostComponent)).nativeElement as HTMLElement;

      const audit = auditIds(root);
      expect(audit.duplicates, audit.duplicates.join(', ')).toEqual([]);
      expect(audit.dangling, audit.dangling.join(', ')).toEqual([]);
      expectDescribedInsideOwnScope(root, 'ngx-decaf-crud-field');
      // the wrapper owns both shared blocks: exactly one error and one helper per crud-field
      for (const wrapper of Array.from(root.querySelectorAll<HTMLElement>('ngx-decaf-crud-field'))) {
        expect(wrapper.querySelectorAll('[role="alert"]').length, wrapper.id).toBe(1);
        expect(wrapper.querySelectorAll('p[id$="-helper"]').length, wrapper.id).toBe(1);
      }
    });
  });
});

/**
 * The success state belongs to the caller (TICKET-22-12-2026-06): the control status drives `error`
 * only, so a valid value never paints a field green by itself.
 */
@Component({
  standalone: true,
  imports: [...FIELD_COMPONENTS, DcfMultiInputComponent, DcfRangeComponent],
  template: `
    <ngx-decaf-input name="input" [formControl]="controls['input']" />
    <ngx-decaf-select name="custom" [native]="true" [options]="options" [formControl]="controls['custom']" />
    <ngx-decaf-select name="ion" [native]="false" [options]="options" [formControl]="controls['ion']" />
    <ngx-decaf-text-area name="area" [formControl]="controls['area']" />
    <ngx-decaf-date-picker name="date" [formControl]="controls['date']" />
    <ngx-decaf-time-picker name="time" [formControl]="controls['time']" />
    <ngx-decaf-password-field name="password" [formControl]="controls['password']" />
    <ngx-decaf-multi-select name="multi" [options]="options" [formControl]="controls['multi']" />
    <ngx-decaf-multi-input name="rows" [formControl]="controls['rows']" />
    <ngx-decaf-range name="range" [formControl]="controls['range']" />
    <ngx-decaf-checkbox name="check" [formControl]="controls['check']" />
    <ngx-decaf-radio name="radio" [options]="options" [formControl]="controls['radio']" />
    <ngx-decaf-file-input name="file" [formControl]="controls['file']" />
  `,
})
class SuccessStateHostComponent {
  readonly options = [{ value: 'a', text: 'A' }];
  readonly controls: Record<string, FormControl> = {
    input: new FormControl('a'),
    custom: new FormControl('a'),
    ion: new FormControl('a'),
    area: new FormControl('a'),
    date: new FormControl('2026-01-15'),
    time: new FormControl('09:45'),
    password: new FormControl('a'),
    multi: new FormControl(['a']),
    rows: new FormControl(['a']),
    range: new FormControl(5),
    check: new FormControl(true),
    radio: new FormControl('a'),
    file: new FormControl(''),
  };
}

describe('success state ownership', () => {
  const successClasses = (root: HTMLElement): string[] =>
    [...root.querySelectorAll('*')]
      .flatMap((element) => [...element.classList])
      .filter((token) => token === 'dcf-select-success' || token.startsWith('border-success'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestFieldComponent, SuccessStateHostComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('keeps a valid changed control in the default state', () => {
    const fixture = TestBed.createComponent(TestFieldComponent);
    const control = new FormControl('');
    fixture.componentRef.setInput('formControl', control);
    fixture.detectChanges();

    control.setValue('valid');
    control.markAsDirty();
    control.markAsTouched();
    fixture.detectChanges();

    expect(fixture.componentInstance.success()).toBe(false);
    expect(fixture.componentInstance.elementClass).toContain(formFieldTheme.default);
  });

  it('paints no field family with the success classes after a valid change', () => {
    const fixture = TestBed.createComponent(SuccessStateHostComponent);
    fixture.detectChanges();
    for (const control of Object.values(fixture.componentInstance.controls)) {
      control.markAsDirty();
      control.markAsTouched();
      control.updateValueAndValidity();
    }
    fixture.detectChanges();

    expect(successClasses(fixture.nativeElement)).toEqual([]);
  });

  it('keeps the success set by the caller through control events, with error on top while invalid', () => {
    const fixture = TestBed.createComponent(TestFieldComponent);
    const control = new FormControl('valid', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', control);
    fixture.componentRef.setInput('success', true);
    fixture.detectChanges();
    expect(fixture.componentInstance.elementClass).toContain(formFieldTheme.success);

    control.markAsTouched();
    control.setValue('');
    fixture.detectChanges();
    expect(fixture.componentInstance.elementClass).toContain(formFieldTheme.error);
    expect(fixture.componentInstance.elementClass).not.toContain('border-success-500');

    control.setValue('valid again');
    fixture.detectChanges();
    expect(fixture.componentInstance.success()).toBe(true);
    expect(fixture.componentInstance.elementClass).toContain(formFieldTheme.success);
  });

  it.each([false, true])('gives the ion-select one state class, error before success (inside a form: %s)', (inForm) => {
    const fixture = TestBed.createComponent(DcfSelectComponent);
    const control = new FormControl('a', { validators: Validators.required });
    if (inForm) new FormGroup({ field: control });
    fixture.componentRef.setInput('name', 'field');
    fixture.componentRef.setInput('native', false);
    fixture.componentRef.setInput('options', [{ value: 'a', text: 'A' }]);
    fixture.componentRef.setInput('formControl', control);
    fixture.componentRef.setInput('success', true);
    fixture.detectChanges();
    const select = fixture.nativeElement.querySelector('ion-select') as HTMLElement;
    expect(select.classList.contains('dcf-select-success')).toBe(true);

    control.markAsTouched();
    control.setValue('');
    fixture.detectChanges();
    expect(select.classList.contains('dcf-select-error')).toBe(true);
    expect(select.classList.contains('dcf-select-success')).toBe(false);
  });
});
