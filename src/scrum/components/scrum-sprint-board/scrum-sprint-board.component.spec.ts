import { Component, ElementRef, isSignal, signal } from '@angular/core';
import type { OutputRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfKanbanBoardComponent, DcfKanbanCardDirective } from '@decaf-ts/for-angular/kanban';
import type {
  ScrumConfig,
  SprintBoardMoveEvent,
  SprintBoardReorderEvent,
  SprintBoardSelectionEvent,
} from '../../interfaces';
import { DcfScrumSprintBoardComponent } from './scrum-sprint-board.component';
import { scrumSprintBoardTheme } from './theme';

interface Task {
  id: string;
  title: string;
  status: string;
  sprintId: string | null;
}
const items: Task[] = [
  { id: 'one', title: 'Sprint one task', status: 'todo', sprintId: 'sprint-1' },
  { id: 'two', title: 'Sprint two task', status: 'todo', sprintId: 'sprint-2' },
  { id: 'backlog', title: 'Backlog task', status: 'todo', sprintId: null },
];
const config: ScrumConfig<Task> = {
  id: (task) => task.id,
  title: (task) => task.title,
  status: (task) => task.status,
  sprint: (task) => task.sprintId,
  columns: [{ id: 'todo', title: 'To do' }],
};
const translations: Record<string, string> = {
  'component.scrum.sprint_board.label': 'Translated sprint region',
  'component.scrum.sprint_board.empty': 'Translated sprint empty',
  'component.scrum.sprint_board.loading': 'Translated sprint loading',
  'component.scrum.sprint_board.error': 'Translated sprint error',
  'component.scrum.sprint_board.retry': 'Translated retry',
};

function providers(): unknown[] {
  const changes = new Subject<{ lang: string }>();
  const translate = {
    currentLang: 'en',
    onLangChange: changes,
    onTranslationChange: changes,
    onDefaultLangChange: changes,
    onFallbackLangChange: changes,
    instant: (key: string, params?: Record<string, unknown>) => {
      let value = translations[key] ?? key;
      for (const [name, replacement] of Object.entries(params ?? {}))
        value = value.replaceAll(`{{${name}}}`, String(replacement));
      return value;
    },
    get: (key: string | string[], params?: Record<string, unknown>) =>
      of(Array.isArray(key) ? key.map((item) => translate.instant(item, params)) : translate.instant(key, params)),
  };
  return [
    provideRouter([]),
    { provide: TranslateService, useValue: translate },
    {
      provide: NgxMediaService,
      useValue: {
        isDarkModeSignal: signal(false),
        toggleClass: (
          component: ElementRef<HTMLElement> | HTMLElement | unknown[],
          className: string,
          enabled: boolean
        ) => {
          for (const value of Array.isArray(component) ? component : [component]) {
            const element = (value as ElementRef<HTMLElement>)?.nativeElement ?? value;
            if (element instanceof HTMLElement) element.classList.toggle(className, enabled);
          }
        },
      },
    },
  ];
}

function render(inputs: Record<string, unknown> = {}): ComponentFixture<DcfScrumSprintBoardComponent<Task>> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ imports: [DcfScrumSprintBoardComponent], providers: providers() });
  const fixture = TestBed.createComponent(DcfScrumSprintBoardComponent<Task>);
  for (const [name, value] of Object.entries({
    items,
    config,
    sprintId: 'sprint-1',
    instanceId: 'sprint-board',
    ...inputs,
  })) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  return fixture;
}

@Component({
  standalone: true,
  imports: [DcfScrumSprintBoardComponent, DcfKanbanCardDirective],
  template: `<ngx-decaf-scrum-sprint-board [items]="items" [config]="config" sprintId="sprint-1"
    ><ng-template ngx-decaf-kanban-card let-task
      ><span class="projected-task">{{ task.title }}</span></ng-template
    ></ngx-decaf-scrum-sprint-board
  >`,
})
class ProjectedSprintBoardHost {
  readonly items = items;
  readonly config = config;
}

describe('DcfScrumSprintBoardComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    const members: Array<keyof DcfScrumSprintBoardComponent<Task>> = [
      'items',
      'config',
      'sprintId',
      'selectedId',
      'readonly',
      'disabled',
      'loading',
      'error',
      'filter',
      'label',
      'emptyMessage',
      'loadingMessage',
      'errorMessage',
      'retryLabel',
      'showDragHandles',
      'instanceId',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ];
    for (const name of members) expect(isSignal(component[name]), `${String(name)} is a signal`).toBe(true);
    for (const output of [
      component.taskMovedEvent,
      component.taskReorderedEvent,
      component.taskSelectedEvent,
      component.taskEditRequestedEvent,
      component.selectionClearedEvent,
      component.taskMoveRejectedEvent,
      component.retryRequestedEvent,
    ]) {
      expect(output.subscribe).toEqual(expect.any(Function));
    }
    const emitted: SprintBoardMoveEvent<Task>[] = [];
    const moveOutput: OutputRef<SprintBoardMoveEvent<Task>> = component.taskMovedEvent;
    moveOutput.subscribe((event) => emitted.push(event));
    component.handleMoved({ task: items[0], fromColumn: 'todo', toColumn: 'doing', previousIndex: 0, currentIndex: 1 });
    expect(emitted[0].sprintId).toBe('sprint-1');
  });

  it('shows only the items of its sprint and none without a sprint', () => {
    const fixture = render();
    const root = fixture.nativeElement as HTMLElement;
    const ids = Array.from(root.querySelectorAll<HTMLElement>('[data-kanban-task-id]')).map((element: HTMLElement) =>
      element.getAttribute('data-kanban-task-id')
    );
    expect(ids).toEqual(['one']);
    expect(fixture.nativeElement.querySelector('[data-sprint-id="sprint-1"]')).toBeTruthy();
  });

  it('forwards the kanban inputs to the board', () => {
    const filter = () => true;
    const fixture = render({
      selectedId: 'one',
      readonly: true,
      disabled: true,
      loading: true,
      error: 'fault',
      filter,
      showDragHandles: false,
    });
    const board = fixture.debugElement.query(By.directive(DcfKanbanBoardComponent))
      .componentInstance as DcfKanbanBoardComponent<Task>;
    expect(board.items()).toEqual([items[0]]);
    expect(board.config().columns).toEqual(config.columns);
    expect(board.selectedId()).toBe('one');
    expect(board.readOnly()).toBe(true);
    expect(board.disabled()).toBe(true);
    expect(board.loading()).toBe(true);
    expect(board.error()).toBe('fault');
    expect(board.filter()).toBe(filter);
    expect(board.showDragHandles()).toBe(false);
    expect(board.instanceId()).toBe('sprint-board');
  });

  it('forwards the exact filter function to the board', () => {
    const filter = () => true;
    const fixture = render({ filter });
    const board = fixture.debugElement.query(By.directive(DcfKanbanBoardComponent))
      .componentInstance as DcfKanbanBoardComponent<Task>;
    expect(board.filter()).toBe(filter);
  });

  it('projects the host card template with its context', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [ProjectedSprintBoardHost], providers: providers() });
    const fixture = TestBed.createComponent(ProjectedSprintBoardHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.projected-task')?.textContent).toContain('Sprint one task');
  });

  it('adds sprintId to taskMoved, taskReordered, taskSelected, taskEditRequested and taskMoveRejected', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    const moved: SprintBoardMoveEvent<Task>[] = [];
    const reordered: SprintBoardReorderEvent<Task>[] = [];
    const selected: SprintBoardSelectionEvent<Task>[] = [];
    const edited: SprintBoardSelectionEvent<Task>[] = [];
    const rejected: Array<{ sprintId: string; reason: string }> = [];
    component.taskMovedEvent.subscribe((event) => moved.push(event));
    component.taskReorderedEvent.subscribe((event) => reordered.push(event));
    component.taskSelectedEvent.subscribe((event) => selected.push(event));
    component.taskEditRequestedEvent.subscribe((event) => edited.push(event));
    component.taskMoveRejectedEvent.subscribe((event) => rejected.push(event));
    component.handleMoved({ task: items[0], fromColumn: 'todo', toColumn: 'doing', previousIndex: 0, currentIndex: 1 });
    component.handleReordered({ task: items[0], column: 'todo', previousIndex: 0, currentIndex: 1 });
    component.handleSelected({ task: items[0], column: 'todo' });
    component.handleEditRequested({ task: items[0], column: 'todo' });
    component.handleRejected({
      task: items[0],
      fromColumn: 'todo',
      toColumn: 'done',
      previousIndex: 0,
      currentIndex: 1,
      reason: 'cancelled',
    });
    expect(moved[0].sprintId).toBe('sprint-1');
    expect(reordered[0].sprintId).toBe('sprint-1');
    expect(selected[0].sprintId).toBe('sprint-1');
    expect(edited[0].sprintId).toBe('sprint-1');
    expect(rejected[0]).toEqual(expect.objectContaining({ sprintId: 'sprint-1', reason: 'cancelled' }));
  });

  it('re-emits selectionCleared and retryRequested', () => {
    const fixture = render();
    const events: string[] = [];
    fixture.componentInstance.selectionClearedEvent.subscribe(() => events.push('clear'));
    fixture.componentInstance.retryRequestedEvent.subscribe(() => events.push('retry'));
    const board = fixture.debugElement.query(By.directive(DcfKanbanBoardComponent))
      .componentInstance as DcfKanbanBoardComponent<Task>;
    board.selectionClearedEvent.emit();
    board.retryRequestedEvent.emit();
    expect(events).toEqual(['clear', 'retry']);
  });

  it('i18n > passes the translated defaults to the board and lets each input override them', () => {
    const fixture = render();
    const board = fixture.debugElement.query(By.directive(DcfKanbanBoardComponent))
      .componentInstance as DcfKanbanBoardComponent<Task>;
    expect(board.label()).toBe('Translated sprint region');
    expect(board.emptyMessage()).toBe('Translated sprint empty');
    expect(board.loadingMessage()).toBe('Translated sprint loading');
    expect(board.errorMessage()).toBe('Translated sprint error');
    expect(board.retryLabel()).toBe('Translated retry');
    fixture.componentRef.setInput('label', 'Custom board');
    fixture.componentRef.setInput('emptyMessage', 'Custom empty');
    fixture.componentRef.setInput('loadingMessage', 'Custom loading');
    fixture.componentRef.setInput('errorMessage', 'Custom error');
    fixture.componentRef.setInput('retryLabel', 'Custom retry');
    fixture.detectChanges();
    expect(board.label()).toBe('Custom board');
    expect(board.emptyMessage()).toBe('Custom empty');
    expect(board.loadingMessage()).toBe('Custom loading');
    expect(board.errorMessage()).toBe('Custom error');
    expect(board.retryLabel()).toBe('Custom retry');
  });

  it('receives the dark palette class from NgxMediaService', () => {
    const fixture = render();
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
  });

  it('renders every theme slot', () => {
    const fixture = render();
    const root = fixture.nativeElement as HTMLElement;
    for (const slot of Object.values(scrumSprintBoardTheme)) {
      const tokens = slot.split(/\s+/).filter(Boolean);
      expect(
        Array.from(root.querySelectorAll<HTMLElement>('*')).some((element) =>
          tokens.every((token) => element.classList.contains(token))
        ),
        slot
      ).toBe(true);
    }
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = render({ className: 'caller-width' });
    const root = fixture.nativeElement.querySelector('[data-sprint-id]') as HTMLElement;
    expect(root.classList.contains('caller-width')).toBe(true);
    expect(root.classList.contains('dcf-scrum-sprint-board')).toBe(true);
  });

  it('accessibility contract > names the board region and exposes its sprint id on the root', () => {
    const fixture = render();
    const region = fixture.nativeElement.querySelector('ngx-decaf-kanban-board section[aria-label]') as HTMLElement;
    const root = fixture.nativeElement.querySelector('[data-sprint-id]') as HTMLElement;
    expect(region?.getAttribute('aria-label')).toBe('Translated sprint region');
    expect(root.getAttribute('data-sprint-id')).toBe('sprint-1');
  });
});
