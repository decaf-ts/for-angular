/**
 * @module app/pages/harness/workspace-session/workspace-session.page.spec
 * @description `/harness/workspace-session` page contract.
 * @summary Renders the page through TestBed with the deterministic demo API and proves the page
 * shell, the hosted workspace session page, session activities (messages, tools, diff, checks),
 * the mini run graph, changed files, cost usage and session switching through the fake API.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessWorkspaceSessionPage } from '../../../../harness-ui/workspaces/harness-workspace-session.page';
import { I18nParser } from '../../../../lib/i18n/Loader';
import { WorkspaceSessionPage } from './workspace-session.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('WorkspaceSessionPage — Page contract', () => {
  let fixture: ComponentFixture<WorkspaceSessionPage>;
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
    fixture = TestBed.createComponent(WorkspaceSessionPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="workspace-session-session-ops-1"]')).not.toBeNull();
      expect(query('[data-testid="workspace-session-msg-user"]')).not.toBeNull();
      expect(query('[data-testid="workspace-session-tool-apply_patch"]')).not.toBeNull();
    });
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WorkspaceSessionPage,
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

  it('renders the page shell, title, workspace header and sessions', async () => {
    await mount();
    expect(query('ion-content[data-testid="workspace-session-page"]')).not.toBeNull();
    expect(query('[data-testid="workspace-session-title"]')?.textContent?.trim()).toBe(
      appTranslations.menu.harness.workspaceSession
    );
    const instances = fixture.debugElement
      .queryAll((node) => Boolean(node.componentInstance))
      .map((node) => node.componentInstance);
    expect(instances.some((instance) => instance instanceof HarnessWorkspaceSessionPage)).toBe(true);
    expect(query('.harness-workspace-session__title')?.textContent).toContain('Ops Hub');
    expect(query('.harness-workspace-session__chip')?.textContent).toContain('Operations Hub');
    expect(query('[data-testid="workspace-session-session-ops-1"]')?.getAttribute('aria-current')).toBe('true');
    expect(query('[data-testid="workspace-session-session-ops-2"]')).not.toBeNull();
  });

  it('renders session activities with tool calls, diff and checks from the fake API', async () => {
    await mount();
    expect(query('[data-testid="workspace-session-msg-assistant"]')?.textContent).toContain(
      'I will patch src/app.ts and run the test suite.'
    );
    const patchTool = query('[data-testid="workspace-session-tool-apply_patch"]');
    expect(patchTool?.querySelector('.harness-workspace-session__pill.is-done')).not.toBeNull();
    const diff = query('[data-testid="workspace-session-diff"]');
    expect(diff?.textContent).toContain('const fresh = 1;');
    expect(diff?.textContent).toContain('const stale = 0;');
    const testTool = query('[data-testid="workspace-session-tool-npm test"]');
    expect(testTool?.textContent).toContain('all green');
    expect(testTool?.querySelector('.harness-workspace-session__pill.is-done')).not.toBeNull();
    expect(query('.harness-workspace-session__reasoning')?.textContent).toContain(
      'Inspect the page before patching it.'
    );
  });

  it('switches sessions and renders the failing check and pending state', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="workspace-session-session-ops-2"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="workspace-session-session-ops-2"]')?.getAttribute('aria-current')).toBe('true');
      expect(query('[data-testid="workspace-session-tool-npm run lint"]')).not.toBeNull();
    });
    const lintTool = query('[data-testid="workspace-session-tool-npm run lint"]');
    expect(lintTool?.classList.contains('is-error')).toBe(true);
    expect(lintTool?.textContent).toContain('one lint error');
    expect(query('.harness-workspace-session__pending')?.getAttribute('role')).toBe('status');
  });

  it('renders the mini run graph in the graph tab', async () => {
    await mount();
    await vi.waitFor(() => {
      detect();
      expect(query('ngx-decaf-run-graph-mini')).not.toBeNull();
      expect(query('[data-testid="run-graph-mini-svg"]')).not.toBeNull();
    });
    const titles = queryAll<SVGTitleElement>('[data-testid="run-graph-mini-svg"] title').map(
      (node) => node.textContent ?? ''
    );
    expect(titles).toHaveLength(4);
    expect(titles.some((title) => title.includes('Classify inbound tickets'))).toBe(true);
    expect(query('[data-testid="workspace-session-tab-graph"]')?.classList.contains('is-active')).toBe(true);
  });

  it('shows changed files and checks from the session tools', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="workspace-session-tab-files"]')!.click();
    await vi.waitFor(() => {
      detect();
      const changed = query('[data-testid="workspace-session-changed"]');
      expect(changed?.textContent).toContain('src/app.ts');
      expect(changed?.textContent).toContain('+1');
      expect(changed?.textContent).toContain('-1');
    });

    query<HTMLButtonElement>('[data-testid="workspace-session-tab-checks"]')!.click();
    await vi.waitFor(() => {
      detect();
      const check = query('[data-testid="workspace-session-check"]');
      expect(check?.textContent?.trim()).toBe('npm test');
      expect(check?.classList.contains('is-done')).toBe(true);
    });
  });

  it('renders the session cost and token bars in the usage tab', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="workspace-session-tab-usage"]')!.click();
    await vi.waitFor(() => {
      detect();
      const cost = query('[data-testid="workspace-session-cost"]');
      expect(cost?.textContent).toContain('2.43');
      expect(cost?.textContent).toContain('2 · USD');
    });
    const values = queryAll<HTMLElement>('.harness-workspace-session__bar-value').map((node) =>
      node.textContent?.trim()
    );
    expect(values).toEqual(['9400', '2200', '600']);
  });
});
