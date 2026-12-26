/**
 * @module lib/components/utils/logo/logo.component
 * @description Standalone brand/logo block component.
 * @summary Renders the brand block used in the lateral menu header (`menuHeader` slot) and
 * potentially the app header, following the app-sidebar reference structure: the icon logo
 * and the full logo share the same stage, one over the other, and are exclusive in every
 * settled state. While the menu is collapsed only the square icon is visible; when the menu
 * expands — or while the collapsed rail is hover/focus expanded — the icon fades out while
 * the full logo (light/dark source swap) and the optional title/subtitle text fade in and are
 * revealed left to right (clip-path), in step with the menu width. Hidden layers leave the
 * accessibility tree through `visibility`.
 */
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  input,
  untracked,
  computed,
} from '@angular/core';
import { Dynamic } from '../../../engine/decorators';
import { NgxMediaService } from '../../../services/media/media.service';
import { AngularEngineKeys, DECAF_ENVIRONMENT } from '../../../shared/constants';
import type { IDecafComponent } from '../../../shared/interfaces';
import { logoTheme } from './theme';
import type { ILogoTheme, LogoDimension } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Keeps a value read from the environment only when it is a non-empty string.
 * @summary `LoggedEnvironment.accumulate` answers a missing key with a proxy that composes ENV
 * key names (`LOGO__SRC`), not with `undefined`, so `??` alone never falls through.
 * @param {unknown} value - Value read from the environment.
 * @return {string | undefined} The string, or `undefined` for anything else.
 */
function environmentPath(value: unknown): string | undefined {
  return typeof value === 'string' && value ? value : undefined;
}

/**
 * @description Standalone brand/logo block component.
 * @summary Crossfades between the square icon logo (collapsed rail) and the full logo with
 * text block (expanded menu, or collapsed rail under group hover/focus), following the
 * app-sidebar reference where the two logos are exclusive in every settled state. Optional
 * dimensions override the current size fallbacks, and `alt` can name the images independently
 * from the visible title. Each image path resolves on its own: input, then the `logo` of the
 * application environment ({@link DECAF_ENVIRONMENT}), then the built-in Decaf asset.
 * @class DcfLogoComponent
 * @category Decorators
 * @example
 * ```html
 * <ngx-decaf-logo
 *   [collapsed]="collapsed()"
 *   title="Decaf App"
 *   subtitle="v1.0.0"
 *   [logoWidth]="150"
 *   [logoHeight]="69"
 *   alt="Decaf company logo"
 * />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-logo',
  standalone: true,
  imports: [],
  templateUrl: './logo.component.html',
  styleUrl: './logo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfLogoComponent implements IDecafComponent {
  /**
   * @description Class slots used by the logo template.
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ILogoTheme>>}
   */
  readonly theme = input<Partial<ILogoTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ILogoTheme>}
   */
  protected readonly resolvedTheme = computed<ILogoTheme>(() => mergeTheme<ILogoTheme>(logoTheme, this.theme()));

  /** Host element that receives the active dark-palette class. */
  private readonly elementRef = inject(ElementRef);

  /** Media service that owns the active color-scheme signal. */
  private readonly mediaService = inject(NgxMediaService);

  /** Brand assets of the application environment; absent without `provideDecafEnvironment`. */
  private readonly environmentLogo = inject(DECAF_ENVIRONMENT, { optional: true })?.logo;

  /**
   * @description Whether the host menu is collapsed.
   * @summary Shows the square icon logo while true (with group-hover/group-focus-within
   * reveal classes) and the full logo plus text block while false, crossfading between them.
   */
  collapsed = input<boolean>(false);

  /**
   * @description Brand title rendered in the text block.
   * @summary Also used as the fallback `alt` text of the logo images.
   */
  title = input<string>('');

  /**
   * @description Optional image alternative text, independent of the visible title.
   * @summary When omitted, the title is used; when both are empty, uses `Logo`.
   */
  alt = input<string | undefined>(undefined);

  /**
   * @description Optional muted subtitle rendered under the title.
   */
  subtitle = input<string>('');

  /**
   * @description Source of the square icon logo shown while the menu is collapsed.
   * @summary When undefined, {@link resolvedIconSrc} takes the environment or built-in path.
   */
  iconSrc = input<string | undefined>(undefined);

  /**
   * @description Source of the full logo image shown in light color schemes.
   * @summary When undefined, {@link resolvedLogoSrc} takes the environment or built-in path.
   */
  logoSrc = input<string | undefined>(undefined);

  /**
   * @description Source of the full logo image shown in dark color schemes.
   * @summary When undefined, {@link resolvedLogoSrcDark} takes the environment or built-in path.
   */
  logoSrcDark = input<string | undefined>(undefined);

  /**
   * @description Icon path in force: input, `logo.icon` of the environment, built-in asset.
   * @type {Signal<string>}
   */
  protected readonly resolvedIconSrc = computed<string>(
    () => this.iconSrc() ?? environmentPath(this.environmentLogo?.icon) ?? 'assets/images/decaf-logo-icon.svg'
  );

  /**
   * @description Light logo path in force: input, `logo.src` of the environment, built-in asset.
   * @type {Signal<string>}
   */
  protected readonly resolvedLogoSrc = computed<string>(
    () => this.logoSrc() ?? environmentPath(this.environmentLogo?.src) ?? 'assets/images/decaf-logo.svg'
  );

  /**
   * @description Dark logo path in force: input, `logo.srcDark` then `logo.src` of the
   * environment, built-in asset.
   * @summary The `logo.src` step keeps the Decaf brand out of a product that configured only
   * its light logo.
   * @type {Signal<string>}
   */
  protected readonly resolvedLogoSrcDark = computed<string>(
    () =>
      this.logoSrcDark() ??
      environmentPath(this.environmentLogo?.srcDark) ??
      environmentPath(this.environmentLogo?.src) ??
      'assets/images/decaf-logo-white.svg'
  );

  /**
   * @description Optional width for both full-logo images.
   * @summary Accepts a CSS length or a number interpreted as pixels; the current `w-[calc(var(--dcf-control-height)*7/3)]`
   * fallback stays in effect when omitted.
   */
  logoWidth = input<LogoDimension | undefined>(undefined);

  /**
   * @description Optional height for both full-logo images.
   * @summary Accepts a CSS length or a number interpreted as pixels; the current `h-[calc(var(--dcf-control-height)*2/3)]`
   * fallback stays in effect when omitted.
   */
  logoHeight = input<LogoDimension | undefined>(undefined);

  /**
   * @description Optional square width and height for the collapsed icon.
   * @summary Accepts a CSS length or a number interpreted as pixels; the current `size-[calc(var(--dcf-control-height)*2/3)]`
   * fallback stays in effect when omitted.
   */
  iconSize = input<LogoDimension | undefined>(undefined);

  /**
   * @description Additional CSS classes to append.
   */
  className = input<string>('');

  constructor() {
    effect(() => {
      const isDark = this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Computes additional classes for the root wrapper.
   * @return {string} Base layout classes plus the caller's `className`.
   */
  get elementClass(): string {
    return `${this.resolvedTheme().root} ${this.className()}`.trim();
  }

  /**
   * @description Resolves a dimension input into a CSS length.
   * @param {LogoDimension | undefined} dimension - CSS length or pixel number.
   * @return {string | null} CSS length, or null to keep the utility-class fallback.
   */
  resolveDimension(dimension: LogoDimension | undefined): string | null {
    if (dimension === undefined) return null;
    return typeof dimension === 'number' ? `${dimension}px` : dimension;
  }

  /**
   * @description Resolves the collapsed stage width as a CSS custom property value.
   * @return {string} Caller-provided icon size, or the icon utility fallback (2/3 of `--dcf-control-height`).
   */
  resolveIconWidth(): string {
    return this.resolveDimension(this.iconSize()) ?? 'calc(var(--dcf-control-height) * 2 / 3)';
  }

  /**
   * @description Resolves the expanded stage width as a CSS custom property value.
   * @return {string} Caller-provided logo width, or the logo utility fallback (7/3 of `--dcf-control-height`).
   */
  resolveLogoWidth(): string {
    return this.resolveDimension(this.logoWidth()) ?? 'calc(var(--dcf-control-height) * 7 / 3)';
  }

  /**
   * @description Resolves full-logo image classes for fallback or caller-sized images.
   * @param {boolean} dark - Whether the class should target the dark-scheme image.
   * @return {string} Image classes preserving the current fallback or requested dimensions.
   */
  resolveLogoClass(dark: boolean): string {
    const hasCustomSize = this.logoWidth() !== undefined || this.logoHeight() !== undefined;
    if (dark) return hasCustomSize ? this.resolvedTheme().logoDarkSized : this.resolvedTheme().logoDark;
    return hasCustomSize ? this.resolvedTheme().logoLightSized : this.resolvedTheme().logoLight;
  }

  /**
   * @description Resolves image alternative text without coupling it to the visible title.
   * @return {string} Explicit alt, title fallback, or the default `Logo` label.
   */
  resolveAlt(): string {
    return this.alt() ?? (this.title() || 'Logo');
  }
}
