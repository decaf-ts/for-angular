import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { Adapter, pk } from '@decaf-ts/core';
import { Model, model } from '@decaf-ts/decorator-validation';
import { TranslateModule, TranslateParser } from '@ngx-translate/core';
import { I18nParser } from '../../i18n/Loader';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { Injector, signal } from '@angular/core';
import { vi } from 'vitest';
import libEn from '../../i18n/data/en.json';
import { NgxRenderingEngine, RamAdapter, RamFlavour } from '../../engine';
import { getModelAndRepository } from '../../engine/helpers';
import type { IDcfRenderSession } from '../../engine/interfaces';
import { DB_ADAPTER_FLAVOUR_TOKEN, patternValidators } from '../../shared/constants';
import { getOnWindow, setOnWindow } from '../../shared/helpers';
import type { CrudFormFieldOptions, InputOption } from '../../shared/interfaces';
import type { KeyValue } from '../../shared/types';
import { DcfCheckboxComponent } from '../form-elements/checkbox/checkbox.component';
import { DcfFileInputComponent } from '../form-elements/file-input/file-input.component';
import { DcfInputFieldComponent } from '../form-elements/input-field/input-field.component';
import { DcfMultiSelectComponent } from '../form-elements/multi-select/multi-select.component';
import { DcfPasswordFieldComponent } from '../form-elements/password-field/password-field.component';
import { DcfRadioComponent } from '../form-elements/radio/radio.component';
import { DcfSelectComponent } from '../form-elements/select/select.component';
import { DcfFileUploadComponent } from '../file-upload/file-upload.component';
import { DcfCrudFieldComponent } from './crud-field.component';
import { crudFieldTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

/**
 * @description Minimal registered model backing the model-class resolver parity spec.
 * @summary Carries only a numeric pk and a name — no `updatedAt`/`createdAt` — so the
 * repository query exercises the pk fallback of the master `getOptions` ordering rule
 * (`updatedAt` | `createdAt` | pk, descending). The `updatedAt` branch is exercised end to end
 * by the demo app (`CategoryModel`, `npm run test:app`).
 */
@model()
class ParityOptionsModel extends Model {
  /**
   * @description Numeric primary key.
   */
  @pk({ type: Number })
  id!: number;

  /**
   * @description Display name.
   */
  name!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

describe('DcfCrudFieldComponent', () => {
  let fixture: ComponentFixture<DcfCrudFieldComponent>;
  let component: DcfCrudFieldComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DcfCrudFieldComponent,
        DcfInputFieldComponent,
        DcfPasswordFieldComponent,
        ReactiveFormsModule,
        TranslateModule.forRoot({ parser: { provide: TranslateParser, useClass: I18nParser } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DcfCrudFieldComponent);
    component = fixture.componentInstance;
  });

  it('is registered under the selector ngx-decaf-crud-field in NgxRenderingEngine', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-crud-field');
    expect(entry).toBeDefined();
    expect(entry.constructor).toBe(DcfCrudFieldComponent);
  });

  it('marks the hosted element, not itself, as inside a crud field', () => {
    fixture.componentRef.setInput('name', 'username');
    fixture.componentRef.setInput('type', 'text');
    fixture.componentRef.setInput('parentForm', new FormGroup({ username: new FormControl('') }));
    fixture.detectChanges();

    const inCrudField = (instance: unknown) => (instance as { inCrudField: boolean }).inCrudField;
    const child = fixture.debugElement.query(By.directive(DcfInputFieldComponent));
    // `skipSelf`: the crud field provides the token and must not resolve it on its own node.
    expect(inCrudField(component)).toBe(false);
    expect(inCrudField(child.componentInstance)).toBe(true);
  });

  it('renders translated helper text and omits an empty helper', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'field.helper': 'Helpful guidance' });
    await firstValueFrom(translate.use('en'));

    fixture.componentRef.setInput('helperText', 'field.helper');
    fixture.detectChanges();
    await fixture.whenStable();

    const helper = fixture.nativeElement.querySelector('p.dcf-input-helper') as HTMLParagraphElement;
    expect(helper?.textContent?.trim()).toBe('Helpful guidance');
    expect(helper.classList.contains('dcf-invalid')).toBe(false);

    fixture.componentRef.setInput('helperText', undefined);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('p.dcf-input-helper')).toBeNull();
  });

  it('binds to a formControl provided via parentForm and renders text input', async () => {
    const formGroup = new FormGroup({
      username: new FormControl('InitialUser', [Validators.required]),
    });

    fixture.componentRef.setInput('name', 'username');
    fixture.componentRef.setInput('type', 'text');
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.componentRef.setInput('label', 'Username');
    fixture.componentRef.setInput('placeholder', 'Type your username');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.isPassword()).toBe(false);
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input).toBeTruthy();
    expect(input.type).toBe('text');
    expect(input.value).toBe('InitialUser');
  });

  it('forwards autocomplete to the text input', async () => {
    fixture.componentRef.setInput('name', 'token');
    fixture.componentRef.setInput('type', 'text');
    fixture.componentRef.setInput('autocomplete', 'one-time-code');
    fixture.componentRef.setInput('parentForm', new FormGroup({ token: new FormControl('') }));
    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.getAttribute('autocomplete')).toBe('one-time-code');
  });

  it('delegates password rendering to DcfPasswordFieldComponent when type is password', async () => {
    const formGroup = new FormGroup({
      password: new FormControl('Secret-123', [Validators.required]),
    });

    fixture.componentRef.setInput('name', 'password');
    fixture.componentRef.setInput('type', 'password');
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.componentRef.setInput('label', 'Password');
    fixture.componentRef.setInput('placeholder', 'Type your password');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.isPassword()).toBe(true);
    const passwordField = fixture.nativeElement.querySelector('ngx-decaf-password-field');
    expect(passwordField).toBeTruthy();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('password');
    expect(input.value).toBe('Secret-123');
  });

  it('delegates pin rendering to DcfPinComponent when type is pin and forwards base and pin inputs', async () => {
    const formGroup = new FormGroup({
      pin: new FormControl(''),
    });

    fixture.componentRef.setInput('name', 'pin');
    fixture.componentRef.setInput('type', 'pin');
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.componentRef.setInput('label', 'PIN');
    fixture.componentRef.setInput('length', 6);
    fixture.componentRef.setInput('isCodeHidden', false);
    fixture.componentRef.setInput('mustConfirmCode', true);
    fixture.componentRef.setInput('reasonText', 'Enter the code');
    fixture.componentRef.setInput('showIcon', true);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.isPin()).toBe(true);
    const pin = fixture.nativeElement.querySelector('ngx-decaf-pin');
    expect(pin).toBeTruthy();
    const inputs = Array.from(pin.querySelectorAll('input')) as HTMLInputElement[];
    expect(inputs.length).toBe(6);
    expect(inputs[0].getAttribute('inputmode')).toBe('numeric');
    expect(inputs[0].getAttribute('autocomplete')).toBe('one-time-code');
    expect(pin.textContent).toContain('Enter the code');
    expect(pin.querySelector('ngx-decaf-icon')).toBeTruthy();
  });

  it('updates the bound FormControl when typing digits into the dispatched pin', async () => {
    const formGroup = new FormGroup({
      pin: new FormControl(''),
    });

    fixture.componentRef.setInput('name', 'pin');
    fixture.componentRef.setInput('type', 'pin');
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.detectChanges();
    await fixture.whenStable();

    const pin = fixture.nativeElement.querySelector('ngx-decaf-pin') as HTMLElement;
    const inputs = Array.from(pin.querySelectorAll('input')) as HTMLInputElement[];
    const digits = ['1', '2', '3', '4'];
    for (let index = 0; index < digits.length; index++) {
      inputs[index].value = digits[index];
      inputs[index].dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
      await fixture.whenStable();
    }
    expect(formGroup.get('pin')?.value).toBe('1234');
    expect(component.formControl()?.value).toBe('1234');
  });

  it('resolves form control from a supplied parentForm', async () => {
    const formGroup = new FormGroup({ username: new FormControl('ServiceUser') });

    fixture.componentRef.setInput('name', 'username');
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.formControl()?.value).toBe('ServiceUser');
    expect(component.formControl()).toBe(formGroup.get('username'));
  });

  it('forwards input events from child component', () => {
    let emittedValue: unknown;
    component.inputEvent.subscribe((e) => {
      emittedValue = e.value;
    });

    component.handleChildInput({ value: 'NewValue', event: new Event('input') });
    expect(emittedValue).toBe('NewValue');
    expect(component.value()).toBe('NewValue');
  });

  it('number field keeps the typed text inside crud-field and forwards raw strings without rewriting the input (BUG-25-12-2026-01)', async () => {
    const nativeValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!;
    const quantity = new FormControl('7');
    const formGroup = new FormGroup({ quantity });
    fixture.componentRef.setInput('name', 'quantity');
    fixture.componentRef.setInput('type', 'number');
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input[type="number"]') as HTMLInputElement;
    expect(input.value, 'first value from the control').toBe('7');
    const raw: unknown[] = [];
    component.inputEvent.subscribe((e) => raw.push(e.value));
    const writes: unknown[] = [];
    Object.defineProperty(input, 'value', {
      configurable: true,
      get(): string {
        return nativeValue.get!.call(this) as string;
      },
      set(next: unknown): void {
        writes.push(next);
        nativeValue.set!.call(this, next);
      },
    });
    const type = (value: string): void => {
      nativeValue.set!.call(input, value);
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    type('1');
    type('1.5');

    expect(input.value, 'typed text survives').toBe('1.5');
    expect(component.value(), 'crud-field forwards the raw string').toBe('1.5');
    expect(quantity.value, 'control keeps what the user typed').toBe('1.5');
    expect(raw).toEqual(['1', '1.5']);
    expect(writes, 'no library write during typing').toEqual([]);
  });

  it('delegates textarea rendering to DcfTextAreaComponent when type is textarea', async () => {
    const formGroup = new FormGroup({
      description: new FormControl('Initial text'),
    });

    fixture.componentRef.setInput('name', 'description');
    fixture.componentRef.setInput('type', 'textarea');
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.componentRef.setInput('label', 'Description');
    fixture.componentRef.setInput('placeholder', 'Enter description');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.isTextarea()).toBe(true);
    const textareaField = fixture.nativeElement.querySelector('ngx-decaf-text-area');
    expect(textareaField).toBeTruthy();
    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea).toBeTruthy();
    expect(textarea.value).toBe('Initial text');
  });

  it('delegates radio rendering to DcfRadioComponent when type is radio and forwards options', async () => {
    const formGroup = new FormGroup({
      period: new FormControl('all'),
    });
    const translate = TestBed.inject(TranslateService);
    // the plain-text option is translated through the label-derived `period` options context
    // (label 'Period' -> `period`, key `period.Plain.fallback`), master getOptions parity
    translate.setTranslation('en', { 'period.options.all': 'All periods', 'period.Plain.fallback': 'Plain fallback' });
    await firstValueFrom(translate.use('en'));
    const options = [
      { text: 'period.options.all', value: 'all' },
      { text: 'Plain fallback', value: 'other' },
    ];

    fixture.componentRef.setInput('name', 'period');
    fixture.componentRef.setInput('type', 'radio');
    fixture.componentRef.setInput('options', options);
    fixture.componentRef.setInput('translatable', true);
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.componentRef.setInput('label', 'Period');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.isRadio()).toBe(true);
    const radioField = fixture.nativeElement.querySelector('ngx-decaf-radio');
    expect(radioField).toBeTruthy();
    const radioInputs = fixture.nativeElement.querySelectorAll('input[type="radio"]');
    expect(radioInputs.length).toBe(2);
    expect(radioField.textContent).toContain('All periods');
    expect(radioField.textContent).toContain('Plain fallback');
  });

  it('forwards the mode input to the dispatched radio field', async () => {
    fixture.componentRef.setInput('name', 'period');
    fixture.componentRef.setInput('type', 'radio');
    fixture.componentRef.setInput('options', [
      { text: 'Option A', value: 'a' },
      { text: 'Option B', value: 'b' },
    ]);
    fixture.componentRef.setInput('mode', 'switcher');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.isRadio()).toBe(true);
    const radioField = fixture.nativeElement.querySelector('ngx-decaf-radio');
    expect(radioField).toBeTruthy();
    const track = Array.from(radioField.querySelectorAll('div') as NodeListOf<HTMLDivElement>).find(
      (d) => d.classList.contains('h-[calc(var(--dcf-control-height)*2/3)]') && d.classList.contains('rounded-full')
    );
    expect(track).toBeTruthy();
  });

  it('forwards translatable options to a single select with plain-text fallback', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'period.options.all': 'All periods' });
    await firstValueFrom(translate.use('en'));

    fixture.componentRef.setInput('name', 'period');
    fixture.componentRef.setInput('type', 'select');
    fixture.componentRef.setInput('translatable', true);
    fixture.componentRef.setInput('options', [
      { text: 'period.options.all', value: 'all' },
      { text: 'Plain fallback', value: 'other' },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();

    const select = fixture.debugElement.query(By.directive(DcfSelectComponent)).componentInstance;
    expect(select.translatable()).toBe(true);
    (fixture.nativeElement.querySelector('ngx-decaf-select [role="combobox"]') as HTMLElement).click();
    fixture.detectChanges();
    const optionTexts = Array.from(
      fixture.nativeElement.querySelectorAll('ngx-decaf-select [role="option"]') as NodeListOf<HTMLElement>
    ).map((option) => option.textContent?.trim());
    expect(optionTexts).toContain('All periods');
    expect(optionTexts).toContain('Plain fallback');
  });

  it('forwards translatable options to a multiselect with plain-text fallback', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'period.options.all': 'All periods' });
    await firstValueFrom(translate.use('en'));

    fixture.componentRef.setInput('name', 'period');
    fixture.componentRef.setInput('type', 'select');
    fixture.componentRef.setInput('multiple', true);
    fixture.componentRef.setInput('translatable', true);
    fixture.componentRef.setInput('options', [
      { text: 'period.options.all', value: 'all' },
      { text: 'Plain fallback', value: 'other' },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();

    const select = fixture.debugElement.query(By.directive(DcfMultiSelectComponent)).componentInstance;
    select.isOpen.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(select.translatable()).toBe(true);
    const optionTexts = Array.from(
      fixture.nativeElement.querySelectorAll('[role="option"]') as NodeListOf<HTMLElement>
    ).map((option) => option.textContent?.trim());
    expect(optionTexts).toContain('All periods');
    expect(optionTexts).toContain('Plain fallback');
  });

  it('forwards translatable options to checkbox with plain-text fallback', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'period.options.all': 'All periods' });
    await firstValueFrom(translate.use('en'));

    fixture.componentRef.setInput('name', 'period');
    fixture.componentRef.setInput('type', 'checkbox');
    fixture.componentRef.setInput('translatable', true);
    fixture.componentRef.setInput('options', [
      { text: 'period.options.all', value: 'all' },
      { text: 'Plain fallback', value: 'other' },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();

    const checkbox = fixture.debugElement.query(By.directive(DcfCheckboxComponent)).componentInstance;
    expect(checkbox.translatable()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('All periods');
    expect(fixture.nativeElement.textContent).toContain('Plain fallback');
  });

  it('forwards the switcher input to the dispatched checkbox field', async () => {
    fixture.componentRef.setInput('name', 'notifications');
    fixture.componentRef.setInput('type', 'checkbox');
    fixture.componentRef.setInput('switcher', true);
    fixture.detectChanges();
    await fixture.whenStable();

    const checkbox = fixture.debugElement.query(By.directive(DcfCheckboxComponent)).componentInstance;
    expect(checkbox.switcher()).toBe(true);
  });

  it('keeps the checkbox box appearance when switcher is not set', async () => {
    fixture.componentRef.setInput('name', 'notifications');
    fixture.componentRef.setInput('type', 'checkbox');
    fixture.detectChanges();
    await fixture.whenStable();

    const checkbox = fixture.debugElement.query(By.directive(DcfCheckboxComponent)).componentInstance;
    expect(checkbox.switcher()).toBe(false);
  });

  it('seeds an uninitialized checkbox group from checked options', async () => {
    const formGroup = new FormGroup({ features: new FormControl(null) });
    fixture.componentRef.setInput('name', 'features');
    fixture.componentRef.setInput('type', 'checkbox');
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.componentRef.setInput('options', [
      { text: 'Feature A', value: 'a', checked: true },
      { text: 'Feature B', value: 'b', checked: false },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.value()).toEqual(['a']);
    expect(formGroup.get('features')?.value).toEqual(['a']);
    const checkbox = fixture.debugElement.query(By.directive(DcfCheckboxComponent)).componentInstance;
    expect(checkbox.isOptionChecked('a')).toBe(true);
    expect(checkbox.isOptionChecked('b')).toBe(false);
  });

  it('delegates single file rendering to DcfFileInputComponent when type is file without multiple', async () => {
    const formGroup = new FormGroup({
      document: new FormControl(''),
    });

    fixture.componentRef.setInput('name', 'document');
    fixture.componentRef.setInput('type', 'file');
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.componentRef.setInput('label', 'Attachments');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.isFile()).toBe(true);
    expect(fixture.nativeElement.querySelector('ngx-decaf-file-input')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-file-upload')).toBeNull();
  });

  it('shows the file row, not the base64 text, for a READ crud-field of type file', async () => {
    const png = 'data:image/png;base64,iVBORw0KGgo=';
    fixture.componentRef.setInput('name', 'document');
    fixture.componentRef.setInput('type', 'file');
    fixture.componentRef.setInput('operation', 'read');
    fixture.componentRef.setInput('value', png);
    fixture.componentRef.setInput('label', 'Attachments');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-file-input-preview]')).toBeTruthy();
    expect(fixture.nativeElement.textContent).not.toContain('base64');
  });

  it('shows the readable file rejection message from its own instance, right after the choice', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', libEn, true);
    await firstValueFrom(translate.use('en'));
    const formGroup = new FormGroup({ document: new FormControl('') });
    fixture.componentRef.setInput('name', 'document');
    fixture.componentRef.setInput('type', 'file');
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.componentRef.setInput('maxFileSize', 2);
    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
    const big = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' });
    Object.defineProperty(input, 'files', { value: [big], configurable: true });
    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();

    const text = fixture.nativeElement.querySelector('ngx-decaf-field-error')?.textContent ?? '';
    expect(text).toContain(libEn.component.file_upload.errors.max_size.replace('{0}', '2'));
  });

  it('delegates multiple file rendering to DcfFileUploadComponent when type is file with multiple', async () => {
    const formGroup = new FormGroup({
      avatar: new FormControl(''),
    });

    fixture.componentRef.setInput('name', 'avatar');
    fixture.componentRef.setInput('type', 'file');
    fixture.componentRef.setInput('multiple', true);
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.componentRef.setInput('label', 'Avatar');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.isFile()).toBe(true);
    expect(fixture.nativeElement.querySelector('ngx-decaf-file-upload')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-file-input')).toBeNull();
  });

  it('forwards file options to the multiple file-upload child', async () => {
    fixture.componentRef.setInput('name', 'avatar');
    fixture.componentRef.setInput('type', 'file');
    fixture.componentRef.setInput('multiple', true);
    fixture.componentRef.setInput('parentForm', new FormGroup({ avatar: new FormControl('') }));
    fixture.componentRef.setInput('accept', ['image/png', 'image/jpeg']);
    fixture.componentRef.setInput('valueType', 'files');
    fixture.componentRef.setInput('maxFileSize', 5);
    fixture.detectChanges();
    await fixture.whenStable();

    const child = fixture.debugElement.query(By.directive(DcfFileUploadComponent)).componentInstance;
    expect(child.accept()).toEqual(['image/png', 'image/jpeg']);
    expect(child.valueType()).toBe('files');
    expect(child.maxFileSize()).toBe(5 * 1024 * 1024);
  });

  it('defaults accept to image/* on the multiple file-upload child', async () => {
    fixture.componentRef.setInput('name', 'avatar');
    fixture.componentRef.setInput('type', 'file');
    fixture.componentRef.setInput('multiple', true);
    fixture.componentRef.setInput('parentForm', new FormGroup({ avatar: new FormControl('') }));
    fixture.detectChanges();
    await fixture.whenStable();

    const child = fixture.debugElement.query(By.directive(DcfFileUploadComponent)).componentInstance;
    expect(child.accept()).toEqual(['image/*']);
  });

  it('forwards file options to the single file-input child', async () => {
    fixture.componentRef.setInput('name', 'document');
    fixture.componentRef.setInput('type', 'file');
    fixture.componentRef.setInput('parentForm', new FormGroup({ document: new FormControl('') }));
    fixture.componentRef.setInput('accept', 'application/pdf');
    fixture.componentRef.setInput('valueType', 'base64');
    fixture.componentRef.setInput('maxFileSize', 3);
    fixture.detectChanges();
    await fixture.whenStable();

    const child = fixture.debugElement.query(By.directive(DcfFileInputComponent)).componentInstance;
    expect(child.accept()).toBe('application/pdf');
    expect(child.valueType()).toBe('base64');
    expect(child.maxFileSize()).toBe(3 * 1024 * 1024);
  });

  it('single file with valueType files leaves the FileList in the control and emits the name', async () => {
    const control = new FormControl('');
    fixture.componentRef.setInput('name', 'document');
    fixture.componentRef.setInput('type', 'file');
    fixture.componentRef.setInput('valueType', 'files');
    fixture.componentRef.setInput('parentForm', new FormGroup({ document: control }));
    fixture.detectChanges();
    await fixture.whenStable();
    const emitted: unknown[] = [];
    component.changeEvent.subscribe((detail) => emitted.push(detail));

    const chosen = new File(['x'], 'doc.pdf', { type: 'application/pdf' });
    const input = fixture.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
    Object.defineProperty(input, 'files', { value: [chosen], configurable: true });
    input.dispatchEvent(new Event('change'));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(emitted).toEqual([expect.objectContaining({ value: 'doc.pdf' })]);
    expect(control.value).toEqual([chosen]);
  });

  it('delegates single select rendering to DcfSelectComponent when type is select without multiple', async () => {
    const formGroup = new FormGroup({
      contact: new FormControl('morning'),
    });
    const options = [
      { text: 'Morning', value: 'morning' },
      { text: 'All', value: 'all' },
    ];

    fixture.componentRef.setInput('name', 'contact');
    fixture.componentRef.setInput('type', 'select');
    fixture.componentRef.setInput('options', options);
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.componentRef.setInput('label', 'Contact');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.isSelect()).toBe(true);
    expect(fixture.nativeElement.querySelector('ngx-decaf-select')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-multi-select')).toBeNull();
  });

  it('delegates multiple select rendering to DcfMultiSelectComponent when type is select with multiple', async () => {
    const formGroup = new FormGroup({
      tags: new FormControl<string[]>([]),
    });
    const options = [
      { text: 'Urgent', value: 'urgent' },
      { text: 'Review', value: 'review' },
    ];

    fixture.componentRef.setInput('name', 'tags');
    fixture.componentRef.setInput('type', 'select');
    fixture.componentRef.setInput('multiple', true);
    fixture.componentRef.setInput('options', options);
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.componentRef.setInput('label', 'Tags');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.isSelect()).toBe(true);
    expect(fixture.nativeElement.querySelector('ngx-decaf-multi-select')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-select')).toBeNull();
  });

  it('syncs the multi-select selection array into the field value and the form control', () => {
    const formGroup = new FormGroup({
      tags: new FormControl<string[]>([]),
    });
    fixture.componentRef.setInput('name', 'tags');
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.detectChanges();

    let emittedValue: unknown;
    component.changeEvent.subscribe((e) => {
      emittedValue = e.value;
    });

    component.handleChildSelection(['urgent', 'review']);
    expect(component.value()).toEqual(['urgent', 'review']);
    expect(formGroup.get('tags')?.value).toEqual(['urgent', 'review']);
    expect(formGroup.get('tags')?.dirty).toBe(true);
    expect(emittedValue).toEqual(['urgent', 'review']);
  });

  it('marks the form control dirty when a child change updates its value', () => {
    const formGroup = new FormGroup({ title: new FormControl('before') });
    fixture.componentRef.setInput('name', 'title');
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.detectChanges();

    component.handleChildChange({ value: 'after', event: new Event('change') });

    expect(formGroup.get('title')?.value).toBe('after');
    expect(formGroup.get('title')?.dirty).toBe(true);
  });

  describe('crudFieldTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the fixture subtree for an element whose class list contains all tokens
     * of the given class string, proving the slot renders token-complete through the DOM.
     * @param {string} classes - The theme slot class string.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ');
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
      return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
    }

    /**
     * @description Asserts a theme slot renders token-complete on a single element.
     * @param {string} classes - The theme slot class string.
     * @return {void} Throws when no element carries every token.
     */
    function expectSlotRendered(classes: string): void {
      const el = elementWithClasses(classes);
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
      for (const token of classes.split(' ')) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders the field wrapper slot', () => {
      fixture.componentRef.setInput('name', 'username');
      fixture.componentRef.setInput('type', 'text');
      fixture.componentRef.setInput('parentForm', new FormGroup({ username: new FormControl('x') }));
      fixture.componentRef.setInput('label', 'Username');
      fixture.detectChanges();
      expectSlotRendered(crudFieldTheme.field);
    });

    it('renders the helper slot', () => {
      fixture.componentRef.setInput('name', 'username');
      fixture.componentRef.setInput('type', 'text');
      fixture.componentRef.setInput('parentForm', new FormGroup({ username: new FormControl('x') }));
      fixture.componentRef.setInput('label', 'Username');
      fixture.componentRef.setInput('helperText', 'Helpful guidance');
      fixture.detectChanges();
      expectSlotRendered(crudFieldTheme.helper);
    });
  });

  describe('error announcement contract (S4)', () => {
    /**
     * @description Renders the text field in an invalid touched state.
     * @summary Clears the required control, marks it touched and runs the error pipeline the
     * templates drive (`getErrors`), so the error model and the rendered error element settle.
     * @param {FormGroup} formGroup - Host form carrying the `username` control.
     * @return {void}
     */
    function renderInvalid(formGroup: FormGroup): void {
      fixture.componentRef.setInput('name', 'username');
      fixture.componentRef.setInput('type', 'text');
      fixture.componentRef.setInput('parentForm', formGroup);
      fixture.componentRef.setInput('label', 'Username');
      fixture.detectChanges();
      const control = formGroup.get('username')!;
      control.setValue('');
      control.markAsTouched();
      component.getErrors();
      fixture.detectChanges();
      fixture.detectChanges();
    }

    it('error announced and associated: role=alert, id and describedby link (C11)', () => {
      const formGroup = new FormGroup({ username: new FormControl('', [Validators.required]) });
      renderInvalid(formGroup);

      const alert = fixture.nativeElement.querySelector('[role="alert"]');
      expect(alert).toBeTruthy();
      expect(alert.id).toBe(component.errorDomId());

      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(input.getAttribute('aria-describedby')).toBe(component.errorDomId());
    });

    it('renders exactly one error message for a hosted input', () => {
      renderInvalid(new FormGroup({ username: new FormControl('', [Validators.required]) }));
      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-field-error')).toHaveLength(1);
    });

    it('shows the error and the helper together while invalid, only the helper once valid', () => {
      fixture.componentRef.setInput('helperText', 'Helpful guidance');
      const formGroup = new FormGroup({ username: new FormControl('', [Validators.required]) });
      renderInvalid(formGroup);

      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-field-error')).toHaveLength(1);
      const invalidHelpers = fixture.nativeElement.querySelectorAll('p.dcf-input-helper');
      expect(invalidHelpers).toHaveLength(1);
      expect(invalidHelpers[0].textContent.trim()).toBe('Helpful guidance');

      formGroup.get('username')!.setValue('valid value');
      fixture.detectChanges();
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
      const helpers = fixture.nativeElement.querySelectorAll('p.dcf-input-helper');
      expect(helpers).toHaveLength(1);
      expect(helpers[0].textContent.trim()).toBe('Helpful guidance');
    });

    it('inner input references the crud-field helper id while the helper renders', () => {
      fixture.componentRef.setInput('helperText', 'Helpful guidance');
      const formGroup = new FormGroup({ username: new FormControl('', [Validators.required]) });
      renderInvalid(formGroup);

      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      // same order wrapped and unwrapped: caller ids, then the error id, then the helper id
      expect(input.getAttribute('aria-describedby')).toBe(`${component.errorDomId()} ${component.helperDomId()}`);
      expect(fixture.nativeElement.querySelector(`[id="${component.helperDomId()}"]`)).toBeTruthy();
      expect(fixture.nativeElement.querySelector(`[id="${component.errorDomId()}"]`)).toBeTruthy();

      formGroup.get('username')!.setValue('valid value');
      fixture.detectChanges();
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
      expect(input.getAttribute('aria-describedby')).toBe(component.helperDomId());
      expect(fixture.nativeElement.querySelector(`[id="${component.helperDomId()}"]`)).toBeTruthy();
    });

    it('replaces the message when the failing validator changes while the field stays invalid', () => {
      const formGroup = new FormGroup({
        username: new FormControl('', [Validators.required, Validators.maxLength(3)]),
      });
      renderInvalid(formGroup);
      const first = fixture.nativeElement.querySelector('[role="alert"]').textContent.trim();
      expect(first).toContain('required');

      formGroup.get('username')!.setValue('too long');
      fixture.componentRef.setInput('label', 'Username again'); // marks the OnPush wrapper for check
      fixture.detectChanges();

      const alerts = fixture.nativeElement.querySelectorAll('[role="alert"]');
      expect(alerts).toHaveLength(1);
      expect(alerts[0].textContent.trim()).toContain('maxlength');
      expect(alerts[0].textContent.trim()).not.toBe(first);
    });

    it('shows required, then the password pattern, then required again as the value changes (BUG-11-12-2026-05)', () => {
      // Regression pin: two validators fail on their own values, so the rendered message must
      // follow the CURRENT value instead of the first message ever produced.
      const formGroup = new FormGroup({
        username: new FormControl('', [Validators.required, Validators.pattern(patternValidators['password'])]),
      });
      renderInvalid(formGroup);
      const alertText = (): string => fixture.nativeElement.querySelector('[role="alert"]').textContent.trim();
      // The status stays INVALID across these value changes, so no control event marks the
      // OnPush view: a label input change stands in for the input event that does it live.
      const refresh = (label: string): void => {
        fixture.componentRef.setInput('label', label);
        fixture.detectChanges();
      };

      expect(alertText()).toContain('required');
      expect(alertText()).not.toContain('pattern');

      formGroup.get('username')!.setValue('weak');
      refresh('Username typed');
      expect(alertText()).toContain('pattern');
      expect(alertText()).not.toContain('required');

      formGroup.get('username')!.setValue('');
      refresh('Username cleared');
      expect(alertText()).toContain('required');
      expect(alertText()).not.toContain('pattern');
    });

    it('no error no aria: attributes are absent once the control is valid (C12)', () => {
      const formGroup = new FormGroup({ username: new FormControl('', [Validators.required]) });
      renderInvalid(formGroup);
      expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();

      formGroup.get('username')!.setValue('valid value');
      component.getErrors();
      fixture.detectChanges();
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      expect(input.getAttribute('aria-invalid')).toBeNull();
      expect(input.getAttribute('aria-describedby')).toBeNull();
    });
  });

  describe('resolved visibility input', () => {
    it('hides the rendered field from visibility.hidden === true and leaves authored hidden untouched', () => {
      const authored = ['create'];
      fixture.componentRef.setInput('hidden', authored);
      fixture.componentRef.setInput('visibility', { hidden: true });
      fixture.detectChanges();

      expect(component.isHidden).toBe(true);
      expect(component.hidden()).toBe(authored);
      const fieldEl = fixture.nativeElement.querySelector('[data-testid="field"]') as HTMLElement;
      expect(fieldEl.classList.contains('dcf-hidden')).toBe(true);
      expect(fieldEl.hidden).toBe(true);
    });

    it('shows the rendered field when visibility.hidden is false regardless of authored hidden', () => {
      const authored = ['create'];
      fixture.componentRef.setInput('hidden', authored);
      fixture.componentRef.setInput('visibility', { hidden: false });
      fixture.detectChanges();

      expect(component.isHidden).toBe(false);
      expect(component.hidden()).toBe(authored);
      const fieldEl = fixture.nativeElement.querySelector('[data-testid="field"]') as HTMLElement;
      expect(fieldEl.classList.contains('dcf-hidden')).toBe(false);
    });

    it('defaults to visible when visibility is undefined and ignores plain boolean authored hidden', () => {
      fixture.componentRef.setInput('visibility', undefined);
      fixture.detectChanges();
      expect(component.isHidden).toBe(false);

      fixture.componentRef.setInput('hidden', true);
      fixture.detectChanges();
      expect(component.isHidden).toBe(false);
      expect(component.hidden()).toBe(true);
    });
  });

  describe('field-options registry contract', () => {
    /**
     * @description Builds a fake render session carrying the given globals.
     * @param {Record<string, unknown>} globals - Values exposed as the session's globals.
     * @return {IDcfRenderSession} The fake session.
     */
    function sessionWithGlobals(globals: Record<string, unknown>): IDcfRenderSession {
      return { injector: TestBed.inject(Injector), globals } as unknown as IDcfRenderSession;
    }

    /**
     * @description Configures the fixture as a select field with static fallback options.
     * @return {void}
     */
    function renderSelect(): void {
      fixture.componentRef.setInput('name', 'period');
      fixture.componentRef.setInput('type', 'select');
      fixture.componentRef.setInput('parentForm', new FormGroup({ period: new FormControl('') }));
      fixture.componentRef.setInput('options', [
        { text: 'Static A', value: 'a' },
        { text: 'Static B', value: 'b' },
      ]);
    }

    /**
     * @description Reads the option texts forwarded to the dispatched select component.
     * @return {string[]} The option labels the select currently holds.
     */
    function selectOptionTexts(fixtureRef: ComponentFixture<DcfCrudFieldComponent>): string[] {
      const select = fixtureRef.debugElement.query(By.directive(DcfSelectComponent)).componentInstance;
      return ((select.options() as InputOption[]) ?? []).map((option) => option.text);
    }

    it('keeps the static options when the registry has no entry for the field name', async () => {
      renderSelect();
      fixture.componentRef.setInput('session', sessionWithGlobals({ fieldOptionsRegistry: signal({}) }));
      fixture.detectChanges();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts(fixture)).toEqual(['', 'Static A', 'Static B']);
      });
    });

    it('falls back to the static options when no session publishes a registry', async () => {
      renderSelect();
      fixture.detectChanges();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts(fixture)).toEqual(['', 'Static A', 'Static B']);
      });
    });

    it('joins the registry received as a definition prop from a template-mounted crud-form', async () => {
      const registry = signal<Record<string, CrudFormFieldOptions>>({});
      renderSelect();
      fixture.componentRef.setInput('fieldOptionsRegistry', registry);
      fixture.detectChanges();
      await fixture.whenStable();

      registry.set({ period: [{ text: 'Prop A', value: 'a' }] });
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts(fixture)).toEqual(['', 'Prop A']);
      });

      registry.set({});
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts(fixture)).toEqual(['', 'Static A', 'Static B']);
      });
    });

    it('swaps in registry options written after render and renders them', async () => {
      const registry = signal<Record<string, CrudFormFieldOptions>>({});
      renderSelect();
      fixture.componentRef.setInput('session', sessionWithGlobals({ fieldOptionsRegistry: registry }));
      fixture.detectChanges();
      await fixture.whenStable();

      registry.set({
        period: [
          { text: 'Loaded A', value: 'a' },
          { text: 'Loaded B', value: 'b' },
        ],
      });
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts(fixture)).toEqual(['', 'Loaded A', 'Loaded B']);
      });

      (fixture.nativeElement.querySelector('ngx-decaf-select [role="combobox"]') as HTMLElement).click();
      fixture.detectChanges();
      const optionTexts = Array.from(
        fixture.nativeElement.querySelectorAll('ngx-decaf-select [role="option"]') as NodeListOf<HTMLElement>
      ).map((option) => option.textContent?.trim());
      expect(optionTexts).toContain('Loaded A');
      expect(optionTexts).toContain('Loaded B');
    });

    it('invokes an options resolver and re-invokes a new function reference written later', async () => {
      const registry = signal<Record<string, CrudFormFieldOptions>>({});
      renderSelect();
      fixture.componentRef.setInput('session', sessionWithGlobals({ fieldOptionsRegistry: registry }));
      fixture.detectChanges();
      await fixture.whenStable();

      registry.set({ period: () => Promise.resolve([{ text: 'Async A', value: 'a' }]) });
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts(fixture)).toEqual(['', 'Async A']);
      });

      registry.set({ period: () => Promise.resolve([{ text: 'Async B', value: 'b' }]) });
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts(fixture)).toEqual(['', 'Async B']);
      });
    });

    it('joins two fields sharing a name to the same registry entry', async () => {
      const registry = signal<Record<string, CrudFormFieldOptions>>({});
      const session = sessionWithGlobals({ fieldOptionsRegistry: registry });
      renderSelect();
      fixture.componentRef.setInput('session', session);

      const fixture2 = TestBed.createComponent(DcfCrudFieldComponent);
      fixture2.componentRef.setInput('name', 'period');
      fixture2.componentRef.setInput('type', 'select');
      fixture2.componentRef.setInput('parentForm', new FormGroup({ period: new FormControl('') }));
      fixture2.componentRef.setInput('options', [{ text: 'Static A', value: 'a' }]);
      fixture2.componentRef.setInput('session', session);

      fixture.detectChanges();
      fixture2.detectChanges();
      await fixture.whenStable();

      registry.set({ period: [{ text: 'Shared', value: 's' }] });
      await vi.waitFor(() => {
        fixture.detectChanges();
        fixture2.detectChanges();
        expect(selectOptionTexts(fixture)).toEqual(['', 'Shared']);
        expect(selectOptionTexts(fixture2)).toEqual(['', 'Shared']);
      });
    });
  });

  describe('model-declared options contract', () => {
    /**
     * @description Configures the fixture as a select field carrying the given `options` value,
     * with no session and no field-options registry (the engine-rendered field outside a crud-form).
     * @param {CrudFormFieldOptions} options - The declared options (array or resolver).
     * @return {void}
     */
    function renderDeclared(options: CrudFormFieldOptions): void {
      fixture.componentRef.setInput('name', 'period');
      fixture.componentRef.setInput('type', 'select');
      fixture.componentRef.setInput('parentForm', new FormGroup({ period: new FormControl('') }));
      fixture.componentRef.setInput('options', options);
    }

    /**
     * @description Reads the option texts forwarded to the dispatched select component.
     * @return {string[]} The option labels the select currently holds.
     */
    function selectOptionTexts(): string[] {
      const select = fixture.debugElement.query(By.directive(DcfSelectComponent)).componentInstance;
      return ((select.options() as InputOption[]) ?? []).map((option) => option.text);
    }

    /**
     * @description Builds a fake render session carrying the given globals.
     * @param {Record<string, unknown>} globals - Values exposed as the session's globals.
     * @return {IDcfRenderSession} The fake session.
     */
    function sessionWithGlobals(globals: Record<string, unknown>): IDcfRenderSession {
      return { injector: TestBed.inject(Injector), globals } as unknown as IDcfRenderSession;
    }

    it('resolves a declared async resolver without any session or registry and renders it', async () => {
      renderDeclared(() => Promise.resolve([{ text: 'Async A', value: 'a' }]));
      fixture.detectChanges();

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', 'Async A']);
      });

      (fixture.nativeElement.querySelector('ngx-decaf-select [role="combobox"]') as HTMLElement).click();
      fixture.detectChanges();
      const optionTexts = Array.from(
        fixture.nativeElement.querySelectorAll('ngx-decaf-select [role="option"]') as NodeListOf<HTMLElement>
      ).map((option) => option.textContent?.trim());
      expect(optionTexts).toContain('Async A');
    });

    it('keeps a declared static array working unchanged', async () => {
      renderDeclared([
        { text: 'Static A', value: 'a' },
        { text: 'Static B', value: 'b' },
      ]);
      fixture.detectChanges();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', 'Static A', 'Static B']);
      });
    });

    it('invokes the declared resolver once and re-invokes only for a NEW function reference', async () => {
      const first = vi.fn(() => Promise.resolve([{ text: 'First', value: '1' }]));
      renderDeclared(first);
      fixture.detectChanges();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', 'First']);
      });

      // writing the same reference again must not trigger a second invocation
      fixture.componentRef.setInput('options', first);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(first).toHaveBeenCalledTimes(1);

      const second = vi.fn(() => Promise.resolve([{ text: 'Second', value: '2' }]));
      fixture.componentRef.setInput('options', second);
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', 'Second']);
      });
      expect(second).toHaveBeenCalledTimes(1);
    });

    it('keeps the fallback and throws nothing when the declared resolver rejects', async () => {
      renderDeclared(() => Promise.reject(new Error('resolver failed')));
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(selectOptionTexts()).toEqual([]);
    });

    it('lets a registry entry override the declared resolver and falls back to it when the entry is removed', async () => {
      const registry = signal<Record<string, CrudFormFieldOptions>>({});
      renderDeclared(() => Promise.resolve([{ text: 'Declared A', value: 'a' }]));
      fixture.componentRef.setInput('session', sessionWithGlobals({ fieldOptionsRegistry: registry }));
      fixture.detectChanges();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', 'Declared A']);
      });

      registry.set({ period: [{ text: 'Registry A', value: 'r' }] });
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', 'Registry A']);
      });

      registry.set({});
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', 'Declared A']);
      });
    });

    it.each([
      ['radio', { type: 'radio' }, DcfRadioComponent],
      ['checkbox', { type: 'checkbox' }, DcfCheckboxComponent],
      ['multi-select', { type: 'select', multiple: true }, DcfMultiSelectComponent],
    ])('forwards resolved arrays, never the function, to the %s selector', async (_label, extra, selector) => {
      fixture.componentRef.setInput('name', 'period');
      fixture.componentRef.setInput('parentForm', new FormGroup({ period: new FormControl([]) }));
      fixture.componentRef.setInput('type', extra.type);
      if ('multiple' in extra) fixture.componentRef.setInput('multiple', extra.multiple);
      fixture.componentRef.setInput('options', () => Promise.resolve([{ text: 'Async A', value: 'a' }]));
      fixture.detectChanges();

      await vi.waitFor(() => {
        fixture.detectChanges();
        const child = fixture.debugElement.query(By.directive(selector)).componentInstance as {
          options: () => unknown;
        };
        expect(Array.isArray(child.options())).toBe(true);
        // the select types gain the leading empty option; filtering it keeps one assertion for all three
        expect((child.options() as InputOption[]).map((option) => option.text).filter((text) => text !== '')).toEqual([
          'Async A',
        ]);
      });
    });
  });

  describe('options parity (master getOptions)', () => {
    /**
     * @description Reads the option texts forwarded to the dispatched select component.
     * @return {string[]} The option labels the select currently holds.
     */
    function selectOptionTexts(): string[] {
      const select = fixture.debugElement.query(By.directive(DcfSelectComponent)).componentInstance;
      return ((select.options() as InputOption[]) ?? []).map((option) => option.text);
    }

    /**
     * @description Reads the option values forwarded to the dispatched select component.
     * @return {unknown[]} The option values the select currently holds.
     */
    function selectOptionValues(): unknown[] {
      const select = fixture.debugElement.query(By.directive(DcfSelectComponent)).componentInstance;
      return ((select.options() as InputOption[]) ?? []).map((option) => option.value);
    }

    /**
     * @description Configures the fixture as a select bound to a fresh form group.
     * @return {void}
     */
    function renderSelect(): void {
      fixture.componentRef.setInput('name', 'period');
      fixture.componentRef.setInput('type', 'select');
      fixture.componentRef.setInput('parentForm', new FormGroup({ period: new FormControl('') }));
    }

    /**
     * @description Wraps the fixture host in a `.dcf-grid-col` layout column for the string-hide
     * spec, restoring the original DOM shape afterwards.
     * @return {HTMLElement} The wrapping column element.
     */
    function wrapInGridCol(): HTMLElement {
      const host = fixture.nativeElement as HTMLElement;
      const wrapper = document.createElement('div');
      wrapper.className = 'dcf-grid-col';
      host.parentNode?.insertBefore(wrapper, host);
      wrapper.appendChild(host);
      return wrapper;
    }

    let previousFlavour: unknown;
    let ramBooted = false;
    let paritySeeded = false;

    beforeEach(() => {
      // mirrors the tests/TestEngine worker boot: register the ram-flavoured adapter and point
      // getDbAdapterFlavour()'s window fallback at it, WITHOUT TestBed providers (the outer
      // beforeEach has already instantiated this file's TestBed).
      if (!ramBooted) {
        try {
          RamAdapter.decoration();
          RamAdapter.setCurrent(RamFlavour);
        } catch {
          // already decorated by another suite on this worker
        }
        try {
          Adapter.get(RamFlavour);
        } catch {
          new RamAdapter({ user: 'user' });
        }
        ramBooted = true;
      }
      previousFlavour = getOnWindow(DB_ADAPTER_FLAVOUR_TOKEN);
      setOnWindow(DB_ADAPTER_FLAVOUR_TOKEN, RamFlavour);
    });

    afterEach(() => {
      setOnWindow(DB_ADAPTER_FLAVOUR_TOKEN, previousFlavour);
    });

    beforeEach(async () => {
      if (paritySeeded) return;
      const repository = getModelAndRepository(ParityOptionsModel.name)?.repository;
      if (repository) {
        await repository.create(new ParityOptionsModel({ id: 1, name: 'One' }));
        await repository.create(new ParityOptionsModel({ id: 2, name: 'Two' }));
      }
      paritySeeded = true;
    });

    it('passes a declared array through the pipeline and keeps the raw rows visible while it runs', async () => {
      renderSelect();
      fixture.componentRef.setInput('options', [
        { name: 'Alpha', id: 1 },
        { name: 'Beta', id: 2 },
      ]);
      fixture.componentRef.setInput('optionsMapper', { text: 'name', value: 'id' });
      fixture.detectChanges();

      // while the pipeline runs, the raw declared array stays visible (no regression)
      const child = fixture.debugElement.query(By.directive(DcfSelectComponent)).componentInstance;
      const raw = child.options() as InputOption[];
      expect(raw.length).toBe(2);
      expect(raw[0].text).toBeUndefined();

      // key-map mapper renders mapped text; the non-required select gains the leading empty option
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', 'Alpha', 'Beta']);
      });
      expect(selectOptionValues()).toEqual(['', 1, 2]);
    });

    it('resolves a SYNC resolver returning the array directly', async () => {
      renderSelect();
      fixture.componentRef.setInput('options', () => [{ text: 'Sync A', value: 'a' }]);
      fixture.detectChanges();

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', 'Sync A']);
      });
    });

    it('resolves a model-class result through its repository with the default {value: pk, text: pk} mapper, DSC order', async () => {
      renderSelect();
      // inline-arrow form: the resolver RESULT is a registered model class
      fixture.componentRef.setInput('options', () => ParityOptionsModel);
      fixture.detectChanges();

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', '2', '1']);
      });
      expect(selectOptionValues()).toEqual(['', 2, 1]);
    });

    it('applies a function optionsMapper to each resolved row', async () => {
      renderSelect();
      fixture.componentRef.setInput('options', [{ name: 'Alpha', id: 1 }]);
      fixture.componentRef.setInput('optionsMapper', (option: KeyValue) => ({
        text: option['name'],
        value: String(option['id']),
      }));
      fixture.detectChanges();

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', 'Alpha']);
      });
      expect(selectOptionValues()).toEqual(['', '1']);
    });

    it('derives the translation key from the label options context and keeps options-keyed texts as-is', async () => {
      const translate = TestBed.inject(TranslateService);
      // the label-derived key is lowercased by getLocaleContextByKey (master parity); the
      // options-containing text is translated as-is, case preserved
      translate.setTranslation('en', {
        'employee.occupation.options.software.engineer': 'Software engineer (translated)',
        'employee.occupation.options.Manager': 'Manager (translated)',
      });
      await firstValueFrom(translate.use('en'));

      renderSelect();
      fixture.componentRef.setInput('label', 'employee.occupation.label');
      fixture.componentRef.setInput('options', [
        { text: 'Software Engineer', value: 'se' },
        { text: 'employee.occupation.options.Manager', value: 'm' },
      ]);
      fixture.detectChanges();

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', 'Software engineer (translated)', 'Manager (translated)']);
      });
    });

    it('normalizes the disabled/checked/hidden flags on partially filled options', async () => {
      renderSelect();
      fixture.componentRef.setInput('options', [
        { text: 'Disabled one', value: 'd', disabled: true },
        { text: 'Plain one', value: 'p' },
      ]);
      fixture.detectChanges();

      await vi.waitFor(() => {
        fixture.detectChanges();
        const forwarded = fixture.debugElement.query(By.directive(DcfSelectComponent)).componentInstance.options() as
          | InputOption[]
          | undefined;
        const rows = (forwarded ?? []).filter((option) => option.text !== '');
        expect(rows.length).toBe(2);
        expect(rows[0].disabled).toBe(true);
        expect(rows[0].checked).toBe(false);
        expect(rows[0].hidden).toBe(false);
        expect(rows[1].disabled).toBe(false);
        expect(rows[1].checked).toBe(false);
        expect(rows[1].hidden).toBe(false);
      });
    });

    it('prepends the leading empty option on a non-required select', async () => {
      renderSelect();
      fixture.componentRef.setInput('options', () => Promise.resolve([{ text: 'Only A', value: 'a' }]));
      fixture.detectChanges();

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(selectOptionTexts()).toEqual(['', 'Only A']);
      });
      const options = fixture.debugElement
        .query(By.directive(DcfSelectComponent))
        .componentInstance.options() as InputOption[];
      expect(options[0].value).toBe('');
      expect(options[0].disabled).toBe(false);
    });

    it.each([
      [
        'startEmpty false with two options',
        false,
        [
          { text: 'Only A', value: 'a' },
          { text: 'Only B', value: 'b' },
        ],
      ],
      ['startEmpty default with one option', undefined, [{ text: 'Only A', value: 'a' }]],
    ])('skips the leading empty option for a required select with %s', async (_label, startEmpty, options) => {
      renderSelect();
      fixture.componentRef.setInput('required', true);
      if (startEmpty !== undefined) fixture.componentRef.setInput('startEmpty', startEmpty);
      fixture.componentRef.setInput('options', options);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(selectOptionTexts()).toEqual(options.map((option) => option.text));
    });

    it('clears the value to an empty string when a non-required select resolves no options', async () => {
      const control = new FormControl('seeded');
      fixture.componentRef.setInput('name', 'period');
      fixture.componentRef.setInput('type', 'select');
      fixture.componentRef.setInput('parentForm', new FormGroup({ period: control }));
      fixture.componentRef.setInput('options', () => Promise.resolve([]));
      fixture.detectChanges();

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(control.value).toBe('');
      });
    });

    it('hides the dcf-grid-col container for string options and re-shows it for an array source', async () => {
      renderSelect();
      const wrapper = wrapInGridCol();
      try {
        fixture.componentRef.setInput('options', 'configure-by-name');
        fixture.detectChanges();

        expect(wrapper.classList.contains('dcf-hidden')).toBe(true);
        expect(selectOptionTexts()).toEqual([]);

        fixture.componentRef.setInput('options', [{ text: 'Back A', value: 'a' }]);
        fixture.detectChanges();
        expect(wrapper.classList.contains('dcf-hidden')).toBe(false);
      } finally {
        wrapper.parentNode?.insertBefore(fixture.nativeElement, wrapper);
        wrapper.remove();
      }
    });
  });

  it('DcfCrudFieldComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});
