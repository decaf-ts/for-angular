/**
 * @module app/pages/harness/evals/evals.page.spec
 * @description `/harness/evals` page contract.
 * @summary Renders the page through TestBed and proves the page shell, the hosted evals page,
 * suite selection, overview/runs tabs, search, new run, duplicate suite and open run.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessEvalsPage } from '../../../../harness-ui/evals/harness-evals.page';
import { I18nParser } from '../../../../lib/i18n/Loader';
import { EvalsPage } from './evals.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('EvalsPage — Page contract', () => {
  let fixture: ComponentFixture<EvalsPage>;
  let host: HTMLElement;

  function query<T extends Element>(selector: string): T | null {
    return host.querySelector<T>(selector);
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
    fixture = TestBed.createComponent(EvalsPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="evals-suite-suite-ops-triage"]')).not.toBeNull();
      expect(query('[data-testid="evals-tile-pass"]')).not.toBeNull();
    });
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        EvalsPage,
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

  it('renders the page shell, title, suite list and selected suite detail', async () => {
    await mount();
    expect(query('ion-content[data-testid="evals-page"]')).not.toBeNull();
    expect(query('[data-testid="evals-title"]')?.textContent?.trim()).toBe(appTranslations.menu.harness.evals);
    const instances = fixture.debugElement
      .queryAll((node) => Boolean(node.componentInstance))
      .map((node) => node.componentInstance);
    expect(instances.some((instance) => instance instanceof HarnessEvalsPage)).toBe(true);
    expect(query('[data-testid="evals-suite-suite-ops-triage"]')).not.toBeNull();
    expect(query('[data-testid="evals-suite-suite-ops-digest"]')).not.toBeNull();
    expect(query('.ev-top__title')?.textContent?.trim()).toBe('Ops ticket triage');
    expect(query('[data-testid="evals-tile-pass"]')?.textContent).toContain('67%');
    expect(query('[data-testid="evals-tile-score"]')?.textContent).toContain('0.78');
    expect(query('[data-testid="evals-tile-gate"]')?.textContent).toContain('pass');
    expect(query('[data-testid="evals-tile-cases"]')?.textContent).toContain('3');
    expect(query('[data-testid="evals-recent-runs"]')?.textContent).toContain('ops-run-14');
  });

  it('switches between the overview and runs tabs', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="evals-tab-runs"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="evals-panel-runs"]')).not.toBeNull();
      expect(query('[data-testid="evals-tab-runs"]')?.getAttribute('aria-selected')).toBe('true');
      expect(query('[data-testid="evals-tiles"]')).toBeNull();
    });
    query<HTMLButtonElement>('[data-testid="evals-tab-overview"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="evals-tiles"]')).not.toBeNull();
    });
  });

  it('filters the suite list from the search input', async () => {
    await mount();
    const search = query<HTMLInputElement>('[data-testid="evals-search"]')!;
    search.value = 'digest';
    search.dispatchEvent(new Event('input'));
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="evals-suite-suite-ops-digest"]')).not.toBeNull();
      expect(query('[data-testid="evals-suite-suite-ops-triage"]')).toBeNull();
      expect(query('[data-testid="evals-search-term"]')?.textContent).toContain('digest');
    });
    search.value = 'sprint planning';
    search.dispatchEvent(new Event('input'));
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="evals-empty"]')).not.toBeNull();
    });
  });

  it('selects another suite and shows its latest run', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="evals-suite-suite-ops-digest"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('.ev-top__title')?.textContent?.trim()).toBe('Digest quality');
      expect(query('[data-testid="evals-tile-pass"]')?.textContent).toContain('50%');
      expect(query('[data-testid="evals-status"]')?.textContent).toContain('Selected suite Digest quality.');
    });
  });

  it('starts a new run, duplicates the suite and opens a run', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="evals-new-run"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="evals-status"]')?.textContent).toContain('Started eval run ops-run-16.');
      expect(query('[data-testid="evals-run-ops-run-16"]')).not.toBeNull();
    });

    query<HTMLButtonElement>('[data-testid="evals-duplicate"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="evals-suite-suite-ops-triage-copy-3"]')).not.toBeNull();
      expect(query('.ev-top__title')?.textContent?.trim()).toBe('Ops ticket triage (copy)');
      expect(query('[data-testid="evals-status"]')?.textContent).toContain(
        'Duplicated suite as Ops ticket triage (copy).'
      );
    });

    query<HTMLButtonElement>('[data-testid="evals-suite-suite-ops-triage"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="evals-run-ops-run-13"]')).not.toBeNull();
    });
    query<HTMLElement>('[data-testid="evals-run-ops-run-13"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="evals-status"]')?.textContent).toContain('Opened eval run ops-run-13.');
    });
  });
});
