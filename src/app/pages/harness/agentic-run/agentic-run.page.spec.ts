/**
 * @module app/pages/harness/agentic-run/agentic-run.page.spec
 * @description `/harness/agentic-run` page contract.
 * @summary Renders the page through TestBed with the deterministic demo API and proves the page
 * shell, the hosted agentic run surface, streamed run frames, budget/usage state, cancel, and the
 * session/hierarchy wiring.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessAgenticRunPage } from '../../../../harness-ui/studio/harness-agentic-run.page';
import { AgenticRunPage } from './agentic-run.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('AgenticRunPage — Page contract', () => {
  let fixture: ComponentFixture<AgenticRunPage>;
  let host: HTMLElement;
  let originalFetch: typeof globalThis.fetch;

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
    fixture = TestBed.createComponent(AgenticRunPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="studio-agentic-page"]')).not.toBeNull();
      expect(queryAll('[data-testid="agentic-delegation"]')).toHaveLength(2);
      expect(query('[data-testid="agentic-warning"]')).not.toBeNull();
    });
  }

  beforeEach(async () => {
    originalFetch = globalThis.fetch;
    globalThis.fetch = ((url: string) => {
      const encoded = url.replace(/^data:text\/event-stream,/, '');
      const raw = decodeURIComponent(encoded);
      const chunk = new TextEncoder().encode(raw);
      let sent = false;
      return Promise.resolve({
        ok: true,
        status: 200,
        body: {
          getReader: () => ({
            read: () =>
              Promise.resolve(
                sent ? { done: true, value: undefined } : ((sent = true), { done: false, value: chunk })
              ),
            releaseLock: () => undefined,
          }),
        },
      });
    }) as unknown as typeof globalThis.fetch;
    await TestBed.configureTestingModule({
      imports: [
        AgenticRunPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: CatalogLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    TestBed.resetTestingModule();
  });

  it('renders the page shell and hosts HarnessAgenticRunPage', async () => {
    await mount();
    expect(query('[data-testid="agentic-run-page"]')).not.toBeNull();
    expect(query('[data-testid="agentic-run-title"]')?.textContent?.trim()).toBe(appTranslations.menu.harness.agenticRun);
    expect(query('ngx-decaf-harness-agentic-run')).not.toBeNull();
    const hosted = fixture.debugElement.query(
      (node) => node.componentInstance instanceof HarnessAgenticRunPage
    );
    expect(hosted?.componentInstance).toBeInstanceOf(HarnessAgenticRunPage);
  });

  it('wires hierarchy/session, streams run frames and shows usage and budget state', async () => {
    await mount();
    expect(query('[data-testid="agentic-hierarchy"]')?.textContent).toContain('Operations Pod');
    expect(query<HTMLSelectElement>('[data-testid="agentic-orchestrator"]')?.value).toBe('ops-orchestrator');
    expect(query('[data-testid="agentic-delegation"][data-session-id="session-ops-1"]')).not.toBeNull();
    expect(
      query('[data-testid="agentic-delegation"][data-session-id="session-ops-1-child-1"]')?.textContent
    ).toContain('Triage specialist');
    expect(query('[data-testid="agentic-warning"]')?.textContent).toContain('Demo budget guardrail at 80%.');
    expect(query('[data-testid="agentic-usage"]')?.textContent).toContain('1240');
    expect(query('[data-testid="agentic-usage"]')?.textContent).toContain('480');
    expect(query('[data-testid="agentic-budget-exceeded"]')).not.toBeNull();
    const transcript = query('[data-testid="agentic-transcript"]')?.textContent ?? '';
    expect(transcript).toContain('Classify the open tickets for this week.');
    expect(transcript).toContain('I routed three tickets and flagged one duplicate charge.');
    expect(transcript).toContain('Triage specialist');
  });

  it('opens the child conversation through the session wiring', async () => {
    await mount();
    query<HTMLButtonElement>(
      '[data-testid="agentic-delegation"][data-session-id="session-ops-1-child-1"]'
    )!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="agentic-conversation-meta"]')?.textContent).toContain('Triage specialist');
      expect(query('[data-testid="agentic-transcript"]')?.textContent).toContain(
        'I routed three tickets and flagged one duplicate charge.'
      );
    });
  });

  it('cancels the running run through the stop action', async () => {
    await mount();
    const stop = query<HTMLButtonElement>('[data-testid="agentic-stop"]');
    expect(stop?.disabled).toBe(false);
    stop!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="agentic-status"]')?.getAttribute('data-status')).toBe('cancelled');
    });
  });
});
