import { readFileSync } from 'fs';
import { join } from 'path';
import { ElementRef, isSignal, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import type { AgentChatAttachment } from '../../types';
import { DcfChatAttachmentPartComponent } from './chat-attachment-part.component';
import { chatAttachmentPartTheme } from './theme';

const IMAGE: AgentChatAttachment = {
  id: 'att-image',
  name: 'photo.png',
  mime: 'image/png',
  size: 42,
  url: 'https://example.test/photo.png',
};

const TEXT: AgentChatAttachment = {
  id: 'att-text',
  name: 'notes.txt',
  mime: 'text/plain',
  size: 42,
  textPreview: 'first line\nsecond line',
};

const FILE: AgentChatAttachment = {
  id: 'att-file',
  name: 'report.pdf',
  mime: 'application/pdf',
  size: 42,
};

let darkMode: ReturnType<typeof signal<boolean>>;
const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');

function compiledRule(className: string): string {
  const selector = `.${className.replaceAll(':', '\\:')}`;
  const start = coreCss.indexOf(selector);
  if (start < 0) throw new Error(`Missing compiled utility ${className}`);
  return coreCss.slice(start, coreCss.indexOf('}', start) + 1);
}

function render(
  inputs: Record<string, unknown> = {}
): ComponentFixture<DcfChatAttachmentPartComponent> {
  const fixture = TestBed.createComponent(DcfChatAttachmentPartComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}

function attachment(overrides: Partial<AgentChatAttachment> = {}): AgentChatAttachment {
  return { ...TEXT, ...overrides };
}

function expectSlotRendered(root: HTMLElement, classes: string, slot: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const found = Array.from(root.querySelectorAll<HTMLElement>('*')).some((element) =>
    tokens.every((token) => element.classList.contains(token))
  );
  expect(found, `${slot} theme slot renders all of its tokens on one element`).toBe(true);
}

describe('DcfChatAttachmentPartComponent', () => {
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatAttachmentPartComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: darkMode,
            toggleClass: (
              element: ElementRef<HTMLElement> | unknown[],
              className: string,
              enabled: boolean
            ) => {
              const target = Array.isArray(element) ? element[0] : element;
              const nativeElement = (target as ElementRef<HTMLElement> | undefined)?.nativeElement;
              nativeElement?.classList.toggle(className, enabled);
            },
          },
        },
      ],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      component: {
        agent: {
          attachment_part: {
            label: 'Attachment',
            empty_preview: 'No text preview available.',
          },
        },
      },
    });
    translate.setDefaultLang('en');
    translate.use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.head.querySelector('[data-attachment-part-core-css]')?.remove();
  });

  it('renders nothing without an attachment', () => {
    expect(render().nativeElement.querySelector('figure')).toBeNull();
  });

  it('renders an image from the attachment URL', () => {
    const host = render({ attachment: IMAGE }).nativeElement as HTMLElement;
    const figure = host.querySelector('figure');
    const image = host.querySelector('img') as HTMLImageElement;
    expect(figure?.getAttribute('data-kind')).toBe('image');
    expect(figure?.getAttribute('aria-label')).toBe('Attachment');
    expect(image.getAttribute('src')).toBe(IMAGE.url);
    expect(image.getAttribute('alt')).toBe('photo.png');
    expect(figure?.textContent).toContain('image/png');
  });

  it('falls back to a named chip for an image without a URL', () => {
    const host = render({ attachment: attachment({ name: 'photo.png', mime: 'image/png' }) }).nativeElement as HTMLElement;
    expect(host.querySelector('img')).toBeNull();
    expect(host.querySelector('.dcf-chat-attachment-part__fallback')?.textContent).toContain('photo.png');
  });

  it.each([
    ['https', 'https://example.test/photo.png'],
    ['blob', 'blob:photo'],
    ['data:image/png', 'data:image/png;base64,AAAA'],
  ])('renders an allowed %s image URL', (_label, url) => {
    const host = render({ attachment: attachment({ ...IMAGE, url }) }).nativeElement as HTMLElement;
    const image = host.querySelector('img') as HTMLImageElement;
    expect(image).not.toBeNull();
    expect(image.getAttribute('src')).toBe(url);
    expect(host.querySelector('.dcf-chat-attachment-part__fallback')).toBeNull();
  });

  it.each([
    ['javascript', 'javascript:alert(1)'],
    ['data:text/html', 'data:text/html,<script>alert(1)</script>'],
  ])('blocks a %s image URL and renders the fallback chip', (_label, url) => {
    const host = render({ attachment: attachment({ ...IMAGE, url }) }).nativeElement as HTMLElement;
    expect(host.querySelector('img')).toBeNull();
    expect(host.querySelector('.dcf-chat-attachment-part__fallback')?.textContent).toContain('photo.png');
    expect(host.querySelector('figure')?.getAttribute('data-kind')).toBe('image');
  });

  it('renders the decoded text box from attachment.textPreview', () => {
    const host = render({ attachment: TEXT }).nativeElement as HTMLElement;
    expect(host.querySelector('figure')?.getAttribute('data-kind')).toBe('text');
    expect(host.querySelector('.dcf-chat-attachment-part__content')?.textContent).toBe('first line\nsecond line');
  });

  it('prefers an explicit text input over the attachment preview', () => {
    const host = render({ attachment: attachment({ textPreview: 'stale' }), text: 'decoded content' }).nativeElement as HTMLElement;
    expect(host.querySelector('.dcf-chat-attachment-part__content')?.textContent).toBe('decoded content');
  });

  it('truncates long text when maxTextLength is set', () => {
    const host = render({ attachment: attachment({ textPreview: 'abcdefgh' }), maxTextLength: 4 }).nativeElement as HTMLElement;
    expect(host.querySelector('.dcf-chat-attachment-part__content')?.textContent).toBe('abcd…');
  });

  it('shows an empty-preview message when no text is available', async () => {
    const fixture = render({ attachment: attachment({ name: 'empty.txt', textPreview: '' }) });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.dcf-chat-attachment-part__content')).toBeNull();
    expect(fixture.nativeElement.querySelector('ngx-decaf-empty-state')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('ngx-decaf-card-title')?.textContent).toContain(
      'No text preview available.'
    );
  });

  it('treats JSON as text', () => {
    const host = render({ attachment: attachment({ name: 'data.json', mime: 'application/json', textPreview: '{"ok":true}' }) }).nativeElement as HTMLElement;
    expect(host.querySelector('figure')?.getAttribute('data-kind')).toBe('text');
  });

  it('treats XML and JavaScript payloads as text', () => {
    for (const mime of ['application/xml', 'application/javascript']) {
      const host = render({ attachment: attachment({ mime }) }).nativeElement as HTMLElement;
      expect(host.querySelector('figure')?.getAttribute('data-kind')).toBe('text');
    }
  });

  it('renders a fallback chip for other MIME types', () => {
    const host = render({ attachment: FILE }).nativeElement as HTMLElement;
    expect(host.querySelector('figure')?.getAttribute('data-kind')).toBe('file');
    expect(host.textContent).toContain('report.pdf');
    expect(host.textContent).toContain('application/pdf');
    expect(host.querySelector('img')).toBeNull();
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = render().componentInstance;
    for (const member of [
      'attachment',
      'text',
      'maxTextLength',
      'ariaLabel',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ]) {
      expect(isSignal(component[member as keyof typeof component])).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(typeof (component as unknown as { locale: { set: (value: string) => void } }).locale.set).toBe('function');
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = render({ attachment: FILE, className: 'caller-attachment custom-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatAttachmentPartTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-attachment custom-width');
    expect(fixture.nativeElement.querySelector('figure').className).toContain('caller-attachment');
  });

  it('renders every theme slot and every union key with its fallback', async () => {
    const root = render({ attachment: IMAGE }).nativeElement as HTMLElement;
    for (const classes of [
      chatAttachmentPartTheme.root,
      chatAttachmentPartTheme.image,
      chatAttachmentPartTheme.caption,
      chatAttachmentPartTheme.name,
      chatAttachmentPartTheme.chip,
      chatAttachmentPartTheme.kind.image,
    ]) {
      expectSlotRendered(root, classes, classes);
    }
    const textRoot = render({ attachment: TEXT }).nativeElement as HTMLElement;
    expectSlotRendered(textRoot, chatAttachmentPartTheme.kind.text, 'kind.text');
    expectSlotRendered(textRoot, chatAttachmentPartTheme.text, 'text');
    expectSlotRendered(textRoot, chatAttachmentPartTheme.content, 'content');
    const fileRoot = render({ attachment: FILE }).nativeElement as HTMLElement;
    expectSlotRendered(fileRoot, chatAttachmentPartTheme.kind.file, 'kind.file');
    expectSlotRendered(fileRoot, chatAttachmentPartTheme.fallback, 'fallback');
    const emptyFixture = render({ attachment: TEXT, text: '' });
    await emptyFixture.whenStable();
    emptyFixture.detectChanges();
    expectSlotRendered(emptyFixture.nativeElement, chatAttachmentPartTheme.emptyState, 'emptyState');
    expect(render({ attachment: FILE }).componentInstance.kind()).toBe('file');
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const style = document.createElement('style');
    style.dataset['attachmentPartCoreCss'] = 'true';
    style.textContent = coreCss;
    document.head.append(style);

    const states = [
      { attachment: IMAGE, utility: 'bg-gray-100', expected: 'var(--color-gray-100)' },
      { attachment: TEXT, utility: 'bg-gray-50', expected: 'var(--color-gray-50)' },
      { attachment: FILE, utility: 'bg-white', expected: 'var(--color-white)' },
    ];
    for (const state of states) {
      const root = render({ attachment: state.attachment }).nativeElement as HTMLElement;
      const figure = root.querySelector('figure') as HTMLElement;
      expect(figure.classList.contains(state.utility)).toBe(true);
      expect(compiledRule(state.utility)).toContain(`background-color:${state.expected}`);
      expect(figure.classList.contains('bg-transparent')).toBe(false);
    }
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const fixture = render({ attachment: FILE });
    darkMode.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders library components for every control and state', async () => {
    const fixture = render({ attachment: attachment({ textPreview: '' }) });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-empty-state')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('ngx-decaf-chat-icon')).not.toBeNull();
    expect(fixture.nativeElement.querySelectorAll('button, select, input, textarea')).toHaveLength(0);
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = render({ attachment: FILE });
    const figure = fixture.nativeElement.querySelector('figure');
    expect(figure.getAttribute('role')).toBe('group');
    expect(figure.getAttribute('aria-label')).toBe('Attachment');
    fixture.componentRef.setInput('ariaLabel', 'Attached file');
    fixture.detectChanges();
    expect(figure.getAttribute('aria-label')).toBe('Attached file');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const root = render({ attachment: FILE }).nativeElement as HTMLElement;
    expect(root.querySelectorAll('button, a, input, select, textarea, [tabindex], [role="button"], [role="link"]')).toHaveLength(0);
  });
});
