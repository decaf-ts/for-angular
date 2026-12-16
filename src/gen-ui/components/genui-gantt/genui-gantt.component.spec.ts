import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ElementRef, isSignal, signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxMediaService } from '@decaf-ts/for-angular';
import { readFileSync } from 'fs';
import { join } from 'path';
import { GENUI_LIMITS } from '../../limits';
import { GenuiBlockState } from '../../render-context';
import { repairSchedule } from '../../schedule-data';
import type { GenuiNode } from '../../types';
import { GenuiGanttComponent } from './genui-gantt.component';
import { genuiGanttTheme } from './theme';

function state(): GenuiBlockState {
  const value = new GenuiBlockState();
  value.configure({ items: [] }, { sessionId: 's', blockId: 'b', specId: '1' }, new Set());
  return value;
}

function mount(raw: Record<string, unknown>, blockState = state()): ComponentFixture<GenuiGanttComponent> {
  const node = repairSchedule(raw) as GenuiNode;
  expect(node).not.toBeNull();
  const fixture = TestBed.createComponent(GenuiGanttComponent);
  fixture.componentRef.setInput('node', node);
  fixture.componentRef.setInput('state', blockState);
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function mountRaw(raw: Record<string, unknown>, blockState = state()): ComponentFixture<GenuiGanttComponent> {
  const fixture = TestBed.createComponent(GenuiGanttComponent);
  fixture.componentRef.setInput('node', raw as unknown as GenuiNode);
  fixture.componentRef.setInput('state', blockState);
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<GenuiGanttComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function texts(fixture: ComponentFixture<GenuiGanttComponent>, selector: string): string[] {
  return Array.from(root(fixture).querySelectorAll(selector))
    .map((node) => node.textContent?.trim() ?? '')
    .filter((value) => value !== '');
}

function cssVar(element: Element | null, name: string): string {
  return (element as HTMLElement | null)?.style.getPropertyValue(name) ?? '';
}

const TRANSPARENT_FILLS = ['', 'transparent', 'rgba(0, 0, 0, 0)', 'rgba(0,0,0,0)'];

let mediaDark: WritableSignal<boolean>;

/** Media-service stub: records the dark signal and toggles the class on the host. */
function mediaProvider(): { provide: unknown; useValue: unknown } {
  mediaDark = signal(false);
  return {
    provide: NgxMediaService,
    useValue: {
      isDarkModeSignal: mediaDark,
      toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
        host.nativeElement.classList.toggle(name, enabled),
    },
  };
}

function stylesheetText(): string {
  return readFileSync(join(process.cwd(), 'src/gen-ui/components/genui-gantt/genui-gantt.component.scss'), 'utf8');
}

function stylesheetDefault(property: string): string {
  return new RegExp(`--${property}:\\s*([^;]+);`).exec(stylesheetText())?.[1]?.trim() ?? '';
}

function resolvedFill(element: HTMLElement, defaultTone: string): string {
  const eventColor = element.style.getPropertyValue('--event-color').trim();
  const value = eventColor === '' ? defaultTone : eventColor;
  let current = value.trim();
  for (let pass = 0; pass < 8; pass += 1) {
    const next = current.replace(/var\((--[\w-]+)(?:,\s*([^()]+))?\)/g, (_match, _name, fallback) =>
      (fallback ?? '').trim()
    );
    if (next === current) break;
    current = next;
  }
  return current.trim();
}

function expectSlotRendered(fixture: ComponentFixture<GenuiGanttComponent>, slot: string, label: string): void {
  const tokens = slot.split(' ').filter(Boolean);
  const match = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('*')).find((node) =>
    tokens.every((token) => node.classList.contains(token))
  );
  expect(match, `slot ${label} (${slot}) is not rendered`).not.toBeUndefined();
}

const CLOCK_SPEC = {
  type: 'gantt',
  title: 'Morning run',
  axis: { start: '08:00', end: '12:00' },
  now: '10:00',
  nowLabel: 'Now-ish',
  rows: [{ label: 'Build', start: '08:30', end: '10:30', progress: 50, action: 'open-build' }],
};

const DATE_SPEC = {
  type: 'gantt',
  title: 'Roadmap',
  axis: { start: '2026-11-01', end: '2026-11-08' },
  rows: [
    {
      group: 'Core',
      items: [
        { label: 'API freeze', start: '2026-11-01', end: '2026-11-02', progress: 100, tone: 'success' },
        { label: 'QA pass', start: '2026-11-03', end: '2026-11-04', progress: 55 },
        { label: 'GA launch', start: '2026-11-06', end: '2026-11-06', milestone: true },
      ],
    },
    { label: 'Standalone', start: '2026-11-05', end: '2026-11-05' },
  ],
};

describe('GenuiGanttComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GenuiGanttComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders a clock axis with ticks, bars and the now marker', () => {
    const fixture = mount(CLOCK_SPEC);
    expect(root(fixture).querySelector('[data-genui-gantt]')).not.toBeNull();
    expect(texts(fixture, '.genui-gantt__tick')).toEqual(
      expect.arrayContaining(['08:00', '09:00', '10:00', '11:00', '12:00'])
    );

    const bar = root(fixture).querySelector('.genui-gantt__bar') as HTMLElement;
    expect(bar).not.toBeNull();
    expect(cssVar(bar, '--start')).toBe('12.5%');
    expect(root(fixture).querySelector('.genui-gantt__now-dot')).not.toBeNull();
    expect(root(fixture).querySelector('.genui-gantt__now-line')).not.toBeNull();
    expect(root(fixture).querySelector('.genui-gantt__summary-now')?.textContent).toContain('Now-ish');
    expect(root(fixture).querySelector('.genui-gantt__summary-now')?.textContent).toContain('10:00');
  });

  it('renders a date axis with one inclusive day column per day', () => {
    const fixture = mount(DATE_SPEC);
    const columns = Array.from(root(fixture).querySelectorAll('.genui-gantt__day-label')) as HTMLElement[];
    expect(columns).toHaveLength(8);
    expect(columns[0]?.textContent?.trim()).toBe('11/01');
    expect(columns[7]?.textContent?.trim()).toBe('11/08');
    expect(cssVar(columns[0], '--width')).toBe('12.5%');
    // 2026-11-01 is a Sunday, so the first column is a weekend band.
    expect(columns[0]?.classList.contains('genui-gantt__day-label--weekend')).toBe(true);
    expect(root(fixture).querySelectorAll('.genui-gantt__weekend-band').length).toBeGreaterThan(0);
  });

  it('renders a datetime axis', () => {
    const fixture = mount({
      type: 'gantt',
      title: 'Deploy window',
      axis: { start: '2026-11-03 22:00', end: '2026-11-04 02:00' },
      rows: [{ label: 'Cutover', start: '2026-11-03 22:30', end: '2026-11-04 01:00' }],
    });
    expect(root(fixture).querySelector('.genui-gantt__day-label')).toBeNull();
    expect(texts(fixture, '.genui-gantt__tick').length).toBeGreaterThan(1);
    expect(
      (root(fixture).querySelector('.genui-gantt__board') as HTMLElement).style.getPropertyValue('--gantt-tick-step')
    ).toBe('5.5em');
    expect(texts(fixture, '.genui-gantt__task-time')[0]).toContain('22:30');
  });

  it('renders a milestone diamond and progress fill/tag', () => {
    const fixture = mount(DATE_SPEC);
    expect(root(fixture).querySelector('.genui-gantt__diamond')).not.toBeNull();
    const milestone = root(fixture).querySelector('.genui-gantt__milestone') as HTMLElement;
    expect(milestone.getAttribute('aria-label')).toContain('GA launch');

    const bars = Array.from(root(fixture).querySelectorAll('.genui-gantt__bar')) as HTMLElement[];
    const apiFreeze = bars.find((bar) => bar.getAttribute('aria-label')?.startsWith('API freeze'));
    expect(apiFreeze?.getAttribute('data-has-progress')).toBe('');
    expect(apiFreeze?.querySelector('.genui-gantt__bar-progress')).toBeNull();
    expect(apiFreeze?.textContent).toContain('✓');

    const qaPass = bars.find((bar) => bar.getAttribute('aria-label')?.startsWith('QA pass'));
    expect(qaPass?.getAttribute('data-partial-progress')).toBe('');
    expect(qaPass?.querySelector('.genui-gantt__bar-progress')).not.toBeNull();
    expect(cssVar(qaPass ?? null, '--progress')).toBe('55%');
    expect(qaPass?.textContent).toContain('55%');
  });

  it('collapses a group and reveals a summary bracket', () => {
    const fixture = mount({
      type: 'gantt',
      axis: { start: '2026-11-01', end: '2026-11-08' },
      rows: [{ group: 'Solo', items: [{ label: 'Only task', start: '2026-11-02', end: '2026-11-03' }] }],
    });
    expect(root(fixture).querySelector('.genui-gantt__summary-bracket')).toBeNull();
    expect(root(fixture).querySelectorAll('.genui-gantt__task-row')).toHaveLength(1);

    (root(fixture).querySelector('.genui-gantt__group-toggle') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(root(fixture).querySelector('.genui-gantt__summary-bracket')).not.toBeNull();
    expect(root(fixture).querySelectorAll('.genui-gantt__task-row')).toHaveLength(0);
    expect(root(fixture).querySelector('.genui-gantt__group-toggle')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('renders a custom-axis group without a summary bracket', () => {
    const fixture = mount({
      type: 'gantt',
      rows: [
        {
          group: 'Nightly',
          axis: { start: '22:00', end: '24:00' },
          now: '23:00',
          items: [
            { label: 'Nightly run', start: '22:30', end: '24:00', progress: 30 },
            { label: 'Report', start: '23:00', end: '23:30' },
          ],
        },
      ],
    });
    expect(root(fixture).querySelector('.genui-gantt__group-axis-row')).not.toBeNull();
    expect(root(fixture).querySelector('.genui-gantt__summary-bracket')).toBeNull();
    expect(root(fixture).querySelectorAll('.genui-gantt__now-line').length).toBe(2);
  });

  it('fires the gantt action payload with group provenance', () => {
    const blockState = state();
    const fired: Array<{ name: string; payload: Record<string, unknown> }> = [];
    blockState.onAction = (name, payload) => fired.push({ name, payload });
    const fixture = mount(
      {
        type: 'gantt',
        axis: { start: '2026-11-01', end: '2026-11-08' },
        rows: [
          {
            group: 'Core',
            items: [{ label: 'QA pass', start: '2026-11-03', end: '2026-11-04', action: 'open-qa' }],
          },
          { label: 'Solo', start: '2026-11-05', end: '2026-11-05', action: 'open-solo' },
        ],
      },
      blockState
    );

    const bars = Array.from(root(fixture).querySelectorAll('.genui-gantt__bar')) as HTMLButtonElement[];
    bars.find((bar) => bar.getAttribute('aria-label')?.startsWith('QA pass'))?.click();
    bars.find((bar) => bar.getAttribute('aria-label')?.startsWith('Solo'))?.click();
    fixture.detectChanges();

    expect(fired).toEqual([
      {
        name: 'open-qa',
        payload: { type: 'gantt', label: 'QA pass', start: '2026-11-03', end: '2026-11-04', group: 'Core' },
      },
      {
        name: 'open-solo',
        payload: { type: 'gantt', label: 'Solo', start: '2026-11-05', end: '2026-11-05' },
      },
    ]);
  });

  it('emits --event-color only for an allowlisted model colour', () => {
    const invalid = mountRaw({
      type: 'gantt',
      axis: { start: '2026-11-01', end: '2026-11-08' },
      rows: [{ label: 'Unsafe', start: '2026-11-02', end: '2026-11-03', color: 'url(javascript:alert(1))' }],
    });
    const unsafeBar = root(invalid).querySelector('.genui-gantt__bar') as HTMLElement;
    expect(unsafeBar).not.toBeNull();
    expect(cssVar(unsafeBar, '--event-color')).toBe('');
    expect(cssVar(unsafeBar, '--bar-ink')).toBe('');

    const valid = mountRaw({
      type: 'gantt',
      axis: { start: '2026-11-01', end: '2026-11-08' },
      rows: [{ label: 'Safe', start: '2026-11-02', end: '2026-11-03', color: '#fb923c' }],
    });
    const safeBar = root(valid).querySelector('.genui-gantt__bar') as HTMLElement;
    expect(cssVar(safeBar, '--event-color')).toBe('#fb923c');
    expect(cssVar(safeBar, '--bar-ink')).not.toBe('');
  });

  it('falls back to the default tone for invalid-but-shaped event colours', () => {
    const defaultTone = stylesheetDefault('tone-fill');
    expect(defaultTone).not.toBe('');
    const defaultFill = resolvedFill(document.createElement('div'), defaultTone);
    expect(defaultFill).toMatch(/color-mix|#|rgb|hsl/i);
    // jsdom cannot evaluate the stylesheet's paint chain (computed styles through
    // color-mix()/custom properties always report rgba(0, 0, 0, 0)), so the
    // fallback wiring itself is asserted here instead: the paint rule resolves
    // --bar-fill from the event colour with the default tone as fallback, and
    // paints the rendered bar body with it. With --event-color empty and no
    // data-tone attribute (asserted per colour below), the fill is the default
    // tone proven non-transparent via defaultFill.
    const ganttCss = stylesheetText();
    expect(ganttCss).toMatch(/--bar-fill:\s*var\(--event-color,\s*var\(--tone-fill\)\)/);
    expect(ganttCss).toMatch(/\.genui-gantt__bar-body\s*\{[^}]*?background:\s*var\(--bar-fill\)/);
    const invalid = [
      '#abcde',
      '#abcdefa',
      'rgba(1,2,3)',
      'rgb(foo)',
      'hsl(foo)',
      'var(--dsw-x, #abcde)',
      'rgba(0;background:url(https://evil.example/leak.gif)',
      'rgba(0;background-image:evil)',
      'hsl(0;background:red',
    ];
    for (const color of invalid) {
      const fixture = mountRaw({
        type: 'gantt',
        axis: { start: '2026-11-01', end: '2026-11-08' },
        rows: [{ label: 'Unsafe', start: '2026-11-02', end: '2026-11-03', color }],
      });
      const bar = root(fixture).querySelector('.genui-gantt__bar') as HTMLElement;
      expect(bar).not.toBeNull();
      expect(cssVar(bar, '--event-color')).toBe('');
      expect(bar.getAttribute('data-tone')).toBeNull();
      const fill = resolvedFill(bar, defaultTone);
      expect(fill).toBe(defaultFill);
      expect(TRANSPARENT_FILLS).not.toContain(fill);
      // The computed-style form is not usable under jsdom (it cannot resolve
      // color-mix()/custom properties, so backgroundColor is always
      // rgba(0, 0, 0, 0)); the paint node is instead asserted rendered, and the
      // fill it resolves to was proven above.
      expect(bar.querySelector('.genui-gantt__bar-body')).not.toBeNull();
    }
  });

  it('caps rendered rows and group items at the renderer limits', () => {
    const rows = Array.from({ length: GENUI_LIMITS.maxScheduleRows + 5 }, (_, index) => ({
      label: `Task ${index}`,
      start: '2026-11-02',
      end: '2026-11-03',
    }));
    const rowsFixture = mountRaw({
      type: 'gantt',
      axis: { start: '2026-11-01', end: '2026-11-08' },
      rows,
    });
    expect(root(rowsFixture).querySelectorAll('.genui-gantt__task-row')).toHaveLength(GENUI_LIMITS.maxScheduleRows);

    const items = Array.from({ length: GENUI_LIMITS.maxScheduleItemsPerGroup + 5 }, (_, index) => ({
      label: `Item ${index}`,
      start: '2026-11-02',
      end: '2026-11-03',
    }));
    const groupFixture = mountRaw({
      type: 'gantt',
      axis: { start: '2026-11-01', end: '2026-11-08' },
      rows: [{ group: 'Oversized', items }],
    });
    expect(root(groupFixture).querySelector('.genui-gantt__group-count')?.textContent?.trim()).toBe(
      String(GENUI_LIMITS.maxScheduleItemsPerGroup)
    );
    expect(root(groupFixture).querySelectorAll('.genui-gantt__task-row--child')).toHaveLength(
      GENUI_LIMITS.maxScheduleItemsPerGroup
    );
  });

  it('renders the empty state when there are no rows', () => {
    const fixture = mount({ type: 'gantt', axis: { start: '08:00', end: '12:00' }, rows: [] });
    expect(root(fixture).querySelector('.genui-gantt__empty')?.textContent).toContain('No tasks scheduled');
  });

  it('renders every theme slot through the DOM', () => {
    const clock = mount(CLOCK_SPEC);
    for (const slot of [
      'root',
      'header',
      'title',
      'summary',
      'summaryNow',
      'shell',
      'viewport',
      'board',
      'ruler',
      'tick',
      'taskRow',
      'taskTime',
      'track',
      'guide',
      'nowLine',
      'nowDot',
      'bar',
      'barBody',
    ] as const) {
      expectSlotRendered(clock, genuiGanttTheme[slot], slot);
    }

    const date = mount(DATE_SPEC);
    for (const slot of [
      'dayLabel',
      'weekend',
      'group',
      'groupToggle',
      'groupCount',
      'barProgress',
      'milestone',
      'diamond',
    ] as const) {
      expectSlotRendered(date, genuiGanttTheme[slot], slot);
    }

    const qaPass = Array.from(root(date).querySelectorAll('.genui-gantt__bar')).find((bar) =>
      bar.getAttribute('aria-label')?.startsWith('QA pass')
    ) as HTMLButtonElement;
    qaPass.click();
    date.detectChanges();
    expectSlotRendered(date, genuiGanttTheme.tooltip, 'tooltip');

    const collapsed = mount(DATE_SPEC);
    (root(collapsed).querySelector('.genui-gantt__group-toggle') as HTMLButtonElement).click();
    collapsed.detectChanges();
    expectSlotRendered(collapsed, genuiGanttTheme.summaryBracket, 'summaryBracket');

    const empty = mount({ type: 'gantt', axis: { start: '08:00', end: '12:00' }, rows: [] });
    expectSlotRendered(empty, genuiGanttTheme.empty, 'empty');
  });

  it('exposes the IDecafComponent surface and follows the media service dark palette', () => {
    const fixture = mount(CLOCK_SPEC);
    const component = fixture.componentInstance;
    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
      expect(isSignal(component[name]), name).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-genui-gantt-/);

    const figure = root(fixture).querySelector(`figure.${genuiGanttTheme.root}`) as HTMLElement;
    expect(figure.classList.contains('caller-class')).toBe(false);
    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();
    expect(figure.classList.contains('caller-class')).toBe(true);

    const host = root(fixture);
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });
});
