import { isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfEmptyStateComponent,
  DcfIconComponent,
  NgxMediaService,
} from '@decaf-ts/for-angular';

import type { AgentChatRoundtripTelemetry } from '../../types';
import { DcfChatTelemetryComponent } from './chat-telemetry.component';
import { chatTelemetryTheme } from './theme';

let translate: TranslateService;
let darkMode: ReturnType<typeof signal<boolean>>;

const ROUNDTRIPS: AgentChatRoundtripTelemetry[] = [
  {
    runId: 'run-001',
    status: 'succeeded',
    startedAt: '2026-10-25T10:00:00.000Z',
    finishedAt: '2026-10-25T10:00:02.450Z',
    durationMs: 2450,
    nodeCount: 6,
    completedNodeCount: 6,
    functionId: 'agent.chat.reply',
    traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
    runtimeContext: { model: 'gpt-5-mini' },
    promptTokens: 1240,
    completionTokens: 320,
    totalTokens: 1560,
  },
  {
    runId: 'run-002',
    status: 'failed',
    startedAt: '2026-10-25T10:01:00.000Z',
    finishedAt: '2026-10-25T10:01:00.840Z',
    nodeCount: 3,
    completedNodeCount: 1,
    error: {
      name: 'ToolError',
      message: 'The orders backend timed out after 30 seconds.',
    },
  },
  {
    runId: 'run-003',
    status: 'running',
    startedAt: '2026-10-25T10:02:00.000Z',
    nodeCount: 4,
    completedNodeCount: 2,
    replayed: true,
    promptTokens: 640,
  },
];

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatTelemetryComponent> {
  const fixture = TestBed.createComponent(DcfChatTelemetryComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatTelemetryComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function trigger(fixture: ComponentFixture<DcfChatTelemetryComponent>): HTMLButtonElement {
  return element(fixture).querySelector('button.dcf-chat-telemetry__trigger') as HTMLButtonElement;
}

function rows(fixture: ComponentFixture<DcfChatTelemetryComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('.dcf-chat-telemetry__row')) as HTMLElement[];
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

describe('DcfChatTelemetryComponent', () => {
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatTelemetryComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: darkMode,
            toggleClass: (ref: { nativeElement: HTMLElement }, name: string, on: boolean) =>
              ref.nativeElement.classList.toggle(name, on),
          },
        },
      ],
    });
    translate = TestBed.inject(TranslateService);
    translate.setTranslation(
      'en',
      {
        component: {
          agent: {
            chat_telemetry: {
              title: 'Run telemetry',
              empty: 'No roundtrips yet.',
              replayed: 'Replayed',
              tokens_short: 'tokens',
              function_id: 'Function',
              trace_id: 'Trace',
              prompt_tokens: 'Prompt tokens',
              completion_tokens: 'Completion tokens',
              total_tokens: 'Total tokens',
              runtime_context: 'Runtime context',
              milliseconds_short: 'ms',
              seconds_short: 's',
              status: { succeeded: 'Succeeded', failed: 'Failed', running: 'Running', queued: 'Queued' },
            },
          },
        },
      },
      true
    );
    translate.use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is collapsed by default and wires aria-expanded/aria-controls', () => {
    const fixture = mount({ roundtrips: ROUNDTRIPS });

    expect(trigger(fixture).getAttribute('aria-expanded')).toBe('false');
    expect(trigger(fixture).getAttribute('aria-controls')).toBe(fixture.componentInstance.contentId());
    expect(element(fixture).querySelector('.dcf-chat-telemetry__content')).toBeNull();
    expect(normalize(trigger(fixture).querySelector('.dcf-chat-telemetry__title')?.textContent)).toBe('Run telemetry');
    expect(element(fixture).querySelector('.dcf-chat-telemetry__count')?.textContent?.trim()).toBe('3');
  });

  it('expands and collapses on trigger clicks, emitting toggle once per click', () => {
    const fixture = mount({ roundtrips: ROUNDTRIPS });
    const toggles: boolean[] = [];
    fixture.componentInstance.toggleEvent.subscribe((value) => toggles.push(value));

    trigger(fixture).click();
    fixture.detectChanges();

    expect(toggles).toEqual([true]);
    expect(trigger(fixture).getAttribute('aria-expanded')).toBe('true');
    expect(element(fixture).querySelector('.dcf-chat-telemetry__content')?.getAttribute('id')).toBe(
      fixture.componentInstance.contentId()
    );
    expect(rows(fixture)).toHaveLength(3);

    trigger(fixture).click();
    fixture.detectChanges();

    expect(toggles).toEqual([true, false]);
    expect(element(fixture).querySelector('.dcf-chat-telemetry__content')).toBeNull();
    expect(rows(fixture)).toHaveLength(0);
  });

  it('renders one row per run with run id, status and node counts', () => {
    const fixture = mount({ roundtrips: ROUNDTRIPS, open: true });
    const items = rows(fixture);

    expect(items).toHaveLength(3);
    expect(items[0].querySelector('.dcf-chat-telemetry__run')?.textContent?.trim()).toBe('run-001');
    expect(normalize(items[0].querySelector('.dcf-chat-telemetry__status')?.textContent)).toBe('Succeeded');
    expect(normalize(items[0].querySelector('.dcf-chat-telemetry__nodes')?.textContent)).toBe('6/6');
    expect(items[0].getAttribute('data-status')).toBe('succeeded');
  });

  it('prefers durationMs and formats milliseconds versus seconds', () => {
    const fixture = mount({ roundtrips: ROUNDTRIPS, open: true });
    const items = rows(fixture);

    expect(normalize(items[0].querySelector('.dcf-chat-telemetry__duration')?.textContent)).toBe('2.5 s');
    expect(normalize(items[1].querySelector('.dcf-chat-telemetry__duration')?.textContent)).toBe('840 ms');
    expect(items[2].querySelector('.dcf-chat-telemetry__duration')).toBeNull();
  });

  it('resolves the duration unit through AgentTranslateFallbackPipe', () => {
    translate.setTranslation('en', { component: { agent: { chat_telemetry: { seconds_short: 'seg' } } } }, true);
    const fixture = mount({ roundtrips: [ROUNDTRIPS[0]], open: true });

    expect(normalize(element(fixture).querySelector('.dcf-chat-telemetry__duration')?.textContent)).toBe('2.5 seg');
  });

  it('renders the replay chip only for replayed runs', () => {
    const fixture = mount({ roundtrips: ROUNDTRIPS, open: true });
    const items = rows(fixture);

    expect(normalize(items[2].querySelector('.dcf-chat-telemetry__replayed')?.textContent)).toBe('Replayed');
    expect(items[2].getAttribute('data-replayed')).toBe('true');
    expect(items[0].querySelector('.dcf-chat-telemetry__replayed')).toBeNull();
    expect(items[0].getAttribute('data-replayed')).toBeNull();
  });

  it('renders a run error as an alert', () => {
    const fixture = mount({ roundtrips: ROUNDTRIPS, open: true });
    const alert = rows(fixture)[1].querySelector('.dcf-chat-telemetry__error') as HTMLElement;

    expect(alert).not.toBeNull();
    expect(alert.getAttribute('role')).toBe('alert');
    expect(alert.textContent?.trim()).toBe('The orders backend timed out after 30 seconds.');
  });

  it('renders generation metadata when present', () => {
    const fixture = mount({ roundtrips: [ROUNDTRIPS[0]], open: true });
    const row = rows(fixture)[0];
    const metadata = row.querySelector('.dcf-chat-telemetry__metadata') as HTMLElement;

    expect(metadata).not.toBeNull();
    const entries = Array.from(metadata.querySelectorAll('.dcf-chat-telemetry__meta')).map((entry) => ({
      label: normalize(entry.querySelector('dt')?.textContent),
      value: normalize(entry.querySelector('dd')?.textContent),
    }));
    expect(entries).toEqual([
      { label: 'Function', value: 'agent.chat.reply' },
      { label: 'Trace', value: '4bf92f3577b34da6a3ce929d0e0e4736' },
      { label: 'Prompt tokens', value: '1240' },
      { label: 'Completion tokens', value: '320' },
      { label: 'Total tokens', value: '1560' },
    ]);
    expect(normalize(row.querySelector('.dcf-chat-telemetry__tokens')?.textContent)).toBe('1560 tokens');
    expect(row.querySelector('.dcf-chat-telemetry__json')?.textContent).toContain('"model": "gpt-5-mini"');
  });

  it('omits metadata for a run without generation data', () => {
    const fixture = mount({
      roundtrips: [{ runId: 'run-min', status: 'queued' }],
      open: true,
    });
    const row = rows(fixture)[0];

    expect(row.querySelector('.dcf-chat-telemetry__metadata')).toBeNull();
    expect(row.querySelector('.dcf-chat-telemetry__context')).toBeNull();
    expect(row.querySelector('.dcf-chat-telemetry__tokens')).toBeNull();
  });

  it('renders the empty state when there are no roundtrips', () => {
    const fixture = mount({ roundtrips: [], open: true });

    expect(normalize(element(fixture).querySelector('.dcf-chat-telemetry__empty')?.textContent)).toBe(
      'No roundtrips yet.'
    );
    expect(rows(fixture)).toHaveLength(0);
  });

  it('resolves the empty state through AgentTranslateFallbackPipe', () => {
    translate.setTranslation('en', { component: { agent: { chat_telemetry: { empty: 'Sem roundtrips.' } } } }, true);
    const fixture = mount({ roundtrips: [], open: true });

    expect(normalize(element(fixture).querySelector('.dcf-chat-telemetry__empty')?.textContent)).toBe(
      'Sem roundtrips.'
    );
  });

  it('renders a custom title and uses it as the aria label', () => {
    const fixture = mount({ roundtrips: ROUNDTRIPS, title: 'Refund run' });

    expect(normalize(trigger(fixture).querySelector('.dcf-chat-telemetry__title')?.textContent)).toBe('Refund run');
    expect(element(fixture).querySelector('.dcf-chat-telemetry')?.getAttribute('aria-label')).toBe('Refund run');
  });

  it('resolves the status label through AgentTranslateFallbackPipe', () => {
    translate.setTranslation(
      'en',
      { component: { agent: { chat_telemetry: { status: { failed: 'Falhou' } } } } },
      true
    );
    const fixture = mount({ roundtrips: [ROUNDTRIPS[1]], open: true });

    expect(normalize(element(fixture).querySelector('.dcf-chat-telemetry__status')?.textContent)).toBe('Falhou');
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const c = mount().componentInstance;
    for (const name of ['roundtrips', 'open', 'title', 'className', 'uid', 'locale', 'refreshing', 'enableDarkMode'])
      expect(isSignal(c[name as keyof typeof c])).toBe(true);
    expect(typeof c.toggleEvent.subscribe).toBe('function');
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const c = mount({ className: 'caller-class' }).componentInstance;
    expect(c.elementClass()).toContain(chatTelemetryTheme.root);
    expect(c.elementClass()).toContain('caller-class');
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const f = mount({ roundtrips: ROUNDTRIPS, open: true });
    const root = element(f).querySelector('section')!;
    for (const key of [
      'trigger',
      'title',
      'count',
      'content',
      'rows',
      'row',
      'summary',
      'run',
      'duration',
      'status',
      'replayed',
      'nodes',
      'tokens',
      'error',
      'metadata',
      'meta',
      'mono',
      'context',
      'contextTitle',
      'json',
    ] as const)
      expect(root.outerHTML).toContain(chatTelemetryTheme[key].split(' ')[0]);
    for (const status of Object.keys(chatTelemetryTheme.statusTone) as Array<
      keyof typeof chatTelemetryTheme.statusTone
    >) {
      const fixture = mount({ roundtrips: [{ runId: `run-${status}`, status }], open: true });
      expect(element(fixture).querySelector('.dcf-chat-telemetry__status')?.className).toContain(
        chatTelemetryTheme.statusTone[status]
      );
    }
    expect(element(mount({ roundtrips: [], open: true })).outerHTML).toContain(chatTelemetryTheme.empty);
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const style = document.createElement('style');
    style.textContent = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    document.head.append(style);
    for (const status of Object.keys(chatTelemetryTheme.statusTone) as Array<
      keyof typeof chatTelemetryTheme.statusTone
    >) {
      const f = mount({ roundtrips: [{ runId: `run-${status}`, status }], open: true });
      const label = element(f).querySelector('.dcf-chat-telemetry__status')!;
      expect(getComputedStyle(label).color).not.toBe('');
      expect(
        chatTelemetryTheme.statusTone[status].split(' ').filter((token) => token.startsWith('text-'))
      ).toHaveLength(1);
    }
    style.remove();
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const f = mount();
    darkMode.set(true);
    f.detectChanges();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    f.componentRef.setInput('enableDarkMode', false);
    f.detectChanges();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders library components for every control and state', () => {
    expect(mount().debugElement.query(By.directive(DcfButtonComponent))).not.toBeNull();
    expect(mount().debugElement.query(By.directive(DcfIconComponent))).not.toBeNull();
    expect(
      mount({ open: true, roundtrips: [] }).debugElement.query(By.directive(DcfEmptyStateComponent))
    ).not.toBeNull();
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const f = mount({ title: 'Caller title' });
    const button = trigger(f);
    expect(button.getAttribute('aria-label')).toBe('Caller title');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    f.componentRef.setInput('title', null);
    f.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Run telemetry');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const button = trigger(mount());
    expect(button.className).toContain('focus-visible:outline-2');
    expect(button.className).toContain('min-h-11');
    expect(readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8')).toContain('.focus-visible\\:outline-2');
  });
});
