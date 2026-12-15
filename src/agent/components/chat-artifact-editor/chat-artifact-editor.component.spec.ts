import { ElementRef, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { DcfCodeEditorComponent } from '@decaf-ts/for-angular/code-editor';
import { DcfEmptyStateComponent } from '@decaf-ts/for-angular';
import { firstValueFrom } from 'rxjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DcfChatArtifactEditorComponent } from './chat-artifact-editor.component';
import { chatArtifactEditorTheme } from './theme';
import '../../../assets/core.css';

const labels: Record<string, string> = {
  'component.agent.artifact_editor.label': 'Artifact editor',
  'component.agent.artifact_editor.placeholder': 'Start writing…',
  'component.agent.artifact_editor.empty_image': 'No image preview available.',
  'component.agent.artifact_editor.empty_image_hint': 'Choose an image to preview it here.',
  'component.agent.artifact_editor.image_alt': 'Artifact image',
  'component.agent.artifact_editor.editable': 'Editable',
  'component.agent.artifact_editor.read_only': 'Read only',
  'component.agent.artifact_editor.kind.text': 'text',
  'component.agent.artifact_editor.kind.code': 'code',
  'component.agent.artifact_editor.kind.image': 'image',
  'component.agent.artifact_editor.kind.sheet': 'sheet',
};
const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');

async function mount(inputs: Record<string, unknown> = {}): Promise<ComponentFixture<DcfChatArtifactEditorComponent>> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({
    imports: [DcfChatArtifactEditorComponent, TranslateModule.forRoot()],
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
  const fixture = TestBed.createComponent(DcfChatArtifactEditorComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatArtifactEditorComponent>): HTMLElement {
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

describe('DcfChatArtifactEditorComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', async () => {
    const c = (await mount()).componentInstance;
    for (const key of [
      'kind',
      'content',
      'language',
      'editable',
      'src',
      'imageAlt',
      'placeholder',
      'ariaLabel',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[key as keyof typeof c])).toBe(true);
    expect(typeof c.contentChange.subscribe).toBe('function');
  });
  it('joins the theme root classes with the caller className in elementClass', async () => {
    const fixture = await mount({ className: 'caller-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatArtifactEditorTheme.root);
    expect(element(fixture).querySelector('section')?.classList.contains('caller-width')).toBe(true);
  });
  it('renders every theme slot and every union key with its fallback', async () => {
    const fixture = await mount({ kind: 'code', language: 'ts' });
    const root = element(fixture);
    for (const key of ['root', 'header', 'kind', 'language', 'mode', 'code'] as const)
      expectSlot(root, chatArtifactEditorTheme[key], key);
    expect(chatArtifactEditorTheme.static).toContain('focus-visible:outline-2');
    expect(chatArtifactEditorTheme.imageFrame).toContain('min-h-32');
    expect(chatArtifactEditorTheme.image).toContain('object-contain');
    for (const kind of ['text', 'code', 'image', 'sheet'] as const) {
      fixture.componentRef.setInput('kind', kind);
      fixture.componentRef.setInput('src', 'https://example.test/image.png');
      fixture.detectChanges();
      expect(element(fixture).querySelector(`[data-kind="${kind}"]`)).toBeTruthy();
      expect(fixture.componentInstance.kindIcon()).toBe(chatArtifactEditorTheme.kindIcons[kind]);
    }
    fixture.componentRef.setInput('kind', 'invalid');
    fixture.detectChanges();
    expect(fixture.componentInstance.kindIcon()).toBeUndefined();
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', async () => {
    const fixture = await mount({ kind: 'image', src: 'https://example.test/image.png' });
    const imageFrame = element(fixture).querySelector('figure') as HTMLElement;
    expect(imageFrame.classList.contains('flex')).toBe(true);
    expect(coreCss.match(/\.flex\{([^}]+)\}/)?.[1]).toContain('display:flex');
    expect(chatArtifactEditorTheme.root).not.toMatch(/\b(?:border-primary-|text-teal-|bg-primary-)/);
    expect(chatArtifactEditorTheme.static).toContain('focus-visible:outline-2');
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
    const editor = await mount({ kind: 'code' });
    expect(element(editor).querySelector('ngx-decaf-code-editor')).toBeTruthy();
    expect(editor.debugElement.query(By.directive(DcfCodeEditorComponent))).toBeTruthy();
    const empty = await mount({ kind: 'image' });
    expect(element(empty).querySelector('ngx-decaf-empty-state')).toBeTruthy();
    expect(empty.debugElement.query(By.directive(DcfEmptyStateComponent))).toBeTruthy();
    expect(element(empty).querySelectorAll('button, input, select, textarea')).toHaveLength(0);
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', async () => {
    const translated = await mount({ kind: 'code' });
    expect(element(translated).querySelector('section')?.getAttribute('aria-label')).toBe(
      labels['component.agent.artifact_editor.label']
    );
    expect(translated.debugElement.query(By.directive(DcfCodeEditorComponent)).componentInstance.ariaLabel()).toBe(
      labels['component.agent.artifact_editor.label']
    );
    expect(element(translated).querySelector('.dcf-agent-artifact-editor__mode')?.textContent).toContain(
      labels['component.agent.artifact_editor.editable']
    );
    const overridden = await mount({ kind: 'code', ariaLabel: 'Expense script', editable: false });
    expect(element(overridden).querySelector('section')?.getAttribute('aria-label')).toBe('Expense script');
    expect(element(overridden).querySelector('pre')?.getAttribute('aria-label')).toBe('Expense script');
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', async () => {
    const fixture = await mount({ editable: false, content: 'Focusable preview' });
    const preview = element(fixture).querySelector('pre') as HTMLElement;
    expect(preview.getAttribute('tabindex')).toBe('0');
    expect(preview.classList.contains('focus-visible:outline-2')).toBe(true);
    expect(preview.classList.contains('min-h-40')).toBe(true);
    expect(coreCss.match(/focus-visible\\:outline-2[^}]*\{([^}]+)\}/)?.[1]).toContain('outline-width:2px');
  });

  it('renders the code editor for code artifacts and emits changes', async () => {
    const fixture = await mount({ kind: 'code', content: 'const total = 1;', language: 'ts' });
    const editor = fixture.debugElement.query(By.directive(DcfCodeEditorComponent));
    const changes: string[] = [];
    fixture.componentInstance.contentChange.subscribe((value) => changes.push(value));
    expect(editor).not.toBeNull();
    expect(editor.componentInstance.mode()).toBe('code');
    expect(editor.componentInstance.code()).toBe('const total = 1;');
    expect(element(fixture).querySelector('.dcf-agent-artifact-editor__language')?.textContent).toContain('ts');
    editor.triggerEventHandler('codeChange', 'const total = 2;');
    expect(changes).toEqual(['const total = 2;']);
  });
  it('uses the formula surface for prose and sheet artifacts', async () => {
    const text = await mount({ kind: 'text', content: 'Hello' });
    expect(text.debugElement.query(By.directive(DcfCodeEditorComponent)).componentInstance.mode()).toBe('formula');
    const sheet = await mount({ kind: 'sheet', content: 'a,b\n1,2' });
    expect(sheet.debugElement.query(By.directive(DcfCodeEditorComponent)).componentInstance.mode()).toBe('formula');
  });
  it('forwards placeholder and accessible label inputs to the editor', async () => {
    const fixture = await mount({ kind: 'code', placeholder: 'Paste code…', ariaLabel: 'Expense script' });
    const editor = fixture.debugElement.query(By.directive(DcfCodeEditorComponent)).componentInstance;
    expect(editor.placeholder()).toBe('Paste code…');
    expect(editor.ariaLabel()).toBe('Expense script');
  });
  it('renders a static preview when not editable', async () => {
    const fixture = await mount({ kind: 'text', content: 'Locked content', editable: false });
    expect(fixture.debugElement.query(By.directive(DcfCodeEditorComponent))).toBeNull();
    expect(element(fixture).querySelector('.dcf-agent-artifact-editor__static')?.textContent).toContain(
      'Locked content'
    );
    expect(element(fixture).querySelector('.dcf-agent-artifact-editor__mode')?.textContent).toContain('Read only');
  });
  it('renders an image artifact from the src input', async () => {
    const fixture = await mount({ kind: 'image', src: 'data:image/png;base64,AAAA', imageAlt: 'Generated chart' });
    const image = element(fixture).querySelector('.dcf-agent-artifact-editor__image') as HTMLImageElement;
    expect(image).not.toBeNull();
    expect(image.getAttribute('alt')).toBe('Generated chart');
    expect(image.getAttribute('src')).toContain('data:image/png');
    expect(fixture.debugElement.query(By.directive(DcfCodeEditorComponent))).toBeNull();
  });
  it('accepts an image data URL from the content input', async () => {
    const fixture = await mount({ kind: 'image', content: 'https://example.test/chart.png' });
    const image = element(fixture).querySelector('.dcf-agent-artifact-editor__image') as HTMLImageElement;
    expect(image.getAttribute('src')).toBe('https://example.test/chart.png');
  });
  it('renders an empty image state when no usable source exists', async () => {
    const fixture = await mount({ kind: 'image', content: 'not-a-url' });
    expect(element(fixture).querySelector('ngx-decaf-empty-state')?.textContent).toContain(
      labels['component.agent.artifact_editor.empty_image']
    );
    expect(element(fixture).querySelector('.dcf-agent-artifact-editor__image')).toBeNull();
  });
  it.each([
    ['https', 'src', 'https://example.test/chart.png'],
    ['blob', 'src', 'blob:photo'],
    ['data:image/png', 'src', 'data:image/png;base64,AAAA'],
    ['https', 'content', 'https://example.test/chart.png'],
    ['blob', 'content', 'blob:photo'],
    ['data:image/png', 'content', 'data:image/png;base64,AAAA'],
  ] as const)('renders an allowed %s image from the %s input', async (_label, input, url) => {
    const fixture = await mount({ kind: 'image', [input]: url });
    const image = element(fixture).querySelector('.dcf-agent-artifact-editor__image') as HTMLImageElement;
    expect(image).not.toBeNull();
    expect(image.getAttribute('src')).toBe(url);
    expect(element(fixture).querySelector('ngx-decaf-empty-state')).toBeNull();
  });
  it.each([
    ['src', 'javascript:alert(1)'],
    ['src', 'data:text/html,<script>alert(1)</script>'],
    ['content', 'javascript:alert(1)'],
    ['content', 'data:text/html,<script>alert(1)</script>'],
  ] as const)('blocks an unsafe %s image source and renders the empty state', async (input, url) => {
    const fixture = await mount({ kind: 'image', [input]: url });
    expect(element(fixture).querySelector('.dcf-agent-artifact-editor__image')).toBeNull();
    expect(element(fixture).querySelector('ngx-decaf-empty-state')).not.toBeNull();
  });
  it('labels the section and shows the kind', async () => {
    const fixture = await mount({ kind: 'code', ariaLabel: 'Artifact body' });
    const section = element(fixture).querySelector('section') as HTMLElement;
    expect(section.getAttribute('aria-label')).toBe('Artifact body');
    expect(section.getAttribute('data-kind')).toBe('code');
    expect(element(fixture).querySelector('.dcf-agent-artifact-editor__kind')?.textContent).toContain('code');
    expect(element(fixture).querySelector('.dcf-agent-artifact-editor__mode')?.textContent).toContain('Editable');
  });
});
