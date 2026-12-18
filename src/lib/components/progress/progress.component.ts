/**
 * @module lib/components/progress
 * @description Accessible standalone progress indicator.
 * @summary Exposes {@link DcfProgressComponent}, a determinate or indeterminate progressbar with
 * optional percent labels, selectable track heights, an opt-in gradient fill and value-driven
 * palette colours.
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
import type { IDecafComponent } from '../../shared/interfaces';
import { progressSizes, progressTheme } from './theme';
import type { IProgressPaletteEntry, IProgressTheme, ProgressLabelPosition, ProgressSize } from './theme';
import { mergeTheme } from '../../shared/helpers';

/** Matches the hex colours that are applied inline, including the alpha form. */
const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

/** Matches `rule` values such as `< 50` or `>= 80.5`. */
const PALETTE_RULE_PATTERN = /^\s*(<=|>=|<|>)\s*(-?\d+(?:\.\d+)?)\s*$/;

/**
 * @description Parsed palette rule ready for comparison.
 * @property {string} operator - One of `<`, `<=`, `>`, `>=`.
 * @property {number} threshold - Numeric threshold on the 0-100 percent scale.
 * @interface IParsedPaletteRule
 */
interface IParsedPaletteRule {
  readonly operator: '<' | '<=' | '>' | '>=';
  readonly threshold: number;
}

/**
 * @description Colour resolved for the determinate fill.
 * @property {string} [hex] - Hex colour applied as an inline background.
 * @property {string} [classes] - Class tokens applied to the fill.
 * @interface IResolvedPaletteColor
 */
interface IResolvedPaletteColor {
  readonly hex?: string;
  readonly classes?: string;
}

/**
 * @description Parses a palette rule into its operator and threshold.
 * @summary Returns `undefined` for anything that is not `<`, `<=`, `>` or `>=` followed by a
 * decimal threshold, so an invalid rule is skipped instead of throwing.
 * @param {string} rule - Rule text from a palette entry.
 * @returns {IParsedPaletteRule | undefined} The parsed rule, or `undefined` when unparsable.
 */
function parsePaletteRule(rule: string): IParsedPaletteRule | undefined {
  if (typeof rule !== 'string') return undefined;
  const match = PALETTE_RULE_PATTERN.exec(rule);
  if (!match) return undefined;
  return { operator: match[1] as IParsedPaletteRule['operator'], threshold: Number(match[2]) };
}

/**
 * @description Compares the displayed percent against a parsed rule.
 * @param {number} percent - Rounded percent displayed by the label.
 * @param {IParsedPaletteRule} rule - Parsed rule to evaluate.
 * @returns {boolean} Whether the percent satisfies the rule.
 */
function matchesPaletteRule(percent: number, rule: IParsedPaletteRule): boolean {
  switch (rule.operator) {
    case '<':
      return percent < rule.threshold;
    case '<=':
      return percent <= rule.threshold;
    case '>':
      return percent > rule.threshold;
    case '>=':
      return percent >= rule.threshold;
    default:
      return false;
  }
}

/**
 * @description Accessible progress indicator.
 * @summary Renders a labeled progressbar over the range zero to `max`. Values are clamped to the
 * range; indeterminate progress omits `aria-valuenow` and animates the fill. The determinate fill
 * resolves exactly one colour source: the first matching `palette` entry, then the opt-in
 * gradient, then the default primary colour.
 * @class DcfProgressComponent
 * @example
 * <ngx-decaf-progress [value]="completed" [max]="total" label="Import progress" />
 * <ngx-decaf-progress [value]="7" [max]="10" labelPosition="outside" />
 * <ngx-decaf-progress [value]="40" [gradient]="true" labelPosition="inside" size="large" />
 * <ngx-decaf-progress [value]="15" [palette]="[{ rule: '< 25', color: 'bg-error-500' }]" />
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-progress',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './progress.component.html',
  styleUrl: './progress.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfProgressComponent implements IDecafComponent {
  /** Progress value within the range; invalid values resolve to zero. */
  readonly value = input<number>(0);
  /** Upper bound for the progress value. */
  readonly max = input<number>(100);
  /** Whether progress is unknown and should be displayed as indeterminate. */
  readonly indeterminate = input<boolean>(false);
  /** Optional visible label rendered above the progressbar. */
  readonly label = input<string | undefined>(undefined);
  /** Whether the determinate fill renders as the two-tone primary gradient. */
  readonly gradient = input<boolean>(false);
  /** Ordered colour rules compared against the rounded displayed percent; the first match wins. */
  readonly palette = input<IProgressPaletteEntry[]>([]);
  /** Placement of the rendered percent label: above the bar, at its end, or inside the fill. */
  readonly labelPosition = input<ProgressLabelPosition>('above');
  /** Track height; `default` keeps the historical `h-2` height. */
  readonly size = input<ProgressSize>('default');
  /** Accessible name for the progressbar. */
  readonly ariaLabel = input<string | undefined>(undefined);
  /** ID of an external element that names the progressbar. */
  readonly ariaLabelledBy = input<string | undefined>(undefined);
  /** Additional classes appended to the wrapper classes. */
  readonly className = input<string>('');
  /** Whether the component follows the active dark palette. */
  readonly enableDarkMode = input<boolean>(true);
  /** Stable identifier supplied by the component contract. */
  readonly uid = input<string>('');
  /** Current locale supplied by the component contract. */
  readonly locale = model<string>('');
  /** Refresh state supplied by the component contract. */
  readonly refreshing = model<boolean>(false);

  /** Theme class slots consumed by the template. */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IProgressTheme>>}
   */
  readonly theme = input<Partial<IProgressTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IProgressTheme>}
   */
  protected readonly resolvedTheme = computed<IProgressTheme>(() => mergeTheme<IProgressTheme>(progressTheme, this.theme()));

  /** The greatest valid value for the progress range. */
  protected readonly resolvedMax = computed<number>(() => {
    const max = this.max();
    return typeof max === 'number' && Number.isFinite(max) && max > 0 ? max : 100;
  });

  /** The input value clamped to the supported range. */
  protected readonly normalizedValue = computed<number>(() => {
    const value = this.value();
    if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
    return Math.min(this.resolvedMax(), Math.max(0, value));
  });

  /** Percentage width used for the determinate fill. */
  protected readonly progressPercent = computed<number>(() => (this.normalizedValue() / this.resolvedMax()) * 100);

  /** Rounded percent, the number the labels show and the palette rules compare against. */
  protected readonly displayedPercent = computed<number>(() => Math.round(this.progressPercent()));

  /** Percent text rendered by the outside and inside labels. */
  protected readonly percentText = computed<string>(() => `${this.displayedPercent()}%`);

  /** Track classes combining the surface slot and the selected height. */
  protected readonly trackClasses = computed<string>(
    () => `${this.resolvedTheme().track} ${progressSizes[this.size()] ?? progressSizes.default}`
  );

  /** Whether the percent renders at the end of the bar row. */
  protected readonly showOutsideLabel = computed<boolean>(
    () => !this.indeterminate() && this.labelPosition() === 'outside'
  );

  /** Whether the percent renders centered inside the fill. */
  protected readonly showInnerLabel = computed<boolean>(
    () => !this.indeterminate() && this.labelPosition() === 'inside'
  );

  /** First matching palette colour, or `undefined` when no entry applies. */
  protected readonly resolvedPaletteColor = computed<IResolvedPaletteColor | undefined>(() => {
    if (this.indeterminate()) return undefined;
    const percent = this.displayedPercent();
    for (const entry of this.palette()) {
      if (!entry || typeof entry.color !== 'string' || entry.color.trim() === '') continue;
      const rule = parsePaletteRule(entry.rule);
      if (!rule || !matchesPaletteRule(percent, rule)) continue;
      const color = entry.color.trim();
      return HEX_COLOR_PATTERN.test(color) ? { hex: color } : { classes: color };
    }
    return undefined;
  });

  /** Exactly one colour source: palette class, gradient slot or the default colour slot. */
  protected readonly fillClasses = computed<string>(() => {
    const paletteColor = this.resolvedPaletteColor();
    if (paletteColor?.hex) return this.resolvedTheme().fill;
    if (paletteColor?.classes) return `${this.resolvedTheme().fill} ${paletteColor.classes}`;
    return `${this.resolvedTheme().fill} ${this.gradient() ? this.resolvedTheme().gradient : this.resolvedTheme().fillColor}`;
  });

  /** Inline background applied for a hex palette colour, or `null` for class colours. */
  protected readonly fillBackgroundColor = computed<string | null>(() => this.resolvedPaletteColor()?.hex ?? null);

  /** Composite class string applied to the progress wrapper. */
  readonly elementClass = computed<string>(() => `${this.resolvedTheme().base} ${this.className()}`.trim());

  private readonly elementRef = inject(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  constructor() {
    effect(() => {
      if (!this.enableDarkMode()) return;
      const isDark = this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
}
