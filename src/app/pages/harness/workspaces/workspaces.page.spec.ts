/**
 * @module app/pages/harness/workspaces/workspaces.page.spec
 * @description `/harness/workspaces` page contract.
 * @summary Renders the page through TestBed with the demo API and proves the page shell, the hosted
 * workspaces page, the workspace list and switching, the files pane and file preview, and the
 * session/terminal flow with the pending terminal interaction.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessWorkspacesPage } from '../../../../harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component';
import { WorkspacesPage } from './workspaces.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('WorkspacesPage — Page contract', () => {
  let fixture: ComponentFixture<WorkspacesPage>;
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
    fixture = TestBed.createComponent(WorkspacesPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="workspace-ws-ops"]')).not.toBeNull();
      expect(queryAll('[data-testid="workspaces-entry"]').length).toBeGreaterThan(0);
    });
  }

  function entryByText(text: string): HTMLButtonElement | null {
    return (
      (queryAll<HTMLButtonElement>('[data-testid="workspaces-entry"]').find((element) =>
        (element.textContent ?? '').includes(text)
      ) as HTMLButtonElement | undefined) ?? null
    );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WorkspacesPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: CatalogLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the page shell and hosts HarnessWorkspacesPage', async () => {
    await mount();
    expect(query('[data-testid="workspaces-page"]')).not.toBeNull();
    expect(query('[data-testid="workspaces-title"]')?.textContent?.trim()).toBe(
      appTranslations.menu.harness.workspaces
    );
    expect(query('ngx-decaf-harness-workspaces-page')).not.toBeNull();
    const hosted = fixture.debugElement.query((node) => node.componentInstance instanceof HarnessWorkspacesPage);
    expect(hosted?.componentInstance).toBeInstanceOf(HarnessWorkspacesPage);
  });

  it('lists the workspaces, switches between them and shows sessions', async () => {
    await mount();
    expect(query('[data-testid="workspace-ws-ops"]')?.getAttribute('aria-current')).toBe('true');
    expect(query('[data-testid="workspace-ws-hr"]')).not.toBeNull();
    expect(query('[data-testid="workspace-session-session-ops-1"]')).not.toBeNull();
    expect(query('[data-testid="workspace-index-tag"]')).not.toBeNull();
    query<HTMLButtonElement>('[data-testid="workspace-ws-hr"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="workspace-ws-hr"]')?.getAttribute('aria-current')).toBe('true');
      expect(query('[data-testid="workspace-session-session-hr-1"]')).not.toBeNull();
    });
  });

  it('browses the files pane and previews a file', async () => {
    await mount();
    expect(entryByText('README.md')).not.toBeNull();
    expect(entryByText('docs')).not.toBeNull();
    entryByText('README.md')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="workspaces-editor-surface"]')?.textContent).toContain('Harness workspace');
    });
    entryByText('docs')!.click();
    await vi.waitFor(() => {
      detect();
      expect(entryByText('runbook.md')).not.toBeNull();
    });
    entryByText('runbook.md')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="workspaces-editor-surface"]')?.textContent).toContain('Incident runbook');
    });
  });

  it('renders the session terminal flow with the pending interaction', async () => {
    await mount();
    expect(query('.terminal-surface__count-value')?.textContent?.trim()).toBe('1');
    expect(query('.terminal-surface__item-label')?.textContent).toContain('npm test');
    expect(query('[data-testid="workspace-session-open-session-ops-1"]')).not.toBeNull();
    expect(query('[data-testid="workspace-session-archive-session-ops-1"]')).not.toBeNull();
  });
});
