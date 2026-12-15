/**
 * @module app/pages/harness/runners/runners.page.spec
 * @description `/harness/runners` page contract.
 * @summary Renders the page through TestBed and proves the page shell, the hosted runners page,
 * catalog/runners/snapshot, loading/error/catalog-only/empty/pending states, snapshot refresh and
 * register/assign outcomes.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessRunnersPage } from '../../../../harness-ui/runners/harness-runners.page';
import { I18nParser } from '../../../../lib/i18n/Loader';
import { RunnersPage } from './runners.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('RunnersPage — Page contract', () => {
  let fixture: ComponentFixture<RunnersPage>;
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
    fixture = TestBed.createComponent(RunnersPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="runner-ops-native"]')).not.toBeNull();
      expect(query('[data-testid="runner-ops-cli"]')).not.toBeNull();
    });
  }

  function button(selector: string): HTMLButtonElement {
    return query<HTMLButtonElement>(`${selector} button`)!;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RunnersPage,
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

  it('renders the page shell, title and runner cards from the snapshot', async () => {
    await mount();
    expect(query('ion-content[data-testid="runners-page"]')).not.toBeNull();
    expect(query('[data-testid="runners-title"]')?.textContent?.trim()).toBe(appTranslations.menu.harness.runners);
    const instances = fixture.debugElement
      .queryAll((node) => Boolean(node.componentInstance))
      .map((node) => node.componentInstance);
    expect(instances.some((instance) => instance instanceof HarnessRunnersPage)).toBe(true);
    expect(query('[data-testid="runner-ops-native"]')?.textContent).toContain('Ops Native Runner');
    expect(query('[data-testid="runner-ops-cli"]')?.textContent).toContain('Ops CLI Runner');
    expect(query('[data-testid="runner-ops-native-spec"]')).not.toBeNull();
    expect(query('[data-testid="runners-test"]')).not.toBeNull();
    expect(query('[data-testid="runner-ops-native-test"]')?.getAttribute('data-state')).toBe('pending');
    expect(query('[data-testid="runner-ops-cli-test"]')?.getAttribute('data-state')).toBe('fail');
  });

  it('registers a runner and assigns/unassigns runners through the pending state', async () => {
    await mount();
    const register = query<HTMLButtonElement>('[data-testid="runner-ops-native-register"]')!;
    expect(register.disabled).toBe(false);
    register.click();
    detect();
    expect(query('[data-testid="runner-ops-native"]')?.getAttribute('aria-busy')).toBe('true');
    expect(query('[data-testid="runners-status"]')?.textContent).toContain('Registering runner ops-native.');
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="runners-status"]')?.textContent).toContain('Runner ops-native registered.');
      expect(query<HTMLButtonElement>('[data-testid="runner-ops-native-register"]')?.disabled).toBe(true);
      expect(query<HTMLButtonElement>('[data-testid="runner-ops-native-assign"]')?.disabled).toBe(false);
    });

    query<HTMLButtonElement>('[data-testid="runner-ops-native-assign"]')!.click();
    detect();
    expect(query('[data-testid="runner-ops-native"]')?.getAttribute('aria-busy')).toBe('true');
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="runner-ops-native-assign"]')?.getAttribute('data-assigned')).toBe('true');
      expect(query('[data-testid="runners-status"]')?.textContent).toContain('Runner ops-native assigned.');
    });

    query<HTMLButtonElement>('[data-testid="runner-ops-native-assign"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="runner-ops-native-assign"]')?.getAttribute('data-assigned')).toBe('false');
      expect(query('[data-testid="runners-status"]')?.textContent).toContain('Runner ops-native unassigned.');
    });

    expect(query('[data-testid="runner-ops-cli-assign"]')?.getAttribute('data-assigned')).toBe('true');
    query<HTMLButtonElement>('[data-testid="runner-ops-cli-assign"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="runner-ops-cli-assign"]')?.getAttribute('data-assigned')).toBe('false');
      expect(query('[data-testid="runners-status"]')?.textContent).toContain('Runner ops-cli unassigned.');
    });
  });

  it('refreshes the snapshot and retries from the error state', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="runners-refresh"]')!.click();
    detect();
    expect(query('[data-testid="runners-list"]')?.getAttribute('aria-busy')).toBe('true');
    expect(query('[data-testid="runners-status"]')?.textContent).toContain('Refreshing runner snapshot.');
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="runners-status"]')?.textContent).toContain('Runner snapshot refreshed.');
      expect(query('[data-testid="runners-list"]')?.getAttribute('aria-busy')).toBe('false');
    });

    button('[data-testid="runners-mode-error"]').click();
    await vi.waitFor(() => {
      detect();
      const alert = query('[data-testid="runners-error"]');
      expect(alert?.getAttribute('role')).toBe('alert');
      expect(query('[data-testid="runners-status"]')?.textContent).toContain('Error state enabled.');
    });
    query<HTMLButtonElement>('[data-testid="runners-error-retry"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="runners-error"]')).toBeNull();
      expect(query('[data-testid="runner-ops-native"]')).not.toBeNull();
      expect(query('[data-testid="runners-status"]')?.textContent).toContain('Runner snapshot refreshed.');
    });
  });

  it('demonstrates the loading, catalog-only, empty and pending states and resets', async () => {
    await mount();
    button('[data-testid="runners-mode-loading"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="runners-loading"]')).not.toBeNull();
      expect(query('[data-testid="runners-status"]')?.textContent).toContain('Loading state enabled.');
    });

    button('[data-testid="runners-mode-catalog"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="runner-ops-native"]')).not.toBeNull();
      expect(query('[data-testid="runner-ops-cli"]')).not.toBeNull();
      expect(query('[data-testid="runners-test"]')).toBeNull();
      expect(query('[data-testid="runner-ops-native-register"]')).toBeNull();
      expect(query('[data-testid="runners-status"]')?.textContent).toContain('Catalog-only state enabled.');
    });

    button('[data-testid="runners-mode-empty"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="runners-empty"]')).not.toBeNull();
      expect(query('[data-testid="runner-ops-native"]')).toBeNull();
    });

    button('[data-testid="runners-mode-pending"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="runner-ops-native"]')?.getAttribute('aria-busy')).toBe('true');
      expect(query<HTMLButtonElement>('[data-testid="runner-ops-native-register"]')?.disabled).toBe(true);
      expect(query('[data-testid="runners-status"]')?.textContent).toContain('Pending state enabled.');
    });

    button('[data-testid="runners-reset"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="runners-test"]')).not.toBeNull();
      expect(query('[data-testid="runner-ops-native"]')?.getAttribute('aria-busy')).toBe('false');
      expect(query('[data-testid="runners-status"]')?.textContent).toContain('Demo reset.');
    });
  });
});
