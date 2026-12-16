/**
 * @module harness-ui/chat/session-activities/harness-session-activities.component.spec
 * @summary Unit and contract coverage for {@link HarnessSessionActivitiesComponent}: the
 * empty/disabled/uncounted section rules, ordering, the data-testid contract, the seven status
 * labels and fallbacks, the collapse toggle, the `theme.ts` slots, the `IDecafComponent`
 * surface and the dark palette reaction.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';

import type { SessionActivityItem, SessionActivityItemStatus } from '@decaf-ts/ui-decorators/plugin';

import { HarnessSessionActivitiesComponent } from './harness-session-activities.component';
import type { HarnessSessionActivitySection } from './session-activities-model';
import { harnessSessionActivitiesTheme } from './theme';

const STATUSES: SessionActivityItemStatus[] = [
  'attention',
  'running',
  'waiting',
  'done',
  'failed',
  'canceled',
  'inactive',
];

const STATUS_FALLBACKS: Record<SessionActivityItemStatus, string> = {
  attention: 'Action required',
  running: 'Running',
  waiting: 'Waiting',
  done: 'Done',
  failed: 'Failed',
  canceled: 'Canceled',
  inactive: 'Inactive',
};

function item(overrides: Partial<SessionActivityItem> = {}): SessionActivityItem {
  return {
    id: 'item-1',
    status: 'running',
    text: 'Indexing workspace',
    ...overrides,
  };
}

function section(overrides: Partial<HarnessSessionActivitySection> = {}): HarnessSessionActivitySection {
  return {
    key: 'local:work',
    id: 'work',
    label: 'Work',
    items: [item()],
    ...overrides,
  };
}

function statusItems(): SessionActivityItem[] {
  return STATUSES.map((status) => item({ id: `job-${status}`, status, text: `${status} task` }));
}

function expectSlotRendered(fixture: ComponentFixture<HarnessSessionActivitiesComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const root = fixture.nativeElement as HTMLElement;
  const rendered = Array.from(root.querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

let mediaDark: WritableSignal<boolean>;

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

describe('HarnessSessionActivitiesComponent', () => {
  let fixture: ComponentFixture<HarnessSessionActivitiesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessSessionActivitiesComponent],
      providers: [mediaProvider()],
    });
    fixture = TestBed.createComponent(HarnessSessionActivitiesComponent);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(sections: readonly HarnessSessionActivitySection[]): HTMLElement {
    fixture.componentRef.setInput('sections', sections);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function byTestId(root: HTMLElement, id: string): HTMLElement | null {
    return root.querySelector(`[data-testid="${id}"]`);
  }

  it('renders nothing when there are no sections', () => {
    const root = mount([]);
    expect(byTestId(root, 'session-activities')).toBeNull();
    expect(root.textContent?.trim()).toBe('');
  });

  it('renders nothing when every section is empty or disabled', () => {
    const root = mount([
      section({ key: 'local:empty', id: 'empty', items: [] }),
      section({ key: 'local:disabled', id: 'disabled', enabled: false }),
    ]);

    expect(byTestId(root, 'session-activities')).toBeNull();
    expect(root.textContent).not.toContain('Activities');
  });

  it('renders the group, label, live count, and items', () => {
    const root = mount([
      section({
        key: 'local:work',
        id: 'work',
        label: 'Work',
        items: [
          item({ id: 'job-1', status: 'running', text: 'Indexing workspace' }),
          item({ id: 'job-2', status: 'done', text: 'Build image' }),
        ],
      }),
      section({
        key: 'acme:jobs',
        id: 'jobs',
        label: 'Jobs',
        items: [item({ id: 'job-3', status: 'waiting', text: 'Awaiting review' })],
      }),
    ]);

    const group = byTestId(root, 'session-activities');
    expect(group).not.toBeNull();
    expect(group?.getAttribute('aria-label')).toBe('Activities');
    expect(root.textContent).toContain('Activities');

    const toggle = byTestId(root, 'session-activities-toggle');
    expect(toggle?.getAttribute('aria-expanded')).toBe('true');
    expect(byTestId(root, 'session-activities-count')?.textContent?.trim()).toBe('3');

    const work = byTestId(root, 'session-activity-local:work');
    expect(work).not.toBeNull();
    expect(work?.textContent).toContain('Work');
    expect(byTestId(root, 'session-activity-count-local:work')?.textContent?.trim()).toBe('2');

    const running = byTestId(root, 'session-activity-item-local:work-job-1');
    const done = byTestId(root, 'session-activity-item-local:work-job-2');
    expect(running?.getAttribute('data-status')).toBe('running');
    expect(running?.textContent).toContain('Indexing workspace');
    expect(running?.textContent).toContain('Running');
    expect(done?.getAttribute('data-status')).toBe('done');
    expect(done?.textContent).toContain('Done');

    const jobs = byTestId(root, 'session-activity-acme:jobs');
    expect(jobs).not.toBeNull();
    expect(byTestId(root, 'session-activity-count-acme:jobs')?.textContent?.trim()).toBe('1');
  });

  it('renders a detail line and a literal time label', () => {
    const root = mount([
      section({
        items: [
          item({
            id: 'job-1',
            status: 'attention',
            text: 'Needs input',
            detail: 'approval pending',
            time: '2m',
          }),
        ],
      }),
    ]);

    const entry = byTestId(root, 'session-activity-item-local:work-job-1');
    expect(entry?.getAttribute('title')).toBe('approval pending');
    expect(entry?.textContent).toContain('approval pending');
    expect(entry?.textContent).toContain('2m');
    expect(entry?.querySelector('.dcf-harness-session-activities__time')?.textContent?.trim()).toBe('2m');
  });

  it('collapses and expands the group from the toggle', () => {
    const root = mount([section()]);

    const toggle = byTestId(root, 'session-activities-toggle') as HTMLButtonElement;
    expect(byTestId(root, 'session-activity-local:work')).not.toBeNull();

    toggle.click();
    fixture.detectChanges();

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(byTestId(root, 'session-activity-local:work')).toBeNull();
    expect(root.textContent).toContain('Activities');

    toggle.click();
    fixture.detectChanges();

    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(byTestId(root, 'session-activity-local:work')).not.toBeNull();
  });

  it('does not render a header or empty card for an empty contributor', () => {
    const root = mount([
      section({ key: 'local:valid', id: 'valid', items: [item()] }),
      section({ key: 'local:empty', id: 'empty', label: 'Empty', items: [] }),
    ]);

    expect(byTestId(root, 'session-activity-local:valid')).not.toBeNull();
    expect(byTestId(root, 'session-activity-local:empty')).toBeNull();
    expect(root.textContent).not.toContain('Empty');
  });

  it('hides the count for an uncounted section and excludes it from the total', () => {
    const root = mount([
      section({
        key: 'local:counted',
        id: 'counted',
        items: [item(), item({ id: 'item-2' })],
      }),
      section({
        key: 'local:uncounted',
        id: 'uncounted',
        uncounted: true,
        items: [item({ id: 'item-3' })],
      }),
    ]);

    expect(byTestId(root, 'session-activity-count-local:counted')?.textContent?.trim()).toBe('2');
    expect(byTestId(root, 'session-activity-count-local:uncounted')).toBeNull();
    expect(byTestId(root, 'session-activities-count')?.textContent?.trim()).toBe('2');
  });

  it('hides the total badge when every visible section is uncounted', () => {
    const root = mount([section({ key: 'local:uncounted', id: 'uncounted', uncounted: true })]);

    expect(byTestId(root, 'session-activity-local:uncounted')).not.toBeNull();
    expect(byTestId(root, 'session-activities-count')).toBeNull();
  });

  it('orders enabled, non-empty sections by order then key', () => {
    mount([
      section({ key: 'local:zeta', id: 'zeta', order: 100 }),
      section({ key: 'local:default', id: 'default' }),
      section({ key: 'local:alpha', id: 'alpha', order: 100 }),
      section({ key: 'local:first', id: 'first', order: 50 }),
      section({ key: 'local:disabled', id: 'disabled', order: 10, enabled: false }),
      section({ key: 'local:empty', id: 'empty', order: 5, items: [] }),
    ]);

    const rendered = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-section-id]')
    ).map((element) => element.getAttribute('data-section-id'));

    expect(rendered).toEqual(['first', 'alpha', 'zeta', 'default']);
  });

  it('renders the seven status labels with their literal fallbacks', () => {
    const root = mount([section({ key: 'local:statuses', id: 'statuses', items: statusItems() })]);

    for (const status of STATUSES) {
      const entry = byTestId(root, `session-activity-item-local:statuses-job-${status}`);
      const label = entry?.querySelector('.dcf-harness-session-activities__status')?.textContent?.trim();
      expect(label, `fallback for ${status}`).toBe(STATUS_FALLBACKS[status]);
    }
  });

  it('uses the harness.sessionPanel.activityStatus.<status> key for every status', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [HarnessSessionActivitiesComponent],
      providers: [
        mediaProvider(),
        {
          provide: TranslateService,
          useValue: { instant: (key: string) => `T:${key}` },
        },
      ],
    });
    fixture = TestBed.createComponent(HarnessSessionActivitiesComponent);
    const root = mount([section({ key: 'local:statuses', id: 'statuses', items: statusItems() })]);

    for (const status of STATUSES) {
      const entry = byTestId(root, `session-activity-item-local:statuses-job-${status}`);
      const label = entry?.querySelector('.dcf-harness-session-activities__status')?.textContent?.trim();
      expect(label, `translated key for ${status}`).toBe(`T:harness.sessionPanel.activityStatus.${status}`);
    }
  });

  it('paints the status dot from the theme map for every status', () => {
    const root = mount([section({ key: 'local:statuses', id: 'statuses', items: statusItems() })]);
    const dots = Array.from(
      root.querySelectorAll<HTMLElement>('.dcf-harness-session-activities__dot[data-status]')
    );

    expect(dots).toHaveLength(STATUSES.length);
    for (const status of STATUSES) {
      const dot = dots.find((candidate) => candidate.getAttribute('data-status') === status);
      expect(dot, `dot for ${status}`).toBeTruthy();
      for (const token of harnessSessionActivitiesTheme.dot[status].split(/\s+/).filter(Boolean)) {
        expect(dot?.classList.contains(token), `dot ${status} token ${token}`).toBe(true);
      }
    }
  });

  it('declares exactly the eighteen theme slots and the seven dot status keys', () => {
    expect(Object.keys(harnessSessionActivitiesTheme).sort()).toEqual(
      [
        'count',
        'chevron',
        'dot',
        'header',
        'item',
        'itemDetail',
        'itemText',
        'items',
        'root',
        'section',
        'sectionHeader',
        'sectionTitle',
        'sections',
        'status',
        'text',
        'time',
        'toggle',
        'total',
      ].sort()
    );
    expect(Object.keys(harnessSessionActivitiesTheme.dot).sort()).toEqual([...STATUSES].sort());
  });

  it('renders every theme slot through the DOM', () => {
    mount([
      section({
        key: 'local:slots',
        id: 'slots',
        label: 'Slots',
        items: [item({ id: 'slot-1', status: 'done', text: 'Slot text', detail: 'Slot detail', time: '1m' })],
      }),
    ]);

    const slots = [
      harnessSessionActivitiesTheme.root,
      harnessSessionActivitiesTheme.header,
      harnessSessionActivitiesTheme.toggle,
      harnessSessionActivitiesTheme.chevron,
      harnessSessionActivitiesTheme.total,
      harnessSessionActivitiesTheme.sections,
      harnessSessionActivitiesTheme.section,
      harnessSessionActivitiesTheme.sectionHeader,
      harnessSessionActivitiesTheme.sectionTitle,
      harnessSessionActivitiesTheme.count,
      harnessSessionActivitiesTheme.items,
      harnessSessionActivitiesTheme.item,
      harnessSessionActivitiesTheme.dot.done,
      harnessSessionActivitiesTheme.text,
      harnessSessionActivitiesTheme.itemText,
      harnessSessionActivitiesTheme.itemDetail,
      harnessSessionActivitiesTheme.time,
      harnessSessionActivitiesTheme.status,
    ];

    for (const classes of slots) expectSlotRendered(fixture, classes);
  });

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', () => {
    const component = fixture.componentInstance;
    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.open()).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-session-activities-/);

    fixture.componentRef.setInput('className', 'caller-class');
    const root = mount([section()]);
    const group = byTestId(root, 'session-activities');
    expect(group?.classList.contains('caller-class')).toBe(true);
    expect(group?.classList.contains('dcf-harness-session-activities')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const host = fixture.nativeElement as HTMLElement;
    mount([section()]);
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);

    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
});
