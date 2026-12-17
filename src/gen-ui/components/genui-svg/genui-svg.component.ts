import { Component, ElementRef, computed, effect, inject, input, model, untracked } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { sanitizeSvg } from '../../sanitize';
import type { IGenuiSvgTheme } from './theme';
import { genuiSvgTheme } from './theme';

/**
 * @description Renders allowlisted SVG markup inline
 * @summary Runs the markup through {@link sanitizeSvg}, whose element and
 * attribute allowlist is the security boundary, and then bypasses Angular's
 * HTML sanitizer so SVG presentation elements survive. Rejected markup renders
 * a localized image-unavailable fallback.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiSvgTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. The stylesheet compiles the
 * `_genui-palette.scss` dark mixin, so the published package carries the dark
 * `--decaf-*` vocabulary with no extra consumer `styles` entry.
 * @class GenuiSvgComponent
 * @example
 * ```html
 * <ngx-decaf-genui-svg [code]="node.code" [title]="node.title ?? null" [height]="node.height ?? null" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-svg',
  templateUrl: './genui-svg.component.html',
  styleUrl: './genui-svg.component.scss',
  standalone: true,
})
export class GenuiSvgComponent implements IDecafComponent {
  /** Theme slots (published class hooks) of the inline SVG renderer. */
  protected readonly theme: IGenuiSvgTheme = genuiSvgTheme;
  private readonly sanitizer = inject(DomSanitizer);
  private readonly i18n = inject(GenuiI18nService);
  private readonly mediaService = inject(NgxMediaService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** @description Raw SVG markup to sanitize and render. */
  readonly code = input<string>('');
  /** @description Optional accessible/figure title. */
  readonly title = input<string | null>(null);
  /** @description Optional maximum render height in pixels. */
  readonly height = input<number | null>(null);
  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-svg-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** @description Localized fallback shown when sanitization fails. */
  readonly fallback = this.i18n.t('image.failed');

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  // The allowlist sanitizer is the security boundary; Angular's bypass is used
  // only after that pass so SVG presentation attributes survive.
  /** @description Sanitized SVG ready to render, or `null`. */
  readonly html = computed<SafeHtml | null>(() => {
    const cleaned = sanitizeSvg(this.code());
    if (cleaned === '') return null;
    return this.sanitizer.bypassSecurityTrustHtml(cleaned);
  });

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
}
