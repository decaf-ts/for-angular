/**
 * @module lib/components/button
 * @description Standalone button component and public button aliases.
 * @summary Exposes {@link DcfButtonComponent}, a native-button or anchor control with semantic styling.
 */
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, HostListener, input, model, output } from '@angular/core';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { TranslatePipe } from '@ngx-translate/core';
import { Dynamic } from '../../engine/decorators';
import { DcfSafeHtmlPipe } from '../../pipes';
import { IDecafComponent } from '../../shared/interfaces';
import { ElementColor, ElementFill, ElementShape } from '../../shared/types';
import type { ButtonExpand, ButtonFlex, ButtonHasPopup, ButtonSize, ButtonTarget, ButtonType, IButtonTheme } from './theme';
import { buttonTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Configurable standalone action button.
 * @summary Renders either a native button or an anchor based on `href`, applies the requested
 * color, fill, size and layout classes, and emits clicks that are not disabled.
 * @class DcfButtonComponent
 * @example
 * ```html
 * <ngx-decaf-button color="primary" (clickEvent)="save()">Save</ngx-decaf-button>
 * ```
 * @mermaid
 * sequenceDiagram
 *   Template->>DcfButtonComponent: Read inputs
 *   DcfButtonComponent->>DcfButtonComponent: Compute isAnchor and elementClass
 *   Template->>DcfButtonComponent: Handle click
 *   DcfButtonComponent-->>Template: Emit enabled click or prevent default
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-button',
  standalone: true,
  imports: [DcfSafeHtmlPipe, NgTemplateOutlet, TranslatePipe],
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfButtonComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IButtonTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IButtonTheme>(() => mergeTheme<IButtonTheme>(buttonTheme, this.theme()));

  /** @description Event callbacks registered by the renderer, including the render hook. */
  readonly events: Record<string, UIFunctionLike> = {};

  /**
   * @description Semantic color applied to the button.
   * @summary Selects the design-token palette used for the button's text, background and state styles.
   */
  color = input<ElementColor>('primary');
  /**
   * @description Visual fill treatment applied to the button.
   * @summary Chooses the clear, outlined or solid presentation combined with the selected color.
   */
  fill = input<ElementFill>('solid');
  /**
   * @description Button size preset.
   * @summary Controls the rendered height, text scale and padding for the default, small or large
   * button treatment: heights derive from `--dcf-control-height` (the base, 0.5rem less for
   * `small`, 0.75rem more for `large`). Ignored by a `round` button, whose shape owns the box.
   */
  size = input<ButtonSize>('default');
  /**
   * @description Shape preset for the button corners.
   * @summary `round` renders the icon-only circle as a `--dcf-control-height` square and ignores
   * `size`; any other value applies the standard rounded-corner class.
   */
  shape = input<ElementShape>('');
  /**
   * @description Width expansion mode.
   * @summary Controls whether the button keeps its content width or expands as a block or full-width control.
   */
  expand = input<ButtonExpand>('default');
  /**
   * @description Flex alignment for the button content.
   * @summary Adds the framework flex display and alignment classes when set to `start`, `center` or `end`.
   */
  flex = input<ButtonFlex>('none');
  /**
   * @description Whether to use bold text.
   * @summary Selects the stronger font weight when enabled, otherwise retaining the regular button weight.
   */
  strong = input(false);
  /**
   * @description Prevents interaction and applies disabled styling.
   * @summary Blocks the click path and adds the disabled visual state when enabled.
   */
  disabled = model(false);
  /**
   * @description Whether the native button should receive autofocus.
   * @summary Forwards the value to the rendered native button when the component renders a button element.
   */
  autofocus = input(false);
  /**
   * @description Native button type.
   * @summary Selects the form behavior for a rendered button: ordinary action, submit, or reset.
   */
  type = input<ButtonType>('button');
  /**
   * @description Associated form identifier.
   * @summary Connects the native button to a form outside its immediate DOM subtree when supplied.
   */
  form = input<string | undefined>(undefined);
  /**
   * @description Optional URL that switches rendering to an anchor.
   * @summary When present, the template renders a link with this destination instead of a native button.
   */
  href = input<string | undefined>(undefined);
  /**
   * @description Anchor target when `href` is provided.
   * @summary Controls the browsing context used by the rendered anchor element.
   */
  target = input<ButtonTarget | undefined>(undefined);
  /**
   * @description Anchor relationship value.
   * @summary Forwards the relationship metadata to the anchor; `target="_blank"` always appends
   * `noopener` and `noreferrer` without duplicating caller tokens.
   */
  rel = input<string | undefined>(undefined);
  /**
   * @description Optional download filename or boolean flag.
   * @summary Requests download behavior for anchor rendering, optionally supplying the saved filename.
   */
  download = input<string | boolean | undefined>(undefined);
  /**
   * @description Additional classes appended to the computed button classes.
   * @summary Lets callers add local utility classes after the component's generated presentation classes.
   */
  className = input('');
  /**
   * @description Optional visible label that replaces projected content.
   * @summary Resolves the value as a translation key, replaces projected content when set, and
   * supplies the accessible name when `ariaLabel` is undefined.
   */
  label = input<string | undefined>(undefined);
  /**
   * @description Optional icon markup rendered before the button content.
   * @summary Adds leading icon markup while preserving the button label as its primary content.
   * **WARNING — trusted markup only.** Rendered through `safeHtml` (sanitizer bypassed):
   * bind only developer-controlled icon/SVG constants. Never bind user, caller or remote data.
   */
  startIcon = input<string | undefined>(undefined);
  /**
   * @description Optional icon markup rendered after the button content.
   * @summary Adds trailing icon markup without changing the button's action semantics.
   * **WARNING — trusted markup only.** Rendered through `safeHtml` (sanitizer bypassed):
   * bind only developer-controlled icon/SVG constants. Never bind user, caller or remote data.
   */
  endIcon = input<string | undefined>(undefined);

  /**
   * @description Explicit accessible name mirrored onto the rendered native element.
   * @summary Takes precedence over the translated `label` input and is translated the same way: a locale
   * key resolves to its text, raw text is kept. When undefined, the translated label supplies the
   * accessible name. `aria-label` is not inherited across elements: the host `ngx-decaf-button` has no
   * implicit role, so an `attr.aria-label` set on it dies there and the inner `<button>`/`<a>`
   * stays unnamed. The `ariaLabel` input is copied onto the element that carries the button role —
   * required for icon-only buttons.
   */
  ariaLabel = input<string | undefined>(undefined);
  // eslint-disable-next-line @angular-eslint/no-input-rename -- Preserve native [aria-label] bindings beside the established [ariaLabel] API.
  readonly ariaLabelAttribute = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** IDs of elements describing the rendered native control. */
  ariaDescribedBy = input<string | undefined>(undefined);
  /**
   * @description Expanded state mirrored onto the rendered native element.
   * @summary Same cross-element contract as {@link ariaLabel}: `aria-expanded` set on the host
   * `ngx-decaf-button` would die there, so callers bind `[ariaExpanded]` and it lands on the
   * inner `<button>`/`<a>` (dropdown toggles, disclosure buttons).
   */
  ariaExpanded = input<boolean | undefined>(undefined);
  // eslint-disable-next-line @angular-eslint/no-input-rename -- Preserve native [aria-expanded] bindings beside the established [ariaExpanded] API.
  readonly ariaExpandedAttribute = input<boolean | undefined>(undefined, { alias: 'aria-expanded' });
  protected readonly resolvedAriaLabel = computed(() => this.ariaLabel() ?? this.ariaLabelAttribute());
  protected readonly resolvedAriaExpanded = computed(() => this.ariaExpanded() ?? this.ariaExpandedAttribute());
  /**
   * @description Popup kind mirrored onto the rendered native element as `aria-haspopup`.
   * @summary Follows the same cross-element contract as {@link ariaLabel}: `aria-haspopup` set on
   * the host `ngx-decaf-button` would die there, so callers bind `[ariaHasPopup]` (or
   * `aria-haspopup`) and it lands on the inner `<button>`/`<a>` (menu triggers).
   */
  ariaHasPopup = input<ButtonHasPopup | undefined>(undefined);
  // eslint-disable-next-line @angular-eslint/no-input-rename -- Preserve native [aria-haspopup] bindings beside the ariaHasPopup API.
  readonly ariaHasPopupAttribute = input<ButtonHasPopup | undefined>(undefined, { alias: 'aria-haspopup' });
  protected readonly resolvedAriaHasPopup = computed(() => this.ariaHasPopup() ?? this.ariaHasPopupAttribute());
  /** IDs of elements controlled by the rendered native control. */
  ariaControls = input<string | undefined>(undefined);
  /**
   * @description Pressed state mirrored onto the rendered native button.
   * @summary Forwards booleans and ARIA string values to `aria-pressed`; undefined leaves the attribute absent.
   */
  ariaPressed = input<boolean | 'true' | 'false' | 'mixed' | undefined>(undefined);
  /**
   * @description Optional tab order forwarded to the rendered native control.
   * @summary Sets the native control's tabindex when supplied, allowing callers to implement roving focus.
   */
  tabIndex = input<number | undefined>(undefined);
  /**
   * @description Whether caller classes replace the component's presentation classes.
   * @summary Lets a consumer retain a larger component's own visual theme while keeping this
   * component's native button semantics and interaction behavior.
   */
  unstyled = input(false);
  /**
   * @description Emits native click events from enabled buttons.
   * @summary Exposes the original browser event after disabled buttons have been prevented.
   */
  clickEvent = output<Event>();

  /**
   * @description Whether the template should render an anchor instead of a button.
   * @summary Derives the template branch from whether an `href` value is available.
   */
  isAnchor = computed(() => !!this.href());

  /**
   * @description Effective anchor relationship tokens.
   * @summary Adds `noopener` and `noreferrer` whenever `target` is `_blank`, keeping caller
   * tokens without duplicates; returns `undefined` when the token list is empty.
   * @type {Signal<string | undefined>}
   */
  readonly resolvedRel = computed<string | undefined>(() => {
    const tokens = (this.rel() ?? '').split(/\s+/).filter(Boolean);
    if (this.target() === '_blank') {
      for (const required of ['noopener', 'noreferrer']) {
        if (!tokens.includes(required)) tokens.push(required);
      }
    }
    return tokens.length ? tokens.join(' ') : undefined;
  });

  /**
   * @description Native button type used by the template.
   * @summary The rendering engine can derive a `type` value from the plain input's string property
   * type, but browsers treat invalid native button types as `submit`. Keep only valid button types
   * so an unexpected value cannot submit an enclosing form.
   * @return {string} The input value when it is `button` or `submit`; otherwise `button`.
   */
  get buttonType() {
    const type = this.type();
    if (!['button', 'submit'].includes(type)) {
      return 'button';
    }
    return type;
  }

  /**
   * @description Computes classes from the current button inputs.
   * @summary Looks up theme slots for size, shape, expansion, flex alignment, weight, color and fill,
   * plus interaction state, then appends caller-supplied classes.
   * @return {string} CSS classes applied to the rendered button or anchor.
   */
  get elementClass(): string {
    if (this.unstyled()) return this.className().trim();
    // A round button is always the default square; the shape slot carries its whole box.
    const size = this.shape() === 'round' ? '' : this.resolvedTheme().size[this.size()];
    const shape = this.resolvedTheme().shape[this.shape() === 'round' ? 'round' : 'default'];
    const expand = this.resolvedTheme().expand[this.expand()];
    const flex = this.resolvedTheme().flex[this.flex()];
    const weight = this.resolvedTheme().weight[this.strong() ? 'bold' : 'regular'];
    const variant = this.resolvedTheme().color[this.color()][this.fill()];
    const interaction = this.resolvedTheme().interaction[this.disabled() ? 'disabled' : 'enabled'];
    return `${this.resolvedTheme().base} ${expand} ${flex} ${shape} ${weight} ${size} ${variant} ${interaction} ${this.className()}`.trim();
  }

  /**
   * @description Emits an enabled click or prevents the default disabled action.
   * @summary Keeps disabled controls from activating and forwards enabled clicks through the output.
   * @param {Event} event - Native click event received from the template.
   * @return {void} Does not return a value.
   */
  handleClick(event: Event): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }
    this.clickEvent.emit(event);
  }

  /**
   * @description Delegates clicks directly dispatched on the custom element host to the inner native button or link.
   * @param {MouseEvent} event - Event dispatched on host.
   */
  @HostListener('click', ['$event'])
  handleHostClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    const isInner = target?.closest('button, a');
    if (!isInner) {
      const current = event.currentTarget as HTMLElement | null;
      const inner = current?.querySelector('button, a') as HTMLElement | null;
      if (inner) {
        inner.click();
      }
    }
  }
}
