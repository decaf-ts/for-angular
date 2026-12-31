/**
 * @module lib/components/dialog-section/dialog-section.component
 * @description Content block of the shared dialog. See the class JSDoc below.
 * @summary Exposes {@link DcfDialogSectionComponent}, a wrapping content block that scrolls only
 * vertically inside `ngx-decaf-dialog`'s body.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import { Dynamic } from '../../engine/decorators';
import { NgxMediaService } from '../../services/media/media.service';
import { AngularEngineKeys } from '../../shared/constants';
import { generateRandomValue, mergeTheme } from '../../shared/helpers';
import type { IDecafComponent } from '../../shared/interfaces';
import type { IDialogSectionTheme } from './theme';
import { dialogSectionTheme } from './theme';

/**
 * @description Content block of the shared dialog (`ngx-decaf-dialog-section`).
 * @summary Wraps long lines (paths, identifiers) and scrolls only vertically, so its content never
 * widens the dialog. The caller limits its height, when needed, through {@link className}. Classes
 * come from {@link dialogSectionTheme} through the merged {@link resolvedTheme}; the host palette
 * follows {@link NgxMediaService}.
 * @class DcfDialogSectionComponent
 * @category Components
 * @example
 * ```html
 * <ngx-decaf-dialog-section className="max-h-60">...</ngx-decaf-dialog-section>
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-dialog-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  templateUrl: './dialog-section.component.html',
  styleUrl: './dialog-section.component.scss',
})
export class DcfDialogSectionComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IDialogSectionTheme>>();
  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IDialogSectionTheme>(() =>
    mergeTheme<IDialogSectionTheme>(dialogSectionTheme, this.theme())
  );
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** @description Extra classes for the content block. */
  readonly className = input('');
  /** @description Unique component instance id. */
  readonly uid = input(`dcf-dialog-section-${generateRandomValue()}`);
  /** @description Application locale. */
  readonly locale = model('');
  /** @description Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** @description Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
}
