import { CUSTOM_ELEMENTS_SCHEMA, Component, ElementRef, input, isSignal, output, signal } from '@angular/core';
import { ComponentFixture, DeferBlockState, TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { GanttConfigService, GanttDate, NgxGanttModule, setDefaultTimeZone } from '@worktile/gantt';
import { readFileSync } from 'fs';
import { join } from 'path';
import axe from 'axe-core';
import { Subject, of } from 'rxjs';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import type { GanttConfig, GanttTaskDateChangeEvent } from './theme';
import '../../../assets/core.css';
import { DcfGanttComponent } from './gantt.component';
import {
  DcfGanttBarDirective,
  DcfGanttEmptyDirective,
  DcfGanttTaskDetailDirective,
} from '../../directives/gantt-template.directives';
import { ganttTheme } from './theme';
import { ganttRangeLabel } from './gantt.utils';
import { resolveGanttLocale } from './gantt-locale';

interface Task {
  id: string;
  title: string;
  start: string;
  end: string;
  progress?: number;
  dependency?: string;
  milestone?: boolean;
  editable?: boolean;
  group?: string;
}

const TASKS: Task[] = [
  { id: 'a', title: 'Alpha', start: '2024-03-01', end: '2024-03-03', progress: 0.4 },
  { id: 'b', title: 'Beta', start: '2024-03-05', end: '2024-03-07', progress: 0.8, dependency: 'a' },
  { id: 'm', title: 'Milestone', start: '2024-03-09', end: '2024-03-09', progress: 0, milestone: true },
  { id: 'locked', title: 'Locked', start: '2024-03-11', end: '2024-03-12', progress: 0.2, editable: false },
];

const CONFIG: GanttConfig<Task> = {
  id: (task) => task.id,
  title: (task) => task.title,
  start: (task) => task.start,
  end: (task) => task.end,
  progress: (task) => task.progress,
  dependencies: (task) => (task.dependency ? [task.dependency] : []),
  milestone: (task) => Boolean(task.milestone),
  editable: (task) => task.editable ?? true,
  tooltip: (task) => `${task.title} details`,
};

const GROUPED_TASKS: Task[] = TASKS.map((task) =>
  task.id === 'locked'
    ? task
    : { ...task, group: task.id === 'm' ? 'release' : 'design' }
);

const GROUPED_CONFIG: GanttConfig<Task> = {
  ...CONFIG,
  group: (task) => task.group,
};

const TEMPLATE = `<ngx-decaf-gantt [items]="items()" [config]="config" (taskDateChangedEvent)="acceptDate($event)">
  <ng-template ngx-decaf-gantt-task-detail let-task><p>{{ task.title }} detail</p></ng-template>
</ngx-decaf-gantt>`;

@Component({ standalone: true, imports: [DcfGanttComponent, DcfGanttTaskDetailDirective], template: TEMPLATE })
class DetailHost {
  readonly items = signal<readonly Task[]>(TASKS);
  readonly config = CONFIG;

  acceptDate(event: GanttTaskDateChangeEvent<Task>): void {
    this.items.update((items) =>
      items.map((task) =>
        task.id === event.taskId
          ? { ...task, start: event.current.startDate ?? task.start, end: event.current.endDate ?? task.end }
          : task
      )
    );
  }
}

@Component({
  standalone: true,
  imports: [DcfGanttComponent, DcfGanttEmptyDirective],
  template:
    '<ngx-decaf-gantt [items]="items" [config]="config"><ng-template ngx-decaf-gantt-empty><p>Projected empty timeline</p></ng-template></ngx-decaf-gantt>',
})
class EmptyHost {
  readonly items: readonly Task[] = [];
  readonly config = CONFIG;
}

@Component({
  standalone: true,
  imports: [DcfGanttComponent],
  template: `<ngx-decaf-gantt [items]="items" [config]="config" locale="de" />
    <ngx-decaf-gantt [items]="items" [config]="config" locale="pt" />`,
})
class DualLocaleHost {
  readonly items = TASKS;
  readonly config = CONFIG;
}

@Component({
  standalone: true,
  imports: [DcfGanttComponent, DcfGanttBarDirective],
  template: `<ngx-decaf-gantt [items]="items" [config]="config">
    <ng-template ngx-decaf-gantt-bar let-task let-progressPercent="progressPercent">
      {{ task.title }} · {{ progressPercent }}%
    </ng-template>
  </ngx-decaf-gantt>`,
})
class BarHost {
  readonly items = TASKS;
  readonly config = CONFIG;
}

interface RenderOptions {
  currentLang?: string;
  translations?: Record<string, string>;
  items?: readonly Task[];
  config?: GanttConfig<Task>;
  platformId?: string;
}

let testModuleConfigured = false;

function configure(options: RenderOptions = {}, imports: unknown[] = [DcfGanttComponent]): void {
  TestBed.resetTestingModule();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private readonly callback: (entries: unknown[], observer: unknown) => void) {}
      observe(target: Element): void {
        this.callback([{ target }], this);
      }
      unobserve(): void {}
      disconnect(): void {}
    }
  );
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private readonly callback: (entries: unknown[], observer: unknown) => void) {}
      observe(target: Element): void {
        this.callback([{ target, isIntersecting: true, intersectionRatio: 1 }], this);
      }
      unobserve(): void {}
      disconnect(): void {}
    }
  );
  const langChanges = new Subject<{ lang: string }>();
  const translationChanges = new Subject<unknown>();
  const defaultLanguageChanges = new Subject<unknown>();
  const translate = {
    currentLang: Object.hasOwn(options, 'currentLang') ? options.currentLang : 'en',
    onLangChange: langChanges,
    onTranslationChange: translationChanges,
    onDefaultLangChange: defaultLanguageChanges,
    onFallbackLangChange: defaultLanguageChanges,
    getCurrentLang: () => options.currentLang ?? 'en',
    getFallbackLang: () => 'en',
    get: (key: string | string[], params?: Record<string, unknown>) => {
      const resolve = (item: string): string =>
        Object.entries(params ?? {}).reduce(
          (text, [name, replacement]) => text.replaceAll(`{{${name}}}`, String(replacement)),
          options.translations?.[item] ?? item
        );
      return of(Array.isArray(key) ? key.map(resolve) : resolve(key));
    },
    instant: (key: string | string[], params?: Record<string, unknown>) => {
      const one = (item: string): string => {
        const value = options.translations?.[item] ?? `translated:${item}`;
        return Object.entries(params ?? {}).reduce(
          (text, [name, replacement]) => text.replaceAll(`{{${name}}}`, String(replacement)),
          value
        );
      };
      return Array.isArray(key) ? key.map(one) : one(key);
    },
  };
  const dark = signal(false);
  const media = {
    isDarkModeSignal: dark,
    toggleClass: (
      component: ElementRef<HTMLElement> | HTMLElement | unknown[],
      className: string,
      enabled: boolean
    ): void => {
      const elements = Array.isArray(component) ? component : [component];
      for (const element of elements) {
        const target =
          (element as ElementRef<HTMLElement>)?.nativeElement ?? (element as HTMLElement | undefined);
        target?.classList?.toggle(className, enabled);
      }
    },
  };
  TestBed.configureTestingModule({
    imports: [...imports, DcfGanttTaskDetailDirective, DcfGanttEmptyDirective, DetailHost, EmptyHost, BarHost],
    providers: [
      provideRouter([]),
      { provide: TranslateService, useValue: translate },
      { provide: NgxMediaService, useValue: media },
      ...(options.platformId ? [{ provide: PLATFORM_ID, useValue: options.platformId }] : []),
    ],
  });
  testModuleConfigured = true;
}

function render(options: RenderOptions = {}): ComponentFixture<DcfGanttComponent<Task>> {
  configure(options);
  const fixture = TestBed.createComponent(DcfGanttComponent<Task>);
  fixture.componentRef.setInput('items', options.items ?? TASKS);
  fixture.componentRef.setInput('config', options.config ?? CONFIG);
  fixture.componentRef.setInput('start', '2024-03-01');
  fixture.componentRef.setInput('end', '2024-04-01');
  fixture.detectChanges();
  return fixture;
}

function renderDetailHost(): ComponentFixture<DetailHost> {
  // the offcanvas renders the task title through the translate pipe; the passthrough entry
  // keeps the user-data title verbatim under the spec's fake TranslateService
  if (!testModuleConfigured) configure({ translations: { Alpha: 'Alpha' } }, [DcfGanttComponent]);
  const fixture = TestBed.createComponent(DetailHost);
  fixture.detectChanges();
  return fixture;
}

function renderEmptyHost(): ComponentFixture<EmptyHost> {
  if (!testModuleConfigured) configure({}, [DcfGanttComponent]);
  const fixture = TestBed.createComponent(EmptyHost);
  fixture.detectChanges();
  return fixture;
}

async function waitForDatePickers(fixture: ComponentFixture<unknown>): Promise<void> {
  await fixture.whenStable();
  await Promise.resolve();
  fixture.detectChanges();
  await fixture.whenStable();
}

async function renderVendorBars(fixture: ComponentFixture<unknown>): Promise<HTMLElement[]> {
  await fixture.whenStable();
  const viewport = fixture.nativeElement.querySelector('cdk-virtual-scroll-viewport') as HTMLElement;
  Object.defineProperties(viewport, {
    clientHeight: { configurable: true, value: 600 },
    offsetHeight: { configurable: true, value: 600 },
    clientWidth: { configurable: true, value: 900 },
    offsetWidth: { configurable: true, value: 900 },
    getBoundingClientRect: {
      configurable: true,
      value: () => ({
        x: 0,
        y: 0,
        top: 0,
        right: 900,
        bottom: 600,
        left: 0,
        width: 900,
        height: 600,
        toJSON: () => ({}),
      }),
    },
  });
  const viewportComponent = fixture.debugElement.query(By.css('cdk-virtual-scroll-viewport')).componentInstance as {
    checkViewportSize: () => void;
  };
  viewportComponent.checkViewportSize();
  await fixture.whenStable();
  const deferBlocks = await fixture.getDeferBlocks();
  await Promise.all(deferBlocks.map((deferBlock) => deferBlock.render(DeferBlockState.Complete)));
  await fixture.whenRenderingDone();
  fixture.detectChanges();
  return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.gantt-bar-content'));
}

function closeDetail(component: DcfGanttComponent<Task>): void {
  (component as unknown as { closeDetail: () => void }).closeDetail();
}

function appendBar(fixture: ComponentFixture<unknown>, taskId = 'a'): HTMLElement {
  const bar = document.createElement('div');
  bar.className = 'gantt-bar-content';
  bar.setAttribute('data-gantt-task-id', taskId);
  fixture.nativeElement.querySelector('[role="region"]').append(bar);
  fixture.detectChanges();
  const component =
    fixture.componentInstance instanceof DcfGanttComponent
      ? fixture.componentInstance
      : fixture.debugElement.children.find((child) => child.componentInstance instanceof DcfGanttComponent)
          ?.componentInstance;
  (component as unknown as { decorateBars: () => void }).decorateBars();
  return bar;
}

function expectSlotRendered(classes: string, root: HTMLElement): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const matches = Array.from(root.querySelectorAll<HTMLElement>('*')).some((element) =>
    tokens.every((token) => element.classList.contains(token))
  );
  expect(matches, `theme slot not rendered: ${classes}`).toBe(true);
}

describe('DcfGanttComponent', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    TestBed.resetTestingModule();
    testModuleConfigured = false;
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    for (const name of [
      'items',
      'config',
      'selectedId',
      'readOnly',
      'disabled',
      'loading',
      'error',
      'viewType',
      'start',
      'end',
      'showToolbar',
      'draggable',
      'selectable',
      'showTodayLine',
      'showTodayMarker',
      'sideWidth',
      'label',
      'emptyLabel',
      'loadingLabel',
      'retryLabel',
      'taskColumnLabel',
      'progressColumnLabel',
      'toolbarLabel',
      'keyboardHelp',
      'instanceId',
      'viewTypeLabels',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ]) {
      expect(isSignal(component[name as keyof typeof component]), `${name} is a signal`).toBe(true);
    }
    for (const name of [
      'taskSelectedEvent',
      'taskEditRequestedEvent',
      'taskDateChangedEvent',
      'taskDateChangeRejectedEvent',
      'taskProgressChangedEvent',
      'taskProgressChangeRejectedEvent',
      'modelIssuesChangeEvent',
      'retryRequestedEvent',
    ]) {
      const output = component[name as keyof typeof component] as { subscribe?: unknown };
      expect(typeof output.subscribe, `${name} supports output subscriptions`).toBe('function');
    }
    // items, selectedId and viewType are writable models and handlers/events the engine
    // registries, so a handler holding the instance can drive them (handler-driven state).
    for (const name of ['items', 'selectedId', 'viewType', 'handlers', 'events']) {
      const member = component[name as keyof typeof component] as { set?: unknown };
      expect(isSignal(member), `${name} is a signal`).toBe(true);
      expect(typeof member.set, `${name} is writable`).toBe('function');
    }
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = render();
    fixture.componentRef.setInput('className', 'custom-shell');
    fixture.detectChanges();
    expect(fixture.componentInstance.elementClass()).toBe(`${ganttTheme.root} custom-shell`);
    expect(fixture.nativeElement.querySelector('[role="region"]').classList.contains('custom-shell')).toBe(true);
  });

  it('prefixes template ids with instanceId when set and with uid otherwise', () => {
    const fixture = render();
    fixture.componentRef.setInput('uid', 'timeline-uid');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#timeline-uid-help')).not.toBeNull();
    fixture.componentRef.setInput('instanceId', 'timeline-instance');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#timeline-instance-help')).not.toBeNull();
  });

  it('hides the today marker from the showTodayMarker input while the axis stays readable', () => {
    const fixture = render();
    const root = fixture.nativeElement.querySelector('[role="region"]') as HTMLElement;
    expect(fixture.componentInstance.showTodayMarker()).toBe(true);
    expect(root.classList.contains('dcf-gantt-today-marker-off')).toBe(false);
    fixture.componentRef.setInput('showTodayMarker', false);
    fixture.detectChanges();
    expect(root.classList.contains('dcf-gantt-today-marker-off')).toBe(true);
    // the marker is hidden by the stylesheet rule scoped to the root class, never by deleting the
    // vendor overlay: the tick text keeps rendering underneath
    const stylesheet = readFileSync(join(process.cwd(), 'src/gantt/components/gantt/gantt.component.scss'), 'utf-8');
    expect(stylesheet).toContain('.dcf-gantt-today-marker-off .today-rect');
    fixture.componentRef.setInput('showTodayMarker', true);
    fixture.detectChanges();
    expect(root.classList.contains('dcf-gantt-today-marker-off')).toBe(false);
  });

  it('declares the 36/32/22 timeline metrics in the style options and the CSS variables', () => {
    const fixture = render();
    const styleOptions = fixture.debugElement.injector.get(GanttConfigService).config.styleOptions;
    expect(styleOptions).toMatchObject({ headerHeight: 36, rowHeight: 32, barHeight: 22 });
    const stylesheet = readFileSync(join(process.cwd(), 'src/gantt/components/gantt/gantt-theme.scss'), 'utf-8');
    expect(stylesheet).toContain('--gantt-header-height: 36px');
    expect(stylesheet).toContain('--gantt-row-height: 32px');
    expect(stylesheet).toContain('--gantt-bar-height: 22px');
  });

  it('exposes the hour scale as the sixth control and marks the root view class', () => {
    const fixture = render();
    expect(
      Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-gantt-view]')
      ).map((button) => button.getAttribute('data-gantt-view'))
    ).toEqual(['day', 'week', 'month', 'quarter', 'year', 'hour']);
    const root = fixture.nativeElement.querySelector('[role="region"]') as HTMLElement;
    expect(root.classList.contains('dcf-gantt-view-hour')).toBe(false);
    fixture.componentInstance.viewType.set('hour');
    fixture.detectChanges();
    expect(root.classList.contains('dcf-gantt-view-hour')).toBe(true);
    expect(
      fixture.nativeElement.querySelector('[data-gantt-view="hour"] button').getAttribute('aria-pressed')
    ).toBe('true');
  });

  it('binds readOnly through the readonly template alias and viewType two-way', () => {
    const fixture = render();
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="region"]').classList.contains('dcf-gantt-readonly')).toBe(true);
    fixture.componentInstance.viewType.set('day');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-gantt-view="day"] button').getAttribute('aria-pressed')).toBe(
      'true'
    );
  });

  describe('states', () => {
    it('shows the toolbar with six scale buttons and hides it when showToolbar is false, loading or error', () => {
      const fixture = render();
      expect(fixture.nativeElement.querySelectorAll('[data-gantt-view]')).toHaveLength(6);
      fixture.componentRef.setInput('showToolbar', false);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="toolbar"]')).toBeNull();
      fixture.componentRef.setInput('showToolbar', true);
      fixture.componentRef.setInput('loading', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="toolbar"]')).toBeNull();
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('error', 'Failure');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="toolbar"]')).toBeNull();
    });

    it('shows the loading status instead of the timeline', () => {
      const fixture = render();
      fixture.componentRef.setInput('loading', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
        'translated:component.gantt.loading'
      );
      expect(fixture.nativeElement.querySelector('ngx-gantt')).toBeNull();
    });

    it('shows the error alert and emits retryRequested from the retry button', () => {
      const fixture = render();
      fixture.componentRef.setInput('error', 'Failed to load');
      fixture.detectChanges();
      const emitted = vi.fn();
      fixture.componentInstance.retryRequestedEvent.subscribe(emitted);
      fixture.nativeElement.querySelector('.dcf-gantt-retry').click();
      expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain('Failed to load');
      expect(emitted).toHaveBeenCalledTimes(1);
    });

    it('shows the projected empty template, else the empty label, when no task maps', () => {
      const fixture = render({ items: [] });
      expect(fixture.nativeElement.textContent).toContain('translated:component.gantt.empty');
      fixture.componentRef.setInput('emptyLabel', 'Nothing planned');
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('Nothing planned');
      const host = renderEmptyHost();
      expect(host.nativeElement.textContent).toContain('Projected empty timeline');
    });

    it('changes viewType from a scale button and announces the scale', () => {
      const fixture = render();
      fixture.nativeElement.querySelector('[data-gantt-view="day"]').click();
      fixture.detectChanges();
      expect(fixture.componentInstance.viewType()).toBe('day');
      expect(fixture.nativeElement.querySelector('[aria-live="polite"]').textContent).toContain(
        'translated:component.gantt.announcement_scale'
      );
    });

    it('never mutates the items input across a date and a progress change', () => {
      const items = TASKS.map((task) => ({ ...task }));
      const snapshot = structuredClone(items);
      const fixture = render({ items });
      fixture.componentInstance.applyDateChange('a', '2024-03-02', '2024-03-04');
      fixture.componentInstance.setProgress('a', 0.5);
      expect(items).toEqual(snapshot);
    });
  });

  describe('date changes', () => {
    it('applyDateChange emits taskDateChanged with reason control and the requested mode', () => {
      const fixture = render();
      const emitted = vi.fn();
      fixture.componentInstance.taskDateChangedEvent.subscribe(emitted);
      expect(fixture.componentInstance.applyDateChange('a', '2024-03-02', '2024-03-04', 'resize')).toBe(true);
      expect(emitted).toHaveBeenCalledWith(
        expect.objectContaining({
          taskId: 'a',
          reason: 'control',
          mode: 'resize',
          previous: expect.objectContaining({ startDate: '2024-03-01', endDate: '2024-03-03' }),
          current: expect.objectContaining({ startDate: '2024-03-02', endDate: '2024-03-04' }),
        })
      );
    });

    it('Alt+ArrowRight on a bar moves the task one day with reason keyboard', () => {
      const fixture = render();
      const bar = appendBar(fixture);
      const emitted = vi.fn();
      fixture.componentInstance.taskDateChangedEvent.subscribe(emitted);
      bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true, bubbles: true }));
      expect(emitted).toHaveBeenCalledWith(
        expect.objectContaining({
          taskId: 'a',
          reason: 'keyboard',
          mode: 'move',
          current: expect.objectContaining({ startDate: '2024-03-02', endDate: '2024-03-04' }),
        })
      );
    });

    it('a drag end emits reason drag and derives move or resize from the day deltas', () => {
      const fixture = render();
      const component = fixture.componentInstance as unknown as {
        handleDragStarted: (event: unknown) => void;
        handleDragEnded: (event: unknown) => void;
        mapping: () => { byId: Map<string, { item: unknown }> };
      };
      const item = component.mapping().byId.get('a')!.item as { start: Date; end: Date; origin: unknown };
      const emit = vi.fn();
      fixture.componentInstance.taskDateChangedEvent.subscribe(emit);
      component.handleDragStarted({ item });
      component.handleDragEnded({ item: { ...item, start: new Date(2024, 2, 2), end: new Date(2024, 2, 4) } });
      expect(emit).toHaveBeenLastCalledWith(
        expect.objectContaining({
          reason: 'drag',
          mode: 'move',
          previous: expect.objectContaining({ startDate: '2024-03-01', endDate: '2024-03-03' }),
          current: expect.objectContaining({ startDate: '2024-03-02', endDate: '2024-03-04' }),
        })
      );
      component.handleDragStarted({ item });
      component.handleDragEnded({ item: { ...item, start: new Date(2024, 2, 1), end: new Date(2024, 2, 4) } });
      expect(emit).toHaveBeenLastCalledWith(
        expect.objectContaining({
          reason: 'drag',
          mode: 'resize',
          previous: expect.objectContaining({ startDate: '2024-03-01', endDate: '2024-03-03' }),
          current: expect.objectContaining({ startDate: '2024-03-01', endDate: '2024-03-04' }),
        })
      );
    });
  });

  describe('date rejections', () => {
    it('rejects with readonly and with disabled, including a non-editable task', () => {
      const fixture = render();
      const rejected = vi.fn();
      fixture.componentInstance.taskDateChangeRejectedEvent.subscribe(rejected);
      fixture.componentRef.setInput('readonly', true);
      fixture.componentInstance.applyDateChange('a', '2024-03-02', '2024-03-04');
      fixture.componentRef.setInput('readonly', false);
      fixture.componentRef.setInput('disabled', true);
      fixture.componentInstance.applyDateChange('a', '2024-03-02', '2024-03-04');
      fixture.componentRef.setInput('disabled', false);
      fixture.componentInstance.applyDateChange('locked', '2024-03-12', '2024-03-13');
      expect(rejected.mock.calls.map(([event]) => event.reason)).toEqual(['readonly', 'disabled', 'disabled']);
    });

    it('rejects a milestone resize with milestone', () => {
      const fixture = render();
      const rejected = vi.fn();
      fixture.componentInstance.taskDateChangeRejectedEvent.subscribe(rejected);
      fixture.componentInstance.applyDateChange('m', '2024-03-10', '2024-03-11', 'resize');
      expect(rejected).toHaveBeenCalledWith(expect.objectContaining({ reason: 'milestone' }));
    });

    it('rejects a missing date and an end before the start with invalid-date', () => {
      const fixture = render();
      const rejected = vi.fn();
      fixture.componentInstance.taskDateChangeRejectedEvent.subscribe(rejected);
      fixture.componentInstance.applyDateChange('a', null, '2024-03-04');
      fixture.componentInstance.applyDateChange('a', '2024-03-05', '2024-03-04');
      expect(rejected.mock.calls.map(([event]) => event.reason)).toEqual(['invalid-date', 'invalid-date']);
    });

    it('rejects the same range with unchanged', () => {
      const fixture = render();
      const rejected = vi.fn();
      fixture.componentInstance.taskDateChangeRejectedEvent.subscribe(rejected);
      fixture.componentInstance.applyDateChange('a', '2024-03-01', '2024-03-03');
      expect(rejected).toHaveBeenCalledWith(expect.objectContaining({ reason: 'unchanged' }));
    });

    it('rejects a range that breaks a dependency with dependency-violation', () => {
      const fixture = render();
      const rejected = vi.fn();
      fixture.componentInstance.taskDateChangeRejectedEvent.subscribe(rejected);
      fixture.componentInstance.applyDateChange('b', '2024-02-20', '2024-02-22');
      expect(rejected).toHaveBeenCalledWith(
        expect.objectContaining({ reason: 'dependency-violation', dependencyId: 'a' })
      );
    });

    it('rejects a predecessor move that breaks its successor with dependency-violation', () => {
      const fixture = render();
      const rejected = vi.fn();
      fixture.componentInstance.taskDateChangeRejectedEvent.subscribe(rejected);
      fixture.componentInstance.applyDateChange('a', '2024-03-04', '2024-03-06');
      expect(rejected).toHaveBeenCalledWith(
        expect.objectContaining({ reason: 'dependency-violation', dependencyId: 'b' })
      );
    });

    it('rejects an unknown id with unknown-task and a null task', () => {
      const fixture = render();
      const rejected = vi.fn();
      fixture.componentInstance.taskDateChangeRejectedEvent.subscribe(rejected);
      fixture.componentInstance.applyDateChange('missing', '2024-03-02', '2024-03-04');
      expect(rejected).toHaveBeenCalledWith(expect.objectContaining({ reason: 'unknown-task', task: null }));
    });

    it('emits no taskDateChanged on any rejection', () => {
      const fixture = render();
      const changed = vi.fn();
      fixture.componentInstance.taskDateChangedEvent.subscribe(changed);
      fixture.componentInstance.applyDateChange('missing', '2024-03-02', '2024-03-04');
      fixture.componentInstance.applyDateChange('a', '2024-03-01', '2024-03-03');
      expect(changed).not.toHaveBeenCalled();
    });
  });

  describe('progress', () => {
    it('setProgress emits taskProgressChanged with reason control', () => {
      const fixture = render();
      const emitted = vi.fn();
      fixture.componentInstance.taskProgressChangedEvent.subscribe(emitted);
      fixture.componentInstance.setProgress('a', 0.6);
      expect(emitted).toHaveBeenCalledWith(
        expect.objectContaining({ taskId: 'a', previous: 0.4, current: 0.6, reason: 'control' })
      );
    });

    it('the bracket keys step progress by a tenth, clamped between zero and one, with reason keyboard', () => {
      const fixture = render();
      const bar = appendBar(fixture);
      const emitted = vi.fn();
      fixture.componentInstance.taskProgressChangedEvent.subscribe(emitted);
      bar.dispatchEvent(new KeyboardEvent('keydown', { key: ']', bubbles: true }));
      expect(emitted).toHaveBeenCalledWith(expect.objectContaining({ current: 0.5, reason: 'keyboard' }));
      fixture.componentRef.setInput('items', [{ ...TASKS[0], progress: 0.95 }]);
      fixture.detectChanges();
      bar.dispatchEvent(new KeyboardEvent('keydown', { key: ']', bubbles: true }));
      expect(emitted.mock.calls.at(-1)?.[0].current).toBe(1);
      fixture.componentRef.setInput('items', [{ ...TASKS[0], progress: 0.05 }]);
      fixture.detectChanges();
      bar.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true }));
      expect(emitted.mock.calls.at(-1)?.[0].current).toBe(0);
    });

    it('rejects with disabled, readonly, invalid-progress, unknown-task and unchanged', () => {
      const fixture = render();
      const rejected = vi.fn();
      fixture.componentInstance.taskProgressChangeRejectedEvent.subscribe(rejected);
      fixture.componentRef.setInput('disabled', true);
      fixture.componentInstance.setProgress('a', 0.5);
      fixture.componentRef.setInput('disabled', false);
      fixture.componentRef.setInput('readonly', true);
      fixture.componentInstance.setProgress('a', 0.5);
      fixture.componentRef.setInput('readonly', false);
      fixture.componentInstance.setProgress('a', 2);
      fixture.componentInstance.setProgress('missing', 0.5);
      fixture.componentInstance.setProgress('a', 0.4);
      expect(rejected.mock.calls.map(([event]) => event.reason)).toEqual([
        'disabled',
        'readonly',
        'invalid-progress',
        'unknown-task',
        'unchanged',
      ]);
    });
  });

  describe('selection and detail', () => {
    it('Enter and Space on a bar emit taskSelected', () => {
      const fixture = render();
      const bar = appendBar(fixture);
      const selected = vi.fn();
      fixture.componentInstance.taskSelectedEvent.subscribe(selected);
      bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      bar.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      expect(selected).toHaveBeenCalledTimes(2);
    });

    it('E, a double click and requestTaskEdit emit taskEditRequested and open the detail with the projected template', async () => {
      const fixture = renderDetailHost();
      const component = fixture.debugElement.children[0].componentInstance as DcfGanttComponent<Task>;
      const bar = appendBar(fixture, 'a');
      const edits = vi.fn();
      component.taskEditRequestedEvent.subscribe(edits);
      bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', bubbles: true }));
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.dcf-gantt-detail')).not.toBeNull();
      closeDetail(component);
      const privateComponent = component as unknown as {
        handleBarClick: (event: unknown) => void;
        mapping: () => { byId: Map<string, { item: unknown }> };
      };
      privateComponent.handleBarClick({
        event: { detail: 2 },
        item: { origin: (privateComponent.mapping().byId.get('a')!.item as { origin: unknown }).origin },
      });
      closeDetail(component);
      component.requestTaskEdit('a');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="dialog"]')?.textContent).toContain('Alpha detail');
      expect(edits).toHaveBeenCalledTimes(3);
      expect(edits).toHaveBeenCalledWith(expect.objectContaining({ taskId: 'a' }));
    });

    it('opens the editor from a visible edit control on the selected task without double click or keyboard shortcut', () => {
      const fixture = render({
        translations: {
          'component.gantt.edit_task': 'Edit {{title}}',
          'component.gantt.edit_task_unselected': 'Select a task to edit',
          // the task title is user data: the offcanvas renders it through the translate pipe,
          // which passes unknown keys through — the map pins that passthrough for the assertion
          Alpha: 'Alpha',
        },
      });
      fixture.componentRef.setInput('selectedId', 'a');
      fixture.detectChanges();
      const control = fixture.nativeElement.querySelector(
        '.dcf-gantt-toolbar ngx-decaf-button:not([data-gantt-view]) button'
      ) as HTMLButtonElement;
      expect(control).not.toBeNull();
      expect(control.getAttribute('aria-label')).toBe('Edit Alpha');
      expect(control.classList.contains('min-h-8')).toBe(false);
      expect(control.classList.contains('min-w-8')).toBe(false);
      expect(control.classList.contains('h-(--dcf-control-height)')).toBe(true);
      control.click();
      fixture.detectChanges();
      const detailDialog = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
      const labelId = detailDialog.getAttribute('aria-labelledby') ?? '';
      expect(fixture.nativeElement.querySelector(`[id="${labelId}"]`)?.textContent?.trim()).toBe('Alpha');

      const readOnly = render();
      readOnly.componentRef.setInput('readonly', true);
      readOnly.detectChanges();
      expect(
        readOnly.nativeElement.querySelector('.dcf-gantt-toolbar ngx-decaf-button:not([data-gantt-view])')
      ).toBeNull();
      const disabled = render();
      disabled.componentRef.setInput('disabled', true);
      disabled.detectChanges();
      expect(
        disabled.nativeElement.querySelector('.dcf-gantt-toolbar ngx-decaf-button:not([data-gantt-view])')
      ).toBeNull();
    });

    it('Escape and the close button close the detail and return focus to the bar', async () => {
      const fixture = renderDetailHost();
      const component = fixture.debugElement.children[0].componentInstance as DcfGanttComponent<Task>;
      const bar = appendBar(fixture, 'a');
      component.requestTaskEdit('a');
      fixture.detectChanges();
      await fixture.whenStable();
      // the panel is the offcanvas aside: it stays mounted and is only inert when closed
      const dialog = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
      expect(dialog.hasAttribute('inert')).toBe(false);
      // focus lands INSIDE the panel on open (the offcanvas moves it to the first focusable)
      expect(dialog.contains(document.activeElement), 'focus inside the open panel').toBe(true);
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('.dcf-gantt-detail')).toBeNull();
      expect(dialog.hasAttribute('inert')).toBe(true);
      expect(dialog.getAttribute('aria-hidden')).toBe('true');
      expect(document.activeElement).toBe(bar);
      component.requestTaskEdit('a');
      fixture.detectChanges();
      await fixture.whenStable();
      expect(dialog.hasAttribute('inert')).toBe(false);
      expect(dialog.contains(document.activeElement), 'focus back inside the reopened panel').toBe(true);
      const close = fixture.nativeElement.querySelector('.dcf-gantt-detail-close') as HTMLButtonElement;
      close.click();
      fixture.detectChanges();
      await fixture.whenStable();
      // The offcanvas emits closeEvent once the leave transition settled (320 ms fallback in jsdom).
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.dcf-gantt-detail')).toBeNull();
      });
      expect(dialog.hasAttribute('inert')).toBe(true);
      expect(document.activeElement).toBe(bar);
    });

    it('closes the detail when the edited task leaves the items', async () => {
      const fixture = renderDetailHost();
      const component = fixture.debugElement.children[0].componentInstance as DcfGanttComponent<Task>;
      component.requestTaskEdit('a');
      fixture.detectChanges();
      fixture.componentInstance.items.set(TASKS.filter((task) => task.id !== 'a'));
      fixture.detectChanges();
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('.dcf-gantt-detail')).toBeNull();
      const dialog = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
      expect(dialog.hasAttribute('inert')).toBe(true);
      expect(document.activeElement).toBe(fixture.nativeElement.querySelector('[role="region"]'));
    });
  });

  describe('detail fields', () => {
    async function waitForDetailFields(
      fixture: ComponentFixture<unknown>,
      options: { dates?: number; inputs?: number } = {}
    ): Promise<void> {
      const dates = options.dates ?? 2;
      const inputs = options.inputs ?? 1;
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('ngx-decaf-date-picker')).toHaveLength(dates);
        expect(fixture.nativeElement.querySelectorAll('ngx-decaf-input')).toHaveLength(inputs);
      });
    }

    it('prefills start, end and progress from the task with translated labels', async () => {
      const fixture = render({
        translations: {
          'component.gantt.detail_start': 'Start',
          'component.gantt.detail_end': 'End',
          'component.gantt.detail_progress': 'Progress',
        },
      });
      fixture.componentInstance.requestTaskEdit('a');
      fixture.detectChanges();
      await waitForDetailFields(fixture);
      await waitForDatePickers(fixture);
      const dateFields = Array.from(fixture.nativeElement.querySelectorAll('ngx-decaf-date-picker')) as HTMLElement[];
      const progressField = fixture.nativeElement.querySelector('ngx-decaf-input') as HTMLElement;
      expect(dateFields[0].textContent).toContain('Start');
      expect(dateFields[1].textContent).toContain('End');
      // The hidden original inputs carry canonical ISO values; Flatpickr's visible altInputs show localized values.
      await vi.waitFor(() => {
        expect((dateFields[0].querySelector('input[type="hidden"]') as HTMLInputElement | null)?.value).toBe(
          '2024-03-01'
        );
        expect((dateFields[1].querySelector('input[type="hidden"]') as HTMLInputElement | null)?.value).toBe(
          '2024-03-03'
        );
      });
      expect(progressField.textContent).toContain('Progress');
      expect((progressField.querySelector('input') as HTMLInputElement).value).toBe('40');
      for (const field of [...dateFields, progressField]) {
        const label = field.querySelector('label') as HTMLLabelElement;
        expect(label.htmlFor).not.toBe('');
        expect(document.getElementById(label.htmlFor)).toBe(
          field.querySelector('input:not([type="hidden"])') ?? field.querySelector('input')
        );
      }
    });

    it('committing a new range emits taskDateChanged with reason control', async () => {
      const fixture = render();
      const component = fixture.componentInstance;
      component.requestTaskEdit('a');
      fixture.detectChanges();
      await waitForDetailFields(fixture);
      const dateField = fixture.debugElement.query(By.css('ngx-decaf-date-picker')).componentInstance as {
        changeEvent: { emit: (event: unknown) => void };
      };
      const changed = vi.fn();
      component.taskDateChangedEvent.subscribe(changed);
      dateField.changeEvent.emit({ value: '2024-03-02' });
      expect(changed).toHaveBeenCalledWith(
        expect.objectContaining({
          taskId: 'a',
          previous: expect.objectContaining({ startDate: '2024-03-01', endDate: '2024-03-03' }),
          current: expect.objectContaining({ startDate: '2024-03-02', endDate: '2024-03-03' }),
          reason: 'control',
          mode: 'resize',
        })
      );
    });

    it('two consecutive commits keep both the new start and the new end', async () => {
      const fixture = renderDetailHost();
      const component = fixture.debugElement.children[0].componentInstance as DcfGanttComponent<Task>;
      const changed = vi.fn();
      component.taskDateChangedEvent.subscribe(changed);
      component.requestTaskEdit('a');
      fixture.detectChanges();
      await waitForDetailFields(fixture);
      await waitForDatePickers(fixture);

      const startPicker = fixture.debugElement.query(By.css('ngx-decaf-date-picker')).componentInstance as {
        changeEvent: { emit: (event: unknown) => void };
      };
      startPicker.changeEvent.emit({ value: '2024-03-02' });
      fixture.detectChanges();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(
          (fixture.nativeElement.querySelector('ngx-decaf-date-picker input[type="hidden"]') as HTMLInputElement | null)
            ?.value
        ).toBe('2024-03-02');
      });

      const endPicker = fixture.debugElement.queryAll(By.css('ngx-decaf-date-picker'))[1].componentInstance as {
        changeEvent: { emit: (event: unknown) => void };
      };
      endPicker.changeEvent.emit({ value: '2024-03-04' });
      fixture.detectChanges();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(
          Array.from(
            fixture.nativeElement.querySelectorAll('ngx-decaf-date-picker input[type="hidden"]'),
            (input) => (input as HTMLInputElement).value
          )
        ).toEqual(['2024-03-02', '2024-03-04']);
      });
      expect(changed.mock.calls.map(([event]) => (event as GanttTaskDateChangeEvent<Task>).current)).toEqual([
        expect.objectContaining({ startDate: '2024-03-02', endDate: '2024-03-03' }),
        expect.objectContaining({ startDate: '2024-03-02', endDate: '2024-03-04' }),
      ]);
    });

    it('Escape inside a date input does not close the dialog', async () => {
      const fixture = render();
      fixture.componentInstance.requestTaskEdit('a');
      fixture.detectChanges();
      let input!: HTMLInputElement;
      await vi.waitFor(() => {
        fixture.detectChanges();
        input = fixture.nativeElement.querySelector('ngx-decaf-date-picker input') as HTMLInputElement;
        expect(input).not.toBeNull();
      });
      input.addEventListener(
        'keydown',
        (event) => {
          if (event.key === 'Escape') event.preventDefault();
        },
        { once: true }
      );
      const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      input.dispatchEvent(escape);
      fixture.detectChanges();
      expect(escape.defaultPrevented).toBe(true);
      expect(fixture.nativeElement.querySelector('.dcf-gantt-detail')).not.toBeNull();
    });

    it('commits date changes from pointer selection and keyboard calendar activation', async () => {
      const pointerFixture = render();
      pointerFixture.componentInstance.requestTaskEdit('a');
      pointerFixture.detectChanges();
      await waitForDetailFields(pointerFixture);
      const pointerDate = pointerFixture.nativeElement.querySelector('ngx-decaf-date-picker') as HTMLElement;
      const pointerChanged = vi.fn();
      pointerFixture.componentInstance.taskDateChangedEvent.subscribe(pointerChanged);
      let pointerDay!: HTMLElement;
      await vi.waitFor(() => {
        pointerFixture.detectChanges();
        pointerDay = pointerDate.querySelector('[aria-label="March 2, 2024"]') as HTMLElement;
        expect(pointerDay).not.toBeNull();
      });
      pointerDay.click();
      expect(pointerChanged).toHaveBeenCalledWith(
        expect.objectContaining({
          reason: 'control',
          current: expect.objectContaining({ startDate: '2024-03-02' }),
        })
      );

      const keyboardFixture = render();
      keyboardFixture.componentInstance.requestTaskEdit('a');
      keyboardFixture.detectChanges();
      await waitForDetailFields(keyboardFixture);
      const keyboardField = keyboardFixture.nativeElement.querySelectorAll('ngx-decaf-date-picker')[1] as HTMLElement;
      const keyboardChanged = vi.fn();
      keyboardFixture.componentInstance.taskDateChangedEvent.subscribe(keyboardChanged);
      let keyboardDay!: HTMLElement;
      await vi.waitFor(() => {
        keyboardFixture.detectChanges();
        keyboardDay = keyboardField.querySelector('[aria-label="March 4, 2024"]') as HTMLElement;
        expect(keyboardDay).not.toBeNull();
      });
      keyboardDay.focus();
      keyboardDay.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true }));
      expect(keyboardChanged).toHaveBeenCalledWith(
        expect.objectContaining({
          reason: 'control',
          current: expect.objectContaining({ endDate: '2024-03-04' }),
        })
      );
    });

    it('committing a progress emits taskProgressChanged with reason control', async () => {
      const fixture = render();
      const component = fixture.componentInstance;
      component.requestTaskEdit('a');
      fixture.detectChanges();
      await waitForDetailFields(fixture);
      const input = fixture.nativeElement.querySelector('ngx-decaf-input input') as HTMLInputElement;
      const changed = vi.fn();
      component.taskProgressChangedEvent.subscribe(changed);
      input.value = '60';
      input.dispatchEvent(new Event('change', { bubbles: true }));
      expect(changed).toHaveBeenCalledWith(
        expect.objectContaining({
          taskId: 'a',
          previous: 0.4,
          current: 0.6,
          reason: 'control',
        })
      );
    });

    it('shows the rejection reason in the date field error slot and emits the rejection output', async () => {
      const fixture = render({
        translations: {
          'component.gantt.detail_rejected': 'Change rejected: {{reason}}',
          'component.gantt.reason_dependency-violation': 'Dependency violation',
        },
      });
      const component = fixture.componentInstance;
      component.requestTaskEdit('b');
      await Promise.resolve();
      fixture.detectChanges();
      await waitForDetailFields(fixture);
      const dateField = fixture.nativeElement.querySelector('ngx-decaf-date-picker') as HTMLElement;
      const rejected = vi.fn();
      component.taskDateChangeRejectedEvent.subscribe(rejected);
      let day!: HTMLElement;
      await vi.waitFor(() => {
        fixture.detectChanges();
        day = dateField.querySelector('[aria-label="March 2, 2024"]') as HTMLElement;
        expect(day).not.toBeNull();
      });
      day.click();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('ngx-decaf-field-error [role="alert"]')).not.toBeNull();
      });
      const field = fixture.nativeElement.querySelector('ngx-decaf-date-picker input') as HTMLInputElement;
      const errorId = field.getAttribute('aria-describedby');
      const error = fixture.nativeElement.querySelector(`[id="${errorId}"]`) as HTMLElement;
      expect(rejected).toHaveBeenCalledWith(expect.objectContaining({ taskId: 'b', reason: 'dependency-violation' }));
      expect(field.getAttribute('aria-invalid')).toBe('true');
      expect(error.getAttribute('role')).toBe('alert');
      expect(error.closest('ngx-decaf-field-error')).not.toBeNull();
      expect(error.textContent).toContain('Change rejected: Dependency violation');
      await Promise.resolve();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[aria-live="polite"]')?.textContent).not.toContain(
        'announcement_date_rejected'
      );
    });

    it('asserts the announcement after its microtask instead of a synchronous negative', async () => {
      const fixture = render();
      const component = fixture.componentInstance;
      component.requestTaskEdit('b');
      await Promise.resolve();
      fixture.detectChanges();
      expect(component.applyDateChange('b', '2024-03-02', '2024-03-07', 'resize')).toBe(false);
      await Promise.resolve();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[aria-live="polite"]')?.textContent?.trim()).toBe(
        'translated:component.gantt.announcement_editing'
      );
    });

    it('offers a single date for a milestone and read-only text while read-only or disabled', async () => {
      const translations = {
        'component.gantt.detail_start': 'Start',
        'component.gantt.detail_end': 'End',
        'component.gantt.detail_progress': 'Progress',
      };
      const milestone = render({ translations });
      milestone.componentInstance.requestTaskEdit('m');
      milestone.detectChanges();
      await waitForDetailFields(milestone, { dates: 1 });
      const singlePicker = milestone.nativeElement.querySelector('ngx-decaf-date-picker') as HTMLElement;
      expect(singlePicker.textContent).toContain('Start');
      const milestoneLabel = singlePicker.querySelector('label') as HTMLLabelElement;
      expect(milestoneLabel.htmlFor).not.toBe('');
      expect(document.getElementById(milestoneLabel.htmlFor)).toBe(
        singlePicker.querySelector('input:not([type="hidden"])') ?? singlePicker.querySelector('input')
      );

      const readonly = render({ translations });
      readonly.componentRef.setInput('readonly', true);
      readonly.detectChanges();
      readonly.componentInstance.requestTaskEdit('a');
      readonly.detectChanges();
      await waitForDetailFields(readonly);
      expect(
        (readonly.nativeElement.querySelector('ngx-decaf-date-picker') as HTMLElement).querySelector('input')
      ).toBeNull();
      expect(
        (readonly.nativeElement.querySelector('ngx-decaf-input') as HTMLElement).querySelector('input')
      ).toBeNull();
      const readonlyLabels = Array.from(
        readonly.nativeElement.querySelectorAll('.dcf-gantt-detail-fields label')
      ) as HTMLLabelElement[];
      expect(readonlyLabels.map((label) => label.textContent?.trim())).toEqual(['Start', 'End', 'Progress']);
      const readonlyText = (readonly.nativeElement.querySelector('.dcf-gantt-detail-fields') as HTMLElement)
        .textContent;
      expect(readonlyText).toContain('2024-03-01');
      expect(readonlyText).toContain('2024-03-03');
      expect(readonlyText).toContain('40');

      const disabled = render({ translations });
      disabled.componentRef.setInput('disabled', true);
      disabled.detectChanges();
      disabled.componentInstance.requestTaskEdit('a');
      disabled.detectChanges();
      await waitForDetailFields(disabled);
      expect(
        (disabled.nativeElement.querySelector('ngx-decaf-date-picker') as HTMLElement).querySelector('input')
      ).toBeNull();
      expect(
        (disabled.nativeElement.querySelector('ngx-decaf-input') as HTMLElement).querySelector('input')
      ).toBeNull();
    });
  });

  describe('lib components', () => {
    it('renders ngx-decaf-button for scales, retry and close, ngx-decaf-spinner for loading and ngx-decaf-empty-state for the empty state', () => {
      const fixture = render();
      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-button[data-gantt-view]')).toHaveLength(6);
      fixture.componentRef.setInput('loading', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('ngx-decaf-spinner [role="status"]')).not.toBeNull();
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('items', []);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('ngx-decaf-empty-state')).not.toBeNull();
      fixture.componentRef.setInput('items', TASKS);
      fixture.componentRef.setInput('error', 'Failure');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('ngx-decaf-button')).not.toBeNull();
      fixture.componentRef.setInput('error', null);
      fixture.componentInstance.requestTaskEdit('a');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.dcf-gantt-detail-close')).not.toBeNull();
      expect(
        fixture.nativeElement.querySelector('ngx-decaf-button[data-gantt-view] button')?.getAttribute('aria-pressed')
      ).toBe('false');
      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-button[data-gantt-view] button')).toHaveLength(6);
    });
  });

  describe('model issues', () => {
    it('emits modelIssuesChange and renders one warning per issue', () => {
      const fixture = render({ items: [{ id: 'bad', title: 'Bad', start: 'bad', end: '2024-01-01', progress: 2 }] });
      const emitted = vi.fn();
      fixture.componentInstance.modelIssuesChangeEvent.subscribe(emitted);
      fixture.componentRef.setInput('items', [
        { id: 'bad-again', title: 'Bad again', start: 'bad', end: '2024-01-01', progress: 2 },
      ]);
      fixture.detectChanges();
      const entries = Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.dcf-gantt-issue')
      );
      const issues = emitted.mock.calls.at(-1)?.[0] as readonly { detail: string }[];
      expect(issues.length).toBeGreaterThan(0);
      expect(entries).toHaveLength(issues.length);
      expect(entries.map((entry) => entry.textContent?.trim())).toEqual(issues.map((issue) => issue.detail));
      expect(fixture.nativeElement.querySelector('[aria-label="translated:component.gantt.issues"]')).not.toBeNull();
      expect(emitted).toHaveBeenLastCalledWith(issues);
    });
  });

  describe('side rows', () => {
    it('renders the coloured dot, the semibold title and the locale range in each row', async () => {
      const fixture = render({
        config: { ...CONFIG, color: (task) => (task.id === 'a' ? 'var(--dcf-color-secondary)' : undefined) },
      });
      await renderVendorBars(fixture);
      const root = fixture.nativeElement as HTMLElement;
      const titles = Array.from(root.querySelectorAll<HTMLElement>('.dcf-gantt-table-title'));
      const alpha = titles.find((title) => title.textContent?.trim() === 'Alpha')!;
      const row = alpha.parentElement as HTMLElement;
      expect(row.querySelector('.dcf-gantt-table-dot')).not.toBeNull();
      expect(row.querySelector('.dcf-gantt-table-dot')?.getAttribute('style')).toContain(
        'var(--dcf-color-secondary)'
      );
      expect(alpha.classList.contains('font-semibold')).toBe(true);
      const locale = resolveGanttLocale('en').id;
      expect(row.querySelector('.dcf-gantt-table-range')?.textContent?.trim()).toBe(
        ganttRangeLabel(new Date(2024, 2, 1), new Date(2024, 2, 3), locale)
      );
      const beta = titles.find((title) => title.textContent?.trim() === 'Beta')!;
      const betaRow = beta.parentElement as HTMLElement;
      expect(betaRow.querySelector('.dcf-gantt-table-dot')?.getAttribute('style')).toContain(
        'var(--gantt-color-primary)'
      );
      const milestone = titles.find((title) => title.textContent?.trim() === 'Milestone')!;
      const milestoneRange = milestone.parentElement?.querySelector('.dcf-gantt-table-range')?.textContent?.trim();
      expect(milestoneRange).toBe(ganttRangeLabel(new Date(2024, 2, 9), new Date(2024, 2, 9), locale, true));
      expect(milestoneRange).not.toContain('–');
      expect(root.querySelector('.dcf-gantt-table-progress')).not.toBeNull();
    });
  });

  describe('groups', () => {
    it('renders one side-table group row per id with the vendor caret and its task count', async () => {
      const fixture = render({ items: GROUPED_TASKS, config: GROUPED_CONFIG });
      await renderVendorBars(fixture);
      const root = fixture.nativeElement as HTMLElement;
      const rows = Array.from(root.querySelectorAll<HTMLElement>('.gantt-table-group'));
      const read = (row: HTMLElement): { title?: string; count?: string } => ({
        title: row.querySelector('.dcf-gantt-group-title')?.textContent?.trim(),
        count: row.querySelector('.dcf-gantt-group-count')?.textContent?.trim(),
      });
      expect(rows.length).toBe(3);
      expect(rows.map(read)).toEqual([
        { title: 'design', count: '2' },
        { title: 'release', count: '1' },
        { title: 'translated:component.gantt.group_ungrouped', count: '1' },
      ]);
      for (const row of rows) {
        expect(row.querySelector('.gantt-table-group-title .expand-icon')).not.toBeNull();
        expect(row.querySelector('[role="button"], button, [tabindex]')).toBeNull();
      }
      // the timeline renders the same group rows through #groupHeader
      const headers = Array.from(root.querySelectorAll<HTMLElement>('.gantt-group'));
      expect(headers.length).toBe(3);
      expect(headers.map((row) => row.querySelector('.dcf-gantt-group-count')?.textContent?.trim())).toEqual([
        '2',
        '1',
        '1',
      ]);
    });

    it('keeps the vendor toggle as the only group click handler and toggles once', async () => {
      const fixture = render({ items: GROUPED_TASKS, config: GROUPED_CONFIG });
      await renderVendorBars(fixture);
      const title = (fixture.nativeElement as HTMLElement).querySelector(
        '.gantt-table-group .gantt-table-group-title'
      ) as HTMLElement;
      expect(title.classList.contains('expanded')).toBe(true);
      const caret = (fixture.nativeElement as HTMLElement).querySelector(
        '.gantt-group [data-gantt-group-caret]'
      ) as HTMLElement;
      expect(caret).not.toBeNull();
      expect(caret.getAttribute('data-expanded')).toBe('true');
      expect(caret.getAttribute('aria-hidden')).toBe('true');
      title.click();
      fixture.detectChanges();
      expect(title.classList.contains('expanded')).toBe(false);
      const collapsed = (fixture.nativeElement as HTMLElement).querySelector(
        '.gantt-group [data-gantt-group-caret]'
      ) as HTMLElement;
      expect(collapsed.getAttribute('data-expanded')).toBe('false');
      title.click();
      fixture.detectChanges();
      expect(title.classList.contains('expanded')).toBe(true);
    });

    it('renders no group row and sets no group_id when no task declares a group', async () => {
      const fixture = render();
      await renderVendorBars(fixture);
      const root = fixture.nativeElement as HTMLElement;
      expect(root.querySelectorAll('.gantt-table-group').length).toBe(0);
      const mapping = (fixture.componentInstance as unknown as {
        mapping: () => { groups: unknown[]; byId: Map<string, { item: { group_id?: string } }> };
      }).mapping();
      expect(mapping.groups).toEqual([]);
      expect(Array.from(mapping.byId.values()).every((mapped) => mapped.item.group_id === undefined)).toBe(
        true
      );
    });
  });

  describe('bars', () => {
    it('decorates each bar as a focusable button with an accessible label', async () => {
      const fixture = render({
        translations: {
          'component.gantt.bar_label': '{{title}} {{start}} {{end}} {{progress}} {{milestone}} {{tooltip}}',
          'component.gantt.bar_progress': '{{value}} percent complete',
        },
      });
      const bars = await renderVendorBars(fixture);
      const bar = bars.find((item) => item.getAttribute('data-gantt-task-id') === 'a')!;
      expect(bars).toHaveLength(TASKS.length);
      expect(bar.getAttribute('tabindex')).toBe('0');
      expect(bar.getAttribute('role')).toBe('button');
      expect(bar.getAttribute('aria-label')).toContain('Alpha');
      expect(bar.getAttribute('aria-label')).toContain(
        new Intl.DateTimeFormat('en', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(2024, 2, 1))
      );
      expect(bar.getAttribute('aria-label')).toContain('40 percent complete');
    });

    it('marks the selected bar pressed and every bar disabled while busy', async () => {
      const fixture = render();
      fixture.componentRef.setInput('selectedId', 'a');
      const bars = await renderVendorBars(fixture);
      const bar = bars.find((item) => item.getAttribute('data-gantt-task-id') === 'a')!;
      expect(bar.getAttribute('aria-pressed')).toBe('true');
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(
        Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.gantt-bar-content')).every(
          (item) => item.getAttribute('aria-disabled') === 'true'
        )
      ).toBe(true);
    });

    it('toggles the selected, milestone and read-only classes', async () => {
      const fixture = render();
      fixture.componentRef.setInput('selectedId', 'a');
      const bars = await renderVendorBars(fixture);
      const byId = new Map(bars.map((bar) => [bar.getAttribute('data-gantt-task-id'), bar]));
      expect(byId.get('a')?.classList.contains('dcf-gantt-bar-selected')).toBe(true);
      expect(byId.get('m')?.classList.contains('dcf-gantt-bar-milestone')).toBe(true);
      expect(byId.get('locked')?.classList.contains('dcf-gantt-bar-readonly')).toBe(true);
    });

    it('renders the duration tag beside the bar, the duration alone without progress, and the milestone date', async () => {
      const translations = {
        'component.gantt.duration_days': '{{value}} d',
        'component.gantt.duration_hours': '{{hours}}h {{minutes}}m',
        'component.gantt.progress_value': '{{value}}%',
      };
      const fixture = render({ translations });
      const bars = await renderVendorBars(fixture);
      const byId = new Map(bars.map((bar) => [bar.getAttribute('data-gantt-task-id'), bar]));
      const alpha = byId.get('a') as HTMLElement;
      expect(alpha.querySelector('.dcf-gantt-bar-duration')?.textContent?.trim()).toBe('3 d · 40%');
      expect(['left', 'right']).toContain(
        alpha.querySelector('.dcf-gantt-bar-duration')?.getAttribute('data-side')
      );
      expect(alpha.querySelector('.dcf-gantt-bar-label')?.textContent?.trim()).toBe('Alpha');
      const milestone = byId.get('m') as HTMLElement;
      expect(milestone.querySelector('.dcf-gantt-bar-duration')).toBeNull();
      expect(milestone.querySelector('.dcf-gantt-bar-milestone-date')?.textContent?.trim()).not.toBe('');

      const withoutProgress = render({ items: [{ ...TASKS[0], progress: undefined }], translations });
      const [only] = await renderVendorBars(withoutProgress);
      expect(only.querySelector('.dcf-gantt-bar-duration')?.textContent?.trim()).toBe('3 d');
    });

    it('replaces the default title, tag and milestone date with a projected bar template', async () => {
      configure({}, [DcfGanttComponent]);
      const fixture = TestBed.createComponent(BarHost);
      fixture.detectChanges();
      const bars = await renderVendorBars(fixture);
      const byId = new Map(bars.map((bar) => [bar.getAttribute('data-gantt-task-id'), bar]));
      const alpha = byId.get('a') as HTMLElement;
      expect(alpha.querySelector('.dcf-gantt-bar-label')).toBeNull();
      expect(alpha.querySelector('.dcf-gantt-bar-duration')).toBeNull();
      expect(alpha.textContent).toContain('Alpha · 40%');
      const milestone = byId.get('m') as HTMLElement;
      expect(milestone.querySelector('.dcf-gantt-bar-milestone-date')).toBeNull();
      expect(milestone.textContent).toContain('Milestone · 0%');
    });

    it('puts the keyboard focus indicator on the actual focusable vendor bar', async () => {
      const fixture = render();
      const bars = await renderVendorBars(fixture);
      const bar = bars.find((item) => item.getAttribute('data-gantt-task-id') === 'a')!;
      bar.focus();
      expect(document.activeElement).toBe(bar);
      const focusRule = Array.from(document.styleSheets)
        .flatMap((sheet) => Array.from(sheet.cssRules))
        .find(
          (rule) =>
            'selectorText' in rule &&
            (rule as CSSStyleRule).selectorText === '.dcf-gantt .gantt-bar-content:focus-visible'
        ) as CSSStyleRule | undefined;
      expect(focusRule?.style.outline).toBe('2px solid var(--gantt-color-highlight)');
      expect(focusRule?.style.outlineOffset).toBe('2px');
      expect(ganttTheme.bar).not.toMatch(/focus-visible:/);
    });
  });

  describe('i18n', () => {
    it('shows the translated default labels from a catalog that differs from the literals', () => {
      const fixture = render();
      const region = fixture.nativeElement.querySelector('[role="region"]');
      expect(region.getAttribute('aria-label')).toBe('translated:component.gantt.label');
      expect(fixture.nativeElement.querySelector('[role="toolbar"]').getAttribute('aria-label')).toBe(
        'translated:component.gantt.toolbar'
      );
      expect(fixture.nativeElement.textContent).toContain('translated:component.gantt.view_day');
      fixture.componentRef.setInput('items', []);
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('translated:component.gantt.empty');
    });

    it('lets each label input and viewTypeLabels override the translation', () => {
      const fixture = render();
      fixture.componentRef.setInput('label', 'Roadmap');
      fixture.componentRef.setInput('emptyLabel', 'Nothing scheduled');
      fixture.componentRef.setInput('loadingLabel', 'Fetching');
      fixture.componentRef.setInput('retryLabel', 'Try again');
      fixture.componentRef.setInput('taskColumnLabel', 'Work');
      fixture.componentRef.setInput('progressColumnLabel', 'Done');
      fixture.componentRef.setInput('toolbarLabel', 'Zoom');
      fixture.componentRef.setInput('keyboardHelp', 'Keyboard instructions');
      fixture.componentRef.setInput('viewTypeLabels', { day: 'Daily' });
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="region"]').getAttribute('aria-label')).toBe('Roadmap');
      expect(fixture.nativeElement.querySelector('[role="toolbar"]').getAttribute('aria-label')).toBe('Zoom');
      expect(fixture.nativeElement.textContent).toContain('Keyboard instructions');
      expect(fixture.nativeElement.textContent).toContain('Daily');
      expect(fixture.nativeElement.textContent).toContain('Work');
      expect(fixture.nativeElement.textContent).toContain('Done');
      fixture.componentRef.setInput('items', []);
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('Nothing scheduled');
      fixture.componentRef.setInput('loading', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('Fetching');
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('error', 'error');
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('Try again');
    });

    it('builds the bar accessible label and every announcement from the catalog with their parameters', async () => {
      const fixture = render({
        currentLang: 'pt',
        translations: {
          'component.gantt.bar_label': 'BAR {{title}} {{start}} {{end}} {{progress}}{{milestone}}{{tooltip}}',
          'component.gantt.bar_progress': '{{value}} percent complete',
          'component.gantt.announcement_selected': 'SELECTED {{title}}',
          'component.gantt.announcement_date_changed': 'DATES {{start}} through {{end}}',
        },
      });
      const bar = appendBar(fixture);
      const start = new Intl.DateTimeFormat('pt', { year: 'numeric', month: 'long', day: 'numeric' }).format(
        new Date(2024, 2, 1)
      );
      const end = new Intl.DateTimeFormat('pt', { year: 'numeric', month: 'long', day: 'numeric' }).format(
        new Date(2024, 2, 3)
      );
      expect(bar.getAttribute('aria-label')).toContain(`BAR Alpha ${start} ${end} 40 percent complete`);
      bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[aria-live="polite"]').textContent).toContain('SELECTED Alpha');
      fixture.componentInstance.applyDateChange('a', '2024-03-02', '2024-03-04');
      await Promise.resolve();
      fixture.detectChanges();
      const announcement = fixture.nativeElement.querySelector('[aria-live="polite"]').textContent as string;
      expect(announcement).toContain(
        new Intl.DateTimeFormat('pt', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(2024, 2, 2))
      );
      expect(announcement).toContain(
        new Intl.DateTimeFormat('pt', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(2024, 2, 4))
      );
    });
  });

  describe('locale', () => {
    it('follows pt when the app language is pt before mount', () => {
      const fixture = render({ currentLang: 'pt' });
      expect(fixture.debugElement.injector.get(GanttConfigService).getDateLocale().code).toMatch(/^pt/);
    });

    it('updates the vendor locale when the language changes', () => {
      const fixture = render();
      const service = fixture.debugElement.injector.get(GanttConfigService);
      const translate = fixture.debugElement.injector.get(TranslateService) as unknown as {
        currentLang: string;
        onLangChange: Subject<{ lang: string }>;
      };
      translate.currentLang = 'de';
      translate.onLangChange.next({ lang: 'de' });
      fixture.detectChanges();
      expect(service.getDateLocale().code).toBe('de');
    });

    it('uses the set locale over the app language', () => {
      const fixture = render({ currentLang: 'pt' });
      fixture.componentRef.setInput('locale', 'de-DE');
      fixture.detectChanges();
      expect(fixture.debugElement.injector.get(GanttConfigService).getDateLocale().code).toBe('de');
    });

    it('keeps separate vendor locale services for two gantt instances', () => {
      configure({}, [DcfGanttComponent, DualLocaleHost]);
      const fixture = TestBed.createComponent(DualLocaleHost);
      fixture.detectChanges();
      const components = fixture.debugElement.queryAll(By.directive(DcfGanttComponent));
      const german = components[0].injector.get(GanttConfigService);
      const portuguese = components[1].injector.get(GanttConfigService);
      expect(german).not.toBe(portuguese);
      expect(german.getDateLocale().code).toBe('de');
      expect(portuguese.getDateLocale().code).toMatch(/^pt/);
    });

    it('does not declare vendor locale as the language of translated text', () => {
      const fixture = render({ currentLang: 'pt' });
      fixture.componentRef.setInput('locale', 'de-DE');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="region"]').hasAttribute('lang')).toBe(false);
    });
  });

  it('receives the dark palette class from NgxMediaService', () => {
    const fixture = render();
    const media = fixture.debugElement.injector.get(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
  });

  it('ignores the media service color scheme when enableDarkMode is false', () => {
    const fixture = render();
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('maps vendor text, gray, background and focus colors to dark palette tokens', () => {
    const fixture = render();
    const media = fixture.debugElement.injector.get(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    const vendorRoot = fixture.nativeElement.querySelector('.dcf-gantt') as HTMLElement;
    const styles = getComputedStyle(vendorRoot);
    const gantt = fixture.debugElement.injector.get(GanttConfigService).config.styleOptions?.themes?.['default'];
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    for (const [variable, token] of [
      ['--dcf-gantt-primary', '--dcf-color-primary'],
      ['--dcf-gantt-danger', '--dcf-color-danger'],
      ['--dcf-gantt-highlight', '--dcf-color-primary'],
      ['--dcf-gantt-background', '--dcf-color-gray-9'],
      ['--dcf-gantt-text-main', '--dcf-text-color'],
      ['--dcf-gantt-text-muted', '--dcf-color-gray-1'],
      ['--dcf-gantt-text-light', '--dcf-color-gray-2'],
      ['--dcf-gantt-text-inverse', '--dcf-color-contrast-black'],
      ['--dcf-gantt-gray-100', '--dcf-color-gray-9'],
      ['--dcf-gantt-gray-200', '--dcf-color-gray-8'],
      ['--dcf-gantt-gray-300', '--dcf-color-gray-7'],
      ['--dcf-gantt-gray-400', '--dcf-color-gray-6'],
      ['--dcf-gantt-gray-500', '--dcf-color-gray-5'],
      ['--dcf-gantt-gray-600', '--dcf-color-gray-4'],
    ]) {
      expect(styles.getPropertyValue(variable)).toContain(token);
    }
    expect(gantt).toMatchObject({
      primary: 'var(--dcf-gantt-primary)',
      danger: 'var(--dcf-gantt-danger)',
      highlight: 'var(--dcf-gantt-highlight)',
      background: 'var(--dcf-gantt-background)',
      text: {
        main: 'var(--dcf-gantt-text-main)',
        muted: 'var(--dcf-gantt-text-muted)',
        light: 'var(--dcf-gantt-text-light)',
        inverse: 'var(--dcf-gantt-text-inverse)',
      },
      gray: {
        100: 'var(--dcf-gantt-gray-100)',
        200: 'var(--dcf-gantt-gray-200)',
        300: 'var(--dcf-gantt-gray-300)',
        400: 'var(--dcf-gantt-gray-400)',
        500: 'var(--dcf-gantt-gray-500)',
        600: 'var(--dcf-gantt-gray-600)',
      },
    });
  });

  it('uses the 30% light fill and the 80% dark primary/contrast-white fill and keeps bar text at 4.5:1 in both palettes', () => {
    const stylesheet = readFileSync(join(process.cwd(), 'src/gantt/components/gantt/gantt.component.scss'), 'utf-8');
    const theme = readFileSync(join(process.cwd(), 'src/gantt/components/gantt/gantt-theme.scss'), 'utf-8');
    const palette = readFileSync(join(process.cwd(), 'src/assets/theme/variables.scss'), 'utf-8');
    expect(stylesheet).toContain('.dcf-gantt .gantt-bar-content-progress {\n  /* Light palette: primary fill');
    expect(stylesheet).toMatch(
      /background: color-mix\(\s*in srgb,\s*var\(--gantt-color-primary\) 30%,\s*transparent\s*\) !important/
    );
    expect(stylesheet).toMatch(
      /\.dcf-palette-dark \.dcf-gantt \.gantt-bar-content-progress[\s\S]*?background: color-mix\(\s*in srgb,\s*var\(--gantt-color-primary\) 80%,\s*var\(--dcf-color-contrast-white\)\s*\) !important/
    );
    expect(stylesheet).not.toMatch(/color-mix\(\s*in srgb,\s*var\(--gantt-color-primary\) 70%/);
    expect(stylesheet).not.toContain('box-shadow: inset');
    expect(theme).toMatch(
      /background: color-mix\(\s*in srgb,\s*var\(--gantt-color-primary\) 16%,\s*var\(--gantt-color-background\)/
    );
    expect(theme).toContain('var(--gantt-color-primary) 60%');

    const primary = /\$dcf-color-primary:\s*(#[0-9a-fA-F]{6})/.exec(palette)?.[1] as string;
    const channels = (hex: string): number[] => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
    const mix = (foreground: string, background: string, weight: number): string => {
      const foregroundChannels = channels(foreground);
      const backgroundChannels = channels(background);
      return (
        '#' +
        foregroundChannels
          .map((value, index) =>
            Math.round(value * weight + backgroundChannels[index] * (1 - weight))
              .toString(16)
              .padStart(2, '0')
          )
          .join('')
      );
    };
    const luminance = (hex: string): number => {
      const linear = [1, 3, 5].map((index) => {
        const channel = parseInt(hex.slice(index, index + 2), 16) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    };
    const contrast = (left: string, right: string): number => {
      const a = luminance(left);
      const b = luminance(right);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    };
    // Tailwind v4 gray approximations used by the contrast gate: light background gray-50, dark
    // background gray-900, light main/muted text gray-900/gray-700, dark main/muted white/gray-100.
    for (const [surface, main, muted, fillOf] of [
      ['#f9fafb', '#101828', '#374151', (track: string) => mix(primary, track, 0.30)],
      ['#101828', '#ffffff', '#f3f4f6', () => mix(primary, '#ffffff', 0.80)],
    ] as Array<[string, string, string, (track: string) => string]>) {
      const track = mix(primary, surface, 0.16);
      const fill = fillOf(track);
      expect(contrast(track, fill)).toBeGreaterThan(1);
      expect(contrast(main, track)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(main, fill)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(muted, track)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(muted, fill)).toBeGreaterThanOrEqual(4.5);
    }
    const darkFill = mix(primary, '#ffffff', 0.80);
    expect(contrast(darkFill, '#101828')).toBeGreaterThanOrEqual(3);
    expect(contrast(darkFill, mix(primary, '#101828', 0.16))).toBeGreaterThanOrEqual(3);
    expect(contrast(mix(primary, '#ffffff', 0.6), '#ffffff')).toBeGreaterThanOrEqual(3);
  });

  it('gives the dark resize frame the light palette surface and shadow', () => {
    const stylesheet = readFileSync(join(process.cwd(), 'src/gantt/components/gantt/gantt.component.scss'), 'utf-8');
    const theme = readFileSync(join(process.cwd(), 'src/gantt/components/gantt/gantt-theme.scss'), 'utf-8');
    expect(stylesheet).toMatch(
      /\.dcf-palette-dark \.dcf-gantt \.gantt-bar-layer \.drag-handles,\s*\.dark \.dcf-gantt \.gantt-bar-layer \.drag-handles\s*\{[^}]*background: var\(--dcf-color-gray-0, var\(--color-gray-50\)\)/
    );
    expect(stylesheet).not.toContain('box-shadow: 0 0 0 2px var(--gantt-color-highlight)');
    expect(stylesheet).not.toMatch(/drag-handles \.handle::/);
    expect(theme).not.toMatch(/--dcf-gantt-highlight: var\(--dcf-color-gray-(0|10)/);
  });

  it('composes the active forced-colors state and narrow toolbar layout', () => {
    const fixture = render();
    const toolbar = fixture.nativeElement.querySelector('[role="toolbar"]') as HTMLElement;
    const active = toolbar.querySelector('[aria-pressed="true"]') as HTMLButtonElement;
    expect(active.classList.contains('forced-colors:bg-[Highlight]')).toBe(true);
    expect(active.classList.contains('forced-colors:text-[HighlightText]')).toBe(true);
    expect(toolbar.classList.contains('max-[640px]:flex-col')).toBe(true);
    expect(toolbar.classList.contains('max-[640px]:items-start')).toBe(true);
  });

  it('hides the vendor side table below the sm breakpoint so the timeline keeps the canvas width', () => {
    const stylesheet = readFileSync(join(process.cwd(), 'src/gantt/components/gantt/gantt.component.scss'), 'utf-8');
    expect(stylesheet).toMatch(/@use ["']\.\.\/\.\.\/\.\.\/assets\/theme\/breakpoints["'] as \*/);
    expect(stylesheet).toMatch(
      /@media \(max-width: \$dcf-media-sm\)\s*\{\s*\.dcf-gantt \.gantt-side,\s*\.dcf-gantt \.gantt-table-header,\s*\.dcf-gantt \.gantt-table-scrollbar\s*\{\s*display:\s*none;\s*\}/
    );
    expect(stylesheet).toMatch(/@media \(max-width: \$dcf-media-sm\)[\s\S]*?\.dcf-gantt \.gantt-drag-backdrop\s*\{\s*left:\s*0\s*!important;\s*\}/);
  });

  it('renders every theme slot', async () => {
    const fixture = render();
    await fixture.whenStable();
    const viewport = fixture.nativeElement.querySelector('cdk-virtual-scroll-viewport') as HTMLElement;
    Object.defineProperties(viewport, {
      clientHeight: { configurable: true, value: 600 },
      offsetHeight: { configurable: true, value: 600 },
      clientWidth: { configurable: true, value: 900 },
      offsetWidth: { configurable: true, value: 900 },
      getBoundingClientRect: {
        configurable: true,
        value: () => ({
          x: 0,
          y: 0,
          top: 0,
          right: 900,
          bottom: 600,
          left: 0,
          width: 900,
          height: 600,
          toJSON: () => ({}),
        }),
      },
    });
    const viewportComponent = fixture.debugElement.query(By.css('cdk-virtual-scroll-viewport')).componentInstance as {
      checkViewportSize: () => void;
    };
    viewportComponent.checkViewportSize();
    await fixture.whenStable();
    const deferBlocks = await fixture.getDeferBlocks();
    await Promise.all(deferBlocks.map((deferBlock) => deferBlock.render(DeferBlockState.Complete)));
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    for (const slot of [
      ganttTheme.root,
      ganttTheme.toolbar,
      ganttTheme.toolbarEdit,
      ganttTheme.title,
      ganttTheme.views,
      ganttTheme.view,
      ganttTheme.viewActive,
      ganttTheme.viewInactive,
      ganttTheme.canvas,
      ganttTheme.tableTitle,
      ganttTheme.tableDot,
      ganttTheme.tableRange,
      ganttTheme.tableProgress,
      ganttTheme.bar,
      ganttTheme.barLabel,
      ganttTheme.barDuration,
      ganttTheme.barMilestone,
      ganttTheme.barMilestoneDiamond,
      ganttTheme.barMilestoneDate,
      ganttTheme.help,
      ganttTheme.srOnly,
    ])
      expectSlotRendered(slot, root);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    expectSlotRendered(ganttTheme.state, root);
    expectSlotRendered(ganttTheme.loading, root);
    expectSlotRendered(ganttTheme.spinner, root);
    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('error', 'Failed');
    fixture.detectChanges();
    expectSlotRendered(ganttTheme.error, root);
    expectSlotRendered(ganttTheme.retry, root);
    fixture.componentRef.setInput('error', null);
    fixture.componentRef.setInput('items', []);
    fixture.detectChanges();
    expectSlotRendered(ganttTheme.empty, root);
    fixture.componentRef.setInput('items', [{ ...TASKS[0], progress: 3 }]);
    fixture.detectChanges();
    expectSlotRendered(ganttTheme.issues, root);
    expectSlotRendered(ganttTheme.issue, root);
    const detail = renderDetailHost();
    (detail.debugElement.children[0].componentInstance as DcfGanttComponent<Task>).requestTaskEdit('a');
    detail.detectChanges();
    expectSlotRendered(ganttTheme.detail, detail.nativeElement);
    // the close hook now sits on the offcanvas's own icon button (closeButtonProps.className)
    expect(detail.nativeElement.querySelector('.dcf-gantt-detail-close')).not.toBeNull();
    expectSlotRendered(ganttTheme.detailFields, detail.nativeElement);
    const server = render({ platformId: 'server' });
    expectSlotRendered(ganttTheme.ssrPlaceholder, server.nativeElement);
    const grouped = render({ items: GROUPED_TASKS, config: GROUPED_CONFIG });
    await renderVendorBars(grouped);
    for (const slot of [ganttTheme.groupRow, ganttTheme.groupTitle, ganttTheme.groupCount])
      expectSlotRendered(slot, grouped.nativeElement);
  });

  it('keeps the gantt typography on the derived scale with no rem literals', () => {
    expect(ganttTheme.title).toContain('text-base');
    expect(ganttTheme.view).toContain('text-sm');
    expect(ganttTheme.view).toContain('min-h-(--dcf-control-height)');
    expect(ganttTheme.issues).toContain('text-sm');
    expect(ganttTheme.help).toContain('text-sm');
    for (const slot of [
      ganttTheme.tableRange,
      ganttTheme.groupCount,
      ganttTheme.barDuration,
      ganttTheme.barMilestoneDate,
    ]) {
      expect(slot).toContain('text-xs');
    }
    for (const slot of Object.values(ganttTheme)) {
      if (typeof slot === 'string') expect(slot).not.toMatch(/text-\[0\./);
    }
  });

  it('applies exactly one border, background and text colour utility to the active and inactive scale buttons', () => {
    const fixture = render();
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('[role="toolbar"] [data-gantt-view] button')
    ) as HTMLButtonElement[];
    const active = buttons.find((button) => button.getAttribute('aria-pressed') === 'true')!;
    const inactive = buttons.find((button) => button.getAttribute('aria-pressed') === 'false')!;
    const colorUtilities = (button: HTMLButtonElement): string[] =>
      Array.from(button.classList).filter((token) =>
        /^(?:(?:[a-z-]+):)*(?:(?:bg|border|text)-(?:primary|gray|white|black|transparent|current|inherit)(?:-\d{2,3})?|(?:bg|border|text)-\[[^\]]+\]|\[(?:background|border-color|color):[^\]]+\])$/.test(
          token
        )
      );
    const colorProperty = (utility: string): string | undefined => {
      if (utility.startsWith('bg-') || utility.startsWith('[background:')) return 'bg';
      if (utility.startsWith('border-') || utility.startsWith('[border-color:')) return 'border';
      if (utility.startsWith('text-') || utility.startsWith('[color:')) return 'text';
      return undefined;
    };
    const expectOneColorPerPropertyAndVariant = (tokens: string[]): void => {
      const groups = new Map<string, string[]>();
      for (const token of tokens) {
        const arbitraryProperty = token.search(/\[(?:background|border-color|color):/);
        const parts =
          arbitraryProperty === -1
            ? token.split(':')
            : [token.slice(0, arbitraryProperty).replace(/:$/, ''), token.slice(arbitraryProperty)];
        const utility = parts.pop() ?? '';
        const property = colorProperty(utility);
        if (property) {
          const key = `${parts.join(':')}${parts.length ? ':' : ''}${property}`;
          groups.set(key, [...(groups.get(key) ?? []), token]);
        }
      }
      const prefixes = new Set([...groups.keys()].map((group) => group.slice(0, group.lastIndexOf(':') + 1)));
      if (groups.has('bg')) expect(groups.get('bg'), 'bg plain colors').toHaveLength(1);
      if (groups.has('border')) expect(groups.get('border'), 'border plain colors').toHaveLength(1);
      if (groups.has('text')) expect(groups.get('text'), 'text plain colors').toHaveLength(1);
      for (const prefix of prefixes) {
        for (const property of ['bg', 'border', 'text']) {
          const group = `${prefix}${property}`;
          const propertyColors = groups.get(group);
          if (propertyColors?.length) {
            expect(propertyColors, `${prefix || 'plain'}${property} colors`).toHaveLength(1);
          }
        }
      }
    };
    const activeColors = colorUtilities(active);
    const inactiveColors = colorUtilities(inactive);
    expectOneColorPerPropertyAndVariant(activeColors);
    expectOneColorPerPropertyAndVariant(inactiveColors);
    expect(activeColors).not.toEqual(inactiveColors);
  });

  describe('height by rows, read-only help and theme', () => {
    const canvasOf = (fixture: ComponentFixture<unknown>): HTMLElement =>
      fixture.nativeElement.querySelector('.dcf-gantt-canvas');
    const contentHeight = (fixture: ComponentFixture<unknown>): string =>
      canvasOf(fixture).style.getPropertyValue('--dcf-gantt-content-height');
    const helpOf = (fixture: ComponentFixture<unknown>): HTMLElement =>
      fixture.nativeElement.querySelector('.dcf-gantt-help');

    it('keeps the classes, the help and the shortcuts of an editable gantt when no new input is set', () => {
      const fixture = render();
      expect(canvasOf(fixture).className.split(/\s+/).sort()).toEqual(ganttTheme.canvas.split(' ').sort());
      expect(canvasOf(fixture).hasAttribute('data-auto-height')).toBe(false);
      expect(contentHeight(fixture)).toBe('');
      expect(helpOf(fixture).className.split(/\s+/).sort()).toEqual(ganttTheme.help.split(' ').sort());
      expect(helpOf(fixture).textContent?.trim()).toBe('translated:component.gantt.keyboard_help');
      expect(appendBar(fixture).getAttribute('aria-keyshortcuts')).toBe(
        'Enter Space E Alt+ArrowLeft Alt+ArrowRight Alt+Shift+ArrowLeft Alt+Shift+ArrowRight [ ]'
      );
    });

    it('autoHeight follows the visible rows and drops the rows of a collapsed group, keeping the focus', async () => {
      const fixture = render({ items: GROUPED_TASKS.slice(0, 3), config: GROUPED_CONFIG });
      fixture.componentRef.setInput('autoHeight', true);
      await renderVendorBars(fixture);
      // 36 header + 5 rows of 32 (3 tasks, 2 groups) + 2 border
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(contentHeight(fixture)).toBe('198px');
      });
      const toggleOf = (): HTMLElement =>
        fixture.nativeElement.querySelector('.gantt-table-group .gantt-table-group-title');
      const toggle = toggleOf();
      // the vendor toggle is a plain element: the spec makes it focusable to follow the focus
      toggle.tabIndex = 0;
      toggle.focus();
      toggle.click();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(contentHeight(fixture)).toBe('134px');
      });
      expect(toggleOf().classList.contains('expanded')).toBe(false);
      expect(document.activeElement).toBe(toggleOf());
      expect(fixture.nativeElement.querySelector('[aria-live="polite"]').textContent.trim()).toBe('');
    });

    it('autoHeight adds the height of the horizontal scrollbar', async () => {
      const fixture = render();
      await renderVendorBars(fixture);
      const main = fixture.nativeElement.querySelector('.gantt-main-container') as HTMLElement;
      Object.defineProperties(main, {
        offsetHeight: { configurable: true, value: 215 },
        clientHeight: { configurable: true, value: 200 },
      });
      fixture.componentRef.setInput('autoHeight', true);
      // 36 header + 4 rows of 32 + 15 scrollbar + 2 border
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(contentHeight(fixture)).toBe('181px');
      });
    });

    it('autoHeight stops at the fixed height of the canvas', async () => {
      const items = Array.from({ length: 40 }, (_, index) => ({ ...TASKS[0], id: `t${index}` }));
      const fixture = render({ items });
      fixture.componentRef.setInput('autoHeight', true);
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(contentHeight(fixture)).toBe('1318px');
      });
      const stylesheet = readFileSync(join(process.cwd(), 'src/gantt/components/gantt/gantt.component.scss'), 'utf-8');
      expect(stylesheet).toContain('height: min(var(--dcf-gantt-content-height), 32rem);');
      expect(stylesheet).toMatch(
        /@media \(max-width: \$dcf-media-sm\) \{\s*\.dcf-gantt \.dcf-gantt-canvas\[data-auto-height\] \{\s*height: min\(var\(--dcf-gantt-content-height\), 24rem\);/
      );
    });

    it.each([
      ['readonly', 'keyboard_help_readonly'],
      ['disabled', 'keyboard_help_disabled'],
    ])('names no edit action when %s', (input, key) => {
      const fixture = render();
      fixture.componentRef.setInput(input, true);
      fixture.detectChanges();
      expect(helpOf(fixture).textContent?.trim()).toBe(`translated:component.gantt.${key}`);
      expect(appendBar(fixture).getAttribute('aria-keyshortcuts')).toBe('Enter Space E');
      for (const lang of ['en', 'pt']) {
        const catalog = JSON.parse(readFileSync(join(process.cwd(), `src/lib/i18n/data/${lang}.json`), 'utf-8'));
        expect(catalog.component.gantt[key]).toBeTruthy();
        expect(catalog.component.gantt[key]).not.toMatch(/Alt\+|\[|\]|progress/i);
      }
      fixture.componentRef.setInput('keyboardHelp', 'Own help');
      fixture.detectChanges();
      expect(helpOf(fixture).textContent?.trim()).toBe('Own help');
    });

    it('follows the bars when dragging is off or no task is editable, and ignores loading', () => {
      const help = (fixture: ComponentFixture<unknown>): string | undefined => helpOf(fixture).textContent?.trim();
      const fixture = render();
      fixture.componentRef.setInput('draggable', false);
      fixture.detectChanges();
      expect(appendBar(fixture).getAttribute('aria-keyshortcuts')).toBe('Enter Space E');
      expect(help(fixture)).toBe('translated:component.gantt.keyboard_help_readonly');
      fixture.componentRef.setInput('draggable', true);
      fixture.componentRef.setInput('loading', true);
      fixture.detectChanges();
      expect(help(fixture)).toBe('translated:component.gantt.keyboard_help');
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('items', [TASKS[3]]);
      fixture.detectChanges();
      expect(help(fixture)).toBe('translated:component.gantt.keyboard_help_readonly');
    });

    it('names no edit shortcut on the locked bar of an editable gantt', () => {
      expect(appendBar(render(), 'locked').getAttribute('aria-keyshortcuts')).toBe('Enter Space E');
    });

    it('read-only still selects, opens the detail and returns the focus to the bar', async () => {
      const fixture = render({ translations: { Alpha: 'Alpha' } });
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      const bar = appendBar(fixture);
      const selected = vi.fn();
      const edit = vi.fn();
      fixture.componentInstance.taskSelectedEvent.subscribe(selected);
      fixture.componentInstance.taskEditRequestedEvent.subscribe(edit);
      const press = (key: string): boolean => bar.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      expect(bar.getAttribute('tabindex')).toBe('0');
      press('Enter');
      press(' ');
      expect(selected).toHaveBeenCalledTimes(2);
      press('e');
      expect(edit).toHaveBeenCalledTimes(1);
      fixture.detectChanges();
      press('Escape');
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(document.activeElement).toBe(bar);
      });
    });

    it('showHelp false hides the help on screen and keeps it as the description', () => {
      const fixture = render();
      fixture.componentRef.setInput('showHelp', false);
      fixture.detectChanges();
      const region = fixture.nativeElement.querySelector('[role="region"]') as HTMLElement;
      expect(helpOf(fixture).classList.contains('sr-only')).toBe(true);
      expect(helpOf(fixture).classList.contains('text-sm')).toBe(false);
      expect(region.getAttribute('aria-describedby')).toBe(helpOf(fixture).id);
    });

    it('theme replaces the given slot only and undefined restores the defaults', () => {
      const fixture = render();
      const title = (): string => fixture.nativeElement.querySelector('.dcf-gantt-title').className;
      const toolbar = (): string => fixture.nativeElement.querySelector('.dcf-gantt-toolbar').className;
      const [defaultTitle, defaultToolbar] = [title(), toolbar()];
      fixture.componentRef.setInput('theme', { title: 'text-lg' });
      fixture.detectChanges();
      expect(title()).toContain('text-lg');
      expect(title()).not.toContain('text-base');
      expect(toolbar()).toBe(defaultToolbar);
      fixture.componentRef.setInput('theme', undefined);
      fixture.detectChanges();
      expect(title().split(' ').sort()).toEqual(defaultTitle.split(' ').sort());
    });

    it.each([false, true])('has no serious or critical axe finding with the new inputs (dark: %s)', async (dark) => {
      const fixture = render();
      (TestBed.inject(NgxMediaService).isDarkModeSignal as unknown as { set(value: boolean): void }).set(dark);
      fixture.componentRef.setInput('readonly', true);
      fixture.componentRef.setInput('autoHeight', true);
      fixture.componentRef.setInput('showHelp', false);
      await renderVendorBars(fixture);
      const results = await axe.run(fixture.nativeElement, { rules: { 'color-contrast': { enabled: false } } });
      expect(
        results.violations
          .filter(({ impact }) => impact === 'serious' || impact === 'critical')
          .map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => node.target) }))
      ).toEqual([]);
    });
  });

  describe('accessibility contract', () => {
    it('names the region with the label and describes it by the keyboard help without a dangling id', () => {
      const fixture = render();
      const region = fixture.nativeElement.querySelector('[role="region"]') as HTMLElement;
      const target = region.getAttribute('aria-describedby');
      expect(region.getAttribute('aria-label')).toBe('translated:component.gantt.label');
      expect(target).toBeTruthy();
      expect(fixture.nativeElement.querySelector(`#${target}`)?.textContent).toContain(
        'translated:component.gantt.keyboard_help'
      );
      const root = fixture.nativeElement as HTMLElement;
      const ids = new Set(Array.from(root.querySelectorAll<HTMLElement>('[id]'), (element) => element.id));
      root.querySelectorAll<HTMLElement>('[aria-describedby], [aria-labelledby]').forEach((element) => {
        for (const attribute of ['aria-describedby', 'aria-labelledby']) {
          for (const id of (element.getAttribute(attribute) ?? '').split(/\s+/).filter(Boolean)) {
            expect(ids.has(id), `dangling ${attribute} reference: ${id}`).toBe(true);
          }
        }
      });
    });

    it('names the toolbar and exposes aria-pressed on the scale buttons', () => {
      const fixture = render();
      const toolbar = fixture.nativeElement.querySelector('[role="toolbar"]') as HTMLElement;
      expect(toolbar.getAttribute('aria-label')).toBe('translated:component.gantt.toolbar');
      expect(
        (Array.from(toolbar.querySelectorAll('[data-gantt-view] button')) as HTMLButtonElement[]).every((button) =>
          ['true', 'false'].includes(button.getAttribute('aria-pressed') ?? '')
        )
      ).toBe(true);
    });

    it('exposes loading as status, the error as alert and one polite live region', () => {
      const fixture = render();
      fixture.componentRef.setInput('loading', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="status"]')).not.toBeNull();
      expect(fixture.nativeElement.querySelectorAll('[aria-live="polite"]')).toHaveLength(1);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('error', 'Failed');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
      expect(fixture.nativeElement.querySelectorAll('[aria-live="polite"]')).toHaveLength(1);
    });

    it('keeps one polite live region while loading', () => {
      const fixture = render();
      fixture.componentRef.setInput('loading', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('[aria-live="polite"]')).toHaveLength(1);
      expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
        'translated:component.gantt.loading'
      );
    });

    it('names the warnings list and the detail dialog and its close button from the catalog', () => {
      const fixture = render({ items: [{ ...TASKS[0], progress: 3 }], translations: { Alpha: 'Alpha' } });
      expect(fixture.nativeElement.querySelector('ul[aria-label="translated:component.gantt.issues"]')).not.toBeNull();
      const host = renderDetailHost();
      const component = host.debugElement.children[0].componentInstance as DcfGanttComponent<Task>;
      component.requestTaskEdit('a');
      host.detectChanges();
      const dialog = host.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
      const titleId = dialog.getAttribute('aria-labelledby') ?? '';
      expect(host.nativeElement.querySelector(`[id="${titleId}"]`)?.textContent?.trim()).toBe('Alpha');
      expect(host.nativeElement.querySelector('.dcf-gantt-detail-close').getAttribute('aria-label')).toBe(
        'translated:component.gantt.close'
      );
    });

    it('moves focus into the detail when it opens and back to the bar when it closes', async () => {
      const fixture = renderDetailHost();
      const component = fixture.debugElement.children[0].componentInstance as DcfGanttComponent<Task>;
      const bar = appendBar(fixture, 'a');
      component.requestTaskEdit('a');
      fixture.detectChanges();
      await fixture.whenStable();
      const dialog = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
      // the offcanvas owns the open focus: it lands on the first focusable element of the panel
      expect(dialog.contains(document.activeElement), 'focus inside the open panel').toBe(true);
      closeDetail(component);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(document.activeElement).toBe(bar);
    });

    it('offers a keyboard equivalent for selecting, editing, moving, resizing and progress', () => {
      const fixture = render();
      const bar = appendBar(fixture);
      expect(bar.getAttribute('tabindex')).toBe('0');
      expect(bar.getAttribute('aria-keyshortcuts')).toContain('Alt+Shift+ArrowLeft');
      const selected = vi.fn();
      const dates = vi.fn();
      const progress = vi.fn();
      fixture.componentInstance.taskSelectedEvent.subscribe(selected);
      fixture.componentInstance.taskDateChangedEvent.subscribe(dates);
      fixture.componentInstance.taskProgressChangedEvent.subscribe(progress);
      bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true, bubbles: true }));
      bar.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true, shiftKey: true, bubbles: true })
      );
      bar.dispatchEvent(new KeyboardEvent('keydown', { key: ']', bubbles: true }));
      expect(selected).toHaveBeenCalled();
      expect(dates).toHaveBeenCalledTimes(2);
      expect(dates).toHaveBeenLastCalledWith(
        expect.objectContaining({
          reason: 'keyboard',
          mode: 'resize',
          current: expect.objectContaining({ startDate: '2024-03-01', endDate: '2024-03-04' }),
        })
      );
      expect(progress).toHaveBeenCalled();

      const toolbar = fixture.nativeElement.querySelector('[role="toolbar"]') as HTMLElement;
      const weekButton = toolbar.querySelector('[data-gantt-view="week"] button') as HTMLButtonElement;
      weekButton.focus();
      weekButton.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      fixture.detectChanges();
      const monthButton = toolbar.querySelector('[data-gantt-view="month"] button') as HTMLButtonElement;
      expect(document.activeElement).toBe(monthButton);
      expect(monthButton.getAttribute('tabindex')).toBe('0');
      expect(weekButton.getAttribute('tabindex')).toBe('-1');
      expect(toolbar.getAttribute('aria-orientation')).toBe('horizontal');

      expect(getComputedStyle(bar).minWidth).toBe('24px');
    });
  });
});

@Component({
  selector: 'ngx-gantt',
  standalone: true,
  template: '',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
class FakeGanttComponent {
  readonly items = input<unknown>();
  readonly groups = input<unknown>();
  readonly viewType = input<unknown>();
  readonly start = input<unknown>();
  readonly end = input<unknown>();
  readonly draggable = input<boolean>();
  readonly selectable = input<boolean>();
  readonly showToolbar = input<boolean>();
  readonly showTodayLine = input<boolean>();
  readonly viewTypeChange = output<unknown>();
  readonly selectedChange = output<unknown>();
  readonly barClick = output<unknown>();
  readonly dragStarted = output<unknown>();
  readonly expandChange = output<unknown>();
  readonly dragEnded = output<unknown>();
}

describe('DcfGanttComponent vendor instants', () => {
  const cases = [
    {
      name: 'before 1970',
      task: { id: 'pre', title: 'Before 1970', start: '1968-05-01', end: '1968-05-02' },
      item: [new Date(1968, 4, 1), new Date(1968, 4, 2)],
      range: [new Date(1968, 3, 30), new Date(1968, 4, 3)],
    },
    {
      name: 'before 2001-09-09',
      task: { id: 'old', title: 'Year 2000', start: '2000-01-01', end: '2000-01-02' },
      item: [new Date(2000, 0, 1), new Date(2000, 0, 2)],
      range: [new Date(1999, 11, 31), new Date(2000, 0, 3)],
    },
    {
      name: 'across the 2001-09-09 limit',
      task: { id: 'edge', title: 'Crossing', start: '2001-09-08', end: '2001-09-11' },
      item: [new Date(2001, 8, 8), new Date(2001, 8, 11)],
      range: [new Date(2001, 8, 7), new Date(2001, 8, 12)],
    },
    {
      name: 'after 2001-09-09',
      task: { id: 'newer', title: 'Recent', start: '2024-03-01', end: '2024-03-03' },
      item: [new Date(2024, 2, 1), new Date(2024, 2, 3)],
      range: [new Date(2024, 1, 29), new Date(2024, 2, 4)],
    },
  ];

  afterEach(() => {
    setDefaultTimeZone(undefined as unknown as string);
  });

  for (const entry of cases) {
    it(`hands the vendor instants the vendor reads correctly for ${entry.name}`, () => {
      configure();
      TestBed.overrideComponent(DcfGanttComponent, {
        remove: { imports: [NgxGanttModule] },
        add: { imports: [FakeGanttComponent], schemas: [CUSTOM_ELEMENTS_SCHEMA] },
      });
      const fixture = TestBed.createComponent(DcfGanttComponent<Task>);
      fixture.componentRef.setInput('items', [entry.task]);
      fixture.componentRef.setInput('config', CONFIG);
      fixture.detectChanges();
      const vendor = fixture.debugElement.query(By.directive(FakeGanttComponent))
        .componentInstance as FakeGanttComponent;
      const item = (vendor.items() as { start?: unknown; end?: unknown }[])[0];

      setDefaultTimeZone('Asia/Kolkata');
      const handed = [
        ['timeline start', vendor.start(), entry.range[0]],
        ['timeline end', vendor.end(), entry.range[1]],
        ['task start', item.start, entry.item[0]],
        ['task end', item.end, entry.item[1]],
      ] as const;
      for (const [label, value, expected] of handed) {
        expect(value, `${entry.name} ${label} handed`).toBeDefined();
        const converted = new GanttDate(value as Date);
        expect(converted.getTime(), `${entry.name} ${label} instant`).toBe(expected.getTime());
        expect((converted.value as unknown as { timeZone?: string }).timeZone, `${entry.name} ${label} zone`).toBe(
          'Asia/Kolkata'
        );
      }
      fixture.destroy();
    });
  }
});
