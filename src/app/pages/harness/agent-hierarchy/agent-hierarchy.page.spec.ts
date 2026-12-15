/**
 * @module app/pages/harness/agent-hierarchy/agent-hierarchy.page.spec
 * @description `/harness/agent-hierarchy` page contract.
 * @summary Renders the page through TestBed with the demo API and proves the page shell, the hosted
 * hierarchy editor, the editable and resolved graph modes, the node side panel, adding and
 * reordering a child, and the 422 validation issues from the overflow agent.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessAgentHierarchyPage } from '../../../../harness-ui/studio/harness-agent-hierarchy.page';
import { AgentHierarchyPage } from './agent-hierarchy.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('AgentHierarchyPage — Page contract', () => {
  let fixture: ComponentFixture<AgentHierarchyPage>;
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
    fixture = TestBed.createComponent(AgentHierarchyPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="hierarchy-node"]')).not.toBeNull();
      expect(query('[data-testid="hierarchy-resolved-node"]')).not.toBeNull();
    });
  }

  function pickSelect(testId: string, value: string): void {
    const select = query<HTMLSelectElement>(`[data-testid="${testId}"]`);
    expect(select).not.toBeNull();
    select!.value = value;
    select!.dispatchEvent(new Event('change'));
    detect();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        AgentHierarchyPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: CatalogLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the page shell and hosts HarnessAgentHierarchyPage', async () => {
    await mount();
    expect(query('[data-testid="agent-hierarchy-page"]')).not.toBeNull();
    expect(query('[data-testid="agent-hierarchy-title"]')?.textContent?.trim()).toBe(
      appTranslations.menu.harness.agentHierarchy
    );
    expect(query('ngx-decaf-harness-agent-hierarchy')).not.toBeNull();
    const hostComponent = fixture.debugElement.query(
      (node) => node.componentInstance instanceof HarnessAgentHierarchyPage
    );
    expect(hostComponent?.componentInstance).toBeInstanceOf(HarnessAgentHierarchyPage);
  });

  it('renders the edit graph and the resolved graph modes', async () => {
    await mount();
    expect(queryAll('[data-testid="hierarchy-node"]')).toHaveLength(3);
    expect(query('[data-testid="hierarchy-graph"]')).not.toBeNull();
    expect(query('[data-testid="hierarchy-resolved-graph"]')).not.toBeNull();
    expect(queryAll('[data-testid="hierarchy-resolved-node"]')).toHaveLength(3);
    expect(queryAll('[data-testid="hierarchy-item"]')).toHaveLength(2);
  });

  it('selects another hierarchy and shows the node side panel', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="hierarchy-item"][data-hierarchy-id="hierarchy-hr"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query<HTMLInputElement>('[data-testid="hierarchy-name"]')?.value).toBe('People Pod');
    });
    query<HTMLElement>('[data-testid="hierarchy-node"][data-node-id="hierarchy-ops-analyst"]');
    const back = query<HTMLButtonElement>('[data-testid="hierarchy-item"][data-hierarchy-id="hierarchy-ops"]');
    back!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="hierarchy-node"][data-node-id="hierarchy-ops-analyst"]')).not.toBeNull();
    });
    query<HTMLElement>('[data-testid="hierarchy-node"][data-node-id="hierarchy-ops-analyst"]')!.click();
    await vi.waitFor(() => {
      detect();
      const panel = query('[data-testid="hierarchy-node-panel"]');
      expect(panel?.textContent).toContain('Analyst');
      expect(panel?.textContent).toContain('Summarize the week and report cost anomalies.');
    });
  });

  it('adds a child node and reorders siblings', async () => {
    await mount();
    pickSelect('hierarchy-add-agent', 'hr-benefits');
    const add = query<HTMLButtonElement>('[data-testid="hierarchy-add-child"]');
    expect(add?.disabled).toBe(false);
    add!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="hierarchy-status"]')).not.toBeNull();
      expect(queryAll('[data-testid="hierarchy-node"]')).toHaveLength(4);
    });
    query<HTMLElement>('[data-testid="hierarchy-node"][data-node-id="hierarchy-ops-analyst"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(
        query<HTMLButtonElement>('[data-testid="hierarchy-node-up"][data-node-id="hierarchy-ops-analyst"]')?.disabled
      ).toBe(false);
    });
    query<HTMLButtonElement>('[data-testid="hierarchy-node-up"][data-node-id="hierarchy-ops-analyst"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(
        query<HTMLButtonElement>('[data-testid="hierarchy-node-up"][data-node-id="hierarchy-ops-analyst"]')?.disabled
      ).toBe(true);
    });
  });

  it('renders the 422 validation issues returned by the overflow agent', async () => {
    await mount();
    pickSelect('hierarchy-add-agent', 'ops-overflow');
    query<HTMLButtonElement>('[data-testid="hierarchy-add-child"]')!.click();
    await vi.waitFor(() => {
      detect();
      const issues = query('[data-testid="hierarchy-issues"]');
      expect(issues?.textContent).toContain('Node exceeds the hierarchy max node limit.');
      expect(query('[data-testid="hierarchy-error"]')).not.toBeNull();
    });
  });
});
