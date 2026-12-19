import { ElementRef, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, DcfButtonComponent, DcfEmptyStateComponent, NgxMediaService } from '@decaf-ts/for-angular';
import { firstValueFrom } from 'rxjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AgentChatConsoleRow } from '../../types';
import { DcfChatArtifactConsoleComponent } from './chat-artifact-console.component';
import { chatArtifactConsoleTheme } from './theme';
import '../../../assets/core.css';

const labels: Record<string, string> = {
  'component.agent.artifact_console.title': 'Output',
  'component.agent.artifact_console.resize': 'Resize output console',
  'component.agent.artifact_console.line': 'line',
  'component.agent.artifact_console.lines': 'lines',
  'component.agent.artifact_console.clear': 'Clear output',
  'component.agent.artifact_console.clear_label': 'Clear',
  'component.agent.artifact_console.aria': 'Console output',
  'component.agent.artifact_console.empty': 'No output yet.',
};
const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
const ROWS: AgentChatConsoleRow[] = [
  { id: '1', level: 'log', text: 'booting', timestamp: '2026-01-01T00:00:00Z' },
  { id: '2', level: 'warn', text: 'slow' },
  { id: '3', level: 'error', text: 'boom' },
];

async function mount(inputs: Record<string, unknown> = {}): Promise<ComponentFixture<DcfChatArtifactConsoleComponent>> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({
    imports: [DcfChatArtifactConsoleComponent, TranslateModule.forRoot()],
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
  const fixture = TestBed.createComponent(DcfChatArtifactConsoleComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}
function element(fixture: ComponentFixture<DcfChatArtifactConsoleComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}
function pointer(clientY: number, currentTarget?: HTMLElement): PointerEvent {
  return {
    clientY,
    pointerId: 1,
    preventDefault: vi.fn(),
    currentTarget: currentTarget ?? null,
  } as unknown as PointerEvent;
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

describe('DcfChatArtifactConsoleComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', async () => {
    const c = (await mount()).componentInstance;
    for (const key of [
      'rows',
      'title',
      'initialHeight',
      'minHeight',
      'maxHeight',
      'resizable',
      'showClear',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[key as keyof typeof c])).toBe(true);
    expect(typeof c.heightChangeEvent.subscribe).toBe('function');
    expect(typeof c.clearedEvent.subscribe).toBe('function');
  });
  it('joins the theme root classes with the caller className in elementClass', async () => {
    const fixture = await mount({ className: 'caller-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatArtifactConsoleTheme.root);
    expect(element(fixture).querySelector('section')?.classList.contains('caller-width')).toBe(true);
  });
  it('renders every theme slot and every union key with its fallback', async () => {
    const fixture = await mount({ rows: ROWS });
    const root = element(fixture);
    for (const key of [
      'root',
      'handle',
      'grip',
      'header',
      'title',
      'count',
      'clear',
      'body',
      'row',
      'level',
      'time',
      'text',
    ] as const)
      expectSlot(root, chatArtifactConsoleTheme[key], key);
    for (const level of ['log', 'info', 'warn', 'error', 'debug'] as const) {
      fixture.componentRef.setInput('rows', [{ id: level, level, text: level }]);
      fixture.detectChanges();
      expect(element(fixture).querySelector(`[data-level="${level}"]`)).toBeTruthy();
      expect(
        chatArtifactConsoleTheme.levelState[level]
          .split(/\s+/)
          .every((token) => element(fixture).querySelector(`[data-level="${level}"]`)?.classList.contains(token))
      ).toBe(true);
    }
    fixture.componentRef.setInput('rows', [{ text: 'fallback level' }]);
    fixture.detectChanges();
    expect(fixture.componentInstance.levelOf({ text: 'fallback level' })).toBe('log');
    const empty = await mount();
    expectSlot(element(empty), chatArtifactConsoleTheme.empty, 'empty');
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', async () => {
    const fixture = await mount({ rows: [{ level: 'error', text: 'failure' }] });
    const row = element(fixture).querySelector('[data-level="error"]') as HTMLElement;
    expect(row.classList.contains('bg-red-950')).toBe(true);
    expect(chatArtifactConsoleTheme.row).not.toMatch(/\bbg-red-950\b/);
    expect(coreCss.match(/\.flex\{([^}]+)\}/)?.[1]).toContain('display:flex');
    expect(chatArtifactConsoleTheme.clear).toContain('focus-visible:outline-2');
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
    const fixture = await mount({ rows: ROWS });
    expect(element(fixture).querySelector('ngx-decaf-button')).toBeTruthy();
    expect(fixture.debugElement.query(By.directive(DcfButtonComponent))).toBeTruthy();
    expect(element(fixture).querySelectorAll('button')).toHaveLength(1);
    expect(element(fixture).querySelector('[role="separator"]')).toBeTruthy();
    expect(element(fixture).querySelector('[role="log"]')).toBeTruthy();
    const empty = await mount({ rows: [] });
    expect(empty.debugElement.query(By.directive(DcfEmptyStateComponent))).toBeTruthy();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', async () => {
    const fixture = await mount();
    const root = element(fixture);
    expect(root.querySelector('section')?.getAttribute('aria-label')).toBe(
      labels['component.agent.artifact_console.title']
    );
    expect(root.querySelector('ngx-decaf-button button')?.getAttribute('aria-label')).toBe(
      labels['component.agent.artifact_console.clear']
    );
    expect(root.querySelector('[role="separator"]')?.getAttribute('aria-label')).toBe(
      labels['component.agent.artifact_console.resize']
    );
    const named = await mount({ title: 'Build logs' });
    expect(element(named).querySelector('section')?.getAttribute('aria-label')).toBe('Build logs');
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', async () => {
    const fixture = await mount();
    const root = element(fixture);
    const handle = root.querySelector('[role="separator"]') as HTMLElement;
    const clear = root.querySelector('ngx-decaf-button button') as HTMLElement;
    expect(handle.getAttribute('tabindex')).toBe('0');
    expect(handle.classList.contains('focus-visible:outline-2')).toBe(true);
    expect(handle.classList.contains('min-h-6')).toBe(true);
    expect(clear.className).toContain('min-h-11');
    expect(clear.className).toContain('min-w-11');
    expect(coreCss.match(/focus-visible\\:outline-2[^}]*\{([^}]+)\}/)?.[1]).toContain('outline-width:2px');
  });

  it('renders the output rows in a live log region', async () => {
    const fixture = await mount({ rows: ROWS, title: 'Build output' });
    const body = element(fixture).querySelector('.dcf-agent-artifact-console__body') as HTMLElement;
    expect(body.getAttribute('role')).toBe('log');
    expect(body.getAttribute('aria-live')).toBe('polite');
    expect(element(fixture).querySelectorAll('.dcf-agent-artifact-console__row').length).toBe(3);
    expect(element(fixture).querySelector('.dcf-agent-artifact-console__title')?.textContent).toContain('Build output');
    expect(element(fixture).querySelectorAll('.dcf-agent-artifact-console__row')[2].getAttribute('data-level')).toBe(
      'error'
    );
  });
  it('renders the empty output state', async () => {
    const fixture = await mount();
    expect(element(fixture).querySelector('.dcf-agent-artifact-console__empty')?.textContent).toContain(
      'No output yet'
    );
    expect(element(fixture).querySelector('.dcf-agent-artifact-console__count')?.textContent).toContain('0');
  });
  it('applies the initial height with clamping', async () => {
    const fixture = await mount({ initialHeight: 260, minHeight: 100, maxHeight: 400 });
    expect(element(fixture).querySelector('.dcf-agent-artifact-console')?.getAttribute('style')).toContain(
      'height: 260px'
    );
    expect(fixture.componentInstance.height()).toBe(260);
  });
  it('clamps heights to the configured bounds', async () => {
    const fixture = await mount({ initialHeight: 999, minHeight: 120, maxHeight: 300 });
    expect(fixture.componentInstance.height()).toBe(300);
    fixture.componentRef.setInput('initialHeight', 10);
    fixture.detectChanges();
    expect(fixture.componentInstance.height()).toBe(120);
  });
  it('resizes by dragging the handle and emits the new height', async () => {
    const fixture = await mount({ initialHeight: 200, minHeight: 120, maxHeight: 400 });
    const emitted: number[] = [];
    fixture.componentInstance.heightChangeEvent.subscribe((height) => emitted.push(height));
    fixture.componentInstance.startResize(pointer(300));
    fixture.componentInstance.onResize(pointer(250));
    fixture.componentInstance.endResize();
    expect(fixture.componentInstance.height()).toBe(250);
    expect(emitted).toEqual([250]);
  });
  it('stops resizing after the pointer is released', async () => {
    const fixture = await mount({ initialHeight: 200 });
    fixture.componentInstance.startResize(pointer(300));
    fixture.componentInstance.endResize();
    fixture.componentInstance.onResize(pointer(100));
    expect(fixture.componentInstance.height()).toBe(200);
  });
  it('never resizes outside the min/max bounds', async () => {
    const fixture = await mount({ initialHeight: 200, minHeight: 150, maxHeight: 260 });
    fixture.componentInstance.startResize(pointer(200));
    fixture.componentInstance.onResize(pointer(0));
    expect(fixture.componentInstance.height()).toBe(260);
    fixture.componentInstance.onResize(pointer(1000));
    expect(fixture.componentInstance.height()).toBe(150);
  });
  it('supports keyboard resizing on the separator handle', async () => {
    const fixture = await mount({ initialHeight: 200, minHeight: 120, maxHeight: 400 });
    const handle = element(fixture).querySelector('.dcf-agent-artifact-console__handle') as HTMLElement;
    const emitted: number[] = [];
    fixture.componentInstance.heightChangeEvent.subscribe((height) => emitted.push(height));
    expect(handle.getAttribute('role')).toBe('separator');
    expect(handle.getAttribute('aria-orientation')).toBe('horizontal');
    expect(handle.getAttribute('aria-valuemin')).toBe('120');
    expect(handle.getAttribute('aria-valuemax')).toBe('400');
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    expect(emitted).toEqual([216, 200, 120, 400]);
    expect(fixture.componentInstance.height()).toBe(400);
  });
  it('emits cleared when the clear button is clicked', async () => {
    const fixture = await mount({ rows: ROWS });
    let cleared = 0;
    fixture.componentInstance.clearedEvent.subscribe(() => cleared++);
    (element(fixture).querySelector('ngx-decaf-button button') as HTMLButtonElement).click();
    expect(cleared).toBe(1);
  });
  it('hides the resize handle and clear action when not requested', async () => {
    const fixture = await mount({ resizable: false, showClear: false, rows: ROWS });
    expect(element(fixture).querySelector('.dcf-agent-artifact-console__handle')).toBeNull();
    expect(element(fixture).querySelector('.dcf-agent-artifact-console__clear')).toBeNull();
  });
});
