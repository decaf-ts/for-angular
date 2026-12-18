/**
 * @module lib/components/file-upload/file-upload.component.spec
 * @description Proof-backed unit tests for DcfFileUploadComponent (checks C1-C17).
 * @summary Covers selection validation, accept patterns, append/replace/sort semantics,
 * directory mode, serialization per `valueType` and the value round-trip (C1-C8), the
 * preview paths through the modal contract (C9-C11), drag-and-drop, removal and read-mode
 * renders (C12-C15), the `@Dynamic()` registry plus public-apis export (C16) and an
 * in-suite mount/unmount smoke for the end-of-task validation slice (C17 — the chain itself
 * is executed and recorded per command in the builder's report; `npm run docs` is excluded
 * per orchestrator directive). Every test title carries its check id from
 * `workdocs/ai/specs/features/phase-3/file-upload/checks.md`; `review-N:` titles carry the
 * matching finding from the 2026-09-22 code review.
 *
 * C9-C10 drive the REAL `presentNgxLightBoxModal`/`presentNgxInlineModal` helpers end to end
 * (the modal feature is landed). The Angular vitest builder forbids module mocking, so the
 * overlay boundary is spied instead (fieldset precedent): `IonModal.prototype.present`
 * resolves immediately and `NgxRenderingEngine.createComponent` is spied only to read the
 * props the real helper handed the engine — the helpers, the engine creation and the modal
 * component all stay real.
 *
 * Files are real `File` objects built from in-memory `Uint8Array` blobs (no disk I/O);
 * `FileReader.readAsDataURL` is stubbed at the prototype to resolve deterministic data URLs
 * so proofs do not depend on jsdom blob encoding.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { FormControl } from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { IonModal, provideIonicAngular } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import libEn from '../../i18n/data/en.json';
import * as api from '../../public-apis';
import { InputComponentErrors } from '../../shared/constants';
import type { KeyValue } from '../../shared/types';
import { DcfFileUploadComponent } from './file-upload.component';
import { fileUploadTheme } from './theme';

/**
 * @description The `component.file_upload` section of the bundled en catalog.
 * @return {KeyValue} The catalog section.
 */
function catalogFileUpload(): KeyValue {
  return (libEn['component'] as KeyValue)['file_upload'] as KeyValue;
}

/**
 * @description Resolves a dotted key against the bundled en catalog.
 * @summary Interpolates positional `{0}`-style placeholders like ngx-translate's parser,
 * falling back to the key itself when missing.
 * @param {string} key - Dotted catalog key.
 * @param {KeyValue} [params] - Interpolation parameters.
 * @return {string} The resolved value or the key.
 */
function resolveTranslation(key: string, params?: KeyValue): string {
  const resolved = key
    .split('.')
    .reduce<unknown>((acc, part) => (acc && typeof acc === 'object' ? (acc as KeyValue)[part] : undefined), libEn);
  const text = typeof resolved === 'string' ? resolved : key;
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match: string, name: string) =>
    params[name] !== undefined ? String(params[name]) : match
  );
}

/**
 * @description Builds the synchronous TranslateService mock used by the file-upload TestBed.
 * @summary `instant` and `get` return observables: `NgxTranslateService.translate` wraps
 * `instant` with `firstValueFrom`, and the `translate` pipe subscribes to `get`.
 * @return {TranslateService} Mocked service.
 */
function createTranslateServiceMock(): TranslateService {
  const resolve = (key: string | string[], params?: KeyValue): string =>
    Array.isArray(key) ? key.map((k) => resolveTranslation(k, params)).join(',') : resolveTranslation(key, params);
  return {
    onTranslationChange: new Subject(),
    onLangChange: new Subject(),
    onFallbackLangChange: new Subject(),
    getCurrentLang: (): string => 'en',
    getFallbackLang: (): string => 'en',
    instant: (key: string | string[], params?: KeyValue) => of(resolve(key, params)),
    get: (key: string | string[], params?: KeyValue) => of(resolve(key, params)),
  } as unknown as TranslateService;
}

/**
 * @description Builds a real in-memory `File` with the given metadata and byte size.
 * @param {string} name - File name (drives the deterministic data-URL payload).
 * @param {string} type - MIME type.
 * @param {number} size - Content size in bytes.
 * @return {File} The stub file.
 */
function file(name: string, type: string, size: number): File {
  return new File([new Uint8Array(size)], name, { type });
}

/**
 * @description The deterministic data URL the FileReader stub resolves for a file.
 * @param {string} name - File name encoded as the base64 payload.
 * @param {string} type - MIME type embedded in the URL.
 * @return {string} The data URL.
 */
function dataUrlFor(name: string, type: string): string {
  return `data:${type};base64,${btoa(name)}`;
}

/**
 * @description Per-test overrides mapping a file name to a (possibly invalid) data URL.
 * @summary Cleared after every test; used by C11 to make the reader yield an invalid URL.
 * @type {Map<string, string>}
 */
const dataUrlOverrides = new Map<string, string>();

/**
 * @description A file the reader cannot turn into a valid data URL.
 * @return {File} The broken file.
 */
function brokenFile(): File {
  return file('broken.png', 'image/png', 16);
}

describe('DcfFileUploadComponent (file-upload checks)', () => {
  let fixture: ComponentFixture<DcfFileUploadComponent>;
  let component: DcfFileUploadComponent;

  /**
   * @description Spies the overlay boundary so the real modal helpers settle in jsdom.
   * @summary `present` resolves immediately; `NgxRenderingEngine.createComponent` is spied
   * only to expose the props the helper handed the engine.
   * @return {{ present: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn> }} The boundary spies.
   */
  function spyModalBoundary() {
    const present = vi
      .spyOn(IonModal.prototype as unknown as { present: () => Promise<boolean> }, 'present')
      .mockResolvedValue(true);
    const create = vi.spyOn(NgxRenderingEngine, 'createComponent');
    return { present, create };
  }

  /**
   * @description Reads the inputs bag of the last engine `createComponent` call.
   * @param {ReturnType<typeof vi.fn>} create - The engine creation spy.
   * @return {KeyValue} The inputs the modal helper passed to the engine (flat bag).
   */
  function createdModalProps(create: ReturnType<typeof vi.fn>): KeyValue {
    const call = create.mock.calls[create.mock.calls.length - 1];
    return ((call?.[1] as KeyValue | undefined) ?? {}) as KeyValue;
  }

  beforeEach(async () => {
    TestBed.resetTestingModule();
    // Deterministic FileReader: resolves a data URL derived from the file's name/type (with
    // per-test overrides) on the next microtask, without depending on jsdom blob encoding.
    vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (this: FileReader, blob: Blob) {
      const f = blob as File;
      const override = dataUrlOverrides.get(f?.name ?? '');
      const result = override ?? `data:${f?.type || 'application/octet-stream'};base64,${btoa(f?.name || 'blob')}`;
      Object.defineProperty(this, 'result', { value: result, configurable: true });
      queueMicrotask(() => this.onload?.(new ProgressEvent('load') as unknown as ProgressEvent<FileReader>));
    });
    await TestBed.configureTestingModule({
      imports: [DcfFileUploadComponent],
      providers: [
        ...provideTestEngine(),
        // The app runs zone-based change detection (app.config) and the committed plain-field
        // state (plan door 1) relies on the full-view refresh that provides; the TestBed
        // defaults to zoneless, which only refreshes signal-dirtied views.
        provideZoneChangeDetection({ eventCoalescing: true }),
        // The embedded ion-list/ion-item/ion-img primitives resolve Ionic's asset paths at
        // custom-element setup; without the Ionic bootstrap (as in app.config) the jsdom
        // loader throws mid-change-detection and aborts rendering.
        provideIonicAngular(),
        provideRouter([]),
        { provide: TranslateService, useValue: createTranslateServiceMock() },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    dataUrlOverrides.clear();
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  /**
   * @description Creates the file-upload fixture with the given inputs and settled initialization.
   * @summary Inputs are applied before `ngOnInit` runs so directory forcing, the MB -> bytes
   * conversion and the value restore see the final configuration; the awaited promise settles
   * after `initialize` (hence `parseValue(true)`) completed and the first change detection
   * rendered the view.
   * @param {KeyValue} [inputs] - Inputs applied through `setInput`.
   * @return {Promise<ComponentFixture<DcfFileUploadComponent>>} The created fixture.
   */
  async function createFileUpload(inputs: KeyValue = {}): Promise<ComponentFixture<DcfFileUploadComponent>> {
    fixture = TestBed.createComponent(DcfFileUploadComponent);
    component = fixture.componentInstance;
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    await component.ngOnInit();
    fixture.detectChanges();
    return fixture;
  }

  /**
   * @description Casts the component instance to a loose record for private-member access.
   * @param {DcfFileUploadComponent} instance - The component instance.
   * @return {KeyValue} The loose view of the instance.
   */
  function asInstance(instance: DcfFileUploadComponent): KeyValue {
    return instance as unknown as KeyValue;
  }

  /**
   * @description Resolves the hidden file input element.
   * @summary Queried by tag (the template's only `input`): jsdom resolves `#id` selectors
   * through the document-level id cache, so a second live fixture's duplicate
   * `#dcf-file-input` would make the subtree query miss.
   * @return {HTMLInputElement} The hidden file input element.
   */
  function inputElement(): HTMLInputElement {
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement | null;
    if (!input) throw new Error('the hidden file input is not rendered');
    return input;
  }

  /**
   * @description Dispatches a `change` event carrying the given files and settles the handler.
   * @summary Stubs the input's `files` (jsdom exposes no FileList constructor) and lets the
   * template-bound listener run the real `handleSelection`.
   * @param {File[]} files - The selection the input reports.
   * @return {Promise<void>} Resolves after the async selection chain settled.
   */
  async function selectFiles(files: File[]): Promise<void> {
    const input = inputElement();
    Object.defineProperty(input, 'files', { value: files, configurable: true });
    input.dispatchEvent(new Event('change'));
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
  }

  /**
   * @description Collects the names of the current file list in order.
   * @return {string[]} The entry names.
   */
  function fileNames(): string[] {
    return (component.files as File[] | KeyValue[]).map((entry) => String((entry as KeyValue)['name']));
  }

  it('C1: a change event with an accepted image and an oversized file keeps only the accepted one, records the rejection, resets the input and emits changeEvent once', async () => {
    const control = new FormControl();
    await createFileUpload({ formControl: control });
    const emissions: KeyValue[] = [];
    component.changeEvent.subscribe((event) => emissions.push(event as KeyValue));

    const accepted = file('photo.png', 'image/png', 1024);
    const oversized = file('big.png', 'image/png', 2 * 1024 * 1024);
    await selectFiles([accepted, oversized]);

    expect(fileNames()).toEqual(['photo.png']);
    expect(component.errors).toEqual([{ name: 'big.png', error: 'max_size', size: 2 * 1024 * 1024 }]);
    expect(inputElement().value).toBe('');
    expect(emissions.length).toBe(1);
    expect(emissions[0]?.['name']).toBe(ComponentEventNames.Change);
    expect(emissions[0]?.['component']).toBe('FileUploadComponent');
    expect(emissions[0]?.['value']).toBe(component.value());
  });

  it('C2: a file matching none of the accept entries is rejected as not_allowed; the star, mime-wildcard, exact-mime and extension forms all pass', async () => {
    // default accept ['image/*'] rejects text/plain
    await createFileUpload({ formControl: new FormControl() });
    await selectFiles([file('doc.txt', 'text/plain', 10)]);
    expect(component.errors.map((error) => error.error)).toEqual([InputComponentErrors.notAllowed]);
    expect(component.files.length).toBe(0);

    // '*' accepts anything
    await createFileUpload({ accept: '*', formControl: new FormControl() });
    await selectFiles([file('doc.txt', 'text/plain', 10)]);
    expect(component.errors.length).toBe(0);
    expect(fileNames()).toEqual(['doc.txt']);

    // 'image/*' prefix match
    await createFileUpload({ accept: 'image/*', formControl: new FormControl() });
    await selectFiles([file('ok.png', 'image/png', 10), file('no.txt', 'text/plain', 10)]);
    expect(component.errors.map((error) => error.error)).toEqual([InputComponentErrors.notAllowed]);
    expect(fileNames()).toEqual(['ok.png']);

    // exact mime
    await createFileUpload({ accept: 'image/png', formControl: new FormControl() });
    await selectFiles([file('ok.png', 'image/png', 10), file('no.jpg', 'image/jpeg', 10)]);
    expect(component.errors.map((error) => error.error)).toEqual([InputComponentErrors.notAllowed]);
    expect(fileNames()).toEqual(['ok.png']);

    // extension form
    await createFileUpload({ accept: '.png', formControl: new FormControl() });
    await selectFiles([file('ok.png', '', 10), file('no.jpg', 'image/jpeg', 10)]);
    expect(component.errors.map((error) => error.error)).toEqual([InputComponentErrors.notAllowed]);
    expect(fileNames()).toEqual(['ok.png']);

    // a name merely containing the extension text is NOT an extension match (review fix 12)
    await selectFiles([file('notpng', '', 10)]);
    expect(component.errors.map((error) => error.error)).toEqual([InputComponentErrors.notAllowed]);
    expect(fileNames()).toEqual([]);
  });

  it('C3: with multiple a second selection appends, with a single selection it replaces, and the kept list sorts image files after non-images', async () => {
    // append under multiple
    await createFileUpload({ formControl: new FormControl(), multiple: true });
    await selectFiles([file('one.png', 'image/png', 10)]);
    await selectFiles([file('two.png', 'image/png', 10)]);
    expect(fileNames()).toEqual(['one.png', 'two.png']);

    // replace under single selection
    await createFileUpload({ formControl: new FormControl() });
    await selectFiles([file('one.png', 'image/png', 10)]);
    await selectFiles([file('two.png', 'image/png', 10)]);
    expect(fileNames()).toEqual(['two.png']);

    // images sort last (stable within their group); '*' so the text file is accepted
    await createFileUpload({ formControl: new FormControl(), multiple: true, accept: '*' });
    await selectFiles([
      file('z-image.png', 'image/png', 10),
      file('a-doc.txt', 'text/plain', 10),
      file('m-image.png', 'image/png', 10),
    ]);
    expect(fileNames()).toEqual(['a-doc.txt', 'z-image.png', 'm-image.png']);
  });

  it('C4: enableDirectoryMode forces multiple on and renders the hidden input with the webkitdirectory attribute', async () => {
    await createFileUpload({ formControl: new FormControl(), enableDirectoryMode: true });
    expect(component.multiple()).toBe(true);
    expect(inputElement().hasAttribute('webkitdirectory')).toBe(true);

    await createFileUpload({ formControl: new FormControl() });
    expect(component.multiple()).toBe(false);
    expect(inputElement().hasAttribute('webkitdirectory')).toBe(false);
  });

  it('C4b: the select button and the add-more link click the hidden file input whatever its generated id', async () => {
    await createFileUpload({ formControl: new FormControl(), multiple: true, name: 'avatar' });
    const input = inputElement();
    expect(input.id).toMatch(/-file-input$/);
    expect(input.id).not.toBe('dcf-file-input');
    const inputClick = vi.spyOn(input, 'click');

    // select button (empty state)
    const selectButton = fixture.nativeElement.querySelector(
      `ngx-decaf-button.${fileUploadTheme.selectButton} button`
    ) as HTMLButtonElement;
    expect(selectButton).toBeTruthy();
    selectButton.click();
    expect(inputClick).toHaveBeenCalledTimes(1);

    // add-more link (files present, multiple)
    await selectFiles([file('photo.png', 'image/png', 1024)]);
    const addMore = fixture.nativeElement.querySelector(
      `button.${fileUploadTheme.addMoreLink.split(' ')[0]}`
    ) as HTMLButtonElement;
    expect(addMore).toBeTruthy();
    addMore.click();
    expect(inputClick).toHaveBeenCalledTimes(2);
  });

  it('exposes the drop area as a named group and announces errors without duplicate activation', async () => {
    await createFileUpload({ formControl: new FormControl() });
    const area = fixture.nativeElement.querySelector('.dcf-drop-area') as HTMLElement;
    expect(area.getAttribute('role')).toBe('group');
    expect(area.getAttribute('aria-label')).toBe(resolveTranslation('component.file_upload.drop_area_label'));
    expect(area.hasAttribute('tabindex')).toBe(false);
    expect(area.querySelectorAll('ngx-decaf-button button').length).toBe(1);
    expect(area.querySelector('[role="alert"]')).toBeTruthy();
    const click = vi.spyOn(inputElement(), 'click');
    area.click();
    area.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    area.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(click).not.toHaveBeenCalled();
  });

  it('C4c: handleClickToSelect is a no-op while the view has no root element', async () => {
    await createFileUpload({ formControl: new FormControl() });
    const inputClick = vi.spyOn(inputElement(), 'click');
    vi.spyOn(component, 'viewComponent').mockReturnValue(undefined);
    await expect(component.handleClickToSelect()).resolves.toBeUndefined();
    expect(inputClick).not.toHaveBeenCalled();
  });

  it('C5: after valid files land the form value is the serialized JSON and previewFile carries the first image data URL', async () => {
    const control = new FormControl();
    await createFileUpload({ formControl: control, multiple: true });
    await selectFiles([file('first.png', 'image/png', 10), file('second.png', 'image/png', 10)]);

    const expected = JSON.stringify([dataUrlFor('first.png', 'image/png'), dataUrlFor('second.png', 'image/png')]);
    expect(component.value()).toBe(expected);
    expect(control.value).toBe(expected);
    expect(component.previewFile).toBe(dataUrlFor('first.png', 'image/png'));
  });

  it('C6: valueType base64 serializes to a JSON array of one data URL; valueType files serializes to name/size/type/source records', async () => {
    await createFileUpload({ formControl: new FormControl() });
    await selectFiles([file('one.png', 'image/png', 128)]);
    expect(component.value()).toBe(JSON.stringify([dataUrlFor('one.png', 'image/png')]));

    await createFileUpload({ formControl: new FormControl(), valueType: 'files' });
    await selectFiles([file('one.png', 'image/png', 128)]);
    const parsed = JSON.parse(component.value() as string) as KeyValue[];
    expect(parsed).toEqual([
      {
        name: 'one.png',
        size: 128,
        type: 'image/png',
        source: dataUrlFor('one.png', 'image/png'),
      },
    ]);
  });

  it('C7: initializing with a serialized base64 value restores files (name from the mime) and the preview; a non-JSON value logs and degrades empty without throwing', async () => {
    const url = dataUrlFor('avatar.png', 'image/png');
    await createFileUpload({ formControl: new FormControl(), value: JSON.stringify([url]) });
    expect(component.files).toEqual([{ name: 'file', type: 'image/png', source: url }]);
    expect(component.previewFile).toBe(url);

    // non-JSON value: build the fixture manually so the logger is spied before ngOnInit
    fixture = TestBed.createComponent(DcfFileUploadComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('formControl', new FormControl());
    fixture.componentRef.setInput('value', 'definitely-not-json{{{');
    const errorLogger = vi.fn();
    const logger = asInstance(component)['log'] as { for: (...args: unknown[]) => unknown };
    vi.spyOn(logger, 'for').mockReturnValue({ error: errorLogger } as never);
    await component.ngOnInit();
    fixture.detectChanges();

    expect(component.files).toEqual([]);
    expect(component.previewFile).toBeUndefined();
    expect(errorLogger.mock.calls.length).toBeGreaterThan(0);
    expect(String(errorLogger.mock.calls[0]?.[0])).toContain('Error parsing file list');

    // raw base64 without the `data:` form is not a restorable source, and '' is not
    // base64 at all (review fix 13)
    await createFileUpload({ formControl: new FormControl(), value: JSON.stringify([btoa('raw-payload')]) });
    expect(component.files).toEqual([]);
    expect(component.isBase64String('')).toBe(false);
  });

  it('C8: handleClear empties files, previewFile and errors and sets the form control to null', async () => {
    const control = new FormControl();
    await createFileUpload({ formControl: control });
    await selectFiles([file('photo.png', 'image/png', 10), file('big.png', 'image/png', 2 * 1024 * 1024)]);
    expect(component.files.length).toBe(1);
    expect(component.errors.length).toBe(1);
    expect(component.previewFile).toBeTruthy();

    const emissions: KeyValue[] = [];
    component.changeEvent.subscribe((event) => emissions.push(event as KeyValue));
    component.handleClear();
    fixture.detectChanges();

    expect(component.files).toEqual([]);
    expect(component.previewFile).toBeUndefined();
    expect(component.errors).toEqual([]);
    expect(control.value).toBeNull();
    // the clear emits the standard event with the nulled value (review fix 6)
    expect(emissions.length).toBe(1);
    expect(emissions[0]?.['value']).toBeNull();
  });

  it('C8b: clicking the "Clear all" button clears the field WITHOUT opening the file picker — the click never reaches the drop area (regression)', async () => {
    const control = new FormControl();
    await createFileUpload({ formControl: control, multiple: true });
    await selectFiles([file('photo.png', 'image/png', 10)]);
    expect(component.files.length).toBe(1);

    const inputClick = vi.spyOn(inputElement(), 'click');
    const selectSpy = vi.spyOn(component, 'handleClickToSelect');
    // the clearAllLink slot holds several space-separated tokens; split them so the
    // selector keeps one element (a raw join would become a descendant combinator)
    const clearSelector = ['ngx-decaf-button', ...fileUploadTheme.clearAllLink.split(/\s+/).filter(Boolean)].join('.');
    const clearHost = fixture.nativeElement.querySelector(clearSelector) as HTMLElement;
    expect(clearHost).toBeTruthy();

    // a real bubbling click dispatched from the inner native button, like a user click
    const innerButton = clearHost.querySelector('button') as HTMLButtonElement;
    expect(innerButton).toBeTruthy();
    const clickEvent = new MouseEvent('click', { bubbles: true });
    const stopSpy = vi.spyOn(clickEvent, 'stopPropagation');
    innerButton.dispatchEvent(clickEvent);
    fixture.detectChanges();

    // the button host's own handler stops propagation before the drop area sees the click
    expect(stopSpy).toHaveBeenCalled();
    // no file-picker: neither the hidden input nor handleClickToSelect ran
    expect(inputClick).not.toHaveBeenCalled();
    expect(selectSpy).not.toHaveBeenCalled();
    // the clear itself still happened
    expect(component.files).toEqual([]);
    expect(component.previewFile).toBeUndefined();
    expect(component.errors).toEqual([]);
    expect(control.value).toBeNull();
  });

  it('C9: previewing an image (File or data URL) opens presentNgxLightBoxModal with the img content and the dcf-file-preview class', async () => {
    await createFileUpload({});
    const { present, create } = spyModalBoundary();

    const url = dataUrlFor('photo.png', 'image/png');
    await component.preview(url);
    expect(present).toHaveBeenCalledTimes(1);
    const props = createdModalProps(create);
    expect(props['inlineContent']).toBe(`<img src="${url}" style="max-width: 100%; height: auto;" />`);
    expect(props['className']).toBe('dcf-file-preview');
    expect(props['lightBox']).toBe(true);

    // the File variant resolves its own data URL first
    await component.preview(file('other.png', 'image/png', 8));
    expect(present).toHaveBeenCalledTimes(2);
    expect(createdModalProps(create)['inlineContent']).toBe(
      `<img src="${dataUrlFor('other.png', 'image/png')}" style="max-width: 100%; height: auto;" />`
    );
  });

  it('C10: previewing XML opens presentNgxInlineModal with the decoded document; a previewHandler replaces both built-ins', async () => {
    await createFileUpload({});
    const { present, create } = spyModalBoundary();

    const xml = '<root><item>1</item></root>';
    const xmlUrl = `data:text/xml;base64,${btoa(xml)}`;
    await component.preview(xmlUrl, 'text/xml');
    expect(present).toHaveBeenCalledTimes(1);
    const props = createdModalProps(create);
    // decoded XML renders as ESCAPED TEXT inside a <pre> — never as parsed markup into the
    // bypassed innerHTML sink (review fix 1)
    expect(props['inlineContent']).toBe('<pre>&lt;root&gt;&lt;item&gt;1&lt;/item&gt;&lt;/root&gt;</pre>');
    expect(String(props['className'])).toContain('dcf-modal');
    expect(props['lightBox']).toBeUndefined();

    // handler override: called with the instance and the payload, no modal helper runs.
    // spyOn re-wraps the same prototype mock, so the new boundary's counters are cleared
    // to isolate them from the inline-modal presentation above.
    const handler = vi.fn().mockResolvedValue(undefined);
    await createFileUpload({ previewHandler: handler });
    const secondBoundary = spyModalBoundary();
    secondBoundary.present.mockClear();
    secondBoundary.create.mockClear();
    await component.preview(xmlUrl, 'text/xml');
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0]?.[0]).toBe(component);
    expect(handler.mock.calls[0]?.[1]).toEqual({ data: xmlUrl });

    // the handler also replaces the image lightbox (review fix 7)
    const imageUrl = dataUrlFor('photo.png', 'image/png');
    await component.preview(imageUrl);
    expect(handler).toHaveBeenCalledTimes(2);
    expect(handler.mock.calls[1]?.[1]).toEqual({ data: imageUrl });

    expect(secondBoundary.present).not.toHaveBeenCalled();
    expect(secondBoundary.create).not.toHaveBeenCalled();
  });

  it('C11: an invalid data URL resolves getDataURLs to undefined and the value/event never carry the invalid content', async () => {
    dataUrlOverrides.set('broken.png', 'totally-invalid');
    const control = new FormControl();
    await createFileUpload({ formControl: control });
    const emissions: KeyValue[] = [];
    component.changeEvent.subscribe((event) => emissions.push(event as KeyValue));

    await expect(component.getDataURLs([brokenFile()])).resolves.toBeUndefined();

    await selectFiles([brokenFile()]);
    expect(component.value()).toBeUndefined();
    expect(control.value ?? null).toBeNull();
    expect(component.previewFile).toBeUndefined();
    // the selection still completes its standard lifecycle, but no emission carries the
    // invalid payload (AC 11: serialize undefined rather than emitting invalid content)
    expect(JSON.stringify(emissions)).not.toContain('totally-invalid');
    expect(emissions[0]?.['value']).toBeUndefined();
  });

  it('C12: dragover sets the dragging class and prevents default, each dragleave clears it, drop processes like a selection, and a non-empty list ignores further drops', async () => {
    await createFileUpload({ formControl: new FormControl() });
    const dropArea = fixture.nativeElement.querySelector('.dcf-drop-area') as HTMLElement;
    expect(dropArea).toBeTruthy();

    const over = (type: string): Event => new Event(type, { bubbles: true, cancelable: true });

    // dragover: dragging on, default prevented, class rendered
    const overEvent = over('dragover');
    dropArea.dispatchEvent(overEvent);
    expect(component.dragging).toBe(true);
    expect(overEvent.defaultPrevented).toBe(true);
    fixture.detectChanges();
    expect(dropArea.classList.contains('dcf-dragging')).toBe(true);

    // first dragleave: counter decrements to 0 (exactly one unit) and dragging clears
    dropArea.dispatchEvent(over('dragleave'));
    expect(component.dragging).toBe(false);
    expect(asInstance(component)['dragCounter']).toBe(0);
    fixture.detectChanges();
    expect(dropArea.classList.contains('dcf-dragging')).toBe(false);

    // a second enter + two leaves stay cleared (counter clamped, no throw)
    dropArea.dispatchEvent(over('dragover'));
    expect(component.dragging).toBe(true);
    dropArea.dispatchEvent(over('dragleave'));
    dropArea.dispatchEvent(over('dragleave'));
    expect(component.dragging).toBe(false);
    expect(asInstance(component)['dragCounter']).toBe(0);

    // nested enter/leave pairs: the counter tracks depth and dragging only clears at 0
    // (review fix 8)
    dropArea.dispatchEvent(over('dragenter'));
    dropArea.dispatchEvent(over('dragenter'));
    expect(component.dragging).toBe(true);
    expect(asInstance(component)['dragCounter']).toBe(2);
    dropArea.dispatchEvent(over('dragleave'));
    expect(component.dragging).toBe(true);
    expect(asInstance(component)['dragCounter']).toBe(1);
    dropArea.dispatchEvent(over('dragleave'));
    expect(component.dragging).toBe(false);
    expect(asInstance(component)['dragCounter']).toBe(0);

    // drop: processes the files exactly like a selection and resets dragging
    const dropEvent = over('drop');
    Object.defineProperty(dropEvent, 'dataTransfer', { value: { files: [file('dropped.png', 'image/png', 10)] } });
    dropArea.dispatchEvent(dropEvent);
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
    expect(dropEvent.defaultPrevented).toBe(true);
    expect(fileNames()).toEqual(['dropped.png']);
    expect(component.dragging).toBe(false);
    expect(asInstance(component)['dragCounter']).toBe(0);

    // with files present the drop area ignores over/leave/drop entirely (no handler runs;
    // the guard branch `(dragging = false)` still returns false, which Angular's listener
    // wrapper turns into a preventDefault — upstream template parity, not a processing step)
    const guardedOver = over('dragover');
    const guardedLeave = over('dragleave');
    dropArea.dispatchEvent(guardedOver);
    dropArea.dispatchEvent(guardedLeave);
    expect(component.dragging).toBe(false);
    expect(fileNames()).toEqual(['dropped.png']);
    const guardedDrop = over('drop');
    Object.defineProperty(guardedDrop, 'dataTransfer', { value: { files: [file('extra.png', 'image/png', 10)] } });
    dropArea.dispatchEvent(guardedDrop);
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(fileNames()).toEqual(['dropped.png']);
  });

  it('C13: handleRemove(1) drops entry 1 and emits once per removal; the control re-serializes (null when the list empties) and the preview refreshes with two or fewer remaining', async () => {
    const control = new FormControl();
    await createFileUpload({ formControl: control, multiple: true, accept: '*' });
    await selectFiles([
      file('a.png', 'image/png', 10),
      file('b.txt', 'text/plain', 10),
      file('c.png', 'image/png', 10),
    ]);
    // images sort last: [b.txt, a.png, c.png]
    expect(fileNames()).toEqual(['b.txt', 'a.png', 'c.png']);
    expect(component.previewFile).toBe(dataUrlFor('b.txt', 'text/plain'));
    const emissions: KeyValue[] = [];
    component.changeEvent.subscribe((event) => emissions.push(event as KeyValue));

    await component.handleRemove(1);
    expect(fileNames()).toEqual(['b.txt', 'c.png']);
    expect(emissions.length).toBe(1);
    // the control and the emitted payload carry the post-removal list (review fix 2)
    expect(control.value).toBe(JSON.stringify([dataUrlFor('b.txt', 'text/plain'), dataUrlFor('c.png', 'image/png')]));
    expect(emissions[0]?.['value']).toBe(control.value);

    // two files remain: the preview refreshes to the new first file
    await component.handleRemove(0);
    expect(fileNames()).toEqual(['c.png']);
    expect(component.previewFile).toBe(dataUrlFor('c.png', 'image/png'));
    expect(emissions.length).toBe(2);
    expect(emissions[1]?.['name']).toBe(ComponentEventNames.Change);
    expect(emissions[1]?.['component']).toBe('FileUploadComponent');
    expect(control.value).toBe(JSON.stringify([dataUrlFor('c.png', 'image/png')]));

    // removing the last file nulls the control and emits the nulled value (review fix 2)
    await component.handleRemove(0);
    expect(component.files).toEqual([]);
    expect(control.value).toBeNull();
    expect(emissions.length).toBe(3);
    expect(emissions[2]?.['value']).toBeNull();
  });

  it('C14: in READ mode the drop area never renders; empty shows the translated message, refreshing shows the skeleton and stored files render one ngx-decaf-list-item row per entry', async () => {
    // empty + initialized
    await createFileUpload({ operation: OperationKeys.READ });
    expect(fixture.nativeElement.querySelector('.dcf-drop-area')).toBeNull();
    const emptyText = fixture.nativeElement.querySelector('span.dcf-file-empty');
    expect(emptyText?.textContent?.trim()).toBe(catalogFileUpload()['empty']);

    // refreshing renders the skeleton instead of the empty message
    await createFileUpload({ operation: OperationKeys.READ, refreshing: true });
    expect(fixture.nativeElement.querySelector('ion-skeleton-text')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('span.dcf-file-empty')).toBeNull();

    // a single stored image renders one projected list-item row with the image thumbnail
    const url = dataUrlFor('avatar.png', 'image/png');
    await createFileUpload({ operation: OperationKeys.READ, value: JSON.stringify([url]), name: 'avatar' });
    let rows = fixture.nativeElement.querySelectorAll('ngx-decaf-list-item');
    expect(rows.length).toBe(1);
    expect(rows[0].querySelector('img')?.getAttribute('src')).toBe(url);
    expect(rows[0].textContent).toContain('avatar');
    // no ion-item chrome: the projection renders bare and the row owns its interaction
    expect(rows[0].querySelector('ion-item')).toBeNull();
    expect(rows[0].querySelector('[role="button"]')).toBeTruthy();

    // multiple stored files render one row per entry; images carry the thumbnail,
    // non-images the type icon plus the preview affordance
    const xmlUrl = dataUrlFor('doc.xml', 'text/xml');
    await createFileUpload({ operation: OperationKeys.READ, value: JSON.stringify([url, xmlUrl]) });
    rows = fixture.nativeElement.querySelectorAll('ngx-decaf-list-item');
    expect(rows.length).toBe(2);
    expect(rows[0].querySelector('img')).toBeTruthy();
    expect(rows[1].querySelector('img')).toBeNull();
    expect(rows[1].querySelectorAll('ngx-decaf-icon').length).toBe(2);

    // clicking a row previews the entry through the standard modal contract
    const { present, create } = spyModalBoundary();
    (rows[0].querySelector('[role="button"]') as HTMLElement).dispatchEvent(new Event('click', { bubbles: true }));
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(present).toHaveBeenCalledTimes(1);
    expect(String(createdModalProps(create)['inlineContent'])).toContain(url);
  });

  it('C15: error rows render the file name, the translated max_size message with the MB size and the translated not_allowed message with the extension', async () => {
    await createFileUpload({ formControl: new FormControl(), multiple: true });
    await selectFiles([
      file('photo.png', 'image/png', 10),
      file('big.png', 'image/png', 2 * 1024 * 1024),
      file('doc.txt', 'text/plain', 10),
    ]);
    fixture.detectChanges();

    const errorItems = fixture.nativeElement.querySelectorAll('.dcf-error-item');
    expect(errorItems.length).toBe(2);
    const first = errorItems[0] as HTMLElement;
    const second = errorItems[1] as HTMLElement;

    expect(first.textContent).toContain('big.png');
    expect(first.textContent).toContain(resolveTranslation('component.file_upload.errors.max_size', { 0: 1 }));
    expect(first.textContent).toContain('2.0 MB');

    expect(second.textContent).toContain('doc.txt');
    expect(second.textContent).toContain(resolveTranslation('component.file_upload.errors.not_allowed', { 0: 'txt' }));
  });

  it('review-1: a hostile stored XML payload renders inert (escaped text) and a quote-bearing image URL never reaches the lightbox markup', async () => {
    await createFileUpload({});
    const { present, create } = spyModalBoundary();

    // stored XML with an event-handler payload: the decoded content is escaped, so the
    // modal innerHTML sink can never execute it
    const hostile = btoa('<root><img src=x onerror=alert(1)></root>');
    await component.preview(`data:text/xml;base64,${hostile}`, 'text/xml');
    expect(present).toHaveBeenCalledTimes(1);
    const props = createdModalProps(create);
    const content = String(props['inlineContent']);
    expect(content).not.toContain('<img');
    expect(content).toContain('&lt;img src=x onerror=alert(1)&gt;');

    // a "data URL" carrying attribute-breaking quotes fails validation, no modal is built
    await component.preview('data:image/png;base64,AAAA" onerror="alert(1)');
    expect(present).toHaveBeenCalledTimes(1);
    expect(createdModalProps(create)).toBe(props);
  });

  it('review-3: a files-mode value round-trips — records serialize with a single source string and restore with their metadata intact', async () => {
    await createFileUpload({ formControl: new FormControl(), valueType: 'files', multiple: true });
    await selectFiles([file('one.png', 'image/png', 128)]);
    const serialized = component.value() as string;
    expect(JSON.parse(serialized)).toEqual([
      { name: 'one.png', size: 128, type: 'image/png', source: dataUrlFor('one.png', 'image/png') },
    ]);

    await createFileUpload({ formControl: new FormControl(), valueType: 'files', value: serialized });
    expect(component.files).toEqual([
      { name: 'one.png', size: 128, type: 'image/png', source: dataUrlFor('one.png', 'image/png') },
    ]);
    expect(component.previewFile).toBe(dataUrlFor('one.png', 'image/png'));
  });

  it('review-4: adding a file to a restored list keeps the restored source and reads only the real File', async () => {
    const url = dataUrlFor('kept.png', 'image/png');
    const control = new FormControl(JSON.stringify([url]));
    await createFileUpload({ formControl: control, multiple: true, value: JSON.stringify([url]) });
    expect(fileNames()).toEqual(['file']);

    await selectFiles([file('added.png', 'image/png', 32)]);
    // the restored entry serializes from its stored source; only the new File is read
    expect(control.value).toBe(JSON.stringify([url, dataUrlFor('added.png', 'image/png')]));
    expect(component.value()).toBe(control.value);
  });

  it('review-9: per-file errors render in single mode too, beside the accepted preview', async () => {
    await createFileUpload({ formControl: new FormControl() });
    await selectFiles([file('photo.png', 'image/png', 10), file('doc.txt', 'text/plain', 10)]);
    // single mode keeps the accepted image preview AND renders the rejection (review fix 9)
    expect(component.previewFile).toBe(dataUrlFor('photo.png', 'image/png'));
    const errorItems = fixture.nativeElement.querySelectorAll('.dcf-error-item');
    expect(errorItems.length).toBe(1);
    expect(errorItems[0].textContent).toContain('doc.txt');
    expect(errorItems[0].textContent).toContain(
      resolveTranslation('component.file_upload.errors.not_allowed', { 0: 'txt' })
    );
  });

  it('review-10: ngOnDestroy resets the local state without touching the form control', async () => {
    const control = new FormControl();
    await createFileUpload({ formControl: control });
    await selectFiles([file('photo.png', 'image/png', 10)]);
    const serialized = control.value;
    expect(serialized).toBeTruthy();

    await component.ngOnDestroy();
    // the form owner keeps its value; only the local component state resets (review fix 10)
    expect(control.value).toBe(serialized);
    expect(component.files).toEqual([]);
    expect(component.previewFile).toBeUndefined();
    expect(component.errors).toEqual([]);
  });

  it('review-11: non-image and undecodable content no-op — no empty lightbox opens', async () => {
    await createFileUpload({});
    const { present } = spyModalBoundary();

    // neither image nor xml: nothing presents
    await component.preview('data:text/plain;base64,' + btoa('hello'), 'text/plain');
    // xml that cannot be decoded: nothing presents
    await component.preview('data:text/xml;base64,!!!not-base64!!!', 'text/xml');
    expect(present).not.toHaveBeenCalled();
  });

  it('C16: NgxRenderingEngine resolves ngx-decaf-file-upload through @Dynamic and the public-apis barrel exposes DcfFileUploadComponent', () => {
    expect(NgxRenderingEngine.components('ngx-decaf-file-upload')).toBeTruthy();
    expect(api.DcfFileUploadComponent).toBe(DcfFileUploadComponent);
  });

  it('C17: in-suite mount/unmount smoke (the validation chain itself runs outside this suite and is recorded per command in the builder report)', async () => {
    await createFileUpload({ formControl: new FormControl() });
    expect(fixture.nativeElement.querySelector('.decaf-file-component')).toBeTruthy();
    expect(inputElement()).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-card')).toBeTruthy();
    fixture.destroy();
  });

  it('C7 zoneless: stored image preview renders after initialization without another change-detection pass', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfFileUploadComponent],
      providers: [
        ...provideTestEngine(),
        provideZonelessChangeDetection(),
        provideIonicAngular(),
        provideRouter([]),
        { provide: TranslateService, useValue: createTranslateServiceMock() },
      ],
    }).compileComponents();

    const url = dataUrlFor('avatar.png', 'image/png');
    fixture = TestBed.createComponent(DcfFileUploadComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('formControl', new FormControl());
    fixture.componentRef.setInput('value', JSON.stringify([url]));
    await component.ngOnInit();
    await fixture.whenStable();

    expect(component.previewUrls).toEqual([url]);
    expect((fixture.nativeElement.querySelector('img') as HTMLImageElement | null)?.getAttribute('src')).toBe(url);
  });

  it('C18: a field-style name (as the engine passes it) never leaks into the locale namespace — the select label resolves from component.file_upload', async () => {
    await createFileUpload({ formControl: new FormControl(), name: 'avatar' });
    expect(component.locale()).toBe('component.file_upload');
    const label = (fixture.nativeElement.querySelector('.dcf-button-select')?.textContent ?? '').trim();
    expect(label).toBe(resolveTranslation('component.file_upload.buttons.select'));
    expect(label).not.toContain('avatar');
  });

  describe('fileUploadTheme contract', () => {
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
      expect(el).toBeTruthy();
      for (const token of classes.split(' ')) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders the empty drop area with the base slot, the empty state and the position/size knobs', async () => {
      await createFileUpload({ formControl: new FormControl(), position: 'left', size: 'small' });
      const dropArea = fixture.nativeElement.querySelector('.dcf-drop-area') as HTMLElement;
      expect(dropArea).toBeTruthy();
      for (const token of fileUploadTheme.dropArea.base.split(' ')) {
        expect(dropArea.classList.contains(token)).toBe(true);
      }
      for (const token of fileUploadTheme.dropArea.empty.split(' ')) {
        expect(dropArea.classList.contains(token)).toBe(true);
      }
      expect(dropArea.classList.contains('dcf-flex-left')).toBe(true);
      expect(dropArea.classList.contains('dcf-text-left')).toBe(true);
      expect(dropArea.classList.contains('dcf-small')).toBe(true);
    });

    it('renders the dragging and has-files drop-area state slots through the DOM', async () => {
      await createFileUpload({ formControl: new FormControl() });
      const dropArea = fixture.nativeElement.querySelector('.dcf-drop-area') as HTMLElement;
      expect(dropArea).toBeTruthy();

      component.dragging = true;
      fixture.detectChanges();
      for (const token of fileUploadTheme.dropArea.dragging.split(' ')) {
        expect(dropArea.classList.contains(token)).toBe(true);
      }

      component.dragging = false;
      component.files = [file('one.png', 'image/png', 8)];
      fixture.detectChanges();
      for (const token of fileUploadTheme.dropArea.hasFiles.split(' ')) {
        expect(dropArea.classList.contains(token)).toBe(true);
      }
    });

    it('renders every empty-state slot: column, icon wrap, icon circle, description, hint, select button and error text', async () => {
      await createFileUpload({ formControl: new FormControl() });
      expectSlotRendered(fileUploadTheme.emptyColumn);
      expectSlotRendered(fileUploadTheme.iconWrap);
      expectSlotRendered(fileUploadTheme.iconCircle);
      expectSlotRendered(fileUploadTheme.dragDescription);
      expectSlotRendered(fileUploadTheme.dropHint);
      expectSlotRendered(fileUploadTheme.selectButton);
      expectSlotRendered(fileUploadTheme.errorText);
    });

    it('renders every has-files slot: column, header row, title, actions, clear link, grid, card, thumb and file lines', async () => {
      await createFileUpload({ formControl: new FormControl(), multiple: true });
      await selectFiles([file('kept.png', 'image/png', 1024)]);
      expectSlotRendered(fileUploadTheme.filesColumn);
      expectSlotRendered(fileUploadTheme.headerRow);
      const headerTitle = elementWithClasses(fileUploadTheme.headerTitle);
      expect(headerTitle?.textContent).toContain(catalogFileUpload()['uploaded_files'].replace('{0}', '1'));
      expectSlotRendered(fileUploadTheme.headerActions);
      expectSlotRendered(fileUploadTheme.addMoreLink);
      expectSlotRendered(fileUploadTheme.clearAllLink);
      expectSlotRendered(fileUploadTheme.grid);
      expectSlotRendered(fileUploadTheme.card);
      expectSlotRendered(fileUploadTheme.thumb);
      expectSlotRendered(fileUploadTheme.removeButton);
      const cardName = elementWithClasses(fileUploadTheme.fileName);
      expect(cardName?.textContent).toContain('kept.png');
      expectSlotRendered(fileUploadTheme.fileSize);
      expectSlotRendered(fileUploadTheme.addTile);
      expectSlotRendered(fileUploadTheme.addTileIcon);
      expectSlotRendered(fileUploadTheme.addTileLabel);
    });

    it('renders the thumbnail image slot for image entries with a preview URL', async () => {
      await createFileUpload({ formControl: new FormControl() });
      component.files = [file('one.png', 'image/png', 8)];
      component.previewUrls = [dataUrlFor('one.png', 'image/png')];
      fixture.detectChanges();
      const img = fixture.nativeElement.querySelector('img');
      expect(img).toBeTruthy();
      for (const token of fileUploadTheme.thumbImage.split(' ')) {
        expect(img.classList.contains(token)).toBe(true);
      }
    });

    it('renders every error-card slot: grid, card, icon box and reason line', async () => {
      await createFileUpload({ formControl: new FormControl() });
      await selectFiles([file('doc.txt', 'text/plain', 10)]);
      expectSlotRendered(fileUploadTheme.errorGrid);
      expectSlotRendered(fileUploadTheme.errorCard);
      expectSlotRendered(fileUploadTheme.errorThumb);
      const reason = elementWithClasses(fileUploadTheme.errorReason);
      expect(reason?.classList.contains('text-error-700')).toBe(true);
      expect(reason?.classList.contains('dark:text-error-300')).toBe(true);
      expect(reason?.textContent).toContain(
        resolveTranslation('component.file_upload.errors.not_allowed', { 0: 'txt' })
      );
    });

    it('renders every read-row slot through the projected list-item rows', async () => {
      const url = dataUrlFor('avatar.png', 'image/png');
      const xmlUrl = dataUrlFor('doc.xml', 'text/xml');
      await createFileUpload({ operation: OperationKeys.READ, value: JSON.stringify([url, xmlUrl]) });
      expectSlotRendered(fileUploadTheme.readList);
      expectSlotRendered(fileUploadTheme.readRow);
      expectSlotRendered(fileUploadTheme.readThumbImage);
      expectSlotRendered(fileUploadTheme.readThumb);
      expectSlotRendered(fileUploadTheme.readName);
      expectSlotRendered(fileUploadTheme.readEnd);
    });
  });

  it('removal named: the file-removal button carries an aria-label, not title-only (C30)', async () => {
    const url = dataUrlFor('avatar.png', 'image/png');
    await createFileUpload({ value: JSON.stringify([url]) });

    const remove = fixture.nativeElement.querySelector('button[aria-label]') as HTMLButtonElement | null;
    expect(remove).toBeTruthy();
    expect((remove!.getAttribute('aria-label') ?? '').length).toBeGreaterThan(0);
  });

  it('no dangling associations: every for/id pair in the rendered DOM resolves (C34)', async () => {
    const url = dataUrlFor('avatar.png', 'image/png');
    await createFileUpload({ value: JSON.stringify([url]) });

    const root = fixture.nativeElement as HTMLElement;
    const ids = new Set(Array.from(root.querySelectorAll('[id]')).map((el) => el.id));
    const dangling: string[] = [];
    for (const labeled of Array.from(root.querySelectorAll('[for]'))) {
      const target = labeled.getAttribute('for') ?? '';
      if (!ids.has(target)) dangling.push(`for=${target}`);
    }
    expect(dangling).toEqual([]);
    // two instances no longer share a static id
    const fileInputs = root.querySelectorAll('input[type="file"]');
    expect(fileInputs.length).toBe(1);
  });

  it('DcfFileUploadComponent theme input overrides every theme slot one level deep', () => {
    const read = (): Record<string, unknown> =>
      (component as unknown as { resolvedTheme: () => Record<string, unknown> }).resolvedTheme();
    expect(typeof (component as unknown as { theme: unknown }).theme).toBe('function');
    const defaults = read();
    const leaves: string[][] = [];
    const walk = (value: unknown, path: string[]): void => {
      if (typeof value === 'string') {
        leaves.push(path);
        return;
      }
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [key, child] of Object.entries(value)) walk(child, [...path, key]);
      }
    };
    walk(defaults, []);
    expect(leaves.length).toBeGreaterThan(0);
    const valueAt = (source: unknown, path: string[]): unknown =>
      path.reduce<unknown>((acc, key) => (acc as Record<string, unknown>)[key], source);
    for (const path of leaves) {
      const override: Record<string, unknown> = {};
      let cursor = override;
      path.forEach((key, index) => {
        if (index === path.length - 1) {
          cursor[key] = 'theme-probe-slot';
        } else {
          cursor[key] = {};
          cursor = cursor[key] as Record<string, unknown>;
        }
      });
      fixture.componentRef.setInput('theme', override);
      fixture.detectChanges();
      expect(valueAt(read(), path), path.join('.')).toBe('theme-probe-slot');
      for (const other of leaves.filter((p) => p.join('.') !== path.join('.') && !(path.length > 2 && p.slice(0, 2).join('.') === path.slice(0, 2).join('.')))) {
        expect(valueAt(read(), other), `sibling ${other.join('.')}`).toBe(valueAt(defaults, other));
      }
    }
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(read()).toEqual(defaults);
  });
})
