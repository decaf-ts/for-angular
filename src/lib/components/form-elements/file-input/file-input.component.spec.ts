import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { DcfFileInputComponent } from './file-input.component';
import { TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import axe from 'axe-core';
import libEn from '../../../i18n/data/en.json';
import { I18nParser } from '../../../i18n/Loader';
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
      imports: [
        DcfFileInputComponent,
        TranslateModule.forRoot({ parser: { provide: TranslateParser, useClass: I18nParser } }),
      ],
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

  it('announces required with aria-required and never adds the native required attribute', () => {
    const input = () => fixture.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input().hasAttribute('aria-required')).toBe(false);
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    expect(input().getAttribute('aria-required')).toBe('true');
    expect(input().hasAttribute('required')).toBe(false);
    fixture.componentRef.setInput('required', false);
    fixture.detectChanges();
    expect(input().hasAttribute('aria-required')).toBe(false);
  });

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

    expect(control.errors).toEqual({
      [InputComponentErrors.notAllowed]: 'component.file_upload.errors.not_allowed|txt',
    });
    expect(control.value).toBe('previous');
    expect(fixture.componentInstance.value()).toBeUndefined();
  });

  it('sets max_size when selected file exceeds maxFileSize in megabytes', async () => {
    const control = new FormControl('previous');
    setControl(control);
    // The model holds bytes once `ngOnInit` ran.
    fixture.componentRef.setInput('maxFileSize', 1024 * 1024);
    fixture.detectChanges();

    await fixture.componentInstance.handleChange(selectFile(file('large.png', 'image/png', 1024 * 1024 + 1)));

    expect(control.errors).toEqual({ [InputComponentErrors.maxSize]: 'component.file_upload.errors.max_size|1' });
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

  describe('form binding through a real FormGroup', () => {
    const dataUrl = 'data:image/png;base64,iVBORw0KGgo=';

    function mountBound(initial: unknown = undefined, inputs: Record<string, unknown> = {}) {
      const control = new FormControl<unknown>(initial);
      const group = new FormGroup({ upload: control });
      const bound = TestBed.createComponent(DcfFileInputComponent);
      bound.componentRef.setInput('name', 'upload');
      bound.componentRef.setInput('formControl', control);
      for (const [key, value] of Object.entries(inputs)) bound.componentRef.setInput(key, value);
      return { bound, control, group };
    }

    async function chooseNatively(bound: ComponentFixture<DcfFileInputComponent>, chosen: File) {
      const spy = vi.spyOn(bound.componentInstance, 'handleChange');
      const input = bound.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
      Object.defineProperty(input, 'files', { value: [chosen], configurable: true });
      input.dispatchEvent(new Event('change'));
      await new Promise((resolve) => setTimeout(resolve, 0));
      bound.detectChanges();
      return spy;
    }

    it('a chosen file sets the data URL, fires changeEvent once and throws nothing', async () => {
      const { bound, control } = mountBound();
      bound.detectChanges();
      const emitted: unknown[] = [];
      bound.componentInstance.changeEvent.subscribe((detail) => emitted.push(detail));

      const spy = await chooseNatively(bound, file('photo.png', 'image/png'));

      await expect(spy.mock.results[0].value).resolves.toBeUndefined();
      expect(control.value).toBe(`data:image/png;base64,${btoa('photo.png')}`);
      expect(emitted.length).toBe(1);
    });

    it('a value preset before the first render throws nothing', () => {
      const { bound } = mountBound(dataUrl);
      expect(() => bound.detectChanges()).not.toThrow();
    });

    it('a value set by code after the first render throws nothing', () => {
      const { bound, control } = mountBound();
      bound.detectChanges();
      expect(() => control.setValue(dataUrl)).not.toThrow();
      expect(() => bound.detectChanges()).not.toThrow();
    });

    it('a rejected file leaves the control value as it was', async () => {
      const { bound, control } = mountBound(undefined, { accept: 'image/*' });
      bound.detectChanges();
      control.setValue(null);

      await chooseNatively(bound, file('notes.txt', 'text/plain'));

      expect(control.value).toBeNull();
      expect(control.errors).toEqual({
        [InputComponentErrors.notAllowed]: 'component.file_upload.errors.not_allowed|txt',
      });
    });

    it('shows the error of a rejected first file at once, without waiting for blur', async () => {
      const { bound, control } = mountBound(undefined, { accept: 'image/*' });
      bound.detectChanges();

      await chooseNatively(bound, file('notes.txt', 'text/plain'));

      expect(control.dirty).toBe(true);
      expect(bound.componentInstance.error()).toBe(true);
      expect(bound.nativeElement.querySelector('ngx-decaf-field-error')).toBeTruthy();
    });

    it('blur marks the control touched and emits blurEvent', () => {
      const { bound, control } = mountBound();
      bound.detectChanges();
      const blurred: unknown[] = [];
      bound.componentInstance.blurEvent.subscribe((e) => blurred.push(e));

      (bound.nativeElement.querySelector('input[type="file"]') as HTMLInputElement).dispatchEvent(
        new FocusEvent('blur')
      );

      expect(control.touched).toBe(true);
      expect(blurred.length).toBe(1);
    });

    it('control.disable() and enable() reach the native input', () => {
      const { bound, control } = mountBound();
      bound.detectChanges();
      const input = () => bound.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;

      control.disable();
      bound.detectChanges();
      expect(input().disabled).toBe(true);

      control.enable();
      bound.detectChanges();
      expect(input().disabled).toBe(false);
    });
  });

  describe('one box at a time', () => {
    const png = 'data:image/png;base64,iVBORw0KGgo=';
    const pdf = 'data:application/pdf;base64,JVBERi0=';
    type Fx = ComponentFixture<DcfFileInputComponent>;

    beforeEach(() => {
      const translate = TestBed.inject(TranslateService);
      translate.setTranslation('en', libEn, true);
      translate.use('en');
    });

    function mount(inputs: Record<string, unknown> = {}, initial?: unknown, validators = false) {
      const control = new FormControl<unknown>(initial, validators ? { validators: Validators.required } : {});
      const group = new FormGroup({ upload: control });
      const f = TestBed.createComponent(DcfFileInputComponent);
      f.componentRef.setInput('name', 'upload');
      f.componentRef.setInput('formControl', control);
      for (const [key, value] of Object.entries(inputs)) f.componentRef.setInput(key, value);
      f.detectChanges();
      return { f, control, group };
    }

    function mountBare(inputs: Record<string, unknown> = {}) {
      const f = TestBed.createComponent(DcfFileInputComponent);
      f.componentRef.setInput('name', 'upload');
      for (const [key, value] of Object.entries(inputs)) f.componentRef.setInput(key, value);
      f.detectChanges();
      return f;
    }

    const settle = async (f: Fx) => {
      await new Promise((resolve) => setTimeout(resolve, 0));
      f.detectChanges();
      await new Promise((resolve) => setTimeout(resolve, 0));
      f.detectChanges();
    };
    const q = (f: Fx, selector: string) => f.nativeElement.querySelector(selector) as HTMLElement | null;
    const inputOf = (f: Fx) => q(f, 'input[type="file"]') as HTMLInputElement | null;
    const removeOf = (f: Fx) => q(f, '[data-file-input-remove] button') as HTMLButtonElement | null;
    const state = (f: Fx) => ({ input: !!inputOf(f), preview: !!q(f, '[data-file-input-preview]') });
    const ONLY_INPUT = { input: true, preview: false };
    const ONLY_PREVIEW = { input: false, preview: true };

    async function choose(f: Fx, chosen: File) {
      const input = inputOf(f)!;
      Object.defineProperty(input, 'files', { value: [chosen], configurable: true });
      input.dispatchEvent(new Event('change'));
      await settle(f);
    }

    async function remove(f: Fx) {
      removeOf(f)!.click();
      await settle(f);
    }

    describe('rejection message', () => {
      const text = (f: Fx) => q(f, 'ngx-decaf-field-error')?.textContent ?? '';
      const msg = (key: string, arg: string | number) =>
        (libEn.component.file_upload.errors as Record<string, string>)[key].replace('{0}', String(arg));

      it('shows the max_size text with the limit in MB, right after the choice', async () => {
        const { f } = mount({ maxFileSize: 2 });
        await choose(f, file('large.png', 'image/png', 2 * 1024 * 1024 + 1));
        expect(text(f)).toContain(msg('max_size', 2));
      });

      it('shows the not_allowed text with the extension after the last dot', async () => {
        const { f } = mount({ accept: 'image/*' });
        await choose(f, file('notes.v2.txt', 'text/plain'));
        expect(text(f)).toContain(msg('not_allowed', 'txt'));
      });

      it('uses the whole name as extension when there is no dot', async () => {
        const { f } = mount({ accept: 'image/*' });
        await choose(f, file('README', 'text/plain'));
        expect(text(f)).toContain(msg('not_allowed', 'README'));
      });

      it('clears the message when a valid file follows', async () => {
        const { f } = mount({ accept: 'image/*' });
        await choose(f, file('notes.txt', 'text/plain'));
        expect(text(f)).toContain(msg('not_allowed', 'txt'));
        await choose(f, file('photo.png', 'image/png'));
        expect(text(f)).not.toContain('not allowed');
      });
    });

    it('with a control: empty shows the input, a choice shows the preview, Remove brings the input back', async () => {
      const { f } = mount();
      expect(state(f)).toEqual(ONLY_INPUT);
      await choose(f, file('photo.png', 'image/png'));
      expect(state(f)).toEqual(ONLY_PREVIEW);
      await remove(f);
      expect(state(f)).toEqual(ONLY_INPUT);
    });

    it('without a control the same three states follow value()', async () => {
      const f = mountBare();
      expect(state(f)).toEqual(ONLY_INPUT);
      await choose(f, file('photo.png', 'image/png'));
      expect(state(f)).toEqual(ONLY_PREVIEW);
      await remove(f);
      expect(state(f)).toEqual(ONLY_INPUT);
    });

    it('follows a preset value, reset, null and a value set by code', () => {
      const { f, control } = mount({}, png);
      expect(state(f)).toEqual(ONLY_PREVIEW);
      control.reset();
      f.detectChanges();
      expect(state(f)).toEqual(ONLY_INPUT);
      control.setValue(png);
      f.detectChanges();
      expect(state(f)).toEqual(ONLY_PREVIEW);
      control.setValue(null);
      f.detectChanges();
      expect(state(f)).toEqual(ONLY_INPUT);
      control.setValue('');
      f.detectChanges();
      expect(state(f)).toEqual(ONLY_INPUT);
    });

    it('Remove sets the control to undefined, marks it dirty, emits once and shows the required error on the input box', async () => {
      const { f, control } = mount({}, png, true);
      const emitted: { value: unknown }[] = [];
      f.componentInstance.changeEvent.subscribe((detail) => emitted.push(detail as { value: unknown }));

      await remove(f);

      expect(control.value).toBeUndefined();
      expect(control.dirty).toBe(true);
      expect(emitted.length).toBe(1);
      expect(emitted[0].value).toBeUndefined();
      expect(state(f)).toEqual(ONLY_INPUT);
      expect(q(f, 'ngx-decaf-field-error')).toBeTruthy();
      expect(inputOf(f)!.getAttribute('aria-invalid')).toBe('true');
    });

    it('lets the same file be chosen again after Remove', async () => {
      const { f } = mount();
      const same = file('photo.png', 'image/png');
      await choose(f, same);
      await remove(f);
      expect(inputOf(f)!.value).toBe('');
      await choose(f, same);
      expect(state(f)).toEqual(ONLY_PREVIEW);
    });

    it('shows a thumbnail with an empty alt for an image data URL', () => {
      const { f } = mount({}, png);
      const img = q(f, '[data-file-input-preview] img') as HTMLImageElement;
      expect(img).toBeTruthy();
      expect(img.getAttribute('alt')).toBe('');
      expect(img.getAttribute('src')).toBe(png);
      expect(q(f, '[data-file-input-preview]')!.textContent).toContain('Selected file');
    });

    it('shows an icon and a name for a PDF, a plain image URL and valueType files', () => {
      const pdfBox = mount({}, pdf).f;
      expect(q(pdfBox, '[data-file-input-preview] img')).toBeNull();
      expect(q(pdfBox, '[data-file-input-preview] ngx-decaf-icon')).toBeTruthy();
      expect(q(pdfBox, '[data-file-input-preview]')!.textContent).toContain('Selected file');

      const url = mount({}, 'https://cdn.example.test/assets/logo.png?v=2').f;
      expect(q(url, '[data-file-input-preview] img')).toBeNull();
      expect(q(url, '[data-file-input-preview] ngx-decaf-icon')).toBeTruthy();
      expect(q(url, '[data-file-input-preview]')!.textContent).toContain('logo.png');

      const list = mount({ valueType: 'files' }, [file('report.docx', 'application/msword')]).f;
      expect(q(list, '[data-file-input-preview] img')).toBeNull();
      expect(q(list, '[data-file-input-preview]')!.textContent).toContain('report.docx');
    });

    it('keeps the preview with a disabled Remove when the field is disabled', () => {
      const { f } = mount({ disabled: true }, png);
      expect(state(f)).toEqual(ONLY_PREVIEW);
      expect(removeOf(f)!.disabled).toBe(true);
    });

    const READ_VIEWS = [{ operation: 'read' }, { operation: 'delete' }, { readonly: true }];
    const noRemove = (f: Fx) => {
      expect(removeOf(f)).toBeNull();
      expect(inputOf(f)).toBeNull();
    };

    it('keeps plain text for a path, a URL or a name and `-` for an empty value in READ, DELETE and readonly', () => {
      for (const inputs of READ_VIEWS) {
        for (const text of ['/files/a.pdf', 'https://x.test/a.pdf', 'contract.pdf']) {
          const f = mountBare({ ...inputs, value: text });
          expect(q(f, '[data-file-input-preview]')).toBeNull();
          expect(f.nativeElement.textContent).toContain(text);
          noRemove(f);
        }
        const empty = mountBare({ ...inputs });
        expect(q(empty, '[data-file-input-preview]')).toBeNull();
        expect(empty.nativeElement.textContent.trim()).toBe('-');
      }
    });

    it('shows the row with a thumbnail and a name, never the base64 text, for an image data URL in READ, DELETE and readonly', () => {
      for (const inputs of READ_VIEWS) {
        const f = mountBare({ ...inputs, value: png, label: 'Logo' });
        expect(q(f, '[data-file-input-preview] img')).toBeTruthy();
        expect(q(f, '[data-file-input-preview]')!.textContent).toContain(libEn.component.file_input.selected_file);
        expect(f.nativeElement.textContent).not.toContain('base64');
        expect(f.nativeElement.textContent).not.toContain(png);
        noRemove(f);
      }
    });

    it('shows the row with the icon and the selected file text for another data URL', () => {
      for (const inputs of READ_VIEWS) {
        const f = mountBare({ ...inputs, value: pdf });
        const row = q(f, '[data-file-input-preview]')!;
        expect(row.querySelector('img')).toBeNull();
        expect(row.querySelector('ngx-decaf-icon')).toBeTruthy();
        expect(row.textContent).toContain(libEn.component.file_input.selected_file);
        expect(f.nativeElement.textContent).not.toContain('base64');
        noRemove(f);
      }
    });

    it('shows the row with the file name for a FileList value', () => {
      const list = [new File(['x'], 'report.pdf', { type: 'application/pdf' })] as unknown as FileList;
      const f = mountBare({ operation: 'read', value: list });
      expect(q(f, '[data-file-input-preview]')!.textContent).toContain('report.pdf');
      noRemove(f);
    });

    it('reads the value from the control when one is bound', () => {
      const { f, control } = mount({ readonly: true }, png);
      expect(q(f, '[data-file-input-preview] img')).toBeTruthy();
      control.setValue('/files/a.pdf');
      f.detectChanges();
      expect(q(f, '[data-file-input-preview]')).toBeNull();
      expect(f.nativeElement.textContent).toContain('/files/a.pdf');
    });

    it('is not changed by selectionPreview or multiple', () => {
      for (const inputs of [{ selectionPreview: false }, { multiple: true }]) {
        const f = mountBare({ operation: 'read', value: png, ...inputs });
        expect(q(f, '[data-file-input-preview] img')).toBeTruthy();
        noRemove(f);
      }
    });

    it('moves no focus in the read view', () => {
      const before = document.activeElement;
      mountBare({ operation: 'read', value: png });
      expect(document.activeElement).toBe(before);
    });

    it('never points for or aria-describedby at a missing id in the read view', () => {
      for (const value of [png, '/files/a.pdf', undefined]) {
        const f = mountBare({ operation: 'read', value, label: 'Logo', hint: 'PNG only' });
        const root = f.nativeElement as HTMLElement;
        for (const el of Array.from(root.querySelectorAll('[for], [aria-describedby]'))) {
          const ids = [el.getAttribute('for'), ...(el.getAttribute('aria-describedby') ?? '').split(' ')].filter(
            Boolean
          );
          for (const id of ids) expect(root.querySelector(`[id="${id}"]`), `missing #${id}`).toBeTruthy();
        }
      }
    });

    it('carries the theme slots of the row in the read view and passes axe', async () => {
      const f = mountBare({ operation: 'read', value: png, label: 'Logo' });
      const row = q(f, '[data-file-input-preview]')!;
      for (const slot of [fileInputTheme.previewRow, fileInputTheme.previewThumb, fileInputTheme.previewName]) {
        const tokens = slot.split(' ').filter(Boolean);
        const all = [row, ...Array.from(row.querySelectorAll('*'))] as HTMLElement[];
        expect(
          all.some((el) => tokens.every((t) => el.classList.contains(t))),
          slot
        ).toBe(true);
      }
      expect(q(f, 'ngx-decaf-label')).toBeTruthy();
      const results = await axe.run(f.nativeElement as HTMLElement, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(results.violations.map((v) => v.id)).toEqual([]);
      const required = mount({ required: true, label: 'Logo' });
      const requiredResults = await axe.run(required.f.nativeElement as HTMLElement, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(requiredResults.violations.map((v) => v.id)).toEqual([]);
    });

    it('keeps the native input after a choice when multiple or selectionPreview is false', async () => {
      for (const inputs of [{ multiple: true }, { selectionPreview: false }]) {
        const { f } = mount(inputs);
        await choose(f, file('photo.png', 'image/png'));
        expect(state(f)).toEqual(ONLY_INPUT);
      }
    });

    it('never points for or aria-describedby at a missing id and keeps error and helper in both states', async () => {
      const { f, control } = mount({ label: 'Logo', hint: 'PNG only' }, undefined, true);
      control.markAsTouched();
      f.detectChanges();
      const check = () => {
        const root = f.nativeElement as HTMLElement;
        for (const el of Array.from(root.querySelectorAll('[for], [aria-describedby]'))) {
          const ids = [el.getAttribute('for'), ...(el.getAttribute('aria-describedby') ?? '').split(' ')].filter(
            Boolean
          );
          for (const id of ids) expect(root.querySelector(`[id="${id}"]`), `missing #${id}`).toBeTruthy();
        }
        expect(root.textContent).toContain('PNG only');
      };
      expect(q(f, 'ngx-decaf-field-error')).toBeTruthy();
      check();
      await choose(f, file('photo.png', 'image/png'));
      expect(state(f)).toEqual(ONLY_PREVIEW);
      expect(q(f, 'label')!.getAttribute('for')).toBeNull();
      expect(q(f, '[data-file-input-preview]')!.getAttribute('role')).toBe('group');
      check();
    });

    it('moves focus to Remove after a choice and to the input after Remove, never on a preset or a reset', async () => {
      const preset = mount({}, png);
      await settle(preset.f);
      expect(document.activeElement).not.toBe(removeOf(preset.f));
      preset.control.reset();
      await settle(preset.f);
      expect(document.activeElement).not.toBe(inputOf(preset.f));

      const { f } = mount();
      await choose(f, file('photo.png', 'image/png'));
      expect(document.activeElement).toBe(removeOf(f));
      await remove(f);
      expect(document.activeElement).toBe(inputOf(f));
    });

    it('has a polite live region before the first change and announces the choice and the removal', async () => {
      const { f } = mount();
      const live = q(f, '[role="status"]');
      expect(live).toBeTruthy();
      expect(live!.getAttribute('aria-live')).toBe('polite');
      await choose(f, file('photo.png', 'image/png'));
      expect(live!.textContent).toContain('File chosen: photo.png');
      await remove(f);
      expect(live!.textContent).toContain('File removed');
    });

    it('gives Remove an accessible name that starts with the translated label and adds the file name', async () => {
      const { f } = mount();
      await choose(f, file('photo.png', 'image/png'));
      expect(removeOf(f)!.getAttribute('aria-label')).toBe('Remove file photo.png');
    });

    it('renders every preview slot in the chosen state and accepts a theme override', async () => {
      const { f } = mount({}, png);
      for (const slot of [
        'previewRow',
        'previewThumb',
        'previewName',
        'previewRemove',
        'previewRemoveButton',
      ] as const) {
        const classes = (fileInputTheme as unknown as Record<string, string>)[slot];
        expect(classes, `slot ${slot} missing`).toBeTruthy();
        const tokens = classes.split(' ').filter(Boolean);
        const all = Array.from(f.nativeElement.querySelectorAll('*')) as HTMLElement[];
        expect(
          all.some((el) => tokens.every((t) => el.classList.contains(t))),
          `slot ${slot} not rendered`
        ).toBe(true);
      }
      expectThemeOverrideRendered(f);

      const pdfBox = mount({}, pdf).f;
      const iconTokens = (fileInputTheme as unknown as Record<string, string>)['previewIcon']
        .split(' ')
        .filter(Boolean);
      expect(
        (Array.from(pdfBox.nativeElement.querySelectorAll('*')) as HTMLElement[]).some((el) =>
          iconTokens.every((t) => el.classList.contains(t))
        )
      ).toBe(true);
    });

    it('passes axe in the empty and the chosen state', async () => {
      const run = async (f: Fx) => {
        const results = await axe.run(f.nativeElement as HTMLElement, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
          rules: { 'color-contrast': { enabled: false } },
        });
        expect(
          results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)
        ).toEqual([]);
      };
      const { f } = mount({ label: 'Logo' });
      await run(f);
      await choose(f, file('photo.png', 'image/png'));
      await run(f);
    });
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
