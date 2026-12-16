/**
 * @module app/pages/harness/dsw-workspace/dsw-workspace.page.spec
 * @description `/harness/dsw-workspace` page contract.
 * @summary Renders the page through TestBed and proves the composed agent workspace shell: page
 * shell and four hosted DSW components, sidebar collapse/plugins, session header status/menu,
 * composer draft/running/permissions/notice/slots, and the settings drawer open/close/Escape,
 * renderer-backed model and empty states.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RenderingEngine } from '@decaf-ts/ui-decorators';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { I18nParser } from '../../../../lib/i18n/Loader';
import { DcfDswComposerShellComponent } from '../../../../agent/components/dsw-composer-shell/dsw-composer-shell.component';
import { DcfDswSessionHeaderComponent } from '../../../../agent/components/dsw-session-header/dsw-session-header.component';
import { DcfDswSettingsDrawerComponent } from '../../../../agent/components/dsw-settings-drawer/dsw-settings-drawer.component';
import { DcfDswSidebarComponent } from '../../../../agent/components/dsw-sidebar/dsw-sidebar.component';
import { DcfCrudFormComponent } from '../../../../lib/components/crud-form/crud-form.component';
import { NgxRenderingEngine } from '../../../../lib/engine/NgxRenderingEngine';
import { DswWorkspacePage } from './dsw-workspace.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('DswWorkspacePage — Page contract', () => {
  let fixture: ComponentFixture<DswWorkspacePage>;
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
    fixture = TestBed.createComponent(DswWorkspacePage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('ngx-decaf-dsw-sidebar')).not.toBeNull();
      expect(query('ngx-decaf-dsw-session-header')).not.toBeNull();
      expect(query('ngx-decaf-dsw-composer-shell')).not.toBeNull();
      expect(query('ngx-decaf-dsw-settings-drawer')).not.toBeNull();
    });
  }

  beforeEach(async () => {
    try {
      RenderingEngine.register(new NgxRenderingEngine());
    } catch {
      /* already registered */
    }
    await TestBed.configureTestingModule({
      imports: [
        DswWorkspacePage,
        DcfCrudFormComponent,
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
    fixture?.destroy();
    TestBed.resetTestingModule();
  });

  it('renders the page shell, title and hosts the four DSW components', async () => {
    await mount();
    expect(query('ion-content[data-testid="dsw-workspace-page"]')).not.toBeNull();
    expect(query('[data-testid="dsw-workspace-title"]')?.textContent?.trim()).toBe(
      appTranslations.menu.harness.dswWorkspace
    );
    const instances = fixture.debugElement
      .queryAll((node) => Boolean(node.componentInstance))
      .map((node) => node.componentInstance);
    expect(instances.some((instance) => instance instanceof DcfDswSidebarComponent)).toBe(true);
    expect(instances.some((instance) => instance instanceof DcfDswSessionHeaderComponent)).toBe(true);
    expect(instances.some((instance) => instance instanceof DcfDswComposerShellComponent)).toBe(true);
    expect(instances.some((instance) => instance instanceof DcfDswSettingsDrawerComponent)).toBe(true);
  });

  it('collapses and expands the sidebar and reports plugins and new sessions', async () => {
    await mount();
    expect(query('.dcf-dsw-sidebar__brand-slot')?.textContent).toContain('◆');
    expect(query('.dcf-dsw-sidebar__region')?.textContent).toContain('Release notes session');
    expect(query('.dcf-dsw-sidebar__region')?.textContent).toContain('Incident triage');
    expect(query('.dcf-dsw-sidebar__footer')?.textContent).toContain('v1.4.0');
    const nav = query('.dcf-dsw-sidebar');
    expect(nav?.classList.contains('dcf-dsw-sidebar--collapsed')).toBe(false);
    const toggle = query<HTMLButtonElement>('.dcf-dsw-sidebar__toggle')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    toggle.click();
    await vi.waitFor(() => {
      detect();
      expect(query('.dcf-dsw-sidebar')?.classList.contains('dcf-dsw-sidebar--collapsed')).toBe(true);
      expect(query('.dcf-dsw-sidebar__toggle')?.getAttribute('aria-expanded')).toBe('false');
    });
    query<HTMLButtonElement>('.dcf-dsw-sidebar__toggle')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('.dcf-dsw-sidebar')?.classList.contains('dcf-dsw-sidebar--collapsed')).toBe(false);
    });

    const pluginButtons = queryAll<HTMLButtonElement>('.dcf-dsw-sidebar__plugin-button');
    expect(pluginButtons).toHaveLength(3);
    expect(pluginButtons.map((button) => button.getAttribute('aria-label'))).toEqual([
      'Graph: Active',
      'Files: Inactive',
      'Search: Error',
    ]);
    pluginButtons[2].click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="dsw-event"]')?.textContent).toContain('Plugin Search selected.');
    });

    query<HTMLButtonElement>('.dcf-dsw-sidebar__new-session')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="dsw-event"]')?.textContent).toContain('New session started.');
    });
  });

  it('renders the session header status and opens the status menu', async () => {
    await mount();
    const header = query('.dcf-dsw-session-header');
    expect(header?.textContent).toContain('Release readiness');
    expect(query('.dcf-dsw-session-header__status-label')?.textContent?.trim()).toBe('Idle');
    expect(query('[data-testid="dsw-status-menu"]')).toBeNull();

    query<HTMLButtonElement>('.dcf-dsw-session-header__menu')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="dsw-status-menu"]')).not.toBeNull();
      expect(query('[data-testid="dsw-status-idle"]')).not.toBeNull();
      expect(query('[data-testid="dsw-status-running"]')).not.toBeNull();
      expect(query('[data-testid="dsw-status-done"]')).not.toBeNull();
      expect(query('[data-testid="dsw-status-error"]')).not.toBeNull();
    });

    query<HTMLButtonElement>('[data-testid="dsw-status-running"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('.dcf-dsw-session-header__status-label')?.textContent?.trim()).toBe('Running');
      expect(query('[data-testid="dsw-status-menu"]')).toBeNull();
    });

    query<HTMLButtonElement>('.dcf-dsw-session-header__menu')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="dsw-status-error"]')).not.toBeNull();
    });
    query<HTMLButtonElement>('[data-testid="dsw-status-error"]')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('.dcf-dsw-session-header__status-label')?.textContent?.trim()).toBe('Error');
    });
  });

  it('keeps the composer draft, running state, permissions and notice with every slot', async () => {
    await mount();
    const textarea = query<HTMLTextAreaElement>('ngx-decaf-dsw-composer-shell textarea')!;
    expect(textarea.value).toBe('Draft a release note for the new sidebar.');
    expect(query('.dcf-dsw-composer-shell__notice')?.textContent).toContain(
      'Workspace memory is read-only in this session.'
    );
    expect(query('.dcf-dsw-composer-shell__tools-slot [data-testid="dsw-composer-tools"]')?.textContent).toContain(
      'Attach'
    );
    expect(query('.dcf-dsw-composer-shell__dock [data-testid="dsw-composer-dock"]')?.textContent).toContain(
      'Session dock · workspace acme/release-1.4'
    );
    expect(query('.dcf-dsw-composer-shell__accessory [data-testid="dsw-composer-accessory"]')?.textContent).toContain(
      'Model · GPT-5'
    );
    expect(query('.dcf-dsw-composer-shell__footer [data-testid="dsw-composer-footer"]')?.textContent).toContain(
      'Enter to send · Shift+Enter for a new line'
    );

    textarea.value = 'Ship the release notes.';
    textarea.dispatchEvent(new Event('input'));
    await vi.waitFor(() => {
      detect();
      expect(query<HTMLTextAreaElement>('ngx-decaf-dsw-composer-shell textarea')?.value).toBe(
        'Ship the release notes.'
      );
    });

    const permissions = query<HTMLButtonElement>('.dcf-dsw-composer-shell__permissions')!;
    expect(permissions.getAttribute('aria-pressed')).toBe('false');
    permissions.click();
    await vi.waitFor(() => {
      detect();
      expect(query('.dcf-dsw-composer-shell__permissions')?.getAttribute('aria-pressed')).toBe('true');
    });

    const form = query<HTMLFormElement>('ngx-decaf-dsw-composer-shell form')!;
    expect(form.getAttribute('aria-busy')).toBe('false');
    const sendButton = query<HTMLButtonElement>('ngx-decaf-dsw-composer-shell [data-action="send"]')!;
    expect(sendButton).not.toBeNull();
    sendButton.click();
    await vi.waitFor(() => {
      detect();
      const runningForm = query<HTMLFormElement>('ngx-decaf-dsw-composer-shell form');
      expect(runningForm?.getAttribute('aria-busy')).toBe('true');
      expect(query('ngx-decaf-dsw-composer-shell [data-action="stop"]')).not.toBeNull();
    });

    query<HTMLButtonElement>('ngx-decaf-dsw-composer-shell [data-action="stop"]')!.click();
    await vi.waitFor(() => {
      detect();
      const idleForm = query<HTMLFormElement>('ngx-decaf-dsw-composer-shell form');
      expect(idleForm?.getAttribute('aria-busy')).toBe('false');
      expect(query('ngx-decaf-dsw-composer-shell [data-action="send"]')).not.toBeNull();
    });
  });

  it('opens the settings drawer with a renderer-backed model and closes it', async () => {
    await mount();
    expect(query('.dcf-dsw-settings-drawer')).toBeNull();

    query<HTMLButtonElement>('[data-testid="dsw-open-settings"] button')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('.dcf-dsw-settings-drawer')).not.toBeNull();
      expect(query('.dcf-dsw-settings-drawer__card ngx-decaf-renderer')).not.toBeNull();
    });
    await vi.waitFor(() => {
      detect();
      expect(query('.dcf-dsw-settings-drawer__card ngx-decaf-crud-form')).not.toBeNull();
    });
    expect(query('.dcf-dsw-settings-drawer__title')?.textContent?.trim()).toBe('Workspace settings');

    query<HTMLButtonElement>('.dcf-dsw-settings-drawer__close')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('.dcf-dsw-settings-drawer')).toBeNull();
    });

    query<HTMLButtonElement>('[data-testid="dsw-open-settings"] button')!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('.dcf-dsw-settings-drawer')).not.toBeNull();
    });
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await vi.waitFor(() => {
      detect();
      expect(query('.dcf-dsw-settings-drawer')).toBeNull();
    });
  });

  it('renders the settings drawer empty state', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="dsw-open-empty-settings"] button')!.click();
    await vi.waitFor(() => {
      detect();
      const empty = query('.dcf-dsw-settings-drawer__empty');
      expect(empty).not.toBeNull();
      expect(empty?.textContent?.trim()).toBe('No settings available');
      expect(query('.dcf-dsw-settings-drawer__card')).toBeNull();
    });
  });
});
