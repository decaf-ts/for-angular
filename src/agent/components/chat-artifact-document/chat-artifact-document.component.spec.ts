import { ElementRef, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, DcfButtonComponent, DcfEmptyStateComponent, NgxMediaService } from '@decaf-ts/for-angular';
import { firstValueFrom } from 'rxjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AgentChatArtifactDocument } from '../../types';
import { DcfChatArtifactDocumentComponent } from './chat-artifact-document.component';
import { chatArtifactDocumentTheme } from './theme';
import '../../../assets/core.css';

const labels: Record<string, string> = {
  'component.agent.artifact_document.label': 'Document artifact',
  'component.agent.artifact_document.tool_call': 'Tool call',
  'component.agent.artifact_document.status.pending': 'Pending',
  'component.agent.artifact_document.status.loading': 'Loading',
  'component.agent.artifact_document.status.succeeded': 'Succeeded',
  'component.agent.artifact_document.status.failed': 'Failed',
  'component.agent.artifact_document.loading': 'Fetching document…',
  'component.agent.artifact_document.error': 'The document could not be loaded.',
  'component.agent.artifact_document.retry': 'Retry',
  'component.agent.artifact_document.empty': 'The document is empty.',
  'component.agent.artifact_document.pending': 'Waiting for the tool result…',
  'component.agent.artifact.kind.text': 'Text',
  'component.agent.artifact.kind.code': 'Code',
  'component.agent.artifact.kind.image': 'Image',
  'component.agent.artifact.kind.sheet': 'Sheet',
};
const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
const DOCUMENT: AgentChatArtifactDocument = {
  id: 'doc-1',
  title: 'Expense report',
  kind: 'text',
  content: 'Line one\nLine two',
  version: 3,
};

async function mount(
  inputs: Record<string, unknown> = {}
): Promise<ComponentFixture<DcfChatArtifactDocumentComponent>> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({
    imports: [DcfChatArtifactDocumentComponent, TranslateModule.forRoot()],
    providers: [
      provideRouter([]),
      {
        provide: NgxMediaService,
        useValue: {
          isDarkModeSignal: signal(false),
          toggleClass: (element: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
            element.nativeElement.classList.toggle(name, enabled),
        },
      },
    ],
  }).compileComponents();
  const translate = TestBed.inject(TranslateService);
  translate.setTranslation('en', labels);
  await firstValueFrom(translate.use('en'));
  const fixture = TestBed.createComponent(DcfChatArtifactDocumentComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
}
function element(fixture: ComponentFixture<DcfChatArtifactDocumentComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}
function expectSlot(root: HTMLElement, classes: string, slot: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(
    Array.from(root.querySelectorAll<HTMLElement>('*')).some((node) =>
      tokens.every((token) => node.classList.contains(token))
    ),
    slot
  ).toBe(true);
}

describe('DcfChatArtifactDocumentComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', async () => {
    const c = (await mount()).componentInstance;
    for (const key of [
      'status',
      'documentId',
      'document',
      'loader',
      'error',
      'toolName',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[key as keyof typeof c])).toBe(true);
    expect(typeof c.loadedEvent.subscribe).toBe('function');
    expect(typeof c.failedEvent.subscribe).toBe('function');
    expect(typeof c.reloadRequestedEvent.subscribe).toBe('function');
  });
  it('joins the theme root classes with the caller className in elementClass', async () => {
    const fixture = await mount({ className: 'caller-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatArtifactDocumentTheme.root);
    expect(element(fixture).querySelector('section')?.classList.contains('caller-width')).toBe(true);
  });
  it('renders every theme slot and every union key with its fallback', async () => {
    const pending = await mount({ toolName: 'fetchReport' });
    expectSlot(element(pending), chatArtifactDocumentTheme.placeholder, 'placeholder');
    expectSlot(element(pending), chatArtifactDocumentTheme.tool, 'tool');
    expectSlot(element(pending), chatArtifactDocumentTheme.toolName, 'toolName');
    expectSlot(element(pending), chatArtifactDocumentTheme.header, 'header');
    expectSlot(element(pending), chatArtifactDocumentTheme.status, 'status');
    expect(chatArtifactDocumentTheme.statusState.pending).toContain('text-gray-600');
    const loading = await mount({ status: 'loading' });
    expect(element(loading).querySelector('ngx-decaf-chat-artifact-skeleton')).toBeTruthy();
    const failed = await mount({ status: 'failed', error: 'Broken', documentId: 'id', loader: vi.fn() });
    for (const key of ['error', 'errorIcon', 'errorMessage', 'retry'] as const)
      expectSlot(element(failed), chatArtifactDocumentTheme[key], key);
    const preview = await mount({ document: DOCUMENT });
    for (const key of ['preview', 'previewHeader', 'kind', 'title', 'version', 'content'] as const)
      expectSlot(element(preview), chatArtifactDocumentTheme[key], key);
    const image = await mount({
      document: { id: 'img', title: 'Chart', kind: 'image', url: 'https://example.test/chart.png' },
    });
    expectSlot(element(image), chatArtifactDocumentTheme.image, 'image');
    expectSlot(element(image), chatArtifactDocumentTheme.kindState.image, 'kindState.image');
    const empty = await mount({ document: { id: 'empty', title: 'Empty', kind: 'text' } });
    expectSlot(element(empty), chatArtifactDocumentTheme.empty, 'empty');
    expect(empty.debugElement.query(By.directive(DcfEmptyStateComponent))).toBeTruthy();
    for (const status of ['pending', 'loading', 'succeeded', 'failed'] as const)
      expect(chatArtifactDocumentTheme.statusState[status]).toBeTruthy();
    for (const kind of ['text', 'code', 'image', 'sheet'] as const)
      expect(chatArtifactDocumentTheme.kindState[kind]).toBeTruthy();
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', async () => {
    const fixture = await mount({ status: 'failed', error: 'Broken' });
    const badge = element(fixture).querySelector('.dcf-agent-artifact-document__status') as HTMLElement;
    expect(badge.classList.contains('dcf-agent-artifact-document__status--failed')).toBe(true);
    expect(chatArtifactDocumentTheme.status).not.toMatch(/\btext-(?:gray-|primary-|green-|red-)/);
    expect(chatArtifactDocumentTheme.statusState.failed).toContain('text-red-700');
    expect(coreCss.match(/\.flex\{([^}]+)\}/)?.[1]).toContain('display:flex');
    expect(chatArtifactDocumentTheme.retry).toContain('focus-visible:outline-2');
  });
  it('receives the dark palette class and ignores it when enableDarkMode is false', async () => {
    const fixture = await mount();
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
  it('renders library components for every control and state', async () => {
    const fixture = await mount({ status: 'loading' });
    expect(element(fixture).querySelector('ngx-decaf-chat-artifact-skeleton')).toBeTruthy();
    const retry = await mount({ status: 'failed', documentId: 'x', loader: vi.fn() });
    expect(retry.debugElement.query(By.directive(DcfButtonComponent))).toBeTruthy();
    expect(element(retry).querySelector('ngx-decaf-button')).toBeTruthy();
    expect(element(retry).querySelectorAll('button')).toHaveLength(1);
    const empty = await mount({ document: { id: 'empty', title: 'Empty', kind: 'text' } });
    expect(empty.debugElement.query(By.directive(DcfEmptyStateComponent))).toBeTruthy();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', async () => {
    const translated = await mount();
    expect(element(translated).querySelector('section')?.getAttribute('aria-label')).toBe(
      labels['component.agent.artifact_document.label']
    );
    const failed = await mount({ status: 'failed', documentId: 'x', loader: vi.fn() });
    expect(element(failed).querySelector('ngx-decaf-button button')?.textContent).toContain(
      labels['component.agent.artifact_document.retry']
    );
    const named = await mount({ toolName: 'exportSummary' });
    expect(element(named).querySelector('.dcf-agent-artifact-document__tool-name')?.textContent).toContain(
      'exportSummary'
    );
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', async () => {
    const fixture = await mount({ status: 'failed', documentId: 'x', loader: vi.fn() });
    const button = element(fixture).querySelector('ngx-decaf-button button') as HTMLButtonElement;
    expect(button.classList.contains('focus-visible:outline-2')).toBe(true);
    expect(button.classList.contains('min-h-11')).toBe(true);
    expect(button.classList.contains('min-w-11')).toBe(true);
    expect(coreCss.match(/focus-visible\\:outline-2[^}]*\{([^}]+)\}/)?.[1]).toContain('outline-width:2px');
  });

  it('renders the tool-call placeholder while pending', async () => {
    const fixture = await mount({ toolName: 'getDocument', documentId: 'doc-1' });
    const section = element(fixture).querySelector('section') as HTMLElement;
    expect(section.getAttribute('data-status')).toBe('pending');
    expect(section.querySelector('.dcf-agent-artifact-document__tool-name')?.textContent).toContain('getDocument');
    expect(element(fixture).querySelector('.dcf-agent-artifact-document__placeholder')?.textContent).toContain(
      'Waiting for the tool result'
    );
  });
  it('renders the loading skeleton while the document is fetched', async () => {
    const fixture = await mount({ status: 'loading', documentId: 'doc-1' });
    expect(element(fixture).querySelector('section')?.getAttribute('aria-busy')).toBe('true');
    expect(element(fixture).querySelector('ngx-decaf-chat-artifact-skeleton')).not.toBeNull();
  });
  it('fetches a referenced document through the loader and emits it', async () => {
    let resolveDocument!: (document: AgentChatArtifactDocument) => void;
    const loader = vi.fn(
      () =>
        new Promise<AgentChatArtifactDocument>((resolve) => {
          resolveDocument = resolve;
        })
    );
    const fixture = await mount({ documentId: 'doc-1', loader });
    const loaded: AgentChatArtifactDocument[] = [];
    fixture.componentInstance.loadedEvent.subscribe((document) => loaded.push(document));
    resolveDocument(DOCUMENT);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(loader).toHaveBeenCalledWith('doc-1');
    expect(loaded).toEqual([DOCUMENT]);
    expect(element(fixture).querySelector('section')?.getAttribute('data-status')).toBe('succeeded');
    expect(element(fixture).querySelector('.dcf-agent-artifact-document__title')?.textContent).toContain(
      'Expense report'
    );
    expect(element(fixture).querySelector('.dcf-agent-artifact-document__version')?.textContent).toContain('v3');
  });
  it('does not refetch the same document id', async () => {
    const loader = vi.fn().mockResolvedValue(DOCUMENT);
    const fixture = await mount({ documentId: 'doc-1', loader });
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.componentRef.setInput('status', 'pending');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(loader).toHaveBeenCalledTimes(1);
  });
  it('renders a failed load and retries the loader', async () => {
    let rejectDocument!: (error: Error) => void;
    const loader = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<AgentChatArtifactDocument>((_resolve, reject) => {
            rejectDocument = reject;
          })
      )
      .mockResolvedValueOnce(DOCUMENT);
    const fixture = await mount({ documentId: 'doc-1', loader });
    const failed: string[] = [];
    fixture.componentInstance.failedEvent.subscribe((message) => failed.push(message));
    rejectDocument(new Error('Not found'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(failed).toEqual(['Not found']);
    expect(element(fixture).querySelector('.dcf-agent-artifact-document__error-message')?.textContent).toContain(
      'Not found'
    );
    (element(fixture).querySelector('ngx-decaf-button button') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(loader).toHaveBeenCalledTimes(2);
    expect(element(fixture).querySelector('.dcf-agent-artifact-document__title')?.textContent).toContain(
      'Expense report'
    );
  });
  it('renders a directly supplied document without invoking a loader', async () => {
    const loader = vi.fn();
    const fixture = await mount({ document: DOCUMENT, loader, documentId: 'doc-1' });
    expect(loader).not.toHaveBeenCalled();
    expect(element(fixture).querySelector('section')?.getAttribute('data-status')).toBe('succeeded');
    expect(element(fixture).querySelector('.dcf-agent-artifact-document__content')?.textContent).toContain('Line one');
  });
  it('truncates long previews', async () => {
    const fixture = await mount({ document: { ...DOCUMENT, content: 'x'.repeat(400) } });
    expect(element(fixture).querySelector('.dcf-agent-artifact-document__content')?.textContent).toContain('…');
  });
  it('renders an image document preview', async () => {
    const fixture = await mount({
      document: { id: 'img-1', title: 'Chart', kind: 'image', url: 'data:image/png;base64,AAAA' },
    });
    const image = element(fixture).querySelector('.dcf-agent-artifact-document__image') as HTMLImageElement;
    expect(image).not.toBeNull();
    expect(image.getAttribute('alt')).toBe('Chart');
    expect(image.getAttribute('src')).toContain('data:image/png');
  });
  it.each([
    ['https', 'https://example.test/chart.png'],
    ['blob', 'blob:photo'],
    ['data:image/png', 'data:image/png;base64,AAAA'],
  ])('renders an image preview for an allowed %s URL', async (_label, url) => {
    const fixture = await mount({ document: { id: 'img-1', title: 'Chart', kind: 'image', url } });
    const image = element(fixture).querySelector('.dcf-agent-artifact-document__image') as HTMLImageElement;
    expect(image).not.toBeNull();
    expect(image.getAttribute('src')).toBe(url);
    expect(element(fixture).querySelector('ngx-decaf-empty-state')).toBeNull();
  });
  it.each([
    ['javascript', 'javascript:alert(1)'],
    ['data:text/html', 'data:text/html,<script>alert(1)</script>'],
  ])('blocks a %s image URL and renders the empty state', async (_label, url) => {
    const fixture = await mount({ document: { id: 'img-1', title: 'Chart', kind: 'image', url } });
    expect(element(fixture).querySelector('.dcf-agent-artifact-document__image')).toBeNull();
    expect(element(fixture).querySelector('ngx-decaf-empty-state')?.textContent).toContain('The document is empty.');
  });
  it('blocks an unsafe content image source and renders the empty state', async () => {
    const fixture = await mount({
      document: { id: 'img-2', title: 'Chart', kind: 'image', content: 'javascript:alert(1)' },
    });
    expect(element(fixture).querySelector('.dcf-agent-artifact-document__image')).toBeNull();
    expect(element(fixture).querySelector('ngx-decaf-empty-state')?.textContent).toContain('The document is empty.');
  });
  it('renders an error alert with an explicit error input', async () => {
    const fixture = await mount({ status: 'failed', error: 'Rate limited' });
    expect(element(fixture).querySelector('.dcf-agent-artifact-document__error')?.getAttribute('role')).toBe('alert');
    expect(element(fixture).querySelector('.dcf-agent-artifact-document__error-message')?.textContent).toContain(
      'Rate limited'
    );
    expect(element(fixture).querySelector('ngx-decaf-button')).toBeNull();
  });
});
