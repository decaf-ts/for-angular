import { Component } from '@angular/core';
import { ElementRef, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, DcfButtonComponent, DcfEmptyStateComponent, NgxMediaService } from '@decaf-ts/for-angular';
import { of, Subject } from 'rxjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DcfChatArtifactComponent } from './chat-artifact.component';
import { chatArtifactTheme } from './theme';
import '../../../assets/core.css';

const labels: Record<string, string> = {
  'component.agent.artifact.title': 'Artifact',
  'component.agent.artifact.untitled': 'Untitled artifact',
  'component.agent.artifact.image_alt': 'Artifact preview',
  'component.agent.artifact.image_unavailable': 'Image preview unavailable.',
  'component.agent.artifact.streaming': 'Streaming content…',
  'component.agent.artifact.content': 'Artifact content',
  'component.agent.artifact.kind.text': 'text',
  'component.agent.artifact.kind.code': 'code',
  'component.agent.artifact.kind.image': 'image',
  'component.agent.artifact.kind.sheet': 'sheet',
  'component.agent.artifact.visibility.private': 'private',
  'component.agent.artifact.visibility.shared': 'shared',
  'component.agent.artifact.visibility.public': 'public',
  'component.agent.artifact.close': 'Close artifact',
};
const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
function translate(key: string, params?: Record<string, unknown>): string {
  return Object.entries(params ?? {}).reduce(
    (text, [name, value]) => text.replaceAll(`{{${name}}}`, String(value)),
    labels[key] ?? key
  );
}
function mediaService(): object {
  return {
    isDarkModeSignal: signal(false),
    toggleClass: (e: ElementRef<HTMLElement>, n: string, v: boolean) => e.nativeElement.classList.toggle(n, v),
  };
}
@Component({
  standalone: true,
  imports: [DcfChatArtifactComponent, DcfButtonComponent],
  template: `<ngx-decaf-chat-artifact title="Quarterly report" kind="code"
    ><ngx-decaf-button artifact-actions [unstyled]="true">Share</ngx-decaf-button>
    <p class="host-body">Projected artifact body</p></ngx-decaf-chat-artifact
  >`,
})
class ChatArtifactHostComponent {}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatArtifactComponent> {
  TestBed.resetTestingModule();
  const changes = new Subject<unknown>();
  TestBed.configureTestingModule({
    imports: [DcfChatArtifactComponent],
    providers: [
      provideRouter([]),
      { provide: NgxMediaService, useValue: mediaService() },
      {
        provide: TranslateService,
        useValue: {
          currentLang: 'en',
          onLangChange: changes,
          onDefaultLangChange: changes,
          onFallbackLangChange: changes,
          onTranslationChange: changes,
          instant: translate,
          get: (key: string, params?: Record<string, unknown>) => of(translate(key, params)),
          getCurrentLang: () => 'en',
          getFallbackLang: () => 'en',
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(DcfChatArtifactComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}
function host(fixture: ComponentFixture<DcfChatArtifactComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}
function expectSlot(root: HTMLElement, classes: string, slot: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(
    Array.from(root.querySelectorAll<HTMLElement>('*')).some((el) =>
      tokens.every((token) => el.classList.contains(token))
    ),
    slot
  ).toBe(true);
}

describe('DcfChatArtifactComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const c = mount().componentInstance;
    for (const key of [
      'title',
      'kind',
      'visibility',
      'streaming',
      'content',
      'imageAlt',
      'closable',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[key as keyof typeof c])).toBe(true);
    expect(typeof c.closeEvent.subscribe).toBe('function');
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatArtifactTheme.root);
    expect(host(fixture).querySelector('aside')?.classList.contains('caller-width')).toBe(true);
  });
  it('renders every theme slot and every union key with its fallback', () => {
    const fixture = mount({ title: 'Report', content: 'body', streaming: true, kind: 'text' });
    const root = host(fixture);
    for (const key of [
      'root',
      'header',
      'kind',
      'icon',
      'title',
      'actions',
      'visibility',
      'close',
      'body',
      'content',
      'streamingContent',
      'footer',
    ] as const)
      expectSlot(root, chatArtifactTheme[key], key);
    for (const kind of ['text', 'code', 'image', 'sheet'] as const) {
      fixture.componentRef.setInput('kind', kind);
      fixture.detectChanges();
      expect(host(fixture).querySelector(`[data-kind="${kind}"]`)).toBeTruthy();
      const badge = host(fixture).querySelector(`[data-kind="${kind}"]`) as HTMLElement;
      expect(chatArtifactTheme.kindState[kind].split(/\s+/).every((token) => badge.classList.contains(token))).toBe(
        true
      );
    }
    for (const visibility of ['private', 'shared', 'public'] as const) {
      fixture.componentRef.setInput('visibility', visibility);
      fixture.detectChanges();
      expect(host(fixture).querySelector(`[data-visibility="${visibility}"]`)).toBeTruthy();
    }
    fixture.componentRef.setInput('kind', 'unexpected');
    fixture.detectChanges();
    expect(fixture.componentInstance.resolvedKind()).toBe('text');
    expect(fixture.componentInstance.kindIcon()).toBe(chatArtifactTheme.kindIcons.text);
    fixture.componentRef.setInput('visibility', 'unexpected');
    fixture.detectChanges();
    expect(fixture.componentInstance.resolvedVisibility()).toBe('private');
    fixture.componentRef.setInput('kind', 'image');
    fixture.componentRef.setInput('content', 'javascript:alert(1)');
    fixture.detectChanges();
    expectSlot(host(fixture), chatArtifactTheme.empty, 'empty');
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const fixture = mount({ kind: 'code', streaming: true, content: 'draft' });
    const root = host(fixture).querySelector('aside') as HTMLElement;
    expect(root.classList.contains('dcf-agent-artifact--streaming')).toBe(true);
    expect(host(fixture).querySelector('.dcf-agent-artifact__content')?.classList.contains('opacity-60')).toBe(true);
    expect(chatArtifactTheme.root).not.toMatch(/\bopacity-/);
    expect(chatArtifactTheme.content).toContain('focus-visible:outline-2');
    expect(coreCss.match(/\.opacity-60\{([^}]+)\}/)?.[1]).toContain('opacity:.6');
    expect(chatArtifactTheme.kindState.code).toContain('text-teal-700');
    expect(chatArtifactTheme.kind).not.toMatch(/\btext-(?:gray-|primary-|teal-|success-)/);
  });
  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const fixture = mount();
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    expect(host(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
  it('renders library components for every control and state', () => {
    const fixture = mount({ closable: true });
    expect(host(fixture).querySelector('ngx-decaf-button')).toBeTruthy();
    expect(host(fixture).querySelectorAll('ngx-decaf-chat-icon')).toHaveLength(3);
    expect(host(fixture).querySelectorAll('button')).toHaveLength(1);
    const unavailable = mount({ kind: 'image', content: 'javascript:alert(1)' });
    expect(unavailable.debugElement.query(By.directive(DcfEmptyStateComponent))).toBeTruthy();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount({ closable: true, imageAlt: 'Caller chart description' });
    expect(host(fixture).querySelector('aside')?.getAttribute('aria-label')).toBe('Artifact');
    expect(host(fixture).querySelector('ngx-decaf-button button')?.getAttribute('aria-label')).toBe('Close artifact');
    const image = mount({
      kind: 'image',
      content: 'https://example.test/chart.png',
      imageAlt: 'Caller chart description',
    });
    expect(host(image).querySelector('img')?.getAttribute('alt')).toBe('Caller chart description');
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount({ content: 'scrollable' });
    const button = host(fixture).querySelector('ngx-decaf-button button') as HTMLButtonElement;
    const content = host(fixture).querySelector('pre') as HTMLElement;
    expect(button.classList.contains('focus-visible:outline-2')).toBe(true);
    expect(content.classList.contains('focus-visible:outline-2')).toBe(true);
    expect(chatArtifactTheme.close).toContain('min-h-11');
    expect(chatArtifactTheme.content).toContain('min-h-6');
    expect(coreCss.match(/focus-visible\\:outline-2[^}]*\{([^}]+)\}/)?.[1]).toContain('outline-width:2px');
  });

  it('renders the title, kind badge, and visibility indicator', () => {
    const fixture = mount({ title: 'Expense summary', kind: 'sheet', visibility: 'shared' });
    const panel = host(fixture).querySelector('aside') as HTMLElement;
    expect(panel.getAttribute('aria-label')).toBe('Expense summary');
    expect(panel.getAttribute('aria-busy')).toBeNull();
    expect(host(fixture).querySelector('.dcf-agent-artifact__title')?.textContent).toContain('Expense summary');
    expect(host(fixture).querySelector('[data-kind]')?.getAttribute('data-kind')).toBe('sheet');
    expect(host(fixture).querySelector('[data-kind]')?.textContent).toContain('sheet');
    expect(host(fixture).querySelector('[data-visibility]')?.getAttribute('data-visibility')).toBe('shared');
  });
  it('falls back to the untitled label', () =>
    expect(host(mount()).querySelector('.dcf-agent-artifact__title')?.textContent).toContain('Untitled artifact'));
  it('renders text content with the streaming state and footer', () => {
    const fixture = mount({ title: 'Draft', streaming: true, content: 'Hello artifact' });
    const panel = host(fixture).querySelector('aside') as HTMLElement;
    expect(panel.classList.contains('dcf-agent-artifact--streaming')).toBe(true);
    expect(panel.getAttribute('aria-busy')).toBe('true');
    expect(host(fixture).querySelector('.dcf-agent-artifact__content')?.textContent).toContain('Hello artifact');
    expect(host(fixture).querySelector('.dcf-agent-artifact__footer')?.textContent).toContain('Streaming content');
  });
  it('renders image artifacts as an image preview', () => {
    const image = host(
      mount({ kind: 'image', content: 'data:image/png;base64,AAAA', imageAlt: 'Generated chart' })
    ).querySelector('img') as HTMLImageElement;
    expect(image).not.toBeNull();
    expect(image.getAttribute('alt')).toBe('Generated chart');
    expect(image.getAttribute('src')).toContain('data:image/png');
  });
  it.each([
    ['https', 'https://example.test/chart.png'],
    ['blob', 'blob:photo'],
    ['data:image/png', 'data:image/png;base64,AAAA'],
  ])('renders an image artifact for an allowed %s source', (_label, source) => {
    const root = host(mount({ kind: 'image', content: source }));
    expect(root.querySelector('img')?.getAttribute('src')).toBe(source);
    expect(root.querySelector('[role="status"]')).toBeNull();
  });
  it.each([
    ['javascript', 'javascript:alert(1)'],
    ['data:text/html', 'data:text/html,<script>alert(1)</script>'],
  ])('blocks a %s image source and renders the unavailable placeholder', (_label, source) => {
    const root = host(mount({ kind: 'image', content: source }));
    const placeholder = root.querySelector('ngx-decaf-empty-state') as HTMLElement;
    expect(root.querySelector('img')).toBeNull();
    expect(placeholder).not.toBeNull();
    expect(placeholder.textContent).toContain('Image preview unavailable.');
  });
  it('emits close when the close button is clicked', () => {
    const fixture = mount({ title: 'Closable' });
    let closed = 0;
    fixture.componentInstance.closeEvent.subscribe(() => {
      closed += 1;
    });
    (host(fixture).querySelector('ngx-decaf-button button') as HTMLButtonElement).click();
    expect(closed).toBe(1);
  });
  it('hides the close button when closable is false', () =>
    expect(host(mount({ closable: false })).querySelector('ngx-decaf-button')).toBeNull());
  it('projects the actions slot and the default body', () => {
    TestBed.configureTestingModule({
      imports: [ChatArtifactHostComponent],
      providers: [
        provideRouter([]),
        { provide: NgxMediaService, useValue: mediaService() },
        {
          provide: TranslateService,
          useValue: {
            currentLang: 'en',
            onLangChange: new Subject(),
            onDefaultLangChange: new Subject(),
            onFallbackLangChange: new Subject(),
            onTranslationChange: new Subject(),
            instant: translate,
            get: (key: string) => of(translate(key)),
            getCurrentLang: () => 'en',
            getFallbackLang: () => 'en',
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(ChatArtifactHostComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('ngx-decaf-button')?.textContent).toContain('Share');
    expect(root.querySelector('.host-body')?.textContent).toContain('Projected artifact body');
  });
});
