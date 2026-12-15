/**
 * @module app/pages/form-elements/form-elements.page.spec
 * @description Contract spec for the form-elements validation page.
 * @summary Proves all three model roots materialize: every crud-field-dispatchable element
 * wrapped, every element by its own direct tag, and the dynamic multiple fieldset whose row
 * input joins the form group after the first render — typed value stored, required error on an
 * empty submit.
 */
import type { DebugElement } from '@angular/core';
import { FormControl, FormGroup, NgControl } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';

// Dynamic registration: the engine materializes these by tag, so their modules must be
// evaluated (crud-field chains input, password, text-area, select, multi-select, checkbox,
// radio, file-input and file-upload through its template imports).
import '../../../lib/components/crud-form/crud-form.component';
import '../../../lib/components/crud-field/crud-field.component';
import '../../../lib/components/fieldset/fieldset.component';
import '../../../lib/components/form-elements/range/range.component';
import '../../../lib/components/form-elements/date-picker/date-picker.component';
import '../../../lib/components/form-elements/time-picker/time-picker.component';
import '../../../lib/components/form-elements/multi-input/multi-input.component';
import type { DcfInputFieldComponent } from '../../../lib/components/form-elements/input-field/input-field.component';
import { FormElementsPage } from './form-elements.page';

const LABELS = {
  formElementsPage: {
    title: 'Form elements',
    wrapped_title: 'Wrapped (ngx-decaf-crud-field)',
    unwrapped_title: 'Unwrapped (direct element tags)',
    dynamic_title: 'Dynamic (late-joined input)',
    dynamic_fieldset_title: 'Dynamic items',
    dynamic_item_label: 'Dynamic value',
    dynamic_item_placeholder: 'Type a value',
    dynamic_item_hint: 'Required. The row control joins the form group after the first render.',
    options: { red: 'Red', green: 'Green', blue: 'Blue' },
    text_label: 'Text',
    text_placeholder: 'Type at least 3 characters',
    text_hint: 'Required, at least 3 characters.',
    number_label: 'Number',
    number_placeholder: '0 to 10',
    number_hint: 'Required, between 0 and 10.',
    email_label: 'E-mail',
    email_placeholder: 'name@example.com',
    email_hint: 'Required, valid e-mail format.',
    password_label: 'Password',
    password_placeholder: 'Type your password',
    password_hint: 'Required secret.',
    textarea_label: 'Text area',
    textarea_placeholder: 'Type at least 5 characters',
    textarea_hint: 'Required, at least 5 characters.',
    select_label: 'Select',
    select_placeholder: 'Choose one option',
    select_hint: 'Required single choice.',
    multiSelect_label: 'Multi select',
    multiSelect_placeholder: 'Choose options',
    multiSelect_hint: 'Optional, zero or more choices.',
    checkbox_label: 'Checkbox',
    checkbox_hint: 'Required acceptance.',
    radio_label: 'Radio',
    radio_hint: 'Required single choice.',
    range_label: 'Range',
    range_hint: 'Optional slider from 0 to 100.',
    date_label: 'Date picker',
    date_placeholder: 'Pick a date',
    date_hint: 'Required date.',
    time_label: 'Time picker',
    time_placeholder: 'Pick a time',
    time_hint: 'Required time.',
    file_label: 'File input',
    file_hint: 'Optional single file.',
    files_label: 'File upload',
    files_hint: 'Optional, multiple files.',
    multiInput_label: 'Multi input',
    multiInput_placeholder: 'Type a value',
    multiInput_hint: 'Optional list of values, up to 5.',
  },
};

describe('FormElementsPage', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<FormElementsPage>>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [FormElementsPage, TranslateModule.forRoot()],
      providers: [provideRouter([]), provideNoopAnimations()],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', LABELS);
    translate.use('en');

    fixture = TestBed.createComponent(FormElementsPage);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  function section(testId: string): HTMLElement {
    const el = (fixture.nativeElement as HTMLElement).querySelector(`[data-testid="${testId}"]`);
    expect(el, testId).toBeDefined();
    return el as HTMLElement;
  }

  it('renders the page title and every section header translated', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();
      const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(text).toContain('Form elements');
      expect(text).toContain('Wrapped (ngx-decaf-crud-field)');
      expect(text).toContain('Unwrapped (direct element tags)');
      expect(text).toContain('Dynamic (late-joined input)');
      expect(text).toContain('Dynamic items');
    });
  });

  it('materializes every crud-field-dispatchable element in the wrapped section', async () => {
    const wrapped = section('form-elements-wrapped');
    await vi.waitFor(() => {
      fixture.detectChanges();
      const fields = wrapped.querySelectorAll('ngx-decaf-crud-field');
      expect(fields.length).toBe(11);
    });
    // The dispatched element sits below the crud-field wrapper, not directly under it.
    for (const tag of [
      'ngx-decaf-input',
      'ngx-decaf-password-field',
      'ngx-decaf-text-area',
      'ngx-decaf-select',
      'ngx-decaf-multi-select',
      'ngx-decaf-checkbox',
      'ngx-decaf-radio',
      'ngx-decaf-file-input',
      'ngx-decaf-file-upload',
    ]) {
      expect(wrapped.querySelectorAll(`ngx-decaf-crud-field ${tag}`).length, tag).toBeGreaterThanOrEqual(1);
    }
  });

  it('materializes every element by its own tag in the unwrapped section', async () => {
    const unwrapped = section('form-elements-unwrapped');
    const expected: Record<string, number> = {
      'ngx-decaf-input': 3,
      'ngx-decaf-password-field': 1,
      'ngx-decaf-text-area': 1,
      'ngx-decaf-select': 1,
      'ngx-decaf-multi-select': 1,
      'ngx-decaf-checkbox': 1,
      'ngx-decaf-radio': 1,
      'ngx-decaf-range': 1,
      'ngx-decaf-date-picker': 1,
      'ngx-decaf-time-picker': 1,
      'ngx-decaf-file-input': 1,
      'ngx-decaf-multi-input': 1,
    };
    await vi.waitFor(() => {
      fixture.detectChanges();
      for (const [tag, count] of Object.entries(expected)) {
        expect(unwrapped.querySelectorAll(tag).length, tag).toBe(count);
      }
    });
  });

  it('renders label and helper/hint text for the fields', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();
      const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(text).toContain('Text');
      expect(text).toContain('Required, at least 3 characters.');
      expect(text).toContain('Required, between 0 and 10.');
      expect(text).toContain('Optional list of values, up to 5.');
    });
  });

  it('renders one multiple fieldset with exactly one direct-tag input in the dynamic section', async () => {
    const dynamic = section('form-elements-dynamic');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(dynamic.querySelectorAll('ngx-decaf-fieldset').length).toBe(1);
      expect(dynamic.querySelectorAll('ngx-decaf-input').length).toBe(1);
      // required fieldset: the entry form opens on render (the row input's form area)
      expect(dynamic.querySelector('ngx-decaf-fieldset form, ngx-decaf-fieldset ngx-decaf-layout')).toBeTruthy();
    });
    // the proof only holds on the direct tag: the crud-field wrapper resolves its control once
    expect(dynamic.querySelectorAll('ngx-decaf-crud-field').length).toBe(0);
  });

  it('binds the late-joined row control and stores the typed value in the row form group', async () => {
    const dynamic = section('form-elements-dynamic');
    let inputDebug: DebugElement | undefined;
    await vi.waitFor(() => {
      fixture.detectChanges();
      inputDebug = fixture.debugElement.query(By.css('[data-testid="form-elements-dynamic"] ngx-decaf-input input'));
      expect(inputDebug).toBeTruthy();
    });

    const control = inputDebug!.injector.get(NgControl).control as FormControl;
    // the fallback internalControl has no parent: a parent group is the late-joined row control
    expect(control).toBeTruthy();
    expect(control.parent).toBeInstanceOf(FormGroup);

    const inputComponent = fixture.debugElement.query(By.css('[data-testid="form-elements-dynamic"] ngx-decaf-input'))
      .componentInstance as DcfInputFieldComponent;
    expect(inputComponent.formControl()).toBe(control);

    const native = inputDebug!.nativeElement as HTMLInputElement;
    native.value = 'Dynamic row';
    native.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(control.value).toBe('Dynamic row');
    expect((control.parent as FormGroup).value).toEqual(expect.objectContaining({ value: 'Dynamic row' }));
  });

  it('shows the required error on the dynamic row input after an empty submit', async () => {
    const dynamic = section('form-elements-dynamic');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(dynamic.querySelectorAll('ngx-decaf-input input').length).toBe(1);
    });

    const submitBtn = dynamic.querySelector('[data-testid="submit-btn"]') as HTMLElement;
    expect(submitBtn).toBeTruthy();
    submitBtn.click();

    await vi.waitFor(() => {
      fixture.detectChanges();
      const input = dynamic.querySelector('ngx-decaf-input input') as HTMLInputElement;
      expect(input.getAttribute('aria-invalid')).toBe('true');
      const describedBy = input.getAttribute('aria-describedby') ?? '';
      const errorId = describedBy.split(/\s+/).find((id) => id.endsWith('-error'));
      expect(errorId, describedBy).toBeTruthy();
      const errorEl = dynamic.querySelector(`[id="${errorId}"]`);
      expect(errorEl).toBeTruthy();
      expect(errorEl?.textContent ?? '').toContain('required');
    });
  });
});
