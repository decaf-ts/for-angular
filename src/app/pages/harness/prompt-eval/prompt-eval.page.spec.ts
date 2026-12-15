/**
 * @module app/pages/harness/prompt-eval/prompt-eval.page.spec
 * @description `/harness/prompt-eval` page contract.
 * @summary Renders the page through TestBed and proves the page shell, the hosted prompt-eval
 * component, prompt variants, model/graders labels, comparison results, running state, per-case
 * detail and the promote/save intents.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { I18nParser } from '../../../../lib/i18n/Loader';
import type { EvalVariantInput } from '../../../../harness-ui/evals/types';
import { HarnessPromptEvalPage } from '../../../../harness-ui/evals/harness-prompt-eval.page';
import { PromptEvalPage } from './prompt-eval.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('PromptEvalPage — Page contract', () => {
  let fixture: ComponentFixture<PromptEvalPage>;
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
    fixture = TestBed.createComponent(PromptEvalPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('ngx-decaf-harness-prompt-eval-page')).not.toBeNull();
      expect(query('[data-testid="prompt-variant-A"]')).not.toBeNull();
      expect(query('[data-testid="prompt-result-A-gpt-5-mini"]')).not.toBeNull();
    });
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        PromptEvalPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: CatalogLoader } }),
      ],
      providers: [
        provideRouter([]),
        // The app catalogs interpolate single-brace parameters; the ngx-translate default parser expects double braces.
        { provide: TranslateParser, useClass: I18nParser },
      ],
    }).compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the page shell, title and hosted prompt-eval component', async () => {
    await mount();
    expect(query('[data-testid="prompt-eval-title"]')).not.toBeNull();
    expect(query('ion-content[data-testid="prompt-eval-page"]')).not.toBeNull();
    expect(query('[data-testid="prompt-eval-title"]')?.textContent?.trim()).toBe(
      appTranslations.menu.harness.promptEval
    );
    const instances = fixture.debugElement
      .queryAll((node) => Boolean(node.componentInstance))
      .map((node) => node.componentInstance);
    expect(instances.some((instance) => instance instanceof HarnessPromptEvalPage)).toBe(true);
    expect(query('section[data-testid="prompt-eval-page"]')).not.toBeNull();
  });

  it('renders prompt variants, models and graders and keeps edits and model selection', async () => {
    await mount();
    expect(query('[data-testid="prompt-variant-A"]')).not.toBeNull();
    expect(query('[data-testid="prompt-variant-B"]')).not.toBeNull();
    const variantB = query<HTMLTextAreaElement>('[data-testid="prompt-variant-input-B"]');
    expect(variantB?.value).toContain('duplicate charge');

    variantB!.value = 'Updated variant prompt';
    variantB!.dispatchEvent(new Event('input'));
    detect();
    const page = fixture.componentInstance as unknown as { variants: () => EvalVariantInput[] };
    expect(page.variants().find((variant) => variant.id === 'B')?.prompt).toBe('Updated variant prompt');
    expect(query<HTMLTextAreaElement>('[data-testid="prompt-variant-input-B"]')?.value).toBe('Updated variant prompt');

    const miniChip = query<HTMLButtonElement>('[data-testid="prompt-model-gpt-5-mini"]');
    const haikuChip = query<HTMLButtonElement>('[data-testid="prompt-model-claude-haiku-4.5"]');
    expect(miniChip?.getAttribute('aria-pressed')).toBe('true');
    expect(haikuChip?.getAttribute('aria-pressed')).toBe('false');
    haikuChip!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="prompt-model-claude-haiku-4.5"]')?.getAttribute('aria-pressed')).toBe('true');
    });

    const rail = query('[data-testid="prompt-eval-rail"]')?.textContent ?? '';
    expect(rail).toContain('tickets-eval · rev-3');
    expect(rail).toContain('exact · schema');
  });

  it('renders the run comparison results, tiles and per-case detail', async () => {
    await mount();
    expect(queryAll('[data-testid^="prompt-result-"]')).toHaveLength(3);
    expect(query('[data-testid="prompt-result-B-gpt-5-mini"]')?.classList.contains('is-best')).toBe(true);
    expect(query('[data-testid="prompt-result-A-gpt-5-mini"]')?.textContent).toContain('60%');
    expect(query('[data-testid="prompt-result-B-gpt-5-mini"]')?.textContent).toContain('85%');
    expect(query('[data-testid="prompt-eval-leading"]')?.textContent).toContain('B · gpt-5-mini');
    expect(query('[data-testid="prompt-eval-leading"]')?.textContent).toContain('85%');
    expect(query('[data-testid="prompt-eval-baseline"]')?.textContent).toContain('60%');
    expect(query('[data-testid="prompt-eval-delta"]')?.textContent).toContain('+25%');

    const casePanel = query('[data-testid="prompt-eval-case"]');
    expect(casePanel).not.toBeNull();
    expect(casePanel?.textContent).toContain('tickets-case-2');
    expect(casePanel?.querySelector('.pe-diff')?.textContent).toContain('state the duplicate-charge rule');
    expect(casePanel?.querySelector('.pe-out.is-fail')?.textContent).toContain('"returns"');
    expect(casePanel?.querySelector('.pe-out.is-pass')?.textContent).toContain('"billing"');
    expect(query('[data-testid="prompt-eval-regressions"]')?.textContent).toContain('missed delivery-delay intent');
  });

  it('runs a comparison, adds a variant and acknowledges promote/save intents', async () => {
    await mount();
    const run = query<HTMLButtonElement>('[data-testid="prompt-eval-run"]')!;
    expect(run.disabled).toBe(false);
    run.click();
    detect();
    expect(query<HTMLButtonElement>('[data-testid="prompt-eval-run"]')?.disabled).toBe(true);
    await vi.waitFor(() => {
      detect();
      expect(query<HTMLButtonElement>('[data-testid="prompt-eval-run"]')?.disabled).toBe(false);
    });

    query<HTMLButtonElement>('[data-testid="prompt-eval-add-variant"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="prompt-variant-C"]')).not.toBeNull();
      expect(query('[data-testid="prompt-result-C-claude-haiku-4.5"]')).not.toBeNull();
    });

    query<HTMLButtonElement>('[data-testid="prompt-eval-promote"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="prompt-eval-status"]')?.textContent).toContain('Variant B marked for promotion.');
    });

    query<HTMLButtonElement>('[data-testid="prompt-eval-save"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="prompt-eval-status"]')?.textContent).toContain(
        'Comparison saved as an eval suite.'
      );
    });
  });
});
