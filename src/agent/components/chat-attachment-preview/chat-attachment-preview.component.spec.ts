import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ElementRef, isSignal, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { vi } from 'vitest';
import type { AgentChatStagedAttachment } from '../../types';
import { DcfChatAttachmentPreviewComponent } from './chat-attachment-preview.component';
import { chatAttachmentPreviewTheme } from './theme';

const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
const IMAGE: AgentChatStagedAttachment = {
  id: 'img-theme',
  name: 'photo.png',
  mime: 'image/png',
  size: 4096,
  url: 'https://example.test/photo.png',
};
const TEXT: AgentChatStagedAttachment = {
  id: 'text-theme',
  name: 'notes.txt',
  mime: 'text/plain',
  size: 512,
  textPreview: 'Preview text',
};
const FILE: AgentChatStagedAttachment = { id: 'file-theme', name: 'report.pdf', mime: 'application/pdf', size: 1024 };
let darkMode: ReturnType<typeof signal<boolean>>;

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatAttachmentPreviewComponent> {
  const fixture = TestBed.createComponent(DcfChatAttachmentPreviewComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatAttachmentPreviewComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function items(fixture: ComponentFixture<DcfChatAttachmentPreviewComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('.chat-attachment-preview__item')) as HTMLElement[];
}

function removeButton(fixture: ComponentFixture<DcfChatAttachmentPreviewComponent>): HTMLButtonElement {
  return element(fixture).querySelector('ngx-decaf-button[data-action="remove"] button') as HTMLButtonElement;
}

function makeFile(name: string, type: string, text = 'file text'): File {
  const file = new File([text], name, { type });
  Object.defineProperty(file, 'text', { configurable: true, value: vi.fn().mockResolvedValue(text) });
  return file;
}

function attachment(overrides: Partial<AgentChatStagedAttachment> = {}): AgentChatStagedAttachment {
  return { id: 'att-1', name: 'notes.txt', mime: 'text/plain', size: 2048, ...overrides };
}

async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

function expectSlotRendered(root: HTMLElement, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(
    Array.from(root.querySelectorAll<HTMLElement>('*')).some((el) =>
      tokens.every((token) => el.classList.contains(token))
    )
  ).toBe(true);
}

function compiledRule(className: string): string {
  const selector = `.${className.replaceAll(':', '\\:')}`;
  const start = coreCss.indexOf(selector);
  if (start < 0) throw new Error(`Missing compiled utility ${className}`);
  return coreCss.slice(start, coreCss.indexOf('}', start) + 1);
}

function compiledOutline(target: HTMLElement): void {
  target.focus();
  expect(target.className).toContain('focus-visible:outline-2');
  expect(compiledRule('focus-visible:outline-2')).toContain('outline-style:var(--tw-outline-style)');
  expect(coreCss).toContain('--tw-outline-style:solid');
  expect(Number(compiledRule('focus-visible:outline-2').match(/outline-width:(\d+)px/)?.[1])).toBeGreaterThanOrEqual(2);
}

describe('DcfChatAttachmentPreviewComponent', () => {
  let createObjectURL: ReturnType<typeof vi.fn>;
  let revokeObjectURL: ReturnType<typeof vi.fn>;
  const originalCreateObjectURL = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
  const originalRevokeObjectURL = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');

  beforeEach(() => {
    darkMode = signal(false);
    createObjectURL = vi.fn((file: File) => `blob:${file.name}`);
    revokeObjectURL = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectURL });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectURL });
    TestBed.configureTestingModule({
      imports: [DcfChatAttachmentPreviewComponent, TranslateModule.forRoot()],
      providers: [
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
      component: { agent: { attachment_preview: { label: 'Attachments', remove: 'Remove attachment' } } },
    });
    translate.setDefaultLang('en');
    translate.use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.head.querySelector('[data-attachment-preview-core-css]')?.remove();
    if (originalCreateObjectURL) Object.defineProperty(URL, 'createObjectURL', originalCreateObjectURL);
    else Reflect.deleteProperty(URL, 'createObjectURL');
    if (originalRevokeObjectURL) Object.defineProperty(URL, 'revokeObjectURL', originalRevokeObjectURL);
    else Reflect.deleteProperty(URL, 'revokeObjectURL');
  });

  it('renders nothing when no attachments are staged', () => {
    const fixture = mount();
    expect(element(fixture).querySelector('.chat-attachment-preview')).toBeNull();
  });

  it('renders an image thumbnail from an object URL derived from the file', () => {
    const fixture = mount({
      attachments: [
        attachment({
          id: 'img-1',
          name: 'photo.png',
          mime: 'image/png',
          size: 4096,
          file: makeFile('photo.png', 'image/png'),
        }),
      ],
    });
    fixture.detectChanges();
    const image = element(fixture).querySelector('.chat-attachment-preview__thumb') as HTMLImageElement;
    expect(image).not.toBeNull();
    expect(image.getAttribute('src')).toBe('blob:photo.png');
    expect(image.getAttribute('alt')).toBe('photo.png');
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(items(fixture)[0].getAttribute('data-kind')).toBe('image');
  });

  it('prefers an existing attachment url over creating a new object URL', () => {
    const fixture = mount({
      attachments: [
        attachment({
          id: 'img-2',
          name: 'photo.png',
          mime: 'image/png',
          url: 'https://example.test/photo.png',
          file: makeFile('photo.png', 'image/png'),
        }),
      ],
    });
    const image = element(fixture).querySelector('.chat-attachment-preview__thumb') as HTMLImageElement;
    expect(image.getAttribute('src')).toBe('https://example.test/photo.png');
    expect(createObjectURL).not.toHaveBeenCalled();
  });

  it('renders an allowed data:image/png thumbnail URL', () => {
    const fixture = mount({
      attachments: [
        attachment({ id: 'img-data', name: 'photo.png', mime: 'image/png', url: 'data:image/png;base64,AAAA' }),
      ],
    });
    const image = element(fixture).querySelector('.chat-attachment-preview__thumb') as HTMLImageElement;
    expect(image).not.toBeNull();
    expect(image.getAttribute('src')).toBe('data:image/png;base64,AAAA');
  });

  it.each([
    ['javascript', 'javascript:alert(1)'],
    ['data:text/html', 'data:text/html,<script>alert(1)</script>'],
  ])('blocks a %s thumbnail URL and renders the fallback icon', (_label, url) => {
    const fixture = mount({
      attachments: [attachment({ id: 'img-blocked', name: 'photo.png', mime: 'image/png', url })],
    });
    const item = items(fixture)[0];
    expect(item.getAttribute('data-kind')).toBe('image');
    expect(item.querySelector('img')).toBeNull();
    expect(item.querySelector('.chat-attachment-preview__fallback-icon')).not.toBeNull();
  });

  it('revokes the object URL when an attachment is removed', () => {
    const fixture = mount({
      attachments: [
        attachment({ id: 'img-3', name: 'photo.png', mime: 'image/png', file: makeFile('photo.png', 'image/png') }),
      ],
    });
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    fixture.componentRef.setInput('attachments', []);
    fixture.detectChanges();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:photo.png');
    expect(fixture.componentInstance.imageUrls()).toEqual({});
  });

  it('renders a truncated 100-character text preview card', () => {
    const text = 'a'.repeat(150);
    const fixture = mount({ attachments: [attachment({ id: 'text-1', name: 'notes.txt', textPreview: text })] });
    const item = items(fixture)[0];
    expect(item.getAttribute('data-kind')).toBe('text');
    expect(item.querySelector('.chat-attachment-preview__excerpt')?.textContent?.trim()).toBe(`${'a'.repeat(100)}…`);
  });

  it('honours a custom maxTextPreview', () => {
    const fixture = mount({
      maxTextPreview: 5,
      attachments: [attachment({ id: 'text-2', name: 'notes.txt', textPreview: 'abcdefgh' })],
    });
    expect(element(fixture).querySelector('.chat-attachment-preview__excerpt')?.textContent?.trim()).toBe('abcde…');
  });

  it('decodes a text file when no preview text is provided', async () => {
    const file = makeFile('decoded.txt', 'text/plain', 'decoded from file');
    const fixture = mount({ attachments: [attachment({ id: 'text-3', name: 'decoded.txt', file })] });
    await flush();
    fixture.detectChanges();
    expect(file.text).toHaveBeenCalledTimes(1);
    expect(element(fixture).querySelector('.chat-attachment-preview__excerpt')?.textContent?.trim()).toBe(
      'decoded from file'
    );
  });

  it('renders a fallback chip for unsupported MIME types', () => {
    const fixture = mount({
      attachments: [attachment({ id: 'file-1', name: 'report.pdf', mime: 'application/pdf', size: 1024 * 1024 * 2 })],
    });
    const item = items(fixture)[0];
    expect(item.getAttribute('data-kind')).toBe('file');
    expect(item.textContent).toContain('report.pdf');
    expect(item.textContent).toContain('2.0 MB');
    expect(item.textContent).toContain('application/pdf');
  });

  it('formats byte sizes and renders the MIME chip', () => {
    const fixture = mount({
      attachments: [
        attachment({ id: 'size-1', name: 'small.txt', size: 512 }),
        attachment({ id: 'size-2', name: 'empty.txt', size: 0 }),
      ],
    });
    const chips = Array.from(element(fixture).querySelectorAll('.chat-attachment-preview__chip')).map((chip) =>
      chip.textContent?.trim()
    );
    expect(chips).toContain('512 B');
    expect(chips).toContain('0 B');
    expect(chips).toContain('text/plain');
  });

  it('renders the image fallback icon when no object URL can be created', () => {
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: undefined });
    const fixture = mount({
      attachments: [
        attachment({
          id: 'img-no-url',
          name: 'photo.png',
          mime: 'image/png',
          file: makeFile('photo.png', 'image/png'),
        }),
      ],
    });
    const item = items(fixture)[0];
    expect(item.getAttribute('data-kind')).toBe('image');
    expect(item.querySelector('img')).toBeNull();
    expect(item.querySelector('.chat-attachment-preview__fallback-icon')).not.toBeNull();
  });

  it('treats XML and JavaScript payloads as text', () => {
    const fixture = mount({
      attachments: [
        attachment({ id: 'xml-1', name: 'doc.xml', mime: 'application/xml', textPreview: '<root />' }),
        attachment({ id: 'js-1', name: 'script.js', mime: 'application/javascript', textPreview: 'export {};' }),
      ],
    });
    expect(items(fixture).map((item) => item.getAttribute('data-kind'))).toEqual(['text', 'text']);
  });

  it('renders nothing in the preview when maxTextPreview is zero', () => {
    const fixture = mount({
      maxTextPreview: 0,
      attachments: [attachment({ id: 'text-4', name: 'notes.txt', textPreview: 'abcdef' })],
    });
    expect(element(fixture).querySelector('.chat-attachment-preview__excerpt')?.textContent?.trim()).toBe('');
  });

  it('swallows text decode failures without breaking the card', async () => {
    const file = new File(['broken'], 'broken.txt', { type: 'text/plain' });
    Object.defineProperty(file, 'text', {
      configurable: true,
      value: vi.fn().mockRejectedValue(new Error('decode failed')),
    });
    const fixture = mount({ attachments: [attachment({ id: 'text-5', name: 'broken.txt', file })] });
    await flush();
    await flush();
    fixture.detectChanges();
    const item = items(fixture)[0];
    expect(item.getAttribute('data-kind')).toBe('text');
    expect(item.querySelector('.chat-attachment-preview__excerpt')?.textContent?.trim()).toBe('');
  });

  it('formats kilobyte sizes', () => {
    const fixture = mount({ attachments: [attachment({ id: 'kb-1', name: 'doc.txt', size: 1536 })] });
    expect(
      Array.from(element(fixture).querySelectorAll('.chat-attachment-preview__chip')).map((chip) =>
        chip.textContent?.trim()
      )
    ).toContain('1.5 KB');
  });

  it('returns 0 B for non-finite sizes', () => {
    const fixture = mount();
    expect(fixture.componentInstance.formatSize(Number.NaN)).toBe('0 B');
    expect(fixture.componentInstance.formatSize(-1)).toBe('0 B');
  });

  it('emits the removed attachment id', () => {
    const fixture = mount({ attachments: [attachment({ id: 'remove-me', name: 'remove.txt' })] });
    const removed: string[] = [];
    fixture.componentInstance.removeEvent.subscribe((id) => removed.push(id));
    const button = removeButton(fixture);
    expect(button.getAttribute('aria-label')).toBe('Remove attachment');
    button.click();
    expect(removed).toEqual(['remove-me']);
  });

  it('revokes every live object URL on destroy', () => {
    const fixture = mount({
      attachments: [
        attachment({ id: 'img-4', name: 'photo.png', mime: 'image/png', file: makeFile('photo.png', 'image/png') }),
      ],
    });
    fixture.destroy();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:photo.png');
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const member of [
      'attachments',
      'maxTextPreview',
      'ariaLabel',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[member as keyof typeof component])).toBe(true);
    expect(typeof component.removeEvent.subscribe).toBe('function');
    expect(isSignal(component.elementClass)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ attachments: [IMAGE], className: 'caller-attachment-preview custom-gap' });
    expect(fixture.componentInstance.elementClass()).toContain(chatAttachmentPreviewTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-attachment-preview custom-gap');
    expect(element(fixture).querySelector('.caller-attachment-preview')).not.toBeNull();
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const fixture = mount({ attachments: [IMAGE, TEXT, FILE] });
    for (const slot of [
      'root',
      'list',
      'itemImage',
      'itemText',
      'itemFile',
      'thumb',
      'fallbackIcon',
      'textCard',
      'name',
      'excerpt',
      'meta',
      'chip',
      'removeButton',
    ] as const) {
      expectSlotRendered(element(fixture), chatAttachmentPreviewTheme[slot]);
    }
    expect(items(fixture).map((item) => item.getAttribute('data-kind'))).toEqual(['image', 'text', 'file']);
    expect(element(fixture).querySelector('[aria-label="Attachments"]')).not.toBeNull();
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const style = document.createElement('style');
    style.dataset['attachmentPreviewCoreCss'] = 'true';
    style.textContent = coreCss;
    document.head.append(style);
    const fixture = mount({ attachments: [IMAGE, FILE] });
    expect(items(fixture)[0].classList.contains('bg-gray-100')).toBe(true);
    expect(items(fixture)[1].classList.contains('bg-white')).toBe(true);
    expect(compiledRule('bg-gray-100')).toContain('background-color:var(--color-gray-100)');
    expect(compiledRule('bg-white')).toContain('background-color:var(--color-white)');
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const fixture = mount({ attachments: [FILE] });
    darkMode.set(true);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders library components for every control and state', () => {
    const fixture = mount({ attachments: [IMAGE, FILE] });
    expect(element(fixture).querySelectorAll('ngx-decaf-button')).toHaveLength(2);
    expect(element(fixture).querySelectorAll('ngx-decaf-chat-icon')).toHaveLength(3);
    expect(element(fixture).querySelectorAll('button, select, input, textarea')).toHaveLength(2);
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount({ attachments: [IMAGE] });
    expect(element(fixture).querySelector('section')?.getAttribute('aria-label')).toBe('Attachments');
    expect(removeButton(fixture).getAttribute('aria-label')).toBe('Remove attachment');
    fixture.componentRef.setInput('ariaLabel', 'Files attached to this message');
    fixture.detectChanges();
    expect(element(fixture).querySelector('section')?.getAttribute('aria-label')).toBe(
      'Files attached to this message'
    );
    fixture.componentRef.setInput('className', 'accessible-override');
    fixture.detectChanges();
    expect(element(fixture).querySelector('.accessible-override')).not.toBeNull();
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount({ attachments: [IMAGE, FILE] });
    for (const button of Array.from(element(fixture).querySelectorAll('button')) as HTMLButtonElement[]) {
      compiledOutline(button);
      expect(button.classList.contains('min-h-6')).toBe(true);
      expect(button.classList.contains('min-w-6')).toBe(true);
    }
    expect(compiledRule('min-h-6')).toContain('min-height:calc(var(--spacing) * 6)');
    expect(coreCss).toContain('--spacing:.25rem');
  });
});
