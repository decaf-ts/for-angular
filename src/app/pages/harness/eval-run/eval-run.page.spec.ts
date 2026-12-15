/**
 * @module app/pages/harness/eval-run/eval-run.page.spec
 * @description `/harness/eval-run` page contract.
 * @summary Renders the page through TestBed and proves the page shell, the hosted eval run page,
 * run progress, case selection, stop, rerun failed and open results.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessEvalRunPage } from '../../../../harness-ui/evals/harness-eval-run.page';
import { I18nParser } from '../../../../lib/i18n/Loader';
import { EvalRunPage } from './eval-run.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('EvalRunPage — Page contract', () => {
  let fixture: ComponentFixture<EvalRunPage>;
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
    fixture = TestBed.createComponent(EvalRunPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="eval-run-page"]')).not.toBeNull();
      expect(query('[data-testid="eval-case-ops-case-1"]')).not.toBeNull();
    });
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        EvalRunPage,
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

  it('renders the page shell, title, run progress and case list', async () => {
    await mount();
    expect(query('ion-content[data-testid="eval-run-page"]')).not.toBeNull();
    expect(query('[data-testid="eval-run-title"]')?.textContent?.trim()).toBe(appTranslations.menu.harness.evalRun);
    const instances = fixture.debugElement
      .queryAll((node) => Boolean(node.componentInstance))
      .map((node) => node.componentInstance);
    expect(instances.some((instance) => instance instanceof HarnessEvalRunPage)).toBe(true);
    expect(query('.er-top__title')?.textContent?.trim()).toBe('ops-run-15');
    expect(query('.er-top .er-pill')?.textContent?.trim()).toBe('running');
    expect(queryAll('[data-testid^="eval-case-ops-"]')).toHaveLength(3);
    const bar = query('[data-testid="eval-run-bar"] [role="progressbar"]');
    expect(bar?.getAttribute('aria-valuenow')).toBe('67');
    expect(query('[data-testid="eval-case-trace"]')?.textContent).toContain('ops-case-1');
  });

  it('selects a case and shows its per-case trace', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="eval-case-ops-case-2"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="eval-case-ops-case-2"]')?.classList.contains('is-active')).toBe(true);
      const trace = query('[data-testid="eval-case-trace"]');
      expect(trace?.textContent).toContain('ops-case-2');
      expect(trace?.textContent).toContain('shipping');
      expect(trace?.textContent).toContain('billing');
    });
  });

  it('stops a running run', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="eval-run-stop"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('.er-top .er-pill')?.textContent?.trim()).toBe('failed');
      expect(query('[data-testid="eval-run-status"]')?.textContent).toContain('Run ops-run-15 stopped.');
    });
  });

  it('reruns the failed cases into a passing run', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="eval-run-rerun"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('.er-top__title')?.textContent?.trim()).toBe('ops-run-16');
      expect(query('.er-top .er-pill')?.textContent?.trim()).toBe('passed');
      expect(query('[data-testid="eval-run-status"]')?.textContent).toContain(
        'Rerun ops-run-16 passed all cases.'
      );
      expect(query('[data-testid="eval-run-bar"] [role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('100');
      expect(queryAll('.er-case__i.is-fail')).toHaveLength(0);
      expect(query('[data-testid="eval-case-ops-case-2"] .er-case__i.is-pass')).not.toBeNull();
    });
  });

  it('acknowledges an open-results intent', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="eval-run-results"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="eval-run-status"]')?.textContent).toContain(
        'Opening results for run ops-run-15.'
      );
    });
  });
});
