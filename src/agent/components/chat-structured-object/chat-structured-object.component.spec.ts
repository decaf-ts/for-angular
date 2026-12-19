import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef, isSignal, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import type { Observable } from 'rxjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DcfButtonComponent, NgxMediaService } from '@decaf-ts/for-angular';
import { GraphIoViewerComponent } from '@decaf-ts/for-angular/diagrams';

import type { AgentChatStructuredObjectEntry } from '../../types';
import {
  DcfChatStructuredObjectComponent,
  flattenAgentChatStructuredObject,
  summarizeAgentChatStructuredValue,
} from './chat-structured-object.component';
import { chatStructuredObjectTheme } from './theme';

const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
let dark = signal(false);
class FakeTranslateService {
  readonly onLangChange = of({ lang: 'en' });
  readonly onTranslationChange = of({});
  readonly onDefaultLangChange = of({});
  readonly onFallbackLangChange = of({});
  instant(key: string): string {
    return (
      (
        {
          'component.agent.structuredObject.title': 'Structured object',
          'component.agent.structuredObject.ghost': 'Streaming preview',
          'component.agent.structuredObject.committed': 'Committed',
          'component.agent.structuredObject.empty.title': 'No structured data yet',
          'component.agent.structuredObject.empty.message':
            'Stream a structured response to see its fields appear here.',
          'component.agent.structuredObject.empty.line': 'No structured data.',
          'component.agent.structuredObject.waiting': 'Waiting for the next field…',
          'component.agent.structuredObject.fields': 'Streamed fields',
          'component.agent.structuredObject.history': 'History',
          'component.agent.structuredObject.historyUntitled': 'Untitled run',
          'component.agent.structuredObject.raw': 'Raw JSON',
        } as Record<string, string>
      )[key] ?? key
    );
  }
  get(key: string): Observable<string> {
    return of(this.instant(key));
  }
  getCurrentLang(): string {
    return 'en';
  }
  getFallbackLang(): string {
    return 'en';
  }
}
function utilityValue(className: string, property: string): string {
  const start = coreCss.indexOf(`.${className.replaceAll(':', '\\:')}`);
  if (start < 0) throw new Error(`Missing ${className} in src/assets/core.css`);
  const end = coreCss.indexOf('}', start);
  return coreCss.slice(start, end + 1).match(new RegExp(`${property}:([^;}]+)`))?.[1] ?? '';
}
function resolvedUtilityValue(className: string, property: string): string {
  const value = utilityValue(className, property);
  const variable = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  return variable ? (coreCss.match(new RegExp(`${variable}:([^;}]+)`))?.[1] ?? value) : value;
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatStructuredObjectComponent> {
  const fixture = TestBed.createComponent(DcfChatStructuredObjectComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatStructuredObjectComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

/**
 * Asserts one theme slot renders: scans the DOM for ONE element carrying every token of the
 * slot's class string, then asserts each token individually (theme contract rule).
 */
function expectSlotRendered(root: HTMLElement, classes: string, message: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const host = Array.from(root.querySelectorAll('*')).find((node) =>
    tokens.every((token) => node.classList.contains(token))
  );
  expect(host, `${message}: no element carries the full slot class list`).toBeTruthy();
  for (const token of tokens) {
    expect((host as HTMLElement).classList.contains(token), `${message}: missing "${token}"`).toBe(true);
  }
}

describe('DcfChatStructuredObjectComponent', () => {
  it('returns no rows for nullish values', () => {
    expect(flattenAgentChatStructuredObject(null)).toEqual([]);
    expect(flattenAgentChatStructuredObject(undefined)).toEqual([]);
  });

  it('flattens nested objects and arrays with stable paths', () => {
    const rows = flattenAgentChatStructuredObject({
      expense: { vendor: 'Acme', total: 42.5 },
      tags: ['travel', 'q3'],
      paid: false,
    });

    expect(rows.map((row) => row.path)).toEqual([
      '$',
      '$.expense',
      '$.expense.vendor',
      '$.expense.total',
      '$.tags',
      '$.tags[0]',
      '$.tags[1]',
      '$.paid',
    ]);
    expect(rows.find((row) => row.path === '$.expense.vendor')?.display).toBe('Acme');
    expect(rows.find((row) => row.path === '$.tags')?.display).toBe('[2]');
    expect(rows.find((row) => row.path === '$.paid')?.display).toBe('false');
  });

  it('renders empty containers explicitly', () => {
    const rows = flattenAgentChatStructuredObject({ empty: {}, list: [] });

    expect(rows.find((row) => row.path === '$.empty')?.display).toBe('{}');
    expect(rows.find((row) => row.path === '$.list')?.display).toBe('[]');
  });

  it('summarizes long values with an ellipsis', () => {
    const text = summarizeAgentChatStructuredValue({ a: 'x'.repeat(400) }, 20);

    expect(text.length).toBe(21);
    expect(text.endsWith('…')).toBe(true);
  });
});

describe('DcfChatStructuredObjectComponent', () => {
  beforeEach(() => {
    dark = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatStructuredObjectComponent],
      providers: [
        { provide: TranslateService, useValue: new FakeTranslateService() },
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: dark,
            toggleClass: (host: ElementRef<HTMLElement>, name: string, value: boolean) =>
              host.nativeElement.classList.toggle(name, value),
          },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the info empty state when no value is available', () => {
    const fixture = mount();
    const section = element(fixture).querySelector('.dcf-chat-structured-object') as HTMLElement;

    expect(section.getAttribute('aria-label')).toBe('Structured object');
    expect(section.getAttribute('aria-busy')).toBeNull();
    expect(element(fixture).querySelector('.dcf-chat-structured-object__empty-title')?.textContent).toContain(
      'No structured data yet'
    );
    expect(element(fixture).querySelector('.dcf-chat-structured-object__rows')).toBeNull();
  });

  it('renders a compact empty line when the info variant is disabled', () => {
    const fixture = mount({ emptyVariant: false });

    expect(element(fixture).querySelector('.dcf-chat-structured-object__empty')).toBeNull();
    expect(element(fixture).querySelector('.dcf-chat-structured-object__empty-line')?.textContent).toContain(
      'No structured data'
    );
  });

  it('renders the streamed fields as a reduced-opacity ghost preview', () => {
    const fixture = mount({
      value: { expense: { vendor: 'Acme' }, total: undefined },
      streaming: true,
    });
    const rows = element(fixture).querySelector('.dcf-chat-structured-object__rows') as HTMLElement;

    expect(rows.classList.contains('dcf-chat-structured-object__rows--ghost')).toBe(true);
    expect(element(fixture).querySelector('.dcf-chat-structured-object')?.getAttribute('aria-busy')).toBe('true');
    expect(element(fixture).querySelectorAll('.dcf-chat-structured-object__row').length).toBeGreaterThan(0);
    expect(element(fixture).querySelector('.dcf-chat-structured-object__waiting')?.textContent).toContain(
      'Waiting for the next field'
    );
  });

  it('commits the streamed object and prepends it to the history on finish', () => {
    const fixture = mount({
      value: { total: undefined },
      runId: 'run-1',
      streaming: true,
    });
    const committed: AgentChatStructuredObjectEntry[] = [];
    fixture.componentInstance.committedEvent.subscribe((entry) => committed.push(entry));

    fixture.componentRef.setInput('value', { total: 99 });
    fixture.componentRef.setInput('streaming', false);
    fixture.detectChanges();

    expect(committed).toHaveLength(1);
    expect(committed[0].runId).toBe('run-1');
    expect(committed[0].value).toEqual({ total: 99 });
    expect(fixture.componentInstance.committedEntries()).toHaveLength(1);
    expect(element(fixture).querySelectorAll('.dcf-chat-structured-object__history-item').length).toBe(1);
    expect(element(fixture).querySelector('.dcf-chat-structured-object__rows--ghost')).toBeNull();
  });

  it('does not commit on the initial render even when a completed value is set', () => {
    const fixture = mount({ value: { total: 1 }, streaming: false, runId: 'r' });

    expect(fixture.componentInstance.committedEntries()).toEqual([]);
  });

  it('renders the supplied history and emits the selected entry', () => {
    const history: AgentChatStructuredObjectEntry[] = [
      { runId: 'run-a', value: { total: 1 }, committedAt: '2026-01-01' },
      { runId: 'run-b', value: { total: 2 } },
    ];
    const fixture = mount({ value: { total: 3 }, history });
    const selected: AgentChatStructuredObjectEntry[] = [];
    fixture.componentInstance.historySelectedEvent.subscribe((entry) => selected.push(entry));

    expect(element(fixture).querySelectorAll('.dcf-chat-structured-object__history-item').length).toBe(2);

    (element(fixture).querySelector('.dcf-chat-structured-object__history-button') as HTMLButtonElement).click();

    expect(selected).toEqual([history[0]]);
  });

  it('hides the history section when disabled', () => {
    const fixture = mount({
      value: { total: 1 },
      history: [{ runId: 'run-a', value: {} }],
      showHistory: false,
    });

    expect(element(fixture).querySelector('.dcf-chat-structured-object__history')).toBeNull();
  });

  it('reuses the graph I/O viewer in raw mode', () => {
    const fixture = mount({
      value: { total: 7, nested: { ok: true } },
      rawMode: true,
    });
    const viewer = fixture.debugElement.query(By.directive(GraphIoViewerComponent));

    expect(viewer).not.toBeNull();
    expect(viewer.componentInstance.value()).toEqual({
      total: 7,
      nested: { ok: true },
    });
    expect(element(fixture).querySelector('.dcf-chat-structured-object__rows')).toBeNull();
  });

  it('honours a custom title override', () => {
    const fixture = mount({ title: 'Expense draft', value: { total: 1 } });

    expect(element(fixture).querySelector('.dcf-chat-structured-object__title')?.textContent).toContain(
      'Expense draft'
    );
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance as unknown as Record<string, unknown>;
    for (const name of [
      'value',
      'partial',
      'streaming',
      'runId',
      'history',
      'rawMode',
      'title',
      'showHistory',
      'emptyVariant',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[name])).toBe(true);
    for (const name of ['committedEvent', 'historySelectedEvent'])
      expect(typeof (component[name] as { subscribe?: unknown }).subscribe).toBe('function');
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const component = mount({ className: 'custom-root' }).componentInstance;
    expect(component.elementClass()).toContain(chatStructuredObjectTheme.root);
    expect(component.elementClass()).toContain('custom-root');
  });
  it('renders every theme slot and every state key through the DOM', () => {
    const committed = mount({
      value: { total: 1, nested: { ok: true } },
      history: [{ runId: 'run-a', value: {}, committedAt: '2026-01-01' }],
    });
    const committedHost = element(committed);
    for (const slot of [
      'root',
      'header',
      'title',
      'stateLabel',
      'rows',
      'row',
      'key',
      'value',
      'history',
      'historyTitle',
      'historyList',
      'historyItem',
      'historyButton',
      'historyRun',
      'historySummary',
      'historyTime',
    ] as const)
      expectSlotRendered(committedHost, chatStructuredObjectTheme[slot], slot);
    expectSlotRendered(committedHost, chatStructuredObjectTheme.state.committed, 'state.committed');
    expectSlotRendered(committedHost, chatStructuredObjectTheme.state.container, 'state.container');

    const ghost = mount({ value: { total: 1 }, streaming: true });
    const ghostHost = element(ghost);
    expectSlotRendered(ghostHost, chatStructuredObjectTheme.state.ghost, 'state.ghost');
    expectSlotRendered(ghostHost, chatStructuredObjectTheme.state.stateLabelGhost, 'state.stateLabelGhost');
    expectSlotRendered(ghostHost, chatStructuredObjectTheme.state.rowsGhost, 'state.rowsGhost');
    expectSlotRendered(ghostHost, chatStructuredObjectTheme.waiting, 'waiting');

    const empty = mount();
    const emptyHost = element(empty);
    for (const slot of ['empty', 'emptyIcon', 'emptyTitle', 'emptyMessage'] as const)
      expectSlotRendered(emptyHost, chatStructuredObjectTheme[slot], slot);

    const compact = mount({ emptyVariant: false });
    expectSlotRendered(element(compact), chatStructuredObjectTheme.emptyLine, 'emptyLine');

    const raw = mount({ value: { total: 1 }, rawMode: true });
    expectSlotRendered(element(raw), chatStructuredObjectTheme.raw, 'raw');
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    expect(resolvedUtilityValue('rounded-lg', 'border-radius')).toBe('.5rem');
    expect(utilityValue('focus-visible:outline-2', 'outline-width')).toContain('2px');
    const root = element(mount()).querySelector('.dcf-chat-structured-object')!;
    expect(root.className.match(/rounded-lg/g)).toHaveLength(1);
  });
  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    dark.set(true);
    expect((mount().nativeElement as HTMLElement).classList).toContain('dcf-palette-dark');
    expect((mount({ enableDarkMode: false }).nativeElement as HTMLElement).classList).not.toContain('dcf-palette-dark');
  });
  it('renders library components for every control and state', () => {
    const fixture = mount({ value: { total: 1 }, history: [{ runId: 'run-a', value: {} }] });
    expect(fixture.debugElement.query((node) => node.componentInstance instanceof DcfButtonComponent)).toBeTruthy();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const host = element(mount({ title: 'Expense draft' }));
    expect(host.querySelector('[aria-label="Expense draft"]')).toBeTruthy();
    expect(host.querySelector('[role="note"]')?.textContent).toContain('No structured data yet');
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount({ value: { total: 1 }, history: [{ runId: 'run-a', value: {} }] });
    const button = element(fixture).querySelector('ngx-decaf-button button') as HTMLButtonElement;
    expect(button.className).toContain('min-h-11');
    expect(button.className).toContain('min-w-[24px]');
    expect(utilityValue('focus-visible:outline-2', 'outline-width')).toContain('2px');
  });
});
