/**
 * @module app/pages/harness/projects/projects.page.spec
 * @description `/harness/projects` page contract.
 * @summary Renders the page through TestBed with the demo API and proves the page shell, the four
 * hosted project components, project cards and selection, project settings, and the project- and
 * workspace-scoped credential/integration panels.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessProjectSettings } from '../../../../harness-ui/projects/harness-project-settings/harness-project-settings.component';
import { HarnessProjectsPage } from '../../../../harness-ui/projects/harness-projects-page/harness-projects-page.component';
import { HarnessScopedCredentialsComponent } from '../../../../harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component';
import { HarnessScopedIntegrationsComponent } from '../../../../harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component';
import { ProjectsPage } from './projects.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('ProjectsPage — Page contract', () => {
  let fixture: ComponentFixture<ProjectsPage>;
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
    fixture = TestBed.createComponent(ProjectsPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="project-card-project-ops"]')).not.toBeNull();
      expect(query('[data-testid="settings-project-select"]')).not.toBeNull();
      expect(
        query(
          '[data-testid="credentials-section"][data-scope-kind="workspace"] [data-testid="credential-row-GITHUB_TOKEN"]'
        )
      ).not.toBeNull();
    });
  }

  function scopedSection(selector: string, scopeKind: string): HTMLElement | null {
    return query(`${selector}[data-scope-kind="${scopeKind}"]`);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProjectsPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: CatalogLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the page shell and hosts all four project components', async () => {
    await mount();
    expect(query('[data-testid="projects-page"]')).not.toBeNull();
    expect(query('[data-testid="projects-title"]')?.textContent?.trim()).toBe(appTranslations.menu.harness.projects);
    expect(query('ngx-decaf-harness-projects-page')).not.toBeNull();
    expect(query('ngx-decaf-harness-project-settings')).not.toBeNull();
    expect(queryAll('ngx-decaf-harness-scoped-credentials').length).toBeGreaterThanOrEqual(2);
    expect(queryAll('ngx-decaf-harness-scoped-integrations').length).toBeGreaterThanOrEqual(2);
    const instances = fixture.debugElement
      .queryAll((node) => Boolean(node.componentInstance))
      .map((node) => node.componentInstance);
    expect(instances.some((instance) => instance instanceof HarnessProjectsPage)).toBe(true);
    expect(instances.some((instance) => instance instanceof HarnessProjectSettings)).toBe(true);
    expect(instances.some((instance) => instance instanceof HarnessScopedCredentialsComponent)).toBe(true);
    expect(instances.some((instance) => instance instanceof HarnessScopedIntegrationsComponent)).toBe(true);
  });

  it('renders the project cards, summary and project selection', async () => {
    await mount();
    expect(queryAll('li[data-testid^="project-card-"]')).toHaveLength(3);
    expect(query('[data-testid="project-card-project-ops"]')?.textContent).toContain('Operations Hub');
    expect(query('[data-testid="project-card-project-hr"]')?.textContent).toContain('People Operations');
    expect(query('[data-testid="project-card-project-shared"]')?.textContent).toContain('Shared Platform');
    expect(query('[data-testid="projects-summary"]')).not.toBeNull();
    expect(query('[data-testid="projects-inspector"]')?.textContent).toContain('Operations Hub');

    query<HTMLButtonElement>('[data-testid="project-nav-project-hr"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="project-nav-project-hr"]')?.getAttribute('aria-current')).toBe('true');
      expect(query('[data-testid="projects-inspector"]')?.textContent).toContain('People Operations');
    });
  });

  it('renders project settings and reveals the edit panel', async () => {
    await mount();
    const select = query<HTMLSelectElement>('[data-testid="settings-project-select"]');
    expect(select?.value).toBe('project-ops');
    const facts = queryAll('[data-testid^="settings-fact"]')
      .map((fact) => (fact.textContent ?? '').replace(/\s+/g, ' ').trim())
      .join(' | ');
    expect(facts).toContain('ws-ops');
    expect(facts).toContain('main');
    expect(facts).toContain('Daily operations, incidents and support triage.');

    const edit = query<HTMLButtonElement>('[data-testid="settings-edit"]');
    expect(edit?.getAttribute('aria-expanded')).toBe('false');
    edit!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="settings-edit"]')?.getAttribute('aria-expanded')).toBe('true');
      const form = query<HTMLFormElement>('[data-testid="settings-edit-panel"]');
      expect(form?.hidden).toBe(false);
      const description = query<HTMLTextAreaElement>('#dcf-settings-description');
      expect(description?.value).toContain('Daily operations, incidents and support triage.');
    });
  });

  it('renders project- and workspace-scoped credential and integration panels', async () => {
    await mount();
    const projectCredentials = scopedSection('[data-testid="credentials-section"]', 'project');
    expect(projectCredentials).not.toBeNull();
    expect(
      projectCredentials?.querySelector('[data-testid="credential-row-OPENAI_API_KEY"]')?.getAttribute(
        'data-testid'
      )
    ).toBe('credential-row-OPENAI_API_KEY');
    expect(
      projectCredentials
        ?.querySelector('[data-testid="credential-effective-OPENAI_API_KEY"]')
        ?.getAttribute('data-source')
    ).toBe('project');
    expect(
      projectCredentials
        ?.querySelector('[data-testid="credential-effective-GITHUB_TOKEN"]')
        ?.getAttribute('data-source')
    ).toBe('workspace');
    expect(
      projectCredentials
        ?.querySelector('[data-testid="credential-effective-JIRA_TOKEN"]')
        ?.getAttribute('data-source')
    ).toBe('organization');

    const workspaceCredentials = scopedSection('[data-testid="credentials-section"]', 'workspace');
    expect(workspaceCredentials).not.toBeNull();
    expect(
      workspaceCredentials
        ?.querySelector('[data-testid="credential-effective-GITHUB_TOKEN"]')
        ?.getAttribute('data-source')
    ).toBe('workspace');
    expect(
      workspaceCredentials
        ?.querySelector('[data-testid="credential-effective-OPENAI_API_KEY"]')
        ?.getAttribute('data-source')
    ).toBe('organization');

    const projectIntegrations = scopedSection('[data-testid="integrations-bindings-section"]', 'project');
    expect(projectIntegrations).not.toBeNull();
    expect(
      projectIntegrations
        ?.querySelector('[data-testid="integration-binding-effective-github"]')
        ?.getAttribute('data-source')
    ).toBe('project');
    expect(
      projectIntegrations
        ?.querySelector('[data-testid="integration-binding-effective-jira"]')
        ?.getAttribute('data-source')
    ).toBe('organization');

    const workspaceIntegrations = scopedSection('[data-testid="integrations-bindings-section"]', 'workspace');
    expect(workspaceIntegrations).not.toBeNull();
    expect(
      workspaceIntegrations
        ?.querySelector('[data-testid="integration-binding-effective-github"]')
        ?.getAttribute('data-source')
    ).toBe('workspace');
    expect(
      workspaceIntegrations?.querySelector('[data-testid="integration-binding-credential-github"]')?.textContent
    ).toContain('GITHUB_TOKEN');
  });
});
