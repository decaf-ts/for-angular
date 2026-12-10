/**
 * @module lib/directives/tooltip
 * @description Standalone directive that dynamically appends a tooltip span to the host element.
 * @summary Exposes {@link DcfTooltipDirective}, a standalone directive that processes tooltip
 * configuration or text strings, optionally truncates visible content, and decorates the host with
 * a `.dcf-tooltip` span.
 */
import { Directive, effect, ElementRef, inject, input, Renderer2 } from '@angular/core';
import { DcfTruncatePipe } from '../../pipes/truncate/truncate.pipe';
import { ITooltipConfig } from '../../shared/interfaces';
import type { TooltipColor } from '../../shared/types';
import { tooltipTheme } from './config';

@Directive({
  selector: '[ngx-decaf-tooltip]',
  providers: [DcfTruncatePipe],
  standalone: true,
})
export class DcfTooltipDirective {
  /**
   * @description Tooltip configuration object or string label.
   */
  readonly options = input<string | ITooltipConfig>({ text: '' }, { alias: 'ngx-decaf-tooltip' });

  /**
   * @description Injected host ElementRef.
   */
  element: ElementRef<HTMLElement> = inject(ElementRef);

  /**
   * @description Injected Angular Renderer2 for DOM manipulation.
   */
  renderer: Renderer2 = inject(Renderer2);

  /**
   * @description Injected DcfTruncatePipe for text truncation and sanitization.
   */
  truncatePipe: DcfTruncatePipe = inject(DcfTruncatePipe);

  /**
   * @description Module-wide counter backing rendered tooltip ids.
   * @summary Guarantees every rendered bubble carries a unique `aria-describedby` target.
   */
  private static tooltipSequence = 0;

  constructor() {
    effect(() => {
      this.updateTooltip(this.options());
    });
  }

  /**
   * @description Updates host element content and tooltip decoration.
   * @param {string | ITooltipConfig} rawOptions - Raw input value.
   * @return {void}
   */
  private updateTooltip(rawOptions: string | ITooltipConfig): void {
    const defaultPosition = typeof rawOptions === 'string' ? 'bottom' : 'top';
    const parsedConfig: Partial<ITooltipConfig> =
      typeof rawOptions === 'string' ? { text: rawOptions, position: 'bottom', trail: '...' } : rawOptions || {};

    const options: ITooltipConfig = {
      text: parsedConfig.text ?? '',
      truncate: false,
      limit: 30,
      position: defaultPosition,
      ...parsedConfig,
    };
    const color: TooltipColor = options.color ?? 'dark';

    const element = this.element.nativeElement;

    // Remove any existing tooltip element
    const existingTooltip = element.querySelector('.dcf-tooltip');
    if (existingTooltip) {
      this.renderer.removeChild(element, existingTooltip);
    }

    if (options.text && options.text.trim().length > 0) {
      const value = this.truncatePipe.sanitize(options.text);
      const limit = options.limit ?? 30;

      // Announcement contract (A7): the focusable host is named by its tooltip text; the
      // rendered bubble (when any) becomes the host's aria-describedby target.
      this.renderer.setAttribute(element, 'role', 'button');
      this.renderer.setAttribute(element, 'aria-label', value);

      if (value.length > limit) {
        if (options.truncate) {
          const truncatedText = this.truncatePipe.transform(value, limit, options.trail ?? '...');
          this.renderer.setProperty(element, 'innerHTML', '');
          const textNode = this.renderer.createText(truncatedText);
          this.renderer.appendChild(element, textNode);
        }

        const tooltip = this.renderer.createElement('span');
        this.renderer.addClass(tooltip, 'dcf-tooltip');
        this.renderer.addClass(tooltip, `dcf-tooltip-${options.position ?? 'top'}`);
        for (const cls of tooltipTheme.base.split(' ').filter(Boolean)) {
          this.renderer.addClass(tooltip, cls);
        }
        for (const cls of tooltipTheme.color[color].split(' ').filter(Boolean)) {
          this.renderer.addClass(tooltip, cls);
        }
        const tooltipId = `dcf-tooltip-${DcfTooltipDirective.tooltipSequence++}`;
        this.renderer.setAttribute(tooltip, 'id', tooltipId);
        this.renderer.appendChild(tooltip, this.renderer.createText(value));
        this.renderer.appendChild(element, tooltip);
        this.renderer.setAttribute(element, 'aria-describedby', tooltipId);
        this.renderer.addClass(element, 'dcf-tooltip-parent');
      }
    }
  }
}
