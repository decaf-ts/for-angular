/**
 * @module lib/components/badge
 * @description Standalone badge component.
 * @summary Exposes {@link DcfBadgeComponent}, which renders compact semantic labels with optional icons.
 */
import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { Dynamic } from '../../engine/decorators';
import { DcfSafeHtmlPipe } from '../../pipes';
import type { IDecafComponent } from '../../shared/interfaces';
import type { ElementFill } from '../../shared/types';
import { DcfIconComponent } from '../icon/icon.component';
import type { BadgeAriaLive, BadgeColor, BadgeShape, BadgeSize, IBadgeTheme } from './theme';
import { badgeTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Resolves a badge icon slot value into its render view.
 * @summary A registered Tabler icon NAME (the preferred form) renders through
 * `ngx-decaf-icon`; inline SVG markup renders through `safeHtml` for legacy callers. The two
 * forms are told apart by testing the value for an `<svg` tag.
 * @param {string | undefined} value - Raw `startIcon`/`endIcon` input value.
 * @return {IconSlotView} Which branch renders and with what value.
 */
function resolveIconSlot(value: string | undefined): IconSlotView {
  if (!value) {
    return { inline: undefined, name: undefined };
  }
  if (/<svg/i.test(value)) {
    return { inline: value, name: undefined };
  }
  return { inline: undefined, name: value.replace(/^ti-/, '') };
}

/**
 * @description Render view for a badge icon slot.
 * @summary Exactly one field is defined: `inline` carries raw SVG markup (safeHtml branch),
 * `name` carries a registered Tabler icon name (sprite branch).
 */
interface IconSlotView {
  inline: string | undefined;
  name: string | undefined;
}

/**
 * @description Compact label component for status, category and other short pieces of semantic information.
 * @summary Renders optional leading and trailing icons together with the selected semantic color, visual variant and size, while exposing the computed Tailwind class string consumed by the template.
 * @class DcfBadgeComponent
 * @example
 * ```html
 * <ngx-decaf-badge color="success" variant="solid">Active</ngx-decaf-badge>
 * ```
 * @mermaid
 * sequenceDiagram
 *   Template->>DcfBadgeComponent: Read input signals
 *   DcfBadgeComponent->>DcfBadgeComponent: Compute elementClass
 *   DcfBadgeComponent-->>Template: Render classes and optional icons
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-badge',
  standalone: true,
  imports: [DcfSafeHtmlPipe, DcfIconComponent],
  templateUrl: './badge.component.html',
  host: {},
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfBadgeComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IBadgeTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IBadgeTheme>(() => mergeTheme<IBadgeTheme>(badgeTheme, this.theme()));

  /**
   * @description Controls whether the badge uses a lightly tinted surface or a solid color fill; defaults to the light treatment.
   * @summary Selects the background and text treatment used for the badge's semantic color.
   */
  readonly fill = input<ElementFill>('light');

  /**
   * @description Projected title text rendered inside the card heading.
   * @summary Passes content to the component template for the heading block; distinct from ariaLevel which sets the heading level.
   * @type {string | undefined}
   */
  readonly content = model<string | undefined>();

  /** @description Handler callbacks written by the rendering engine; a `render` hook runs from here when a model renders the badge. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});

  /** @description Event callbacks written by the rendering engine, like {@link DcfBadgeComponent.handlers}. */
  readonly events = model<Record<string, UIFunctionLike>>({});

  /**
   * @description Controls the badge corner shape; defaults to the circled pill aspect.
   * @summary Selects the radius preset applied to the badge: `circled` keeps the pill look,
   * `rounded` squares the corners with the standard radius.
   */
  readonly shape = input<BadgeShape>('circled');
  /**
   * @description Controls the badge label scale: `small` uses the compact extra-small text, `default` the regular small text and `large` the base text size; defaults to `default`.
   * @summary Selects the typography preset used by the badge label.
   */
  readonly size = input<BadgeSize>('default');
  /**
   * @description Controls the semantic palette used for the badge text and background; defaults to the primary palette. Restricted to the colors the badge defines a palette for.
   * @summary Selects the design-token colors applied by the current badge variant.
   */
  readonly color = input<BadgeColor>('primary');
  /**
   * @description Optional leading icon rendered before the badge content.
   * @summary Accepts a registered Tabler icon NAME (preferred — renders through
   * `ngx-decaf-icon`, e.g. `check`) or inline SVG markup (rendered through `safeHtml` for
   * legacy callers). The two are told apart by testing the value for an `<svg` tag.
   * **WARNING — trusted values only.** The inline branch bypasses the sanitizer: bind only
   * developer-controlled icon constants, never user, caller or remote data.
   */
  readonly startIcon = input<string | undefined>(undefined);

  /**
   * @description Optional trailing icon rendered after the badge content.
   * @summary Same contract as {@link startIcon}: registered Tabler icon name (preferred) or
   * inline SVG markup (safeHtml legacy branch).
   */
  readonly endIcon = input<string | undefined>(undefined);

  /**
   * @description Additional classes appended to the badge classes.
   * @summary Lets callers add local utility classes (for example `shrink-0`) after the generated presentation classes.
   */
  readonly className = input<string>('');

  /** @description Optional live-region behavior applied to the badge label. */
  readonly ariaLive = input<BadgeAriaLive>();

  /**
   * @description Resolved render view of the `startIcon` slot.
   * @summary Splits the raw value into the sprite-name branch or the inline-SVG branch (see
   * {@link resolveIconSlot}).
   */
  protected readonly startIconView = computed<IconSlotView>(() => resolveIconSlot(this.startIcon()));

  /**
   * @description Resolved render view of the `endIcon` slot.
   * @summary Splits the raw value into the sprite-name branch or the inline-SVG branch (see
   * {@link resolveIconSlot}).
   */
  protected readonly endIconView = computed<IconSlotView>(() => resolveIconSlot(this.endIcon()));

  /**
   * @description Computed Tailwind class string for the current badge presentation inputs.
   * @summary Combines the shared badge layout classes with the selected size and the variant-specific semantic color classes so the template stays synchronized with the component inputs.
   */
  elementClass = computed(() => {
    const shape = this.resolvedTheme().shape[this.shape()];
    const size = this.resolvedTheme().size[this.size()];
    const color = this.resolvedTheme().color[this.fill()][this.color()];
    return `${this.resolvedTheme().base} ${shape} ${size} ${color}`.trim();
  });
}
