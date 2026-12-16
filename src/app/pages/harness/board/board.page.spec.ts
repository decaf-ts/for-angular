/**
 * @module app/pages/harness/board/board.page.spec
 * @description `/harness/board` page contract.
 * @summary Renders the page through TestBed with the demo API and proves the page shell, the hosted
 * board columns, the task drawer with its subtask graph and progress (decompose), and source
 * intake importing a task onto the board.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessBoardPage } from '../../../../harness-ui/board/harness-board-page/harness-board-page.component';
import { BoardPage } from './board.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('BoardPage — Page contract', () => {
  let fixture: ComponentFixture<BoardPage>;
  let host: HTMLElement;

  function query<T extends Element>(selector: string): T | null {
    return host.querySelector<T>(selector);
  }

  function queryAll<T extends Element>(selector: string): T[] {
    return Array.from(host.querySelectorAll<T>(selector));
  }

  function detect(): void {
    fixture.detectChanges();
  }

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function mount(): Promise<void> {
    fixture = TestBed.createComponent(BoardPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="board-card-task-ops-1"]')).not.toBeNull();
    });
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        BoardPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: CatalogLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the page shell and hosts HarnessBoardPage', async () => {
    await mount();
    expect(query('[data-testid="board-page"]')).not.toBeNull();
    expect(query('[data-testid="board-title"]')?.textContent?.trim()).toBe(appTranslations.menu.harness.board);
    expect(query('ngx-decaf-harness-board-page')).not.toBeNull();
    const hosted = fixture.debugElement.query((node) => node.componentInstance instanceof HarnessBoardPage);
    expect(hosted?.componentInstance).toBeInstanceOf(HarnessBoardPage);
  });

  it('renders the board columns and task cards', async () => {
    await mount();
    expect(query('[data-testid="board-columns"]')).not.toBeNull();
    expect(queryAll('[data-testid^="board-card-task-ops-"]').length).toBeGreaterThanOrEqual(5);
    expect(query('[data-testid="board-card-task-ops-2"]')).not.toBeNull();
    expect(query('[data-testid="board-card-task-ops-6"]')).not.toBeNull();
  });

  it('opens the task drawer with the subtask graph (decompose) and progress', async () => {
    await mount();
    expect(query('[data-testid="board-card-progress"]')?.textContent).toContain('1 / 2');
    query<HTMLElement>('[data-testid="board-card-task-ops-1"]')!.click();
    await vi.waitFor(() => {
      detect();
      const drawer = query('[data-testid="board-drawer"]');
      expect(drawer).not.toBeNull();
      expect(drawer?.textContent).toContain('Classify inbound support tickets');
      expect(query('[data-testid="board-drawer-graph"]')?.textContent).toContain('Route billing tickets');
      expect(query('[data-testid="board-drawer-graph"]')?.textContent).toContain('Route shipping tickets');
    });
  });

  it('runs source intake and adds the imported task to the board', async () => {
    await mount();
    const intake = query<HTMLButtonElement>('[data-testid="board-intake-jira"]');
    expect(intake).not.toBeNull();
    intake!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="board-card-task-intake-jira"]')).not.toBeNull();
      expect(query('[data-testid="board-alert"]')).toBeNull();
    });
  });
});
