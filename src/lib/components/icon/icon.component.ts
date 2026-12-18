/**
 * @module lib/components/icon
 * @description Tabler icon primitive with an `ion-icon`-compatible API.
 * @summary Renders a Tabler icon through the SVG sprite, mirroring the `ion-icon` inputs
 * (`name`, `icon`, `color`, `size`, `flipRtl`) so both can be swapped in templates, with the
 * `fill`/`shape` inputs adding an optional themed container around the glyph.
 */

import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Dynamic } from '../../engine/decorators';
import { ElementColor } from '../../shared/types';
import type { IDecafComponent } from '../../shared/interfaces';
import type { ElementFill } from '../../shared/types';
import type { IIconTheme, IconShape, IconSize } from './theme';
import { iconTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Icon component rendering Tabler icons via an SVG sprite with the `ion-icon` input contract.
 * @summary String names resolve through the SVG sprite at `assets/icons-sprites.svg`. `color` accepts an
 * Ionic palette color (`primary`, `danger`, ...) or any CSS color. Like `ion-icon`, the icon is
 * `1em` by default, so it follows the parent font size; `small` and `large` map to `1.125rem` and
 * `2rem`, and a number sets a fixed pixel size. The icon is decorative (`aria-hidden`) unless
 * `ariaLabel` is set. Sanitizes legacy `ti-` prefixes automatically.
 * @class DcfIconComponent
 * @example
 * <ngx-decaf-icon name="home" color="primary" size="large" />
 * <ngx-decaf-icon name="ti-home" ariaLabel="Home" />
 * <ngx-decaf-icon name="home" [button]="true" (clickEvent)="onClick($event)" />
 * <ngx-decaf-icon name="home" color="success" fill="light" shape="circled" />
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-icon',
  imports: [NgClass],
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfIconComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IIconTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IIconTheme>(() => mergeTheme<IIconTheme>(iconTheme, this.theme()));

  className = input<string>('');

  /**
   * @description Whether to render the icon as an interactive button.
   * @summary Switches container from a span to a button element and binds click events.
   */
  button = input<boolean>(false);

  /**
   * @description Prevents interaction and applies disabled styling when `button` is true.
   */
  disabled = input<boolean>(false);

  /**
   * @description Button type attribute when rendered as a button.
   */
  type = input<string>('button');

  /**
   * @description Emits click events when `button` is true and control is enabled.
   */
  clickEvent = output<MouseEvent>();

  /**
   * @description Whether to draw a border around the icon.
   * @summary Wraps the rendered icon with the standard border utility when enabled. The boolean
   * acts as an alias for `fill="outline"`: when no explicit `fill` is set, `borders = true` renders
   * the exact outline treatment (color border, color glyph, transparent container) through the
   * same fill path; an explicit `fill` always wins.
   */
  borders = input<boolean>(false);

  /**
   * @description Name of a Tabler icon, e.g. `home` or `ti-home`.
   * @summary Resolves the icon from the SVG sprite.
   */
  name = input<string>('');

  /**
   * @description Path to the SVG sprite containing Tabler icons.
   * Defaults to 'assets/icons-sprites.svg'.
   */
  spritePath = input<string>('assets/icons-sprites.svg');

  /**
   * @description Decaf palette color name or any CSS color.
   * @summary Resolves named Decaf colors through CSS variables and passes arbitrary CSS colors through unchanged.
   * When `fill` is set, the color instead resolves through the fill palette: palette members select
   * their container and glyph classes, and unknown values fall back to the primary palette.
   */
  color = input<ElementColor | string>();

  /**
   * @description Visual fill treatment drawn around the icon; defaults to no fill box.
   * @summary When set, the icon wrapper becomes a fill container: `light` tints the container with
   * the selected color at 20% alpha and keeps the glyph in the color, `solid` fills the container
   * with the color and renders the glyph in a contrasting white, and `outline` draws the color
   * border on a transparent container with the glyph in the color. When omitted, no box is
   * rendered and the icon keeps its plain `color`-driven presentation.
   */
  fill = input<ElementFill>();

  /**
   * @description Corner shape of the fill container; only meaningful together with `fill`.
   * @summary `circled` renders the pill-shaped container, `rounded` the standard radius. Without a
   * `fill` it has no effect.
   */
  shape = input<IconShape>();

  /**
   * @description `small` (`1.125rem`), `large` (`2rem`) or a pixel value; defaults to `1em`.
   * @summary Selects a stylesheet preset or an explicit pixel size for the rendered Tabler SVG.
   */
  size = input<IconSize | undefined>();

  /**
   * @description Stroke width for outline icons.
   * @summary Controls the line thickness used when the Tabler icon is rendered.
   */
  stroke = input<number>(1.5);

  /**
   * @description Mirrors the icon horizontally when the document direction is RTL.
   * @summary Applies the horizontal flip class when enabled so directional icons follow right-to-left layouts.
   */
  flipRtl = input<boolean>(false);

  /**
   * @description Accessible label; when empty the icon is hidden from assistive technology.
   * @summary Provides an image role and label for meaningful icons, or marks empty-label icons decorative.
   */
  ariaLabel = input<string>('');

  /**
   * @description Sanitized icon name without `ti-` prefix for backward compatibility.
   */
  protected readonly cleanName = computed(() => {
    const raw = this.name() ?? '';
    return raw.replace(/^ti-/, '');
  });

  /**
   * @description Href pointing to the symbol in the SVG sprite.
   */
  protected readonly spriteHref = computed(() => {
    const name = this.cleanName();
    return name ? `${this.spritePath()}#tabler-${name}` : '';
  });

  /**
   * @description Ionic palette variable with the raw value as fallback, so both `primary` and `#f00` work.
   * @summary Converts palette names into CSS variable expressions while preserving arbitrary CSS color values.
   * Suppressed while a `fill` is active, so the glyph inherits the fill map's text color through `currentColor`.
   */
  protected readonly resolvedColor = computed(() => {
    if (this.effectiveFill()) {
      return undefined;
    }
    const color = this.color();
    return color ? `var(--dcf-color-${color}, ${color})` : undefined;
  });

  /**
   * @description Fill treatment in effect, resolving the `border` boolean as an outline alias.
   * @summary An explicit `fill` always wins; with no explicit `fill`, `borders = true` renders the
   * outline treatment, so the legacy boolean and the fill input share a single code path.
   */
  protected readonly effectiveFill = computed<ElementFill | undefined>(
    () => this.fill() ?? (this.borders() ? 'outline' : undefined)
  );

  /**
   * @description Classes of the fill container for the current `fill`, `shape` and `color`.
   * @summary Joins the fill base padding with the color×fill palette entry — falling back to the
   * primary palette when a fill is active with a non-palette `color` — and the selected corner
   * shape. Returns `undefined` without an effective fill, so the plain icon renders with no
   * additional classes.
   */
  protected readonly fillClasses = computed(() => {
    const fill = this.effectiveFill();
    if (!fill) {
      return undefined;
    }
    const palette = this.resolvedTheme().fill[fill] as Readonly<Record<string, string>>;
    const color = palette[this.color() ?? ''] ?? palette['primary'];
    const shape = this.shape();
    const shapeClasses = shape ? this.resolvedTheme().shape[shape] : '';
    return `${this.resolvedTheme().fillBase} ${color} ${shapeClasses}`.trim();
  });

  /**
   * @description Reset classes of the rendered button, yielding the box resets to the fill palette.
   * @summary Renders the full reset while no `fill` is set. Once a fill container is active, the
   * background, border and padding resets are dropped so the fill map's box classes win the
   * cascade; the margin, cursor and focus resets always stay and the fill classes are appended.
   * The previous reset carried `outline-none`, which sets `outline-style: none` and killed the
   * `focus-visible:outline-2` every icon-button slot declares; the default indicator now lives
   * here so an icon button can never be keyboard-invisible.
   */
  protected readonly buttonClasses = computed(() => {
    const fill = this.fillClasses();
    const focus = this.resolvedTheme().buttonFocus;
    return fill ? `${fill} m-0 cursor-pointer ${focus}` : `bg-transparent border-none p-0 m-0 cursor-pointer ${focus}`;
  });

  /**
   * @description Pixel or CSS size forwarded directly to the SVG width and height.
   * Mirrors Tabler's size attribute (defaults to 24). Named presets map to standard sizes:
   * 'small' -> 18, 'large' -> 32.
   */
  protected readonly svgSize = computed(() => {
    const size = this.size();
    if (typeof size === 'number') {
      return size;
    }
    if (size === 'small') {
      return 18;
    }
    if (size === 'large') {
      return 32;
    }
    if (typeof size === 'string' && `${size}`.trim() !== '') {
      const parsed = Number(size);
      return isNaN(parsed) ? size : parsed;
    }
    return 24;
  });

  /**
   * @description CSS dimension string applied as inline style on the SVG element.
   */
  protected readonly svgDimension = computed(() => {
    const s = this.svgSize();
    return typeof s === 'number' ? `${s}px` : `${s}`;
  });

  /**
   * @description Accessibility attributes applied to the rendered SVG.
   * @summary Produces either a labelled image contract or a decorative `aria-hidden` contract for the SVG.
   */
  protected readonly attributes = computed(() => {
    const label = this.ariaLabel();
    return label ? { 'aria-label': label, role: 'img' } : { 'aria-hidden': 'true' };
  });

  /**
   * @description Handles click event when rendered as a button.
   * @param {MouseEvent} event The mouse event.
   */
  handleClick(event: MouseEvent): void {
    if (this.disabled()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    this.clickEvent.emit(event);
  }
}
