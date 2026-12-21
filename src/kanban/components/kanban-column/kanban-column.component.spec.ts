import { CdkDrag } from '@angular/cdk/drag-drop';
import { ElementRef, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import type { KanbanConfig } from '../../interfaces';
import { kanbanCardTheme } from '../kanban-card/theme';
import { DcfKanbanColumnComponent } from './kanban-column.component';
import { kanbanColumnTheme } from './theme';
interface Task {
  id: string;
  title: string;
  status: string;
}
const col = { id: 'todo', title: 'To do', wipLimit: 1 };
const cfg: KanbanConfig<Task> = { id: (x) => x.id, title: (x) => x.title, status: (x) => x.status, columns: [col] };
const data: Task[] = [
  { id: 'a', title: 'A', status: 'todo' },
  { id: 'b', title: 'B', status: 'todo' },
];
function render(inputs: Record<string, unknown> = {}): ComponentFixture<DcfKanbanColumnComponent<Task>> {
  TestBed.resetTestingModule();
  const labels: Record<string, string> = {
    'component.kanban.column_count': '{{columnTitle}}: {{count}} tasks',
    'component.kanban.column_count_limited': '{{columnTitle}}: {{count}} tasks, limit {{limit}}',
  };
  const stream = new Subject<unknown>();
  TestBed.configureTestingModule({
    imports: [DcfKanbanColumnComponent],
    providers: [
      {
        provide: NgxMediaService,
        useValue: {
          isDarkModeSignal: signal(false),
          toggleClass: (e: ElementRef<HTMLElement>, c: string, v: boolean) => e.nativeElement.classList.toggle(c, v),
        },
      },
      {
        provide: TranslateService,
        useValue: {
          get: (k: string, params?: Record<string, unknown>) =>
            of(
              Object.entries(params ?? {}).reduce(
                (text, [key, value]) => text.replaceAll(`{{${key}}}`, String(value)),
                labels[k] ?? k
              )
            ),
          stream: (k: string, params?: Record<string, unknown>) =>
            of(
              Object.entries(params ?? {}).reduce(
                (text, [key, value]) => text.replaceAll(`{{${key}}}`, String(value)),
                labels[k] ?? k
              )
            ),
          instant: (k: string, params?: Record<string, unknown>) =>
            Object.entries(params ?? {}).reduce(
              (text, [key, value]) => text.replaceAll(`{{${key}}}`, String(value)),
              labels[k] ?? k
            ),
          onLangChange: stream,
          onDefaultLangChange: stream,
          onTranslationChange: stream,
          onFallbackLangChange: stream,
        },
      },
      provideRouter([]),
    ],
  });
  const f = TestBed.createComponent(DcfKanbanColumnComponent<Task>);
  for (const [k, v] of Object.entries({ column: col, config: cfg, items: data, instanceId: 'x', ...inputs }))
    f.componentRef.setInput(k, v);
  f.detectChanges();
  return f;
}
function expectSlotRendered(root: HTMLElement, classes: string, slot: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(root.querySelectorAll<HTMLElement>('*')).some((element) =>
    tokens.every((token) => element.classList.contains(token))
  );
  expect(rendered, `${slot} theme slot renders all of its tokens on one element`).toBe(true);
}
describe('DcfKanbanColumnComponent', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });
  it('exposes the column id and title as data attributes on the group, as upstream does (BUG-08-12-2026-09)', () => {
    const host = render().nativeElement.querySelector('ngx-decaf-card[role="group"]') as HTMLElement;
    expect(host.getAttribute('data-column-id')).toBe('todo');
    expect(host.getAttribute('data-column-title')).toBe('To do');
  });
  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const c = render().componentInstance;
    for (const x of [
      'column',
      'config',
      'items',
      'instanceId',
      'selectedId',
      'grabbedId',
      'readOnly',
      'disabled',
      'showDragHandles',
      'emptyMessage',
      'helpId',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[x as keyof typeof c])).toBe(true);
    expect(typeof c.cardDroppedEvent.subscribe).toBe('function');
    expect(typeof c.cardSelectedEvent.subscribe).toBe('function');
    expect(typeof c.cardEditRequestedEvent.subscribe).toBe('function');
    expect(typeof c.cardKeydownEvent.subscribe).toBe('function');
  });
  it('shows the count and the count over the wip limit and marks an over-limit column', () => {
    const f = render();
    expect(f.nativeElement.querySelector('.sr-only')?.textContent?.trim()).toBe('To do: 2 tasks, limit 1');
    expect(f.nativeElement.querySelector('.dcf-kanban-column--over-limit')).toBeTruthy();
    expect(f.componentInstance.overLimit()).toBe(true);
    expect(f.nativeElement.querySelector('.dcf-kanban-column-count')?.textContent?.replace(/\s+/g, ' ')).toContain(
      '2 / 1'
    );
  });
  it('shows the visible count over the wip limit text', () => {
    const count = render().nativeElement.querySelector('.dcf-kanban-column-count') as HTMLElement;
    expect(count.textContent?.replace(/\s+/g, ' ')).toContain('2 / 1');
    expect(count.textContent).toContain('To do: 2 tasks, limit 1');
  });
  it('renders every theme slot including the over-limit, read-only and empty states', () => {
    const normal = render({ items: [data[0]] }).nativeElement as HTMLElement;
    for (const slot of ['root', 'header', 'title', 'count', 'dropzone'])
      expectSlotRendered(normal, kanbanColumnTheme[slot as keyof typeof kanbanColumnTheme], slot);
    const empty = render({ items: [] }).nativeElement as HTMLElement;
    expectSlotRendered(empty, kanbanColumnTheme.dropzoneEmpty, 'dropzoneEmpty');
    expectSlotRendered(empty, kanbanColumnTheme.empty, 'empty');
    const limited = render({ readOnly: true }).nativeElement as HTMLElement;
    expectSlotRendered(limited, kanbanColumnTheme.overLimit, 'overLimit');
    expectSlotRendered(limited, kanbanColumnTheme.readOnly, 'readOnly');
    const badge = (render().nativeElement as HTMLElement).querySelector('.dcf-kanban-column-count span') as HTMLElement;
    expect(badge.className).toContain('bg-warning-50');
    const within = (render({ items: [data[0]] }).nativeElement as HTMLElement).querySelector(
      '.dcf-kanban-column-count span'
    ) as HTMLElement;
    expect(within.className).toContain('bg-gray-100');
  });
  it('keeps the drop list laid out and droppable when the column is empty', () => {
    const empty = render({ items: [] }).nativeElement as HTMLElement;
    const dropList = empty.querySelector('ul.dcf-kanban-column-dropzone') as HTMLElement;
    expect(dropList).toBeTruthy();
    expect(dropList.classList.contains('cdk-drop-list')).toBe(true);
    expect(dropList.classList.contains('dcf-hidden')).toBe(false);
    expect(kanbanColumnTheme.dropzoneEmpty.split(/\s+/)).not.toContain('dcf-hidden');
    expectSlotRendered(empty, kanbanColumnTheme.empty, 'empty');
  });
  it('passes the drag preview theme to CDK as separate class tokens', () => {
    const f = render();
    const expected = kanbanCardTheme.dragPreview.split(/\s+/).filter(Boolean);
    const drags = f.debugElement.queryAll(By.directive(CdkDrag));

    expect(drags.length).toBe(data.length);
    for (const debugElement of drags) {
      const previewClass = debugElement.injector.get(CdkDrag).previewClass;
      expect(previewClass).toEqual(expected);
      expect((previewClass as string[]).every((token) => !/\s/.test(token))).toBe(true);
    }
  });
  it('receives the dark palette class from NgxMediaService', async () => {
    const f = render();
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    f.detectChanges();
    await f.whenStable();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    f.componentRef.setInput('enableDarkMode', false);
    f.detectChanges();
    await f.whenStable();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
});
