import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { DcfFileInputComponent } from './file-input.component';
import { TranslateModule } from '@ngx-translate/core';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import { InputComponentErrors } from '../../../shared/constants';
import { DcfFormFieldDirective } from '../../../directives/form-field/form-field.directive';
import { afterEach, vi } from 'vitest';
import { fileInputTheme } from './theme';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfFileInputComponent', () => {
  let fixture: ComponentFixture<DcfFileInputComponent>;

  beforeEach(async () => {
    vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (this: FileReader, blob: Blob) {
      const file = blob as File;
      Object.defineProperty(this, 'result', {
        value: `data:${file.type};base64,${btoa(file.name)}`,
        configurable: true,
      });
      queueMicrotask(() => this.onload?.(new ProgressEvent('load') as unknown as ProgressEvent<FileReader>));
    });
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfFileInputComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfFileInputComponent);
    fixture.componentRef.setInput('name', 'upload');
    fixture.detectChanges();
  });

  afterEach(() => vi.restoreAllMocks());

  function selectFile(selected: File | undefined): Event {
    const event = new Event('change');
    const files = selected ? [selected] : [];
    Object.defineProperty(event, 'target', {
      value: { files: selected ? (files as unknown as FileList) : null },
    });
    return event;
  }

  function setControl(control: FormControl): void {
    (fixture.componentInstance as unknown as DcfFormFieldDirective).formControl.set(control);
  }

  function file(name: string, type: string, size = 32): File {
    return new File([new Uint8Array(size)], name, { type });
  }

  it('creates', () => expect(fixture.componentInstance).toBeTruthy());

  it('renders ngx-decaf-label when label is provided', () => {
    fixture.componentRef.setInput('label', 'Upload Document');
    fixture.detectChanges();
    const labelEl = fixture.nativeElement.querySelector('ngx-decaf-label');
    expect(labelEl).toBeTruthy();
    expect(labelEl.textContent).toContain('Upload Document');
  });

  it('renders file input', () => {
    expect(fixture.nativeElement.querySelector('input[type="file"]')).toBeTruthy();
  });

  it('emits changeEvent on change event', () => {
    const emitted: unknown[] = [];
    fixture.componentInstance.changeEvent.subscribe((e) => emitted.push(e));
    const input = fixture.nativeElement.querySelector('input[type="file"]');
    input.dispatchEvent(new Event('change'));
    expect(emitted.length).toBe(1);
  });

  it('defaults to base64 and sets the control and value signal to the data URL', async () => {
    const control = new FormControl('previous');
    setControl(control);
    const selected = file('photo.png', 'image/png');

    expect(fixture.componentInstance.valueType()).toBe('base64');
    await fixture.componentInstance.handleChange(selectFile(selected));

    const dataUrl = `data:image/png;base64,${btoa('photo.png')}`;
    expect(control.value).toBe(dataUrl);
    expect(fixture.componentInstance.value()).toBe(dataUrl);
  });

  it('keeps the native FileList and exposes the file name when valueType is files', async () => {
    const control = new FormControl('previous');
    setControl(control);
    fixture.componentRef.setInput('valueType', 'files');
    fixture.detectChanges();
    const event = selectFile(file('photo.png', 'image/png'));

    await fixture.componentInstance.handleChange(event);

    expect(control.value).toBe((event.target as HTMLInputElement).files);
    expect(fixture.componentInstance.value()).toBe('photo.png');
  });

  it('rejects an accept mismatch without changing value or control value', async () => {
    const control = new FormControl('previous');
    setControl(control);
    fixture.componentRef.setInput('accept', 'image/*');
    fixture.detectChanges();

    await fixture.componentInstance.handleChange(selectFile(file('notes.txt', 'text/plain')));

    expect(control.errors).toEqual({ [InputComponentErrors.notAllowed]: true });
    expect(control.value).toBe('previous');
    expect(fixture.componentInstance.value()).toBeUndefined();
  });

  it('sets max_size when selected file exceeds maxFileSize in megabytes', async () => {
    const control = new FormControl('previous');
    setControl(control);
    fixture.componentRef.setInput('maxFileSize', 1);
    fixture.detectChanges();

    await fixture.componentInstance.handleChange(selectFile(file('large.png', 'image/png', 1024 * 1024 + 1)));

    expect(control.errors).toEqual({ [InputComponentErrors.maxSize]: true });
    expect(control.value).toBe('previous');
  });

  it('clears value and control and emits undefined when no file is selected', async () => {
    const control = new FormControl('previous');
    setControl(control);
    fixture.componentInstance.value.set('old value');
    const event = selectFile(undefined);
    const emissions: unknown[] = [];
    fixture.componentInstance.changeEvent.subscribe((detail) => emissions.push(detail));

    await fixture.componentInstance.handleChange(event);

    expect(fixture.componentInstance.value()).toBeUndefined();
    expect(control.value).toBeUndefined();
    expect(emissions).toEqual([{ value: undefined, event }]);
  });

  it('joins accept arrays and returns empty string when accept is unset', () => {
    fixture.componentRef.setInput('accept', ['image/png', 'image/jpeg']);
    expect(fixture.componentInstance.acceptAttribute).toBe('image/png,image/jpeg');
    fixture.componentRef.setInput('accept', undefined);
    expect(fixture.componentInstance.acceptAttribute).toBe('');
  });

  describe('fileInputTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the fixture subtree for an element whose class list contains all tokens
     * of the given class string, proving the slot renders token-complete through the DOM.
     * Empty tokens are skipped because the `input`/`inputDisabled` slots keep byte-for-byte
     * trailing spaces that `classList.contains` would reject.
     * @param {string} classes - The theme slot class string.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ').filter(Boolean);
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
      for (const token of classes.split(' ').filter(Boolean)) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders the readonly branch slots', () => {
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      expectSlotRendered(fileInputTheme.readonlyGroup);
      expectSlotRendered(fileInputTheme.readonlyText);
    });

    it('renders the editable branch slots: group wrapper, input wrapper, input base and enabled surface', () => {
      expectSlotRendered(fileInputTheme.group);
      expectSlotRendered(fileInputTheme.inputWrap);
      expectSlotRendered(fileInputTheme.input + fileInputTheme.inputDefault);
    });

    it('paints the reference surface per state and never carries a background in the base list', () => {
      expect(fileInputTheme.input).not.toContain('bg-transparent');
      expect(fileInputTheme.input).not.toContain('dark:bg-gray-900');
      const input = fixture.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
      expect(input.classList.contains('dark:bg-gray-900')).toBe(true);
      expect(input.classList.contains('bg-transparent')).toBe(true);

      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(input.classList.contains('bg-gray-100')).toBe(true);
      expect(input.classList.contains('dark:bg-gray-800')).toBe(true);
      expect(input.classList.contains('dark:bg-gray-900')).toBe(false);
    });

    it('keeps a single focus indicator on the file input: browser outline suppressed, strong border and ring width', () => {
      const input = fixture.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
      input.focus();
      fixture.detectChanges();
      expect(input.className).toContain('focus:outline-hidden');
      expect(input.className).toContain('focus:ring-3');
      expect(input.className).toContain('focus:border-primary-500');
      expect(input.className).toContain('dark:focus:border-primary-300');
    });

    it('renders the input disabled state classes', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expectSlotRendered(fileInputTheme.input + fileInputTheme.inputDisabled);
    });

    it('renders the hint slot', () => {
      fixture.componentRef.setInput('hint', 'PDF up to 1MB');
      fixture.detectChanges();
      expectSlotRendered(fileInputTheme.hint);
    });
  });

  it('standalone in error renders one shared field error, keeps the helper visible and describes both ids', () => {
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.componentRef.setInput('hint', 'Some hint');
    ctrl.markAsTouched();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const errors = root.querySelectorAll('ngx-decaf-field-error');
    expect(errors.length, 'exactly one own error element').toBe(1);
    expect(root.querySelector(`[id="${fixture.componentInstance.errorDomId()}"]`)).toBeTruthy();
    // real validation message: never a fallback to the helper text
    expect(errors[0].textContent).toContain('required');
    expect(root.textContent).toContain('Some hint');
    expect(root.querySelector(`[id="${fixture.componentInstance.helperDomId()}"]`)).toBeTruthy();
    const input = root.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(
      `${fixture.componentInstance.errorDomId()} ${fixture.componentInstance.helperDomId()}`
    );
  });

  it('inside a crud-field host renders no own error and still points at the shared error id', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: DCF_CRUD_FIELD_HOST, useValue: { inputId: () => 'upload-host' } }],
      imports: [DcfFileInputComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfFileInputComponent);
    fixture.componentRef.setInput('name', 'upload');
    fixture.componentRef.setInput('hint', 'Some hint');
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    const input = fixture.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.getAttribute('aria-describedby')).toContain('upload-host-error');
  });

  it('without an error shows the hint and renders no error element', () => {
    fixture.componentRef.setInput('hint', 'PDF up to 1MB');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('PDF up to 1MB');
  });

  it('DcfFileInputComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});
