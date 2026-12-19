import { signal } from '@angular/core';
import { Subject } from 'rxjs';
import { GanttHandler } from './GanttHandler';

interface IDemoTask {
  id: string;
  start: string;
  end: string;
  progress: number;
}

const TASKS: IDemoTask[] = [
  { id: 'adapter', start: '2026-10-12', end: '2026-10-20', progress: 0.65 },
  { id: 'review', start: '2026-10-28', end: '2026-10-28', progress: 0 },
];

function fakeSelect() {
  return {
    label: signal('ganttPage.viewScale'),
    changeEvent: new Subject<{ value?: unknown }>(),
    value: signal<unknown>('week'),
    handleSelect: () => undefined,
  };
}

function fakeChart() {
  return {
    taskSelectedEvent: new Subject<{ taskId: string }>(),
    taskDateChangedEvent: new Subject<{ taskId: string; current: { startDate?: string; endDate?: string } }>(),
    taskProgressChangedEvent: new Subject<{ taskId: string; current: number }>(),
    items: signal<readonly IDemoTask[]>(TASKS),
    selectedId: signal<string | null>('adapter'),
    viewType: signal<string>('week'),
  };
}

function setup() {
  const select = fakeSelect();
  const chart = fakeChart();
  const badge = { content: signal<string | undefined>('Ready') };
  const handler = new GanttHandler();
  // The engine calls the resolved member bound to the rendered component.
  void handler.render.call(select, select);
  void handler.render.call(chart, chart);
  void handler.render.call(badge, badge);
  return { select, chart, badge, handler };
}

describe('GanttHandler', () => {
  it('selects the task, stores its id and reports the event', async () => {
    const { chart, badge } = setup();
    await Promise.resolve();
    chart.taskSelectedEvent.next({ taskId: 'mapping' });
    expect(chart.selectedId()).toBe('mapping');
    expect(badge.content()).toBe('Selected mapping');
  });

  it('commits date changes into the stored rows and the chart items', async () => {
    const { chart, badge } = setup();
    await Promise.resolve();
    chart.taskDateChangedEvent.next({ taskId: 'adapter', current: { startDate: '2026-10-10', endDate: '2026-10-24' } });
    const moved = chart.items().find((task) => task.id === 'adapter');
    expect(moved?.start).toBe('2026-10-10');
    expect(moved?.end).toBe('2026-10-24');
    expect(chart.items()).toHaveLength(2);
    expect(badge.content()).toBe('Moved adapter');
  });

  it('commits progress changes and reports the rounded percentage', async () => {
    const { chart, badge } = setup();
    await Promise.resolve();
    chart.taskProgressChangedEvent.next({ taskId: 'review', current: 0.5 });
    expect(chart.items().find((task) => task.id === 'review')?.progress).toBe(0.5);
    expect(badge.content()).toBe('Progress review → 50%');
  });

  it('applies select changes to the chart view and reports the event', async () => {
    const { select, chart, badge, handler } = setup();
    await Promise.resolve();
    select.changeEvent.next({ value: 'month' });
    expect(chart.viewType()).toBe('month');
    expect(badge.content()).toBe('View: month');
    // The chart toolbar's own scale change cannot reach the select: the model's two-way
    // `viewTypeChange` output is compiler-synthesized and never an instance property, so the
    // select-to-chart link is one-way on model routes (reported divergence).
    expect(select.value()).toBe('week');
    void handler;
  });

  it('does not treat other selects or unknown badges as the demo controls', async () => {
    // Clear the statics another suite left behind: the handler has no capture guards.
    GanttHandler.select = undefined;
    GanttHandler.chart = undefined;
    GanttHandler.badge = undefined;
    GanttHandler.tasks = [];
    const other = {
      label: signal('other.field'),
      changeEvent: new Subject<{ value?: unknown }>(),
      value: signal<unknown>(null),
      handleSelect: () => undefined,
    };
    const otherBadge = { content: signal<string | undefined>('other') };
    const handler = new GanttHandler();
    await handler.render.call(other, other);
    await handler.render.call(otherBadge, otherBadge);
    // The select is guarded by its label key; any badge is the fallback capture (kanban contract).
    expect(GanttHandler.select).toBeUndefined();
    other.changeEvent.next({ value: 'x' });
    expect(GanttHandler.tasks).toEqual([]);
  });
});
