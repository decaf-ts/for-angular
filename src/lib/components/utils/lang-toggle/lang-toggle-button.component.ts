/**
 * @module lib/components/utils/lang-toggle/lang-toggle-button.component
 * @description Dedicated language toggle component.
 * @summary Employs `DcfButtonComponent`, `DcfDropdownComponent` and `DcfDropdownItemComponent`
 * to switch the active application language at runtime. Two display modes: `icon` (icon-only
 * button, like the theme toggle) and `full` (button showing the active language label). The
 * choice persists to local storage so the selection survives reloads.
 */

import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Dynamic } from '../../../engine/decorators';
import { DCF_LANG_STORAGE_KEY } from '../../../shared/constants';
import { NgxStorage } from '../../../storage/NgxStorage';
import type { IDecafComponent } from '../../../shared/interfaces';
import { ElementColor, ElementFill, ElementShape } from '../../../shared/types';
import { DcfButtonComponent } from '../../button/button.component';
import type { ButtonSize } from '../../button/theme';
import { DcfDropdownComponent } from '../../dropdown/dropdown.component';
import { DcfDropdownItemComponent } from '../../dropdown/item/dropdown-item.component';
import { DcfIconComponent } from '../../icon/icon.component';
import { mergeTheme } from '../../../shared/helpers';
import type { ILangToggleTheme } from './theme';
import { langToggleTheme } from './theme';

/**
 * @description A selectable language entry of the toggle dropdown.
 * @property {string} code - Language code passed to `TranslateService.use` (e.g. `en`, `pt`).
 * @property {string} label - Endonym displayed in the dropdown and the `full` mode button.
 */
export interface LangToggleOption {
  code: string;
  label: string;
}

/**
 * @description Reusable language toggle component.
 * @summary Renders an icon-only button (`mode="icon"`, the default) or a label button
 * (`mode="full"`) that opens a dropdown listing the available languages. Selecting an entry
 * calls `TranslateService.use`, which reactively updates every translated string, and
 * persists the choice under {@link DCF_LANG_STORAGE_KEY}.
 * @class DcfLangToggleButtonComponent
 * @example
 * ```html
 * <ngx-decaf-lang-toggle-button [borders]="true" />
 * <ngx-decaf-lang-toggle-button mode="full" [languages]="langs" />
 * ```
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-lang-toggle-button',
  standalone: true,
  imports: [DcfButtonComponent, DcfDropdownComponent, DcfDropdownItemComponent, DcfIconComponent, TranslatePipe],
  templateUrl: './lang-toggle-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfLangToggleButtonComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<ILangToggleTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<ILangToggleTheme>(() => mergeTheme<ILangToggleTheme>(langToggleTheme, this.theme()));

  private readonly translateService = inject(TranslateService);

  /**
   * @description Display mode: `icon` renders an icon-only button, `full` renders the active language label.
   */
  mode = input<'icon' | 'full'>('icon');

  /**
   * @description Languages offered in the dropdown.
   * @summary Defaults to English and Portuguese; codes must have a loaded translation catalog.
   */
  languages = input<LangToggleOption[]>([
    { code: 'en', label: 'English' },
    { code: 'pt', label: 'Português' },
  ]);

  /**
   * @description Whether to apply a border to the toggle button (`icon` mode only).
   */
  borders = input<boolean>(false);

  /**
   * @description Button fill; when unset, defaults to `outline` with a border and `clear` without one.
   */
  fill = input<ElementFill | undefined>();

  /**
   * @description Size preset for the button.
   */
  size = input<ButtonSize>('default');

  /**
   * @description Custom CSS classes to append.
   */
  className = input<string>('');

  /**
   * @description Button shape preset (default 'round' for the icon-only toggle).
   */
  shape = input<ElementShape>('round');

  /**
   * @description Whether the dropdown is currently open.
   */
  protected readonly isOpen = signal(false);
  private storageWrite: Promise<void> = Promise.resolve();

  /**
   * @description Active language code, seeded from the translation service.
   */
  protected readonly currentLang = signal<string>(this.translateService.currentLang ?? 'en');

  /**
   * @description Label of the active language, shown in `full` mode.
   * @return {string} The matching option label, or the code when no option matches.
   */
  protected currentLabel(): string {
    return this.languages().find((l) => l.code === this.currentLang())?.label ?? this.currentLang();
  }

  /**
   * @description Resolves the button fill: the `fill` input when set, otherwise `outline` when
   * bordered and `clear` without a border.
   * @return {ElementFill} The fill applied to the button.
   */
  protected resolvedFill(): ElementFill {
    return this.fill() ?? (this.borders() ? 'outline' : 'clear');
  }

  /**
   * @description Resolves button color tones for the toggle.
   * @return {ElementColor} Always `dark`, so the control reads as a dark control on the light menu.
   */
  protected color(): ElementColor {
    // dark tones in both themes: the toggle must read as a dark control on the light menu
    return 'dark';
  }

  /**
   * @description Computes additional classes for the toggle button wrapper.
   * @return {string} Base classes, border classes when bordered, and the caller's `className`.
   */
  get elementClass(): string {
    const borderClass = this.borders() ? this.resolvedTheme().border : '';
    const base = this.mode() === 'full' ? this.resolvedTheme().full : this.resolvedTheme().icon;
    return `${base} ${borderClass} ${this.className()}`.trim();
  }

  /**
   * @description Opens or closes the language dropdown.
   */
  toggleDropdown(): void {
    this.isOpen.update((open) => !open);
  }

  /**
   * @description Closes the dropdown without changing the language.
   */
  closeDropdown(): void {
    this.isOpen.set(false);
  }

  /**
   * @description Activates the given language and closes the dropdown.
   * @summary Delegates to `TranslateService.use` — every translated string re-renders
   * reactively — and persists the choice to local storage.
   * @param {string} code - Language code to activate.
   * @return {Promise<void>} Resolves when the queued preference write finishes.
   */
  async selectLanguage(code: string): Promise<void> {
    if (code === this.currentLang()) {
      this.closeDropdown();
      return;
    }
    this.translateService.use(code);
    this.currentLang.set(code);
    this.storageWrite = this.storageWrite.then(async () => {
      await NgxStorage.set(DCF_LANG_STORAGE_KEY, code);
    });
    this.closeDropdown();
    await this.storageWrite;
  }
}
