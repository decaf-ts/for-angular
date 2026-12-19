import { Component, ElementRef, isSignal, signal } from '@angular/core';
import type { OutputRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'fs';
import { join } from 'path';
import { of, Subject } from 'rxjs';
import { AngularEngineKeys, DcfSelectComponent, NgxMediaService } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfKanbanBoardComponent, DcfKanbanCardDirective } from '@decaf-ts/for-angular/kanban';
import type {
  ScrumConfig,
  ScrumSprint,
  BacklogReorderEvent,
  BacklogReorderRejectedEvent,
  SprintAssignmentRequestedEvent,
  SprintAssignmentRejectedEvent,
} from '../../interfaces';
import { scrumSprintIdOf } from '../../helpers';
import { DcfScrumBacklogComponent } from './scrum-backlog.component';
import { scrumBacklogTheme } from './theme';

interface Task {
  id: string;
  title: string;
  status: string;
  sprintId?: string | null;
}
const items: Task[] = [
  { id: 'null', title: 'Null sprint task', status: 'todo', sprintId: null },
  { id: 'undefined', title: 'Undefined sprint task', status: 'todo' },
  { id: 'empty', title: 'Empty sprint task', status: 'todo', sprintId: '' },
  { id: 'assigned', title: 'Assigned task', status: 'todo', sprintId: 'sprint-1' },
];
const sprints: ScrumSprint[] = [
  { id: 'sprint-1', title: 'Sprint One' },
  { id: 'sprint-2', title: 'Sprint Two' },
];
const config: ScrumConfig<Task> = {
  id: (task) => task.id,
  title: (task) => task.title,
  status: (task) => task.status,
  sprint: (task) => task.sprintId,
  columns: [{ id: 'todo', title: 'To do' }],
};
const translations: Record<string, string> = {
  'component.scrum.backlog.label': 'Translated backlog region',
  'component.scrum.backlog.column_title': 'Translated backlog column',
  'component.scrum.backlog.empty': 'Translated backlog empty',
  'component.scrum.backlog.loading': 'Translated backlog loading',
  'component.scrum.backlog.error': 'Translated backlog error',
  'component.scrum.backlog.retry': 'Translated retry',
  'component.scrum.backlog.assignment_label': 'Translated assignment label',
  'component.scrum.backlog.assignment_placeholder': 'Translated assignment placeholder',
  'component.scrum.backlog.assignment_name': '{{label}} for {{taskTitle}}',
};

function makeProviders(): unknown[] {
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

function render(inputs: Record<string, unknown> = {}): ComponentFixture<DcfScrumBacklogComponent<Task>> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ imports: [DcfScrumBacklogComponent], providers: makeProviders() });
  const fixture = TestBed.createComponent(DcfScrumBacklogComponent<Task>);
  for (const [name, value] of Object.entries({ items, config, sprints, instanceId: 'backlog', ...inputs })) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  return fixture;
}

function assignmentSelects(fixture: ComponentFixture<DcfScrumBacklogComponent<Task>>): HTMLElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll('ngx-decaf-select [role="combobox"]')) as HTMLElement[];
}

/** Opens the combobox and clicks the option row at `index` (0 = first sprint). */
function chooseOption(
  fixture: ComponentFixture<DcfScrumBacklogComponent<Task>>,
  control: HTMLElement,
  index: number
): void {
  control.click();
  fixture.detectChanges();
  const host = control.closest('ngx-decaf-select') as HTMLElement;
  (host.querySelectorAll('[role="option"]')[index] as HTMLElement).click();
  fixture.detectChanges();
}

const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');

function resolvedFocusOutlines(element: HTMLElement): Array<{ style: string; width: number; selector: string }> {
  return Array.from(element.classList)
    .filter((name) => /^focus-visible:outline-\d+$/.test(name))
    .map((utility) => {
      const selector = `.${utility.replaceAll(':', '\\:')}`;
      const start = coreCss.indexOf(selector);
      if (start < 0) throw new Error(`Missing compiled utility ${utility}`);
      const end = coreCss.indexOf('}', start);
      const rule = coreCss.slice(start, end + 1);
      const width = Number(rule.match(/outline-width:(\d+)px/)?.[1]);
      return {
        style: rule.includes('outline-style:var(--tw-outline-style)') ? 'solid' : 'none',
        width,
        selector: rule,
      };
    });
}

@Component({
  standalone: true,
  imports: [DcfScrumBacklogComponent, DcfKanbanCardDirective],
  template: `<ngx-decaf-scrum-backlog [items]="items" [config]="config" [sprints]="sprints"
    ><ng-template ngx-decaf-kanban-card let-task
      ><span class="projected-backlog-task">{{ task.title }}</span></ng-template
    ></ngx-decaf-scrum-backlog
  >`,
})
class ProjectedBacklogHost {
  readonly items = items;
  readonly config = config;
  readonly sprints = sprints;
}

describe('DcfScrumBacklogComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    const members: Array<keyof DcfScrumBacklogComponent<Task>> = [
      'items',
      'config',
      'sprints',
      'selectedId',
      'readonly',
      'disabled',
      'loading',
      'error',
      'filter',
      'label',
      'columnTitle',
      'emptyMessage',
      'loadingMessage',
      'errorMessage',
      'retryLabel',
      'assignmentLabel',
      'assignmentPlaceholder',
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
      component.backlogReorderedEvent,
      component.backlogReorderRejectedEvent,
      component.sprintAssignmentRequestedEvent,
      component.sprintAssignmentRejectedEvent,
      component.taskSelectedEvent,
      component.taskEditRequestedEvent,
      component.selectionClearedEvent,
      component.retryRequestedEvent,
    ])
      expect(output.subscribe).toEqual(expect.any(Function));
    const output: OutputRef<BacklogReorderEvent<Task>> = component.backlogReorderedEvent;
    expect(output.subscribe).toEqual(expect.any(Function));
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = render({ className: 'caller-class' });
    const root = fixture.nativeElement.querySelector('.dcf-scrum-backlog') as HTMLElement;
    expect(root.classList.contains('dcf-scrum-backlog')).toBe(true);
    expect(root.classList.contains('caller-class')).toBe(true);
  });

  it('shows only items with a null, undefined or empty sprint in one column with the backlog column id', () => {
    const fixture = render();
    const root = fixture.nativeElement as HTMLElement;
    const ids = Array.from(root.querySelectorAll<HTMLElement>('[data-kanban-task-id]')).map((element: HTMLElement) =>
      element.getAttribute('data-kanban-task-id')
    );
    expect(ids).toEqual(['null', 'undefined', 'empty']);
    const column = fixture.nativeElement.querySelector('[role="group"][aria-labelledby]') as HTMLElement;
    expect(column.querySelector('h2')?.textContent).toContain('Translated backlog column');
    expect(column.querySelector('ul')?.id).toContain('backlog');
  });

  it('projects the host card template with its context', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [ProjectedBacklogHost], providers: makeProviders() });
    const fixture = TestBed.createComponent(ProjectedBacklogHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.projected-backlog-task')?.textContent).toContain('Null sprint task');
  });

  it('maps a kanban reorder to backlogReordered and a rejection to backlogReorderRejected', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    const reordered: BacklogReorderEvent<Task>[] = [];
    const rejected: BacklogReorderRejectedEvent<Task>[] = [];
    component.backlogReorderedEvent.subscribe((event) => reordered.push(event));
    component.backlogReorderRejectedEvent.subscribe((event) => rejected.push(event));
    component.handleReordered({ task: items[0], column: 'backlog', previousIndex: 0, currentIndex: 2 });
    component.handleRejected({
      task: items[0],
      fromColumn: 'backlog',
      toColumn: 'unknown',
      previousIndex: 0,
      currentIndex: 2,
      reason: 'unknown-column',
    });
    expect(reordered).toEqual([{ task: items[0], previousIndex: 0, currentIndex: 2 }]);
    expect(rejected[0]).toEqual(
      expect.objectContaining({ task: items[0], previousIndex: 0, currentIndex: 2, reason: 'unknown-column' })
    );
  });

  it('forwards selection, edit request, selection cleared and retry', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    const board = fixture.debugElement.query(By.directive(DcfKanbanBoardComponent))
      .componentInstance as DcfKanbanBoardComponent<Task>;
    const selected: unknown[] = [];
    const edited: unknown[] = [];
    const clears: number[] = [];
    const retries: number[] = [];
    component.taskSelectedEvent.subscribe((event) => selected.push(event));
    component.taskEditRequestedEvent.subscribe((event) => edited.push(event));
    component.selectionClearedEvent.subscribe(() => clears.push(1));
    component.retryRequestedEvent.subscribe(() => retries.push(1));
    board.taskSelectedEvent.emit({ task: items[0], column: 'backlog' });
    board.taskEditRequestedEvent.emit({ task: items[0], column: 'backlog' });
    board.selectionClearedEvent.emit();
    board.retryRequestedEvent.emit();
    expect(selected).toHaveLength(1);
    expect(edited).toHaveLength(1);
    expect(clears).toEqual([1]);
    expect(retries).toEqual([1]);
  });

  it('assignment > emits sprintAssignmentRequested with the task, the sprint and the previous sprint', () => {
    const fixture = render();
    const received: SprintAssignmentRequestedEvent<Task>[] = [];
    fixture.componentInstance.sprintAssignmentRequestedEvent.subscribe((event) => received.push(event));
    chooseOption(fixture, assignmentSelects(fixture)[0], 1);
    expect(received).toEqual([{ task: items[0], sprintId: 'sprint-2', previousSprintId: null }]);
  });

  it("assignment > keeps the control on the task's current sprint after a request", () => {
    const fixture = render();
    const select = assignmentSelects(fixture)[0];
    chooseOption(fixture, select, 1);
    expect(select.textContent).toContain('Translated assignment placeholder');
    expect(fixture.componentInstance.backlogItems()[0]).toBe(items[0]);
  });

  it('assignment > rejects with disabled, readonly, loading and error', () => {
    const fixture = render();
    const select = fixture.debugElement.query(By.directive(DcfSelectComponent)).componentInstance as DcfSelectComponent;
    const received: SprintAssignmentRejectedEvent<Task>[] = [];
    fixture.componentInstance.sprintAssignmentRejectedEvent.subscribe((event) => received.push(event));
    fixture.componentRef.setInput('disabled', true);
    fixture.componentInstance.handleAssignment(items[0], 'sprint-1', select);
    fixture.componentRef.setInput('disabled', false);
    fixture.componentRef.setInput('readonly', true);
    fixture.componentInstance.handleAssignment(items[0], 'sprint-1', select);
    fixture.componentRef.setInput('readonly', false);
    fixture.componentRef.setInput('loading', true);
    fixture.componentInstance.handleAssignment(items[0], 'sprint-1', select);
    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('error', 'failed');
    fixture.componentInstance.handleAssignment(items[0], 'sprint-1', select);
    expect(received.map((event) => event.reason)).toEqual(['disabled', 'readonly', 'loading', 'error']);
  });

  it('assignment > rejects the placeholder and the same sprint with unchanged and an unlisted sprint with unknown-sprint', () => {
    const fixture = render();
    const select = fixture.debugElement.query(By.directive(DcfSelectComponent)).componentInstance as DcfSelectComponent;
    const received: SprintAssignmentRejectedEvent<Task>[] = [];
    fixture.componentInstance.sprintAssignmentRejectedEvent.subscribe((event) => received.push(event));
    fixture.componentInstance.handleAssignment(items[0], '', select);
    fixture.componentInstance.handleAssignment({ ...items[0], sprintId: 'sprint-1' }, 'sprint-1', select);
    fixture.componentInstance.handleAssignment(items[0], 'not-listed', select);
    expect(received.map((event) => event.reason)).toEqual(['unchanged', 'unchanged', 'unknown-sprint']);
  });

  it('assignment > emits no request on any rejection', () => {
    const fixture = render({ disabled: true });
    const select = fixture.debugElement.query(By.directive(DcfSelectComponent)).componentInstance as DcfSelectComponent;
    const requested: SprintAssignmentRequestedEvent<Task>[] = [];
    const rejected: SprintAssignmentRejectedEvent<Task>[] = [];
    fixture.componentInstance.sprintAssignmentRequestedEvent.subscribe((event) => requested.push(event));
    fixture.componentInstance.sprintAssignmentRejectedEvent.subscribe((event) => rejected.push(event));
    fixture.componentInstance.handleAssignment(items[0], 'sprint-1', select);
    fixture.componentInstance.handleAssignment(items[0], '', select);
    expect(requested).toHaveLength(0);
    expect(rejected).toHaveLength(2);
  });

  it('assignment > disables the control when assignment is not possible or there is no sprint', () => {
    const fixture = render({ loading: true });
    expect(assignmentSelects(fixture).every((select) => select.getAttribute('aria-disabled') === 'true')).toBe(true);
    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('sprints', []);
    fixture.detectChanges();
    expect(assignmentSelects(fixture).every((select) => select.getAttribute('aria-disabled') === 'true')).toBe(true);
  });

  it('assignment > does not select, grab or move the card when the control is used', () => {
    const fixture = render();
    const selections: unknown[] = [];
    const moves: unknown[] = [];
    fixture.componentInstance.taskSelectedEvent.subscribe((event) => selections.push(event));
    const board = fixture.debugElement.query(By.directive(DcfKanbanBoardComponent))
      .componentInstance as DcfKanbanBoardComponent<Task>;
    board.taskMovedEvent.subscribe((event) => moves.push(event));
    board.taskReorderedEvent.subscribe((event) => moves.push(event));
    const select = assignmentSelects(fixture)[0];
    select.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    select.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    select.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(selections).toHaveLength(0);
    expect(moves).toHaveLength(0);
    expect(fixture.nativeElement.querySelector('[data-kanban-task-id="null"]')).toBeTruthy();
  });

  it('assignment > does not start a card drag from a touch or pointer gesture on the assignment control', () => {
    const fixture = render();
    const card = fixture.nativeElement.querySelector('ngx-decaf-kanban-card') as HTMLElement;
    const cardEvents: string[] = [];
    card.addEventListener('touchstart', () => cardEvents.push('touchstart'));
    card.addEventListener('pointerdown', () => cardEvents.push('pointerdown'));

    const control = assignmentSelects(fixture)[0];
    control.dispatchEvent(new Event('touchstart', { bubbles: true, cancelable: true }));
    control.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));

    expect(cardEvents).toEqual([]);
  });

  it('i18n > shows the translated defaults and lets each input override them', () => {
    const fixture = render();
    expect(
      fixture.nativeElement.querySelector('ngx-decaf-kanban-board section[aria-label]')?.getAttribute('aria-label')
    ).toBe('Translated backlog region');
    expect(fixture.nativeElement.querySelector('h2')?.textContent).toContain('Translated backlog column');
    expect(fixture.nativeElement.textContent).toContain('Translated assignment label');
    expect(assignmentSelects(fixture)[0].textContent).toContain('Translated assignment placeholder');
    fixture.componentRef.setInput('label', 'Custom backlog');
    fixture.componentRef.setInput('columnTitle', 'Custom column');
    fixture.componentRef.setInput('emptyMessage', 'Custom empty');
    fixture.componentRef.setInput('loadingMessage', 'Custom loading');
    fixture.componentRef.setInput('errorMessage', 'Custom error');
    fixture.componentRef.setInput('retryLabel', 'Custom retry');
    fixture.componentRef.setInput('assignmentLabel', 'Custom assignment');
    fixture.componentRef.setInput('assignmentPlaceholder', 'Custom placeholder');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-kanban-board section')?.getAttribute('aria-label')).toBe(
      'Custom backlog'
    );
    expect(fixture.nativeElement.querySelector('h2')?.textContent).toContain('Custom column');
    expect(fixture.nativeElement.textContent).toContain('Custom assignment');
    expect(assignmentSelects(fixture)[0].textContent).toContain('Custom placeholder');
  });

  it('assignment > renders one ngx-decaf-select per card with the sprints as options', () => {
    const fixture = render();
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-select')).toHaveLength(3);
    const control = assignmentSelects(fixture)[0];
    control.click();
    fixture.detectChanges();
    const host = control.closest('ngx-decaf-select') as HTMLElement;
    expect(host.querySelectorAll('[role="option"]').length).toBe(2);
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
    for (const slot of Object.values(scrumBacklogTheme)) {
      const tokens = slot.split(/\s+/).filter(Boolean);
      expect(
        Array.from(root.querySelectorAll<HTMLElement>('*')).some((element) =>
          tokens.every((token) => element.classList.contains(token))
        ),
        slot
      ).toBe(true);
    }
  });

  it('accessibility contract > resolves one visible keyboard focus indicator on the assignment control only', () => {
    const fixture = render();
    const control = assignmentSelects(fixture)[0];
    const wrapper = fixture.nativeElement.querySelector('.dcf-scrum-backlog__control') as HTMLElement;
    control.focus();
    // Text-like field indicator (TICKET-10-12-2026-01): strong focus border + ring glow;
    // focus:outline-hidden keeps a transparent outline for forced-colors only.
    expect(control.classList.contains('focus:outline-hidden')).toBe(true);
    expect(control.classList.contains('focus:border-primary-500')).toBe(true);
    expect(control.classList.contains('dark:focus:border-primary-300')).toBe(true);
    expect(control.classList.contains('focus:ring-3')).toBe(true);
    // No visible outline: reintroducing one would draw a second indicator next to the border.
    expect(resolvedFocusOutlines(control)).toHaveLength(0);
    expect(resolvedFocusOutlines(wrapper)).toHaveLength(0);
  });

  it('accessibility contract > names every assignment control with the label and the task title', () => {
    const fixture = render();
    const controls = assignmentSelects(fixture);
    expect(controls).toHaveLength(3);
    expect(
      controls.map((control) => {
        const label = fixture.nativeElement.querySelector(`label[for="${control.id}"]`);
        return label?.textContent?.trim();
      })
    ).toEqual([
      'Translated assignment label for Null sprint task',
      'Translated assignment label for Undefined sprint task',
      'Translated assignment label for Empty sprint task',
    ]);
  });

  it('accessibility contract > keeps markup characters in the task title literal in the assignment name', () => {
    const title = 'Fix <b>bold</b> & <img src=x onerror=alert(1)> now';
    const fixture = render({ items: [{ id: 'unsafe-title', title, status: 'todo' }] });
    const control = assignmentSelects(fixture)[0];
    const label = fixture.nativeElement.querySelector(`label[for="${control.id}"]`) as HTMLElement;

    expect(label.textContent?.trim()).toBe(`Translated assignment label for ${title}`);
    expect(label.querySelector('b, img')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('b, img')).toHaveLength(0);
  });

  it('accessibility contract > operates the assignment control by keyboard without triggering the card shortcuts', () => {
    const fixture = render();
    const selected: unknown[] = [];
    fixture.componentInstance.taskSelectedEvent.subscribe((event) => selected.push(event));
    const control = assignmentSelects(fixture)[0];
    control.focus();
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    control.dispatchEvent(event);
    fixture.detectChanges();
    expect(document.activeElement).toBe(control);
    expect(selected).toHaveLength(0);
    expect(control.getAttribute('aria-disabled')).toBeNull();
  });

  it('accessibility contract > keeps keyboard shortcuts on the assignment control away from the card', () => {
    const fixture = render();
    const card = fixture.nativeElement.querySelector('ngx-decaf-kanban-card') as HTMLElement;
    const cardKeyEvents: string[] = [];
    card.addEventListener('keydown', (event) => cardKeyEvents.push((event as KeyboardEvent).key));
    const control = assignmentSelects(fixture)[0];
    for (const key of ['Enter', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'e', 'F2']) {
      control.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    }
    expect(cardKeyEvents).toEqual([]);
  });
});

describe('scrum helpers', () => {
  it('scrumSprintIdOf returns null for null, undefined and empty and the string id otherwise', () => {
    expect(scrumSprintIdOf(config, items[0])).toBeNull();
    expect(scrumSprintIdOf(config, items[1])).toBeNull();
    expect(scrumSprintIdOf(config, items[2])).toBeNull();
    expect(scrumSprintIdOf(config, items[3])).toBe('sprint-1');
  });
});
