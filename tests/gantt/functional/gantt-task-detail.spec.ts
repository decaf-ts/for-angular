import { vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import {
  DcfGanttComponent,
  DcfGanttTaskDetailDirective,
  type GanttConfig,
  type GanttTaskSelectionEvent,
} from '@decaf-ts/for-angular/gantt';

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
}

interface Task {
  id: string;
  title: string;
  start: string;
  end: string;
  progress: number;
}

function config(): GanttConfig<Task> {
  return {
    id: (task) => task.id,
    title: (task) => task.title,
    start: (task) => task.start,
    end: (task) => task.end,
    progress: (task) => task.progress,
  };
}

function tasks(): Task[] {
  return [
    { id: 'a', title: 'Alpha', start: '2026-10-01', end: '2026-10-03', progress: 0.2 },
    { id: 'b', title: 'Bravo', start: '2026-10-05', end: '2026-10-08', progress: 0.4 },
  ];
}

@Component({
  standalone: true,
  imports: [DcfGanttComponent, DcfGanttTaskDetailDirective],
  template: `
    <ngx-decaf-gantt
      [items]="items"
      [config]="config"
      [showToolbar]="false"
      (taskSelectedEvent)="selected.push($event)"
      (taskEditRequestedEvent)="edits.push($event)"
    >
      <ng-template ngx-decaf-gantt-task-detail let-task let-title="title">
        <span class="projected-detail">{{ task.id }}:{{ title }}</span>
      </ng-template>
    </ngx-decaf-gantt>
  `,
})
class GanttDetailHostComponent {
  readonly items = tasks();
  readonly config = config();
  readonly selected: GanttTaskSelectionEvent<Task>[] = [];
  readonly edits: GanttTaskSelectionEvent<Task>[] = [];
}

interface DetailHarness {
  fixture: ComponentFixture<GanttDetailHostComponent>;
  host: GanttDetailHostComponent;
  element: HTMLElement;
  bar(taskId: string): HTMLElement;
  key(taskId: string, key: string): KeyboardEvent;
  panel(): HTMLElement | null;
}

function mount(): DetailHarness {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [GanttDetailHostComponent, TranslateModule.forRoot()],
    providers: [provideRouter([])],
  });
  const fixture = TestBed.createComponent(GanttDetailHostComponent);
  const element = fixture.nativeElement as HTMLElement;
  fixture.detectChanges();

  const harness: DetailHarness = {
    fixture,
    host: fixture.componentInstance,
    element,
    bar(taskId) {
      const bar = document.createElement('span');
      bar.className = 'gantt-bar-content';
      bar.setAttribute('data-gantt-task-id', taskId);
      (element.querySelector('.dcf-gantt') as HTMLElement).appendChild(bar);
      fixture.detectChanges();
      return bar;
    },
    key(taskId, key) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      harness.bar(taskId).dispatchEvent(event);
      fixture.detectChanges();
      return event;
    },
    panel() {
      return element.querySelector<HTMLElement>('.dcf-gantt-detail');
    },
  };

  return harness;
}

describe('DcfGanttComponent — task detail panel', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('does not render the panel until a selected task requests detail', () => {
    const harness = mount();
    expect(harness.panel()).toBeNull();

    harness.key('b', 'Enter');
    expect(harness.host.selected.at(-1)?.taskId).toBe('b');
    expect(harness.panel()).toBeNull();
  });

  it('renders a role="dialog" panel on a selected task detail request', () => {
    const harness = mount();
    harness.key('b', 'Enter');
    harness.key('b', 'e');

    // the dialog is the offcanvas aside (always mounted, inert when closed); the detail
    // content is the `.dcf-gantt-detail` block inside its body
    const dialog = harness.element.querySelector<HTMLElement>('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.getAttribute('aria-modal')).toBeNull();
    expect(dialog?.hasAttribute('inert')).toBe(false);
    const panel = harness.panel();
    expect(panel).not.toBeNull();
    expect(dialog?.contains(panel as Node)).toBe(true);
    const labelId = dialog?.getAttribute('aria-labelledby') ?? '';
    // the offcanvas uid is numeric, so the id lookup must use the attribute selector, never `#...`
    const titleEl = labelId ? harness.element.querySelector(`[id="${labelId}"]`) : null;
    expect(titleEl?.textContent?.trim()).toBe('Bravo');
    expect(harness.host.edits.at(-1)?.taskId).toBe('b');
  });

  it('projects the consumer ngx-decaf-gantt-task-detail template with its context', () => {
    const harness = mount();
    harness.key('b', 'e');

    const projected = harness.panel()?.querySelector('.projected-detail');
    expect(projected).not.toBeNull();
    expect(projected?.textContent?.trim()).toBe('b:Bravo');
  });

  it('closes the panel from the close button', async () => {
    const harness = mount();
    harness.key('b', 'e');
    expect(harness.panel()).not.toBeNull();

    // the close button is projected into the offcanvas header, OUTSIDE the `.dcf-gantt-detail`
    // content block: locate it from the dialog (the offcanvas aside), not from harness.panel()
    const closeButton = harness.element.querySelector('[role="dialog"] .dcf-gantt-detail-close') as HTMLButtonElement;
    expect(closeButton).not.toBeNull();
    closeButton.click();
    harness.fixture.detectChanges();
    // The offcanvas emits closeEvent once the leave transition settled (320 ms fallback in jsdom).
    await vi.waitFor(() => {
      harness.fixture.detectChanges();
      expect(harness.panel()).toBeNull();
    });
  });

  it('closes the panel with Escape', () => {
    const harness = mount();
    harness.key('b', 'e');
    expect(harness.panel()).not.toBeNull();

    harness.key('b', 'Escape');
    expect(harness.panel()).toBeNull();
  });
});
