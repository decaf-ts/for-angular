/**
 * @module tests/kanban/functional/kanban-smoke.spec
 * @summary Smoke coverage ported from the upstream packed kanban spec (SAA era):
 * `kanbanConfigFromFields` builds a working config and the board renders it.
 * Ours resolves the entry through the workspace alias instead of the packed
 * FESM (the per-package jest pack infra is deliberately not ported).
 */
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DcfKanbanBoardComponent, kanbanConfigFromFields, type KanbanConfig } from '@decaf-ts/for-angular/kanban';

interface Task {
  id: string;
  title: string;
  status: string;
}

describe('kanban smoke', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('loads the component and helper and renders the board', () => {
    const config = kanbanConfigFromFields<Task>({ id: 'id', title: 'title', status: 'status' }, [
      { id: 'todo', title: 'To do' },
    ]);
    expect(config.id({ id: 'a', title: 'A', status: 'todo' } as Task)).toBe('a');

    TestBed.configureTestingModule({
      imports: [DcfKanbanBoardComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(DcfKanbanBoardComponent<Task>);
    fixture.componentRef.setInput('items', []);
    fixture.componentRef.setInput('config', config as KanbanConfig<Task>);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.dcf-kanban')).toBeTruthy();
  });
});
