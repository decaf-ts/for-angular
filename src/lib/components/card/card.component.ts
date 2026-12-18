/**
 * @module lib/components/card
 * @description Standalone card component with an ion-card compatible attribute set.
 * @summary Exposes {@link DcfCardComponent}, a Tailwind-styled card container that can render as a
 * static surface, a clickable button or an anchor, plus the {@link DcfCardTitleComponent},
 * {@link DcfCardSubtitleComponent}, {@link DcfCardDescriptionComponent} and
 * {@link DcfCardMetaComponent} content companions.
 */
import type { AnimationBuilder } from '@angular/animations';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfBaseDirective } from '../../directives/base/base.directive';
import { Dynamic } from '../../engine/decorators';
import { AngularEngineKeys } from '../../shared/constants';
import type { IDecafComponent } from '../../shared/interfaces';
import type { ElementBoxShadow, ElementColor } from '../../shared/types';
import type { ButtonTarget, ButtonType } from '../button/theme';
import type { CardRouterDirection, CardSize, ICardTheme } from './theme';
import {
  CARD_BORDER_SHADES,
  CARD_COLOR_CLASSES,
  cardDescriptionTheme,
  cardMetaTheme,
  cardSubtitleTheme,
  cardTheme,
  cardTitleTheme,
} from './theme';
import type { ICardDescriptionTheme, ICardMetaTheme, ICardSubtitleTheme, ICardTitleTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Navigation direction hints accepted by {@link DcfCardComponent}.
 * @summary Selects the transition direction recorded when the card navigates an internal route.
 * @typeDef CardRouterDirection
 * @memberOf module:lib/components/card/card.theme
 */

/**
 * @description Heading line rendered inside the card body.
 * @summary Applies the caller-supplied classes to a compact uppercase text block.
 * @class DcfCardMetaComponent
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-card-meta',
  imports: [],
  standalone: true,
  template: `<span [class]="resolvedTheme().base + className()"
    ><ng-content
  /></span>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCardMetaComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<ICardMetaTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<ICardMetaTheme>(() => mergeTheme<ICardMetaTheme>(cardMetaTheme, this.theme()));

  /**
   * @description Additional classes appended to the meta text.
   * @summary Lets callers extend the generated utility classes without replacing them.
   */
  className = input<string>('');
}

/**
 * @description Subtitle line rendered inside the card body.
 * @summary Renders the projected text as a level-3 heading for document outline correctness.
 * @class DcfCardSubtitleComponent
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-card-subtitle',
  imports: [],
  standalone: true,
  template: `<p aria-level="3" role="heading" [class]="resolvedTheme().base + className()">
    <ng-content />
  </p>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCardSubtitleComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<ICardSubtitleTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<ICardSubtitleTheme>(() => mergeTheme<ICardSubtitleTheme>(cardSubtitleTheme, this.theme()));

  /**
   * @description Additional classes appended to the subtitle.
   * @summary Lets callers extend the generated utility classes without replacing them.
   */
  className = input<string>('');
}

/**
 * @description Title line rendered inside the card body.
 * @summary Renders the projected text as an ARIA heading. Its level defaults to 1 and can be
 * adjusted with the `ariaLevel` input to fit the surrounding document outline.
 * @class DcfCardTitleComponent
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-card-title',
  imports: [TranslatePipe],
  standalone: true,
  template: `<div
    [aria-level]="ariaLevel()"
    role="heading"
    [class]="resolvedTheme().base + className()"
  >
    @if (content()) {
      {{ translatable() ? (content() | translate) : content() }}
    }
    <ng-content />
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCardTitleComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<ICardTitleTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<ICardTitleTheme>(() => mergeTheme<ICardTitleTheme>(cardTitleTheme, this.theme()));

  /**
   * @description Additional classes appended to the title.
   * @summary Lets callers extend the generated utility classes without replacing them.
   */
  className = input<string>('');

  /**
   * @description ARIA heading level applied to the title.
   * @summary Sets the `aria-level` attribute on the element with `role="heading"`.
   * @default '1'
   */
  ariaLevel = input<string>('1');

  /**
   * @description Projected title text rendered inside the card heading.
   * @summary Passes content to the component template for the heading block; distinct from ariaLevel which sets the heading level.
   * @type {string | undefined}
   */
  content = input<string | undefined>();

  /**
   * @description Whether `content` is a dictionary key to translate.
   * @summary When true, `content` runs through the translate pipe (the key resolves
   * against the active language and follows language changes live); when false
   * (default) `content` renders verbatim.
   * @default false
   */
  translatable = input<boolean>(false);
}

/**
 * @description Description paragraph rendered inside the card body.
 * @summary Applies the muted body-text treatment to the projected content.
 * @class DcfCardDescriptionComponent
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-card-description',
  imports: [TranslatePipe],
  standalone: true,
  providers: [DcfCardTitleComponent, DcfCardSubtitleComponent],
  template: `@if (lines().length) {
      <p [class]="resolvedTheme().base + className()">
        @for (line of lines(); track $index) {
          <!-- Rendered through Angular's default sanitizer; do not bypass it. -->
          <span class="block" [innerHTML]="translatable() ? (line | translate) : line"></span>
        }
      </p>
    } @else {
      <p [class]="resolvedTheme().base + className()"><ng-content /></p>
    }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCardDescriptionComponent extends DcfBaseDirective {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<ICardDescriptionTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<ICardDescriptionTheme>(() => mergeTheme<ICardDescriptionTheme>(cardDescriptionTheme, this.theme()));

  /**
   * @description Description text as an input, for hosts with no template to project into.
   * @summary When it holds a non-empty string (or array of strings, one block line per item) it replaces the projected content. Parsed as HTML and sanitized by
   * Angular's built-in `[innerHTML]` sanitizer (never bypassed): formatting tags survive, scripts,
   * event handlers and `javascript:` URLs are stripped. Empty or all-blank renders `<ng-content />`.
   * @default ''
   */
  content = input<string | readonly string[]>('');

  /**
   * @description Whether every `content` item is a dictionary key to translate.
   * @summary When true, each item runs through the translate pipe (follows language changes live)
   * and the result is sanitized HTML; when false (default) items render verbatim.
   * @default false
   */
  override readonly translatable = input(false, {
    transform: (value: boolean | undefined) => value ?? false,
  });

  /**
   * @description Non-empty `content` items, one per rendered line.
   * @summary A string counts as one item; empty or whitespace-only items are dropped.
   */
  protected readonly lines = computed<readonly string[]>(() => {
    const c = this.content();
    return (typeof c === 'string' ? [c] : c).filter((l) => !!l?.trim());
  });
}

/**
 * @description Configurable standalone card container.
 * @summary Renders a static surface, a clickable button or an anchor depending on the `button` and
 * `href` inputs, applies the ion-card compatible attributes (`color`, `disabled`, `download`,
 * `rel`, `routerAnimation`, `routerDirection`, `target`, `type`), and keeps the upstream
 * title, description and image layout slots. Extends {@link DcfBaseDirective} so the rendering
 * engine hooks it, tracks it in the render session ({@link findElement}/{@link findComponent})
 * and inherits `title`, `translatable`, `className` and `enableDarkMode`.
 * @class DcfCardComponent
 * @example
 * ```html
 * <ngx-decaf-card title="Invoice" button (clickEvent)="open()">Content</ngx-decaf-card>
 * ```
 * @mermaid
 * sequenceDiagram
 *   Template->>DcfCardComponent: Read inputs
 *   DcfCardComponent->>DcfCardComponent: Compute isAnchor, isInteractive and elementClass
 *   Template->>DcfCardComponent: Handle click
 *   DcfCardComponent-->>Template: Emit enabled click or navigate internal route
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-card',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCardComponent extends DcfBaseDirective {
  /**
   * @description Template class slots of the card component.
   * @summary Carries the theme map consumed by the template (image placements, header block
   * and body/divider blocks shared by the anchor, button and static branches).
   *
   * @type {ICardTheme}
   * @memberOf DcfCardComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ICardTheme>>}
   */
  readonly theme = input<Partial<ICardTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ICardTheme>}
   */
  protected readonly resolvedTheme = computed<ICardTheme>(() => mergeTheme<ICardTheme>(cardTheme, this.theme()));

  /**
   * @description Muted paragraph rendered under the title.
   * @summary Only rendered together with a non-empty `title`, mirroring the upstream layout.
   */
  description = input<string>('');
  /**
   * @description Whether the divider line below the header is rendered.
   * @summary Draws the `border-b` hairline below a non-empty header; the `color` input only
   * changes the divider's shade, this input toggles it entirely.
   */
  divider = input(true);

  /**
   * @description Body padding scale.
   * @summary Selects the body block spacing: `blank` drops all padding, `small`/`medium`/`large`
   * tighten or widen the top spacing, `default` keeps the full padding block. `blank` also forces
   * the transparent surface and drops the outer border and divider regardless of `color`/`border`.
   */
  size = input<CardSize>('default');

  /**
   * @description Optional image source displayed at the configured position.
   * @summary When present, the image is placed above, below or beside the card content.
   */
  image = input<string>('');
  /**
   * @description Alternative text for the card image.
   * @summary Forwards the accessibility description to the rendered `img` element.
   */
  imageAlt = input<string>('');
  /**
   * @description Position of the card image.
   * @summary Selects the top, bottom, left or right placement, switching to a row layout for sides.
   */
  imagePosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
  /**
   * @description Whether the card behaves as a clickable button.
   * @summary Renders a native button element, adds the interactive treatment and emits clicks.
   */
  button = input(false);
  /**
   * @description Semantic color applied to the card surface.
   * @summary Selects the design-token palette used for the card background and contrast text;
   * when omitted the default neutral surface is used. `transparent` renders the surfaceless
   * card: no background in either color scheme and neutral text.
   */
  color = input<ElementColor | undefined>(undefined);
  /**
   * @description Whether the outer border is rendered.
   * @summary Undefined (the default) follows the surface: the default and `light` cards carry
   * the outline, colored and `transparent` cards don't. An explicit `true`/`false` forces the
   * border on or off regardless of the surface.
   */
  override readonly borders = input<boolean | undefined>(undefined);
  /**
   * @description Prevents interaction and applies disabled styling.
   * @summary Blocks the click path, drops the anchor destination and adds the disabled visual state.
   */
  disabled = input(false);
  /**
   * @description Optional download filename or boolean flag.
   * @summary Requests download behavior for anchor rendering, optionally supplying the saved filename.
   */
  download = input<string | boolean | undefined>(undefined);
  /**
   * @description Optional URL that switches rendering to an anchor.
   * @summary When present, the template renders a link with this destination instead of a surface.
   */
  href = input<string | undefined>(undefined);
  /**
   * @description Anchor relationship value.
   * @summary Forwards the relationship metadata to the anchor for navigation and security policies.
   */
  rel = input<string | undefined>(undefined);
  /**
   * @description Transition animation for internal route navigation.
   * @summary Mirrors the ion-card prop for API parity; route-transition animations require an
   * Ionic-style router outlet, so the value is accepted but not consumed yet.
   */
  routerAnimation = input<AnimationBuilder | undefined>(undefined);
  /**
   * @description Direction recorded when the card navigates an internal route.
   * @summary Stored in the router navigation state so a transition host can pick the animation direction.
   */
  routerDirection = input<CardRouterDirection>('forward');
  /**
   * @description Anchor target when `href` is provided.
   * @summary Controls the browsing context used by the rendered anchor element.
   */
  target = input<ButtonTarget | undefined>(undefined);
  /**
   * @description Native button type used when the card behaves as a button.
   * @summary Selects the form behavior for the rendered button: ordinary action, submit, or reset.
   */
  type = input<ButtonType>('button');

  /**
   * @description Emits native click events from enabled interactive cards.
   * @summary Exposes the original browser event after disabled controls have been prevented.
   */
  override readonly clickEvent = output<Event>();

  /**
   * @description Host element reference used for dark palette class synchronization.
   * @summary Lets the media service toggle the dark palette class on the card host.
   */
  private elementRef = inject(ElementRef);

  /**
   * @description Elevation of the card surface.
   * @summary Picks the drop shadow from the theme scale: `none` is flat, `small` is the subtlest
   * and `large` the most pronounced; `default` sits between `small` and `medium`. The class map
   * lives in `this.resolvedTheme().shadow`. A `blank` card never casts a shadow. An interactive card
   * still deepens its shadow on hover.
   * @type {InputSignal<ElementBoxShadow>}
   * @default 'default'
   */
  boxShadow = input<ElementBoxShadow>('default');

  constructor() {
    super();
    effect(() => {
      if (!this.enableDarkMode()) return;
      const isDark = this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Whether the template should render an anchor instead of a surface.
   * @summary Derives the template branch from whether an `href` value is available.
   */
  isAnchor = computed(() => !!this.href());
  /**
   * @description Whether the card participates in click interactions.
   * @summary True when the card renders as a button or an anchor.
   */
  isInteractive = computed(() => this.button() || this.isAnchor());
  /**
   * @description Whether the outer border is rendered on the current card.
   * @summary Single source of the border knob: `border` input when set, otherwise the surface
   * (default and light carry the border, colored and transparent don't).
   * @return {boolean} True when the outer border classes apply.
   */
  hasBorder = computed(() => {
    if (this.size() === 'blank' && !this.borders()) return false;
    const color = this.color();
    return this.borders() ?? (!color || color === 'default' || color === 'light');
  });
  /**
   * @description Whether the inner divider line below the header is rendered.
   * @summary The divider only exists when the card carries the outer border: no border, no divider.
   * @return {boolean} True when the divider classes apply.
   */
  showDivider = computed(() => this.divider() && this.hasBorder());

  /**
   * @description Computes classes from the current card inputs.
   * @summary Combines the base surface, mode hook, color palette, interaction state and
   * caller-supplied classes for rendering.
   * @return {string} CSS classes for the card root element.
   */
  override get elementClass(): string {
    const color = this.color();
    // Flowbite default surface: border-gray-100 bg-white (light), translucent white in dark;
    // the shadow size comes from the boxShadow input, left uncolored so it stays visible
    const surface =
      this.size() === 'blank'
        ? CARD_COLOR_CLASSES['transparent']
        : color
          ? CARD_COLOR_CLASSES[color]
          : 'border-gray-100 bg-white dark:border-gray-700 dark:bg-white/[0.03]';

    // a blank card has no surface, so it never casts a shadow, whatever boxShadow says
    const shadow = this.size() === 'blank' ? 'none' : this.boxShadow();

    // one knob for the outer outline: hasBorder resolves the same rule as the divider
    const border = this.hasBorder() ? 'border' : '';
    const pos = this.imagePosition();
    // one direction only: row when the image sits beside the content, column otherwise
    const layout =
      this.image() && (pos === 'left' || pos === 'right') ? 'flex flex-row items-stretch' : 'flex flex-col';
    const interaction = this.disabled()
      ? 'cursor-not-allowed opacity-50'
      : this.isInteractive()
        ? 'cursor-pointer transition hover:shadow-theme-sm'
        : '';
    return `dcf-card overflow-hidden rounded-lg ${border} ${surface} ${this.resolvedTheme().shadow[shadow]} ${layout} ${interaction} ${this.className()}`.trim();
  }

  /**
   * @description Computes the content wrapper classes from the image position.
   * @summary Switches the content column when the image sits on the left or right.
   * @return {string} CSS classes for the inner content wrapper.
   */
  get contentClasses(): string {
    const pos = this.imagePosition();
    return this.image() && (pos === 'left' || pos === 'right') ? 'flex flex-col flex-1' : '';
  }

  /**
   * @description Computes the title heading classes for the current surface.
   * @summary Uses neutral text on the default and light surfaces and contrast text on colored surfaces.
   * @return {string} CSS classes for the title heading.
   */
  get titleClasses(): string {
    const color = this.color();
    // Flowbite header theme: mb-2 text-2xl font-bold tracking-tight
    if (this.size() === 'blank' || !color || color === 'light')
      return 'mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white';
    return 'mb-2 text-2xl font-bold tracking-tight text-white dark:text-white';
  }

  /**
   * @description Computes the description paragraph classes for the current surface.
   * @summary Uses muted text on the default and light surfaces and translucent contrast text on colored surfaces.
   * @return {string} CSS classes for the description paragraph.
   */
  get descriptionClasses(): string {
    const color = this.color();
    // Flowbite body text: font-normal, muted gray
    if (this.size() === 'blank' || !color || color === 'light')
      return 'mb-3 font-normal text-gray-500 dark:text-gray-400';
    return 'mb-3 font-normal text-white/80';
  }

  /**
   * @description Computes the header divider border classes for the current surface.
   * @summary Uses the Flowbite neutral tokens on default and light surfaces and the next darker
   * shade of the card palette on colored surfaces.
   * @return {string} Border color classes for the content divider.
   */
  get dividerClasses(): string {
    const color = this.color();
    if (!color || color === 'default' || color === 'transparent') return 'border-gray-100 dark:border-gray-700';
    if (color === 'light') return 'border-gray-200 dark:border-gray-700';
    return CARD_BORDER_SHADES[color];
  }

  /**
   * @description Emits an enabled click or prevents the default disabled action.
   * @summary Keeps disabled controls from activating, routes internal `href` values through the
   * router with the configured direction, and forwards enabled clicks through the output.
   * @param {Event} event - Native click event received from the template.
   * @return {Promise<void>} Resolves once the click has been handled.
   */
  override async handleClick(event: Event): Promise<void> {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }
    const href = this.href();
    if (href && !this.target() && this.isInternalHref(href)) {
      event.preventDefault();
      void this.router.navigateByUrl(href, {
        state: { navigationDirection: this.routerDirection() },
      });
    }
    this.clickEvent.emit(event);
  }

  /**
   * @description Determines whether an `href` points at an internal application route.
   * @summary Root-relative paths are routed through the router; absolute URLs stay native anchors.
   * @param {string} href - Destination supplied by the caller.
   * @return {boolean} True when the destination is an internal route.
   */
  private isInternalHref(href: string): boolean {
    return href.startsWith('/') && !href.startsWith('//');
  }
}
