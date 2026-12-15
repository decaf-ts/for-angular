/**
 * @module app/pages/harness/eval-results/eval-results.page.spec
 * @description `/harness/eval-results` page contract.
 * @summary Renders the page through TestBed and proves the page shell, the hosted eval results
 * page, the headline tiles, comparison table, trend/distribution/failing tables and the export
 * report, promote and open case outcomes.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessEvalResultsPage } from '../../../../harness-ui/evals/harness-eval-results.page';
import { I18nParser } from '../../../../lib/i18n/Loader';
import { EvalResultsPage } from './eval-results.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('EvalResultsPage — Page contract', () => {
  let fixture: ComponentFixture<EvalResultsPage>;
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
    fixture = TestBed.createComponent(EvalResultsPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="eval-results-page"]')).not.toBeNull();
      expect(query('[data-testid="eval-failing-ops-case-2"]')).not.toBeNull();
    });
  }

  function hosted(): HarnessEvalResultsPage {
    return fixture.debugElement.query(
      (node) => node.componentInstance instanceof HarnessEvalResultsPage
    )!.componentInstance as HarnessEvalResultsPage;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        EvalResultsPage,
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

  it('renders the page shell, title, tiles, comparison and failing cases', async () => {
    await mount();
    expect(query('ion-content[data-testid="eval-results-page"]')).not.toBeNull();
    expect(query('[data-testid="eval-results-title"]')?.textContent?.trim()).toBe(
      appTranslations.menu.harness.evalResults
    );
    expect(query('[data-testid="eval-results-pass"]')?.textContent).toContain('67%');
    expect(query('[data-testid="eval-results-score"]')?.textContent).toContain('0.78');
    expect(query('[data-testid="eval-results-gate"]')?.textContent).toContain('PASS');
    expect(query('[data-testid="eval-results-cost"]')?.textContent).toContain('$0.16');
    expect(queryAll('[data-testid^="eval-compare-"]')).toHaveLength(3);
    expect(query('[data-testid="eval-compare-ops-cmp-b"]')?.classList.contains('is-best')).toBe(true);
    expect(query('[data-testid="eval-results-trend"]')).not.toBeNull();
    expect(query('[data-testid="eval-results-distribution"]')).not.toBeNull();
    expect(query('[data-testid="eval-failing-ops-case-2"]')?.textContent).toContain('ops-case-2');
  });

  it('exports the report, promotes the run and opens a failing case', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="eval-results-export"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="eval-results-status"]')?.textContent).toContain(
        'Report exported for run ops-run-14.'
      );
    });

    query<HTMLButtonElement>('[data-testid="eval-results-promote"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="eval-results-status"]')?.textContent).toContain(
        'Run ops-run-14 promoted as the new baseline.'
      );
      expect(hosted().suite()?.baselineRunId).toBe('ops-run-14');
    });

    query<HTMLTableRowElement>('[data-testid="eval-failing-ops-case-2"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="eval-results-status"]')?.textContent).toContain(
        'Opened failing case ops-case-2.'
      );
    });
  });
});
