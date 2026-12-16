/**
 * @module app/pages/harness/command-palette/command-palette.page.spec
 * @description `/harness/command-palette` page contract.
 * @summary Renders the page through TestBed and proves the page shell, the hosted command palette,
 * the shortcut trigger, fuzzy filtering, keyboard navigation, `commandSelected` and `dismissed`.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessCommandPaletteComponent } from '../../../../harness-ui/command-palette/harness-command-palette.component';
import { I18nParser } from '../../../../lib/i18n/Loader';
import { CommandPalettePage } from './command-palette.page';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('CommandPalettePage — Page contract', () => {
  let fixture: ComponentFixture<CommandPalettePage>;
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
    fixture = TestBed.createComponent(CommandPalettePage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
  }

  function dialog(): HTMLElement | null {
    return query<HTMLElement>('[data-testid="command-palette"]');
  }

  function input(): HTMLInputElement | null {
    return query<HTMLInputElement>('[data-testid="command-palette-input"]');
  }

  function openFromShortcut(): void {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    detect();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CommandPalettePage,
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

  it('renders the page shell, title and hosted command palette', async () => {
    await mount();
    expect(query('ion-content[data-testid="command-palette-page"]')).not.toBeNull();
    expect(query('[data-testid="command-palette-title"]')?.textContent?.trim()).toBe(
      appTranslations.menu.harness.commandPalette
    );
    const instances = fixture.debugElement
      .queryAll((node) => Boolean(node.componentInstance))
      .map((node) => node.componentInstance);
    expect(instances.some((instance) => instance instanceof HarnessCommandPaletteComponent)).toBe(true);
    expect(dialog()).toBeNull();
  });

  it('opens the overlay from the trigger button and dismisses it with Escape', async () => {
    await mount();
    query<HTMLButtonElement>('[data-testid="command-palette-open"] button')!.click();
    await vi.waitFor(() => {
      detect();
      expect(dialog()).not.toBeNull();
      expect(dialog()?.getAttribute('role')).toBe('dialog');
    });

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await vi.waitFor(() => {
      detect();
      expect(dialog()).toBeNull();
      expect(query('[data-testid="command-palette-status"]')?.textContent).toContain(
        'Command palette dismissed.'
      );
    });
  });

  it('opens from the Ctrl/Cmd+K shortcut and fuzzy-filters the options', async () => {
    await mount();
    openFromShortcut();
    await vi.waitFor(() => {
      detect();
      expect(input()).not.toBeNull();
    });
    expect(host.querySelectorAll('[data-testid="command-palette-option"]')).toHaveLength(5);

    const search = input()!;
    search.value = 'chat';
    search.dispatchEvent(new Event('input'));
    await vi.waitFor(() => {
      detect();
      const options = host.querySelectorAll('[data-testid="command-palette-option"]');
      expect(options).toHaveLength(1);
      expect(options[0].querySelector('[data-testid="command-palette-option-label"]')?.textContent?.trim()).toBe(
        'New Ops session'
      );
    });

    search.value = 'nothing-matches';
    search.dispatchEvent(new Event('input'));
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="command-palette-empty"]')?.textContent?.trim()).toBe('No matching commands');
    });

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await vi.waitFor(() => {
      detect();
      expect(dialog()).toBeNull();
    });
  });

  it('navigates with the arrow keys and emits commandSelected on Enter', async () => {
    await mount();
    openFromShortcut();
    await vi.waitFor(() => {
      detect();
      expect(input()).not.toBeNull();
    });
    const search = input()!;
    search.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await vi.waitFor(() => {
      detect();
      const options = host.querySelectorAll('[data-testid="command-palette-option"]');
      expect(options[1].getAttribute('aria-selected')).toBe('true');
    });
    search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await vi.waitFor(() => {
      detect();
      expect(dialog()).toBeNull();
      expect(query('[data-testid="command-palette-selected"]')?.textContent).toContain('harness.board');
      expect(query('[data-testid="command-palette-status"]')?.textContent).toContain(
        'Selected command: Open board'
      );
    });
  });
});
