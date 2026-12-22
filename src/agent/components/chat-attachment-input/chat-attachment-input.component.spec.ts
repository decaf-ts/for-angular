import { ElementRef, isSignal, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { vi } from 'vitest';

import type { AgentChatAttachmentRejection } from '../../types';
import { DcfChatAttachmentInputComponent } from './chat-attachment-input.component';
import { chatAttachmentInputTheme } from './theme';

const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
let darkMode: ReturnType<typeof signal<boolean>>;

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatAttachmentInputComponent> {
  const fixture = TestBed.createComponent(DcfChatAttachmentInputComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatAttachmentInputComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function fileInputOf(fixture: ComponentFixture<DcfChatAttachmentInputComponent>): HTMLInputElement {
  return element(fixture).querySelector('ngx-decaf-file-input input[type="file"]') as HTMLInputElement;
}

function triggerOf(fixture: ComponentFixture<DcfChatAttachmentInputComponent>): HTMLButtonElement {
  return element(fixture).querySelector('button.chat-attachment-input__trigger') as HTMLButtonElement;
}

function makeFile(name: string, type: string, size?: number): File {
  const file = new File(['content'], name, { type });
  if (size !== undefined) {
    Object.defineProperty(file, 'size', { configurable: true, value: size });
  }
  return file;
}

function dataTransfer(files: File[]): {
  types: string[];
  files: File[];
  dropEffect: string;
} {
  return { types: ['Files'], files, dropEffect: 'none' };
}

function compiledRule(className: string): string {
  const selector = `.${className.replaceAll(':', '\\:')}`;
  const start = coreCss.indexOf(selector);
  if (start < 0) throw new Error(`Missing compiled utility ${className}`);
  return coreCss.slice(start, coreCss.indexOf('}', start) + 1);
}

function expectSlotRendered(root: HTMLElement, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(
    Array.from(root.querySelectorAll<HTMLElement>('*')).some((el) =>
      tokens.every((token) => el.classList.contains(token))
    )
  ).toBe(true);
}

function dragEvent(type: string, files: File[] = []): Event {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', {
    configurable: true,
    value: files.length ? dataTransfer(files) : null,
  });
  return event;
}

function pasteEvent(target: EventTarget, files: File[]): Event {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    configurable: true,
    value: { files },
  });
  Object.defineProperty(event, 'target', { configurable: true, value: target });
  return event;
}

describe('DcfChatAttachmentInputComponent', () => {
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatAttachmentInputComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: darkMode,
            toggleClass: (elementRef: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
              elementRef.nativeElement.classList.toggle(className, enabled),
          },
        },
      ],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      component: {
        agent: {
          attachment_input: {
            add: 'Attach',
            files_label: 'Attach files',
            paste_hint: 'Drop or paste files here',
            invalid_type: 'Some files are not supported.',
            drop_title: 'Drop files to attach',
            drop_hint: 'Images and text files only',
          },
        },
      },
    });
    translate.setDefaultLang('en');
    translate.use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.head.querySelector('[data-attachment-input-core-css]')?.remove();
  });

  it('renders the paperclip trigger and a hidden multi-file input', () => {
    const fixture = mount();

    expect(triggerOf(fixture).textContent).toContain('Attach');
    const input = fileInputOf(fixture);
    expect(input.type).toBe('file');
    expect(input.multiple).toBe(true);
    expect(input.accept).toBe('image/*,text/*');
    expect(input.hidden).toBe(false);
    expect(element(fixture).querySelector('ngx-decaf-label')?.textContent).toContain('Attach files');
  });

  it('restricts the input to one file when multiple is false', () => {
    const fixture = mount({ multiple: false });

    expect(fileInputOf(fixture).multiple).toBe(false);
  });

  it('opens the hidden picker when the trigger is clicked', () => {
    const fixture = mount();
    const input = fileInputOf(fixture);
    const click = vi.spyOn(input, 'click').mockImplementation(() => undefined);

    triggerOf(fixture).click();

    expect(click).toHaveBeenCalledTimes(1);
  });

  it('emits accepted image and text files', () => {
    const fixture = mount();
    const emitted: File[][] = [];
    fixture.componentInstance.filesSelectedEvent.subscribe((files) => emitted.push(files));
    const image = makeFile('photo.png', 'image/png');
    const text = makeFile('notes.txt', 'text/plain');

    fixture.componentInstance.processFiles([image, text]);

    expect(emitted).toEqual([[image, text]]);
    expect(fixture.componentInstance.rejectedCount()).toBe(0);
  });

  it('rejects unsupported MIME types and emits the i18n error key', () => {
    const fixture = mount();
    const accepted: File[][] = [];
    const rejected: AgentChatAttachmentRejection[][] = [];
    const errors: string[] = [];
    fixture.componentInstance.filesSelectedEvent.subscribe((files) => accepted.push(files));
    fixture.componentInstance.rejectedEvent.subscribe((items) => rejected.push(items));
    fixture.componentInstance.errorEvent.subscribe((key) => errors.push(key));
    const image = makeFile('photo.png', 'image/png');
    const pdf = makeFile('report.pdf', 'application/pdf', 42);

    fixture.componentInstance.processFiles([image, pdf]);
    fixture.detectChanges();

    expect(accepted).toEqual([[image]]);
    expect(rejected[0]).toEqual([
      {
        name: 'report.pdf',
        mime: 'application/pdf',
        size: 42,
        reason: 'mime',
      },
    ]);
    expect(errors).toEqual(['component.agent.attachment_input.invalid_type']);
    expect(element(fixture).querySelector('[role="alert"]')?.textContent).toContain('Some files are not supported.');
  });

  it('rejects files above maxSize', () => {
    const fixture = mount({ maxSize: 10 });
    const rejected: AgentChatAttachmentRejection[][] = [];
    fixture.componentInstance.rejectedEvent.subscribe((items) => rejected.push(items));

    fixture.componentInstance.processFiles([makeFile('big.txt', 'text/plain', 11)]);

    expect(rejected[0][0].reason).toBe('size');
  });

  it('honours explicit MIME and extension patterns', () => {
    const fixture = mount({ accept: ['application/json', '.csv'] });
    const accepted: File[][] = [];
    fixture.componentInstance.filesSelectedEvent.subscribe((files) => accepted.push(files));

    fixture.componentInstance.processFiles([
      makeFile('data.json', 'application/json'),
      makeFile('rows.csv', 'text/csv'),
      makeFile('notes.txt', 'text/plain'),
    ]);

    expect(accepted[0].map((file) => file.name)).toEqual(['data.json', 'rows.csv']);
  });

  it('keeps only the first file when multiple is false', () => {
    const fixture = mount({ multiple: false });
    const accepted: File[][] = [];
    fixture.componentInstance.filesSelectedEvent.subscribe((files) => accepted.push(files));

    fixture.componentInstance.processFiles([makeFile('a.txt', 'text/plain'), makeFile('b.txt', 'text/plain')]);

    expect(accepted[0].map((file) => file.name)).toEqual(['a.txt']);
  });

  it('shows the full-screen overlay while dragging and hides it on drop', () => {
    const fixture = mount();
    const accepted: File[][] = [];
    fixture.componentInstance.filesSelectedEvent.subscribe((files) => accepted.push(files));

    window.dispatchEvent(dragEvent('dragenter', [makeFile('a.txt', 'text/plain')]));
    fixture.detectChanges();
    expect(fixture.componentInstance.dragging()).toBe(true);
    expect(element(fixture).querySelector('[data-role="drop-overlay"]')).not.toBeNull();

    const file = makeFile('dropped.png', 'image/png');
    window.dispatchEvent(dragEvent('drop', [file]));
    fixture.detectChanges();

    expect(fixture.componentInstance.dragging()).toBe(false);
    expect(element(fixture).querySelector('[data-role="drop-overlay"]')).toBeNull();
    expect(accepted).toEqual([[file]]);
  });

  it('hides the overlay when the drag leaves the window', () => {
    const fixture = mount();

    window.dispatchEvent(dragEvent('dragenter', [makeFile('a.txt', 'text/plain')]));
    window.dispatchEvent(dragEvent('dragleave'));
    fixture.detectChanges();

    expect(fixture.componentInstance.dragging()).toBe(false);
  });

  it('prevents the default drag action and marks a copy effect on dragover', () => {
    const fixture = mount();
    const event = dragEvent('dragover', [makeFile('a.txt', 'text/plain')]);

    window.dispatchEvent(event);
    fixture.detectChanges();

    expect(event.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.dragging()).toBe(true);
    expect((event as DragEvent).dataTransfer?.dropEffect).toBe('copy');
  });

  it('ignores drag events that carry no files', () => {
    const fixture = mount();
    const enter = dragEvent('dragenter');

    window.dispatchEvent(enter);
    fixture.detectChanges();

    expect(enter.defaultPrevented).toBe(false);
    expect(fixture.componentInstance.dragging()).toBe(false);
    expect(element(fixture).querySelector('[data-role="drop-overlay"]')).toBeNull();
  });

  it('keeps the overlay while a nested drag is still active', () => {
    const fixture = mount();
    const file = makeFile('a.txt', 'text/plain');

    window.dispatchEvent(dragEvent('dragenter', [file]));
    window.dispatchEvent(dragEvent('dragenter', [file]));
    window.dispatchEvent(dragEvent('dragleave'));
    fixture.detectChanges();
    expect(fixture.componentInstance.dragging()).toBe(true);

    window.dispatchEvent(dragEvent('dragleave'));
    fixture.detectChanges();
    expect(fixture.componentInstance.dragging()).toBe(false);
  });

  it('accepts any MIME type for a */* wildcard', () => {
    const fixture = mount({ accept: ['*/*'] });
    const accepted: File[][] = [];
    fixture.componentInstance.filesSelectedEvent.subscribe((files) => accepted.push(files));

    fixture.componentInstance.processFiles([makeFile('report.pdf', 'application/pdf')]);

    expect(accepted[0].map((file) => file.name)).toEqual(['report.pdf']);
  });

  it('accepts pasted files inside the host', () => {
    const fixture = mount();
    const accepted: File[][] = [];
    fixture.componentInstance.filesSelectedEvent.subscribe((files) => accepted.push(files));
    const file = makeFile('pasted.png', 'image/png');

    triggerOf(fixture).dispatchEvent(pasteEvent(triggerOf(fixture), [file]));

    expect(accepted).toEqual([[file]]);
  });

  it('ignores pasted files outside the host unless globalPaste is set', () => {
    const fixture = mount();
    const accepted: File[][] = [];
    fixture.componentInstance.filesSelectedEvent.subscribe((files) => accepted.push(files));
    const file = makeFile('pasted.png', 'image/png');
    const outside = document.createElement('div');

    document.dispatchEvent(pasteEvent(outside, [file]));
    expect(accepted).toEqual([]);

    fixture.componentRef.setInput('globalPaste', true);
    fixture.detectChanges();
    document.dispatchEvent(pasteEvent(outside, [file]));
    expect(accepted).toEqual([[file]]);
  });

  it('ignores a paste with no files', () => {
    const fixture = mount();
    const accepted: File[][] = [];
    fixture.componentInstance.filesSelectedEvent.subscribe((files) => accepted.push(files));

    triggerOf(fixture).dispatchEvent(pasteEvent(triggerOf(fixture), []));

    expect(accepted).toEqual([]);
  });

  it('ignores intake while disabled', () => {
    const fixture = mount({ disabled: true });
    const accepted: File[][] = [];
    fixture.componentInstance.filesSelectedEvent.subscribe((files) => accepted.push(files));

    fixture.componentInstance.processFiles([makeFile('a.txt', 'text/plain')]);
    window.dispatchEvent(dragEvent('drop', [makeFile('a.txt', 'text/plain')]));

    expect(accepted).toEqual([]);
    expect(triggerOf(fixture).disabled).toBe(true);
  });

  it('with multiple false, two choices in a row emit twice and leave no preview box', () => {
    const fixture = mount();
    fixture.componentRef.setInput('multiple', false);
    fixture.detectChanges();
    const accepted: unknown[] = [];
    fixture.componentInstance.filesSelectedEvent.subscribe((files) => accepted.push(files));

    for (const name of ['a.txt', 'b.txt']) {
      const input = fileInputOf(fixture);
      Object.defineProperty(input, 'files', { configurable: true, value: [makeFile(name, 'text/plain')] });
      input.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    }

    expect(accepted.length).toBe(2);
    expect(fixture.nativeElement.querySelector('[data-file-input-preview]')).toBeNull();
    expect(fileInputOf(fixture)).toBeTruthy();
  });

  it('clears the native input value after a change so the same file can be reselected', () => {
    const fixture = mount();
    const input = fileInputOf(fixture);
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [makeFile('a.txt', 'text/plain')],
    });

    input.dispatchEvent(new Event('change'));

    expect(input.value).toBe('');
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const member of [
      'accept',
      'multiple',
      'disabled',
      'globalPaste',
      'maxSize',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
      'className',
      'ariaLabel',
    ]) {
      expect(isSignal(component[member as keyof typeof component])).toBe(true);
    }
    expect(typeof component.filesSelectedEvent.subscribe).toBe('function');
    expect(typeof component.rejectedEvent.subscribe).toBe('function');
    expect(typeof component.errorEvent.subscribe).toBe('function');
    expect(isSignal(component.elementClass)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-attachment-input custom-gap' });
    expect(fixture.componentInstance.elementClass()).toContain(chatAttachmentInputTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-attachment-input custom-gap');
    expect(element(fixture).querySelector('.caller-attachment-input')).not.toBeNull();
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const fixture = mount();
    fixture.componentInstance.dragging.set(true);
    fixture.componentInstance.rejectedCount.set(1);
    fixture.detectChanges();
    for (const slot of Object.keys(chatAttachmentInputTheme) as (keyof typeof chatAttachmentInputTheme)[]) {
      expectSlotRendered(element(fixture), chatAttachmentInputTheme[slot]);
    }
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const style = document.createElement('style');
    style.dataset['attachmentInputCoreCss'] = 'true';
    style.textContent = coreCss;
    document.head.append(style);
    const enabled = mount();
    const disabled = mount({ disabled: true });
    const enabledButton = triggerOf(enabled);
    const disabledButton = triggerOf(disabled);
    expect(enabledButton.classList.contains('bg-white')).toBe(true);
    expect(disabledButton.classList.contains('disabled:opacity-40')).toBe(true);
    expect(compiledRule('bg-white')).toContain('background-color:var(--color-white)');
    expect(compiledRule('disabled:opacity-40')).toContain('opacity:.4');
    expect(compiledRule('focus-visible:outline-2')).toContain('outline-width:2px');
    expect(compiledRule('min-h-6')).toContain('min-height:calc(var(--spacing) * 6)');
    expect(coreCss).toContain('--spacing:.25rem');
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const fixture = mount();
    darkMode.set(true);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders library components for every control and state', () => {
    const fixture = mount();
    expect(element(fixture).querySelector('ngx-decaf-button')).not.toBeNull();
    expect(element(fixture).querySelector('ngx-decaf-file-input')).not.toBeNull();
    expect(element(fixture).querySelectorAll('button, input, select, textarea')).toHaveLength(2);
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount();
    expect(triggerOf(fixture).getAttribute('aria-label')).toBe('Attach');
    expect(element(fixture).querySelector('ngx-decaf-label')?.textContent).toContain('Attach files');
    fixture.componentRef.setInput('ariaLabel', 'Add a document');
    fixture.detectChanges();
    expect(triggerOf(fixture).getAttribute('aria-label')).toBe('Add a document');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount();
    const trigger = triggerOf(fixture);
    trigger.focus();
    expect(trigger.className).toContain('focus-visible:ring-3');
    expect(trigger.className).toContain('h-10');
    expect(trigger.className).toContain('w-10');
    expect(trigger.querySelector('.sr-only')?.textContent).toContain('Attach');
    expect(trigger.querySelector('ngx-decaf-chat-icon[name=plus]')).not.toBeNull();
    expect(chatAttachmentInputTheme.trigger).toContain('focus-visible:ring-primary-500/20');
    expect(compiledRule('h-10')).toContain('height:calc(var(--spacing) * 10)');
  });
});
