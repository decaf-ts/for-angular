/**
 * @module app/pages/harness/providers/providers.page.spec
 * @description `/harness/providers` page contract.
 * @summary Renders the page through TestBed and proves the page shell, the two hosted provider
 * components, catalog/health/usage/budget states, and the manager edit/delete/validation/create
 * and credential-reference flows.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { provideRouter } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessProviderManagerComponent } from '../../../../harness-ui/providers/harness-provider-manager/harness-provider-manager.component';
import { HarnessProvidersPage } from '../../../../harness-ui/providers/harness-providers.page';
import { ProvidersPage } from './providers.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('ProvidersPage — Page contract', () => {
  let fixture: ComponentFixture<ProvidersPage>;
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
    fixture = TestBed.createComponent(ProvidersPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
  }

  function setInput(testId: string, value: string): void {
    const input = query<HTMLInputElement | HTMLTextAreaElement>(`[data-testid="${testId}"]`);
    expect(input, testId).not.toBeNull();
    input!.value = value;
    input!.dispatchEvent(new Event('input', { bubbles: true }));
    detect();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProvidersPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: CatalogLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the page shell and hosts both provider components', async () => {
    await mount();
    expect(query('[data-testid="providers-page"]')).not.toBeNull();
    expect(query('[data-testid="providers-title"]')?.textContent?.trim()).toBe(appTranslations.menu.harness.providers);
    expect(query('ngx-decaf-harness-providers-page')).not.toBeNull();
    expect(query('ngx-decaf-harness-provider-manager')).not.toBeNull();
    const instances = fixture.debugElement
      .queryAll((node) => Boolean(node.componentInstance))
      .map((node) => node.componentInstance);
    expect(instances.some((instance) => instance instanceof HarnessProvidersPage)).toBe(true);
    expect(instances.some((instance) => instance instanceof HarnessProviderManagerComponent)).toBe(true);
  });

  it('renders the catalog, health states, budget and usage meters', async () => {
    await mount();
    expect(query('[data-testid="providers-scope"]')).not.toBeNull();
    expect(query('[data-testid="providers-budget"]')?.getAttribute('data-state')).toBe('warning');
    expect(
      query('[data-testid="provider-openai"] [data-testid="provider-health"]')?.getAttribute('data-state')
    ).toBe('connected');
    expect(
      query('[data-testid="provider-anthropic"] [data-testid="provider-health"]')?.getAttribute('data-state')
    ).toBe('unavailable');
    expect(query('[data-testid="provider-groq"] [data-testid="provider-health"]')?.getAttribute('data-state')).toBe(
      'catalog'
    );
    expect(
      query('[data-testid="provider-ops-gateway"] [data-testid="provider-health"]')?.getAttribute('data-state')
    ).toBe('connected');
    expect(query('[data-testid="provider-openai"] [data-testid="provider-meters"]')).not.toBeNull();
    expect(
      query('[data-testid="provider-openai"] [role="progressbar"]')?.getAttribute('aria-valuenow')
    ).toBe('84');
    expect(query('[data-testid="provider-model-openai-gpt-5"]')).not.toBeNull();
  });

  it('renders manager records with credential badges, edits and deletes a provider', async () => {
    await mount();
    expect(query('[data-testid="provider-manager"]')).not.toBeNull();
    expect(query('[data-testid="provider-record-openai"]')).not.toBeNull();
    expect(query('[data-testid="provider-record-anthropic"]')).not.toBeNull();
    expect(query('[data-testid="provider-record-ops-gateway"]')).not.toBeNull();
    expect(query('[data-testid="provider-record-openai"] [data-state="default"]')).not.toBeNull();
    expect(query('[data-testid="provider-record-openai"] [data-state="ok"]')).not.toBeNull();
    expect(query('[data-testid="provider-record-anthropic"] [data-state="missing"]')).not.toBeNull();

    query<HTMLButtonElement>('[data-testid="provider-edit-openai"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query<HTMLInputElement>('[data-testid="provider-form-id"]')?.value).toBe('openai');
      expect(query('[data-testid="provider-form-id"]')?.hasAttribute('readonly')).toBe(true);
    });
    setInput('provider-form-label', 'OpenAI Demo');
    query<HTMLButtonElement>('[data-testid="provider-form-save"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="provider-record-openai"]')?.textContent).toContain('OpenAI Demo');
      expect(query('[data-testid="provider-submit-success"]')?.textContent).toContain(
        appTranslations.harnessDemo.providerSaved
      );
    });

    query<HTMLButtonElement>('[data-testid="provider-remove-openai"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="provider-remove-confirm"]')).not.toBeNull();
      expect(query('[data-testid="provider-remove-confirm"]')?.textContent).toContain('session-ops-1');
    });
    query<HTMLButtonElement>('[data-testid="provider-remove-confirm-button"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="provider-record-openai"]')).toBeNull();
      expect(query('[data-testid="provider-submit-success"]')?.textContent).toContain(
        appTranslations.harnessDemo.providerRemoved
      );
    });
  });

  it('validates the create form and creates a provider with a credential reference', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="provider-add-custom"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="provider-form"]')).not.toBeNull();
    });
    query<HTMLButtonElement>('[data-testid="provider-form-save"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(queryAll('.hpm__field-error').length).toBeGreaterThan(0);
      expect(query('[data-testid="provider-form"]')).not.toBeNull();
    });

    setInput('provider-form-id', 'demo-local');
    setInput('provider-form-label', 'Demo Local');
    setInput('provider-form-base-url', 'https://local.example/v1');
    setInput('provider-form-models', 'demo-model');
    setInput('provider-form-credential', 'secretRef:DEMO_KEY');
    query<HTMLButtonElement>('[data-testid="provider-form-save"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="provider-record-demo-local"]')).not.toBeNull();
      expect(query('[data-testid="provider-record-demo-local"]')?.textContent).toContain('Demo Local');
      expect(query('[data-testid="provider-record-demo-local"] [data-state="ok"]')).not.toBeNull();
      expect(query('[data-testid="provider-form"]')).toBeNull();
    });
  });
});
