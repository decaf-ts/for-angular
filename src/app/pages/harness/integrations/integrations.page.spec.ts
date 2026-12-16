/**
 * @module app/pages/harness/integrations/integrations.page.spec
 * @description `/harness/integrations` page contract.
 * @summary Renders the page through TestBed with the demo API and proves the page shell, the
 * hosted integrations component, provider selection, project/workspace scope switching and the
 * scoped credential and integration bindings CRUD (create, override, remove).
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessIntegrationsPage } from '../../../../harness-ui/integrations/harness-integrations.page';
import { IntegrationsPage } from './integrations.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('IntegrationsPage — Page contract', () => {
  let fixture: ComponentFixture<IntegrationsPage>;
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

  function setInput(selector: string, value: string): void {
    const input = query<HTMLInputElement>(selector);
    expect(input).not.toBeNull();
    input!.value = value;
    input!.dispatchEvent(new Event('input'));
  }

  function submit(selector: string): void {
    const form = query<HTMLFormElement>(selector);
    expect(form).not.toBeNull();
    form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  }

  async function waitFor(selector: string): Promise<void> {
    await vi.waitFor(() => {
      detect();
      expect(query(selector)).not.toBeNull();
    });
  }

  async function waitForGone(selector: string): Promise<void> {
    await vi.waitFor(() => {
      detect();
      expect(query(selector)).toBeNull();
    });
  }

  async function mount(): Promise<void> {
    fixture = TestBed.createComponent(IntegrationsPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('ngx-decaf-harness-integrations-page')).not.toBeNull();
      expect(query('[data-testid="integration-detail"]')?.getAttribute('data-provider')).toBe('jira');
      expect(query('[data-testid="credential-row-OPENAI_API_KEY"]')).not.toBeNull();
      expect(query('[data-testid="integration-binding-row-github"]')).not.toBeNull();
    });
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        IntegrationsPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: CatalogLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the page shell, title and hosted integrations page with provider groups', async () => {
    await mount();
    expect(query('ion-content[data-testid="integrations-page"]')).not.toBeNull();
    expect(query('[data-testid="integrations-title"]')?.textContent?.trim()).toBe(
      appTranslations.menu.harness.integrations
    );
    const instances = fixture.debugElement
      .queryAll((node) => Boolean(node.componentInstance))
      .map((node) => node.componentInstance);
    expect(instances.some((instance) => instance instanceof HarnessIntegrationsPage)).toBe(true);
    expect(query('section[data-testid="integrations-page"]')).not.toBeNull();
    expect(queryAll('[data-testid="integrations-group"]')).toHaveLength(3);
    expect(query('[data-testid="integration-jira"]')?.getAttribute('aria-pressed')).toBe('true');

    query<HTMLButtonElement>('[data-testid="integration-github"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="integration-detail"]')?.getAttribute('data-provider')).toBe('github');
      expect(query('[data-testid="integration-github"]')?.getAttribute('aria-pressed')).toBe('true');
    });
  });

  it('renders project-scoped credential and integration bindings with effective sources', async () => {
    await mount();
    const projectCredentials = query('[data-testid="credentials-section"][data-scope-kind="project"]');
    expect(projectCredentials).not.toBeNull();
    expect(
      query(
        '[data-testid="credentials-section"][data-scope-kind="project"] [data-testid="credential-effective-OPENAI_API_KEY"]'
      )?.getAttribute('data-source')
    ).toBe('project');
    expect(
      query(
        '[data-testid="credentials-section"][data-scope-kind="project"] [data-testid="credential-effective-GITHUB_TOKEN"]'
      )?.getAttribute('data-source')
    ).toBe('workspace');
    expect(
      query(
        '[data-testid="credentials-section"][data-scope-kind="project"] [data-testid="credential-effective-JIRA_TOKEN"]'
      )?.getAttribute('data-source')
    ).toBe('organization');

    expect(
      query(
        '[data-testid="integrations-bindings-section"][data-scope-kind="project"] [data-testid="integration-binding-effective-github"]'
      )?.getAttribute('data-source')
    ).toBe('project');
    expect(
      query(
        '[data-testid="integrations-bindings-section"][data-scope-kind="project"] [data-testid="integration-binding-effective-jira"]'
      )?.getAttribute('data-source')
    ).toBe('organization');
  });

  it('creates, overrides and removes project-scoped credential bindings', async () => {
    await mount();

    query<HTMLButtonElement>('[data-testid="credential-add"]')!.click();
    await waitFor('[data-testid="credential-key-input"]');
    setInput('[data-testid="credential-key-input"]', 'RELEASE_TOKEN');
    setInput('[data-testid="credential-secretref-input"]', 'secretRef:RELEASE_TOKEN');
    setInput('[data-testid="credential-provider-input"]', 'github');
    setInput('[data-testid="credential-description-input"]', 'Release pipeline token.');
    submit('[data-testid="credential-form"]');
    await waitFor('[data-testid="credential-row-RELEASE_TOKEN"]');
    expect(query('[data-testid="credential-effective-RELEASE_TOKEN"]')?.getAttribute('data-source')).toBe('project');

    query<HTMLButtonElement>('[data-testid="credential-remove-RELEASE_TOKEN"]')!.click();
    await waitFor('[data-testid="credential-remove-confirm-button-RELEASE_TOKEN"]');
    query<HTMLButtonElement>('[data-testid="credential-remove-confirm-button-RELEASE_TOKEN"]')!.click();
    await waitForGone('[data-testid="credential-row-RELEASE_TOKEN"]');

    query<HTMLButtonElement>('[data-testid="credential-override-GITHUB_TOKEN"]')!.click();
    await waitFor('[data-testid="credential-key-input"]');
    const keyInput = query<HTMLInputElement>('[data-testid="credential-key-input"]');
    expect(keyInput?.value).toBe('GITHUB_TOKEN');
    expect(keyInput?.readOnly).toBe(true);
    setInput('[data-testid="credential-secretref-input"]', 'secretRef:GITHUB_TOKEN_PROJECT');
    submit('[data-testid="credential-form"]');
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="credential-effective-GITHUB_TOKEN"]')?.getAttribute('data-source')).toBe('project');
      expect(query('[data-testid="credential-runtime-GITHUB_TOKEN"]')?.textContent).toContain(
        'secretRef:GITHUB_TOKEN_PROJECT'
      );
    });

    query<HTMLButtonElement>('[data-testid="credential-remove-GITHUB_TOKEN"]')!.click();
    await waitFor('[data-testid="credential-remove-confirm-button-GITHUB_TOKEN"]');
    query<HTMLButtonElement>('[data-testid="credential-remove-confirm-button-GITHUB_TOKEN"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="credential-effective-GITHUB_TOKEN"]')?.getAttribute('data-source')).toBe('workspace');
      expect(query('[data-testid="credential-runtime-GITHUB_TOKEN"]')?.textContent).toContain(
        'secretRef:GITHUB_TOKEN_OPS'
      );
    });
  });

  it('creates, overrides and removes project-scoped integration bindings', async () => {
    await mount();

    query<HTMLButtonElement>('[data-testid="integration-binding-add"]')!.click();
    await waitFor('[data-testid="integration-binding-provider"]');
    setInput('[data-testid="integration-binding-provider"]', 'gitlab');
    setInput('[data-testid="integration-binding-description"]', 'GitLab merge requests.');
    submit('[data-testid="integration-binding-form"]');
    await waitFor('[data-testid="integration-binding-row-gitlab"]');
    expect(
      query('[data-testid="integration-binding-effective-gitlab"]')?.getAttribute('data-source')
    ).toBe('project');

    query<HTMLButtonElement>('[data-testid="integration-binding-remove-gitlab"]')!.click();
    await waitFor('[data-testid="integration-binding-remove-confirm-button-gitlab"]');
    query<HTMLButtonElement>('[data-testid="integration-binding-remove-confirm-button-gitlab"]')!.click();
    await waitForGone('[data-testid="integration-binding-row-gitlab"]');

    query<HTMLButtonElement>('[data-testid="integration-binding-override-jira"]')!.click();
    await waitFor('[data-testid="integration-binding-provider"]');
    expect(query<HTMLInputElement>('[data-testid="integration-binding-provider"]')?.value).toBe('jira');
    submit('[data-testid="integration-binding-form"]');
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="integration-binding-effective-jira"]')?.getAttribute('data-source')).toBe('project');
    });

    query<HTMLButtonElement>('[data-testid="integration-binding-remove-jira"]')!.click();
    await waitFor('[data-testid="integration-binding-remove-confirm-button-jira"]');
    query<HTMLButtonElement>('[data-testid="integration-binding-remove-confirm-button-jira"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="integration-binding-effective-jira"]')?.getAttribute('data-source')).toBe(
        'organization'
      );
    });
  });

  it('switches the bindings panel to workspace scope', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="integration-bindings-scope-workspace"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="integration-bindings-workspace-select"]')).not.toBeNull();
      expect(query('[data-testid="credentials-section"][data-scope-kind="workspace"]')).not.toBeNull();
      expect(query('[data-testid="integrations-bindings-section"][data-scope-kind="workspace"]')).not.toBeNull();
      expect(query('[data-testid="credential-effective-GITHUB_TOKEN"]')?.getAttribute('data-source')).toBe('workspace');
      expect(query('[data-testid="credential-effective-OPENAI_API_KEY"]')?.getAttribute('data-source')).toBe(
        'organization'
      );
      expect(
        query('[data-testid="integration-binding-effective-github"]')?.getAttribute('data-source')
      ).toBe('workspace');
      expect(query('[data-testid="integration-binding-effective-jira"]')?.getAttribute('data-source')).toBe(
        'organization'
      );
    });
  });
});
