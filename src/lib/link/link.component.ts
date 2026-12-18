/**
 * @module lib/link
 * @description Standalone link component.
 * @summary Exposes {@link DcfLinkComponent}, rendering either a native styled anchor (`text`),
 * a bare accessible anchor (`none`) or an `ngx-decaf-button` anchor (`button`).
 */
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Dynamic } from '../engine/decorators';
import { NgxMediaService } from '../services/media/media.service';
import { AngularEngineKeys } from '../shared/constants';
import { mergeTheme } from '../shared/helpers';
import type { IDecafComponent } from '../shared/interfaces';
import { DcfButtonComponent } from '../components/button/button.component';
import type { ButtonSize } from '../components/button/theme';
import type { TextSize } from '../text/theme';
import type { ILinkTheme, LinkColor, LinkMode } from './theme';
import { linkTheme } from './theme';

/**
 * @description Accessible link with text, bare and button modes.
 * @summary In `text` and `none` modes renders a native anchor with `ILinkTheme` classes; in
 * `button` mode delegates to `ngx-decaf-button`. Disabled links drop `href`, set
 * `aria-disabled="true"` and `tabindex="-1"` and prevent navigation.
 * @class DcfLinkComponent
 * @example
 * ```html
 * <ngx-decaf-link href="/docs" mode="text" color="primary" size="medium">Docs</ngx-decaf-link>
 * ```
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-link',
  standalone: true,
  imports: [DcfButtonComponent, NgTemplateOutlet],
  templateUrl: './link.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfLinkComponent implements IDecafComponent {
  private readonly elementRef = inject(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** @description Semantic link color; defaults to `primary`. */
  readonly color = input<LinkColor>('primary');

  /** @description Text size preset; defaults to `none` (no size class). */
  readonly size = input<TextSize>('none');

  /** @description Rendering mode; defaults to `text`. */
  readonly mode = input<LinkMode>('text');

  /** @description Destination URL. */
  readonly href = input<string | undefined>(undefined);

  /** @description Anchor target. */
  readonly target = input<string | undefined>(undefined);

  /** @description Caller relationship tokens; `target="_blank"` adds `noopener noreferrer`. */
  readonly rel = input<string | undefined>(undefined);

  /** @description Prevents navigation and applies disabled semantics. */
  readonly disabled = input<boolean>(false);

  /** @description Additional caller CSS classes. */
  readonly className = input<string>('');

  /** @description Consumer theme override input; merged one level deep over {@link linkTheme}. */
  readonly theme = input<Partial<ILinkTheme>>();

  /** @description Effective theme map: {@link linkTheme} merged with the consumer `theme` override. */
  protected readonly resolvedTheme = computed<ILinkTheme>(() => mergeTheme<ILinkTheme>(linkTheme, this.theme()));

  /** @description Safe anchor `rel` value (adds `noopener noreferrer` for `target="_blank"`). */
  readonly resolvedRel = computed<string | undefined>(() => {
    const tokens = (this.rel() ?? '').split(/\s+/).filter(Boolean);
    if (this.target() === '_blank') {
      for (const required of ['noopener', 'noreferrer']) {
        if (!tokens.includes(required)) tokens.push(required);
      }
    }
    return tokens.length ? tokens.join(' ') : undefined;
  });

  /** @description Native anchor class string for `text`/`none` modes. */
  readonly elementClass = computed<string>(() => {
    const theme = this.resolvedTheme();
    const state = this.disabled() ? theme.state.disabled : theme.state.enabled;
    if (this.mode() === 'text') {
      return [theme.base, theme.mode.text, theme.color[this.color()], theme.size[this.size()], state, this.className()]
        .filter(Boolean)
        .join(' ');
    }
    return [theme.base, theme.mode.none, state, this.className()].filter(Boolean).join(' ');
  });

  /** @description Button size mapped from the link size (`medium`/`none` -> `default`). */
  readonly buttonSize = computed<ButtonSize>(() => {
    const size = this.size();
    return size === 'small' || size === 'large' ? size : 'default';
  });

  constructor() {
    effect(() => {
      const isDark = this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Prevents navigation and the default action when the link is disabled.
   * @param {Event} event - Native click event.
   * @return {void}
   */
  handleClick(event: Event): void {
    if (this.disabled()) {
      event.preventDefault();
    }
  }

  /**
   * @description Blocks Enter activation while the link is disabled.
   * @param {KeyboardEvent} event - Native keyboard event.
   * @return {void}
   */
  handleKeydown(event: KeyboardEvent): void {
    if (this.disabled() && event.key === 'Enter') {
      event.preventDefault();
    }
  }
}
