import { ElementRef, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { of, Subject } from 'rxjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AgentChatArtifactKind, AgentChatArtifactTool } from '../../types';
import { DcfChatArtifactToolbarComponent } from './chat-artifact-toolbar.component';
import { DEFAULT_AGENT_CHAT_ARTIFACT_TOOLS, chatArtifactToolbarTheme } from './theme';
import '../../../assets/core.css';

const labels: Record<string, string> = {
  'component.agent.artifact_toolbar.label': 'Artifact tools',
  'component.agent.artifact_toolbar.text': 'text',
  'component.agent.artifact_toolbar.code': 'code',
  'component.agent.artifact_toolbar.image': 'image',
  'component.agent.artifact_toolbar.sheet': 'sheet',
  'custom.text': 'Custom text',
};
const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatArtifactToolbarComponent> {
  TestBed.resetTestingModule();
  const changes = new Subject<unknown>();
  const resolve = (key: string, params?: Record<string, unknown>): string =>
    Object.entries(params ?? {}).reduce(
      (text, [name, value]) => text.replaceAll(`{{${name}}}`, String(value)),
      labels[key] ?? key
    );
  TestBed.configureTestingModule({
    imports: [DcfChatArtifactToolbarComponent],
    providers: [
      {
        provide: NgxMediaService,
        useValue: {
          isDarkModeSignal: signal(false),
          toggleClass: (e: ElementRef<HTMLElement>, n: string, v: boolean) => e.nativeElement.classList.toggle(n, v),
        },
      },
      {
        provide: TranslateService,
        useValue: {
          currentLang: 'en',
          onLangChange: changes,
          onDefaultLangChange: changes,
          onFallbackLangChange: changes,
          onTranslationChange: changes,
          instant: resolve,
          get: (key: string, params?: Record<string, unknown>) => of(resolve(key, params)),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(DcfChatArtifactToolbarComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}
function host(fixture: ComponentFixture<DcfChatArtifactToolbarComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}
function tools(fixture: ComponentFixture<DcfChatArtifactToolbarComponent>): HTMLElement[] {
  return Array.from(host(fixture).querySelectorAll('ngx-decaf-button'));
}
function nativeButtons(fixture: ComponentFixture<DcfChatArtifactToolbarComponent>): HTMLButtonElement[] {
  return Array.from(host(fixture).querySelectorAll('ngx-decaf-button button'));
}
function expectSlot(root: HTMLElement, classes: string, name: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(
    Array.from(root.querySelectorAll<HTMLElement>('*')).some((el) =>
      tokens.every((token) => el.classList.contains(token))
    ),
    name
  ).toBe(true);
}

describe('DcfChatArtifactToolbarComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const c = mount().componentInstance;
    for (const key of ['tools', 'selected', 'disabled', 'className', 'uid', 'locale', 'refreshing', 'enableDarkMode'])
      expect(isSignal(c[key as keyof typeof c])).toBe(true);
    expect(typeof c.toolSelectedEvent.subscribe).toBe('function');
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatArtifactToolbarTheme.root);
    expect(host(fixture).querySelector('[role="toolbar"]')?.classList.contains('caller-width')).toBe(true);
  });
  it('renders every theme slot and every union key with its fallback', () => {
    const fixture = mount({ selected: 'text' });
    const root = host(fixture);
    expectSlot(root, chatArtifactToolbarTheme.root, 'root');
    expectSlot(root, chatArtifactToolbarTheme.tool, 'tool');
    expectSlot(root, chatArtifactToolbarTheme.toolState.active, 'toolState.active');
    expectSlot(root, chatArtifactToolbarTheme.toolState.inactive, 'toolState.inactive');
    expectSlot(root, chatArtifactToolbarTheme.icon, 'icon');
    expectSlot(root, chatArtifactToolbarTheme.label, 'label');
    for (const kind of ['text', 'code', 'image', 'sheet'] as const)
      expect(chatArtifactToolbarTheme.kindIcons[kind]).toBeTruthy();
    expect(root.querySelector('ngx-decaf-icon use[href$="#tabler-photo"]')).toBeTruthy();
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const fixture = mount({ selected: 'image' });
    const active = nativeButtons(fixture)[2];
    expect(active.classList.contains('bg-primary-50')).toBe(true);
    expect(active.classList.contains('bg-transparent')).toBe(false);
    expect(chatArtifactToolbarTheme.tool).not.toMatch(/\bbg-/);
    expect(coreCss.match(/\.bg-primary-50\{([^}]+)\}/)?.[1]).toContain('background-color:');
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
    const fixture = mount();
    expect(tools(fixture)).toHaveLength(4);
    expect(host(fixture).querySelectorAll('ngx-decaf-chat-icon')).toHaveLength(4);
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount({ selected: 'image', tools: [{ kind: 'text', labelKey: 'custom.text' }] });
    const button = nativeButtons(fixture)[0];
    expect(host(fixture).querySelector('[role="toolbar"]')?.getAttribute('aria-label')).toBe('Artifact tools');
    expect(button.getAttribute('aria-label')).toBe('Custom text');
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    expect(nativeButtons(mount()).every((button) => button.classList.contains('focus-visible:outline-2'))).toBe(true);
    expect(chatArtifactToolbarTheme.tool).toContain('min-h-11');
    expect(chatArtifactToolbarTheme.tool).toContain('min-w-11');
  });

  it('renders the default per-kind tools inside a labelled toolbar', () => {
    const fixture = mount();
    const toolbar = host(fixture).querySelector('[role="toolbar"]') as HTMLElement;
    expect(toolbar.getAttribute('aria-label')).toBe('Artifact tools');
    expect(tools(fixture)).toHaveLength(4);
    expect(tools(fixture).map((button) => button.getAttribute('data-kind'))).toEqual([
      'text',
      'code',
      'image',
      'sheet',
    ]);
  });
  it('exposes the default tool inventory', () => {
    expect(DEFAULT_AGENT_CHAT_ARTIFACT_TOOLS.map((tool) => tool.kind)).toEqual(['text', 'code', 'image', 'sheet']);
  });
  it('reflects the controlled selected tool with aria-pressed', () => {
    const fixture = mount({ selected: 'image' });
    const [text, code, image, sheet] = nativeButtons(fixture);
    expect(text.getAttribute('aria-pressed')).toBe('false');
    expect(code.getAttribute('aria-pressed')).toBe('false');
    expect(image.getAttribute('aria-pressed')).toBe('true');
    expect(image.classList.contains('dcf-agent-artifact-toolbar__tool--active')).toBe(true);
    expect(sheet.getAttribute('aria-pressed')).toBe('false');
  });
  it('selects a tool and emits its kind', () => {
    const fixture = mount();
    const emitted: AgentChatArtifactKind[] = [];
    fixture.componentInstance.toolSelectedEvent.subscribe((kind) => emitted.push(kind));
    nativeButtons(fixture)[1].click();
    fixture.detectChanges();
    expect(emitted).toEqual(['code']);
    expect(fixture.componentInstance.active()).toBe('code');
    expect(nativeButtons(fixture)[1].getAttribute('aria-pressed')).toBe('true');
  });
  it('does not select when disabled', () => {
    const fixture = mount({ disabled: true });
    const emitted: AgentChatArtifactKind[] = [];
    fixture.componentInstance.toolSelectedEvent.subscribe((kind) => emitted.push(kind));
    nativeButtons(fixture)[0].click();
    fixture.detectChanges();
    expect(emitted).toEqual([]);
    expect(nativeButtons(fixture)[0].disabled).toBe(true);
    expect(host(fixture).querySelector('[role="toolbar"]')?.getAttribute('aria-disabled')).toBe('true');
  });
  it('honours per-tool disabled flags and custom labels', () => {
    const fixture = mount({
      tools: [
        { kind: 'text', labelKey: 'custom.text', disabled: true },
        { kind: 'code', icon: 'bot' } satisfies AgentChatArtifactTool,
      ],
    });
    expect(nativeButtons(fixture)[0].disabled).toBe(true);
    expect(fixture.componentInstance.labelKeyFor(fixture.componentInstance.tools()[0])).toBe('custom.text');
    expect(nativeButtons(fixture)[0].textContent).toContain('Custom text');
    expect(nativeButtons(fixture)[1].textContent).toContain('code');
  });
});
