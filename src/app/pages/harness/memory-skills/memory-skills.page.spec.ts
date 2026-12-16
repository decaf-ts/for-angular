/**
 * @module app/pages/harness/memory-skills/memory-skills.page.spec
 * @description `/harness/memory-skills` page contract.
 * @summary Renders the page through TestBed and proves the page shell, the hosted memory skills
 * component, available/skills/links/settings/history, busy/error, rename/merge apply, undo,
 * history and discovery refresh.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { I18nParser } from '../../../../lib/i18n/Loader';
import { HarnessMemorySkillsComponent } from '../../../../harness-ui/memory/harness-memory-skills/harness-memory-skills.component';
import { MemorySkillsPage } from './memory-skills.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('MemorySkillsPage — Page contract', () => {
  let fixture: ComponentFixture<MemorySkillsPage>;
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
    fixture = TestBed.createComponent(MemorySkillsPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-skills"]')).not.toBeNull();
      expect(queryAll('[data-testid="memory-skill-row"]')).toHaveLength(3);
    });
  }

  function button(selector: string): HTMLButtonElement {
    return query<HTMLButtonElement>(`${selector} button`)!;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        MemorySkillsPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: CatalogLoader } }),
      ],
      providers: [
        provideRouter([]),
        { provide: TranslateParser, useClass: I18nParser },
      ],
    }).compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
  });

  afterEach(() => {
    fixture?.destroy();
    TestBed.resetTestingModule();
  });

  it('renders the page shell, title, skills and links/settings/history data', async () => {
    await mount();
    expect(query('ion-content[data-testid="memory-skills-page"]')).not.toBeNull();
    expect(query('[data-testid="memory-skills-title"]')?.textContent?.trim()).toBe(
      appTranslations.menu.harness.memorySkills
    );
    const instances = fixture.debugElement
      .queryAll((node) => Boolean(node.componentInstance))
      .map((node) => node.componentInstance);
    expect(instances.some((instance) => instance instanceof HarnessMemorySkillsComponent)).toBe(true);
    expect(queryAll('[data-testid="memory-skill-row"]').map((row) => row.getAttribute('data-skill'))).toEqual([
      'ops-runbook-search',
      'ops-policy-lookup',
      'ops-tone-guide',
    ]);
    expect(queryAll('[data-testid="memory-skill-row"]').map((row) => row.getAttribute('data-layer'))).toEqual([
      'project',
      'cross-session',
      'project',
    ]);
  });

  it('toggles the available surface, busy lockout and error alert', async () => {
    await mount();
    button('[data-testid="memory-toggle-available"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-skills"]')).toBeNull();
    });
    button('[data-testid="memory-toggle-available"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-skills"]')).not.toBeNull();
    });

    button('[data-testid="memory-toggle-busy"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-skills"]')?.getAttribute('aria-busy')).toBe('true');
      expect(
        query<HTMLButtonElement>('[data-testid="memory-rename-memory-ops-runbook-search"]')?.disabled
      ).toBe(true);
    });
    button('[data-testid="memory-toggle-busy"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-skills"]')?.getAttribute('aria-busy')).toBe('false');
      expect(
        query<HTMLButtonElement>('[data-testid="memory-rename-memory-ops-runbook-search"]')?.disabled
      ).toBe(false);
    });

    button('[data-testid="memory-toggle-error"]').click();
    await vi.waitFor(() => {
      detect();
      const alert = query('[data-testid="memory-skills-error"]');
      expect(alert?.getAttribute('role')).toBe('alert');
      const hosted = fixture.debugElement.query(
        (node) => node.componentInstance instanceof HarnessMemorySkillsComponent
      )?.componentInstance as HarnessMemorySkillsComponent;
      expect(hosted.error()).toBe('Discovery failed: permission denied');
    });
    button('[data-testid="memory-toggle-error"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-skills-error"]')).toBeNull();
    });
  });

  it('applies a rename and an undo from the history ledger', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="memory-rename-memory-ops-runbook-search"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-rename-panel"]')).not.toBeNull();
    });
    const nameInput = query<HTMLInputElement>('[data-testid="memory-rename-name"]')!;
    nameInput.value = 'ops-runbook-search-v2';
    nameInput.dispatchEvent(new Event('input'));
    await vi.waitFor(() => {
      detect();
      expect(query<HTMLButtonElement>('[data-testid="memory-rename-apply"]')?.disabled).toBe(false);
    });
    query<HTMLButtonElement>('[data-testid="memory-rename-apply"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-rename-panel"]')).toBeNull();
      expect(query('[data-testid="memory-status"]')?.textContent).toContain(
        'Applied rename on ops-runbook-search-v2.'
      );
      const rows = queryAll('[data-testid="memory-skill-row"]').map((row) => row.getAttribute('data-skill'));
      expect(rows).toContain('ops-runbook-search-v2');
      expect(rows).not.toContain('ops-runbook-search');
    });

    query<HTMLButtonElement>('[data-testid="memory-history-memory-ops-runbook-search"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-history-panel"]')).not.toBeNull();
      expect(queryAll('[data-testid="memory-history-entry"]')).toHaveLength(3);
      expect(query('[data-testid="memory-status"]')?.textContent).toContain(
        'Viewing history for ops-runbook-search-v2.'
      );
    });
    const undoButtons = queryAll<HTMLButtonElement>('[data-testid="memory-undo"]');
    expect(undoButtons).toHaveLength(2);
    undoButtons[1].click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-status"]')?.textContent).toContain(
        'Undid rename on ops-runbook-search-v2.'
      );
      expect(queryAll('[data-testid="memory-undo"]')).toHaveLength(1);
    });
  });

  it('applies a merge and removes the folded skill', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="memory-merge-memory-ops-runbook-search"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-merge-panel"]')).not.toBeNull();
    });
    query<HTMLInputElement>('[data-testid="memory-merge-source-memory-ops-tone-guide"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-merge-confirm-scope"]')).not.toBeNull();
    });
    for (const testId of [
      'memory-merge-confirm-scope',
      'memory-merge-confirm-eval',
      'memory-merge-confirm-evolution',
    ]) {
      const checkbox = query<HTMLInputElement>(`[data-testid="${testId}"]`);
      if (checkbox) checkbox.click();
    }
    await vi.waitFor(() => {
      detect();
      expect(query<HTMLButtonElement>('[data-testid="memory-merge-apply"]')?.disabled).toBe(false);
    });
    query<HTMLButtonElement>('[data-testid="memory-merge-apply"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-merge-panel"]')).toBeNull();
      expect(query('[data-testid="memory-status"]')?.textContent).toContain(
        'Applied merge on ops-runbook-search.'
      );
      const rows = queryAll('[data-testid="memory-skill-row"]').map((row) => row.getAttribute('data-skill'));
      expect(rows).toEqual(['ops-runbook-search', 'ops-policy-lookup']);
    });
  });

  it('saves custom-root settings and acknowledges a discovery refresh', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="memory-root-open"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-root-panel"]')).not.toBeNull();
    });
    const rootInput = query<HTMLInputElement>('[data-testid="memory-root-input"]')!;
    expect(rootInput.value).toBe('/srv/harness/ops-skills');
    rootInput.value = '/srv/harness/new-skills';
    rootInput.dispatchEvent(new Event('input'));
    detect();
    query<HTMLButtonElement>('[data-testid="memory-root-save"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-root-panel"]')).toBeNull();
      expect(query('[data-testid="memory-status"]')?.textContent).toContain(
        'Memory skill settings saved.'
      );
    });

    query<HTMLButtonElement>('[data-testid="memory-root-open"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query<HTMLInputElement>('[data-testid="memory-root-input"]')?.value).toBe(
        '/srv/harness/new-skills'
      );
    });
    query<HTMLButtonElement>('[data-testid="memory-root-cancel"]')!.click();
    detect();

    query<HTMLButtonElement>('[data-testid="memory-discovery-refresh"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="memory-status"]')?.textContent).toContain('Discovery refreshed.');
    });
  });
});
