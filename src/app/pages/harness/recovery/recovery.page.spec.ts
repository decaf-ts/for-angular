/**
 * @module app/pages/harness/recovery/recovery.page.spec
 * @description `/harness/recovery` page contract.
 * @summary Renders the page through TestBed and proves the page shell, the hosted recovery card,
 * resume/dismiss/resumeAll/dismissAll/acknowledge flows, busy/error states and the partial-failure
 * outcome.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessRecoveryCardComponent } from '../../../../harness-ui/recovery/harness-recovery-card/harness-recovery-card.component';
import { I18nParser } from '../../../../lib/i18n/Loader';
import { RecoveryPage } from './recovery.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('RecoveryPage — Page contract', () => {
  let fixture: ComponentFixture<RecoveryPage>;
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
    fixture = TestBed.createComponent(RecoveryPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="recovery-card"]')).not.toBeNull();
      expect(query('[data-testid="recovery-row-ops-session-1"]')).not.toBeNull();
    });
  }

  function row(sessionId: string): HTMLElement | null {
    return query<HTMLElement>(`[data-testid="recovery-row-${sessionId}"]`);
  }

  function button(selector: string): HTMLButtonElement {
    return query<HTMLButtonElement>(`${selector} button`)!;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RecoveryPage,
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

  it('renders the page shell, title and recovery card row states', async () => {
    await mount();
    expect(query('ion-content[data-testid="recovery-page"]')).not.toBeNull();
    expect(query('[data-testid="recovery-title"]')?.textContent?.trim()).toBe(
      appTranslations.menu.harness.recovery
    );
    const instances = fixture.debugElement
      .queryAll((node) => Boolean(node.componentInstance))
      .map((node) => node.componentInstance);
    expect(instances.some((instance) => instance instanceof HarnessRecoveryCardComponent)).toBe(true);
    expect(queryAll('[data-testid="recovery-row-ops-session-1"]').length).toBe(1);
    expect(row('ops-session-1')?.getAttribute('data-status')).toBe('awaiting-decision');
    expect(row('ops-session-2')?.getAttribute('data-status')).toBe('awaiting-decision');
    expect(row('ops-session-3')?.getAttribute('data-status')).toBe('queued');
    expect(row('ops-session-4')?.getAttribute('data-status')).toBe('resuming');
    expect(row('ops-session-5')?.getAttribute('data-status')).toBe('resumed');
    expect(row('ops-session-6')?.getAttribute('data-status')).toBe('failed');
    expect(query('[data-testid="recovery-card"]')?.getAttribute('data-previous-run')).toBe('unsettled');
    expect(query('[data-testid="recovery-card"]')?.getAttribute('data-policy')).toBe('off');
    expect(query('[data-testid="recovery-crash-loop"]')).not.toBeNull();
    expect(query('[data-testid="recovery-earlier-ops-earlier-1"]')).not.toBeNull();
  });

  it('resumes a session with a busy lockout and fails the configured session', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="recovery-resume-ops-session-1"]')!.click();
    detect();
    expect(query('[data-testid="recovery-card"]')?.getAttribute('aria-busy')).toBe('true');
    expect(query<HTMLButtonElement>('[data-testid="recovery-resume-ops-session-2"]')?.disabled).toBe(true);
    await vi.waitFor(() => {
      detect();
      expect(row('ops-session-1')?.getAttribute('data-status')).toBe('resumed');
      expect(query('[data-testid="recovery-status"]')?.textContent).toContain('Ops triage run resumed.');
      expect(query('[data-testid="recovery-card"]')?.getAttribute('aria-busy')).toBe('false');
    });

    query<HTMLButtonElement>('[data-testid="recovery-resume-ops-session-2"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(row('ops-session-2')?.getAttribute('data-status')).toBe('failed');
      expect(row('ops-session-2')?.textContent).toContain('Could not restore the interrupted turn.');
      const alert = query('[data-testid="recovery-error"]');
      expect(alert?.getAttribute('role')).toBe('alert');
      expect(alert?.textContent).toContain('Could not resume Ops digest review.');
    });
  });

  it('dismisses an undecided session and clears a settled row', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="recovery-dismiss-ops-session-1"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(row('ops-session-1')).toBeNull();
      expect(query('[data-testid="recovery-status"]')?.textContent).toContain(
        'Session Ops triage run dismissed.'
      );
    });

    query<HTMLButtonElement>('[data-testid="recovery-clear-ops-session-5"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(row('ops-session-5')).toBeNull();
      expect(query('[data-testid="recovery-status"]')?.textContent).toContain(
        'Session Ops release notes dismissed.'
      );
    });
  });

  it('resume-all reports the partial failure while resuming the healthy session', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="recovery-resume-all"]')!.click();
    detect();
    expect(query('[data-testid="recovery-card"]')?.getAttribute('aria-busy')).toBe('true');
    await vi.waitFor(() => {
      detect();
      expect(row('ops-session-1')?.getAttribute('data-status')).toBe('resumed');
      expect(row('ops-session-2')?.getAttribute('data-status')).toBe('failed');
      expect(query('[data-testid="recovery-error"]')?.textContent).toContain(
        'One session could not be resumed.'
      );
      expect(query('[data-testid="recovery-status"]')?.textContent).toContain(
        'One session could not be resumed.'
      );
      expect(query('[data-testid="recovery-card"]')?.getAttribute('aria-busy')).toBe('false');
    });
  });

  it('dismiss-all drops undecided rows and acknowledge removes an earlier run', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="recovery-dismiss-all"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(row('ops-session-1')).toBeNull();
      expect(row('ops-session-2')).toBeNull();
      expect(row('ops-session-5')).not.toBeNull();
      expect(row('ops-session-6')).not.toBeNull();
      expect(query('[data-testid="recovery-status"]')?.textContent).toContain(
        'Undecided sessions dismissed.'
      );
    });

    query<HTMLButtonElement>('[data-testid="recovery-ack-ops-earlier-1"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="recovery-earlier"]')).toBeNull();
      expect(query('[data-testid="recovery-status"]')?.textContent).toContain(
        'Earlier run ops-earlier-1 acknowledged.'
      );
    });
  });

  it('toggles the error and busy states and resets the demo', async () => {
    await mount();
    button('[data-testid="recovery-toggle-error"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="recovery-error"]')?.textContent).toContain(
        'Could not reach the recovery service.'
      );
    });
    button('[data-testid="recovery-toggle-error"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="recovery-error"]')).toBeNull();
    });

    button('[data-testid="recovery-toggle-busy"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="recovery-card"]')?.getAttribute('aria-busy')).toBe('true');
      expect(query<HTMLButtonElement>('[data-testid="recovery-resume-ops-session-1"]')?.disabled).toBe(true);
    });
    button('[data-testid="recovery-toggle-busy"]').click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="recovery-card"]')?.getAttribute('aria-busy')).toBe('false');
    });

    query<HTMLButtonElement>('[data-testid="recovery-dismiss-ops-session-1"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(row('ops-session-1')).toBeNull();
    });
    button('[data-testid="recovery-reset"]').click();
    await vi.waitFor(() => {
      detect();
      expect(row('ops-session-1')?.getAttribute('data-status')).toBe('awaiting-decision');
      expect(query('[data-testid="recovery-status"]')?.textContent).toContain('Demo reset.');
    });
  });
});
