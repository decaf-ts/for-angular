/**
 * @module lib/directives/tooltip
 * @description Standalone directive that dynamically appends a tooltip span to the host element.
 * @summary Exposes {@link DcfTooltipDirective}, a standalone directive that processes tooltip
 * configuration or text strings, optionally truncates visible content, and decorates the host with
 * a `.dcf-tooltip` span. The balloon reveals on hover and on keyboard focus and is dismissed by
 * Escape; host semantics are only written when the host has none of its own, and cleanup removes
 * only attributes the directive wrote.
 */
import { DOCUMENT } from '@angular/common';
import { DestroyRef, Directive, effect, ElementRef, inject, input, Renderer2 } from '@angular/core';
import { DcfTruncatePipe } from '../../pipes/truncate/truncate.pipe';
import { ITooltipConfig } from '../../shared/interfaces';
import type { TooltipColor } from '../../shared/types';
import { tooltipTheme } from './config';

/**
 * @description Standalone attribute directive that appends a `.dcf-tooltip` help balloon.
 * @summary Processes a string or {@link ITooltipConfig} input, renders the balloon when the
 * sanitized text is longer than `limit`, and keeps the host's own role, name and native semantics
 * intact. A `div`, `span` or `i` without a role or name, whose content the directive can judge,
 * receives a naming role (`role="img"`) plus `aria-label`; every other host (native controls,
 * links, custom elements such as `ion-button`, hosts with an existing role or name) is only
 * described through `aria-describedby`. `announce: false` leaves the host untouched
 * and marks the balloon `aria-hidden="true"`.
 * @class DcfTooltipDirective
 * @memberOf module:lib/directives/tooltip
 */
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
   * @description Document used for the Escape listener that works while the host is only hovered.
   */
  private readonly document = inject(DOCUMENT);

  /**
   * @description Destroy callback used to detach listeners and remove directive-owned state.
   */
  private readonly destroyRef = inject(DestroyRef);

  /**
   * @description Module-wide counter backing rendered tooltip ids.
   * @summary Guarantees every rendered bubble carries a unique `aria-describedby` target.
   */
  private static tooltipSequence = 0;

  /**
   * @description Balloon span currently owned by this directive.
   */
  private tooltipElement: HTMLElement | null = null;

  /**
   * @description Role the directive wrote on the host, if it wrote one.
   */
  private writtenRole: string | null = null;

  /**
   * @description `aria-label` the directive wrote on the host, if it wrote one.
   */
  private writtenLabel: string | null = null;

  /**
   * @description `aria-describedby` value the directive wrote on the host, if it wrote one.
   */
  private writtenDescribedBy: string | null = null;

  /**
   * @description Host's `aria-describedby` before the directive appended its tooltip id.
   */
  private previousDescribedBy: string | null = null;

  /**
   * @description Whether the directive added the `dcf-tooltip-parent` class to the host.
   */
  private addedParentClass = false;

  /**
   * @description Whether the pointer is currently over the host (for Escape dismissal).
   */
  private pointerInside = false;

  /**
   * @description Whether focus is currently inside the host (for Escape dismissal).
   */
  private focusInside = false;

  /**
   * @description Whether the last input was a pointer press (keeps mouse focus from revealing).
   */
  private lastInputWasPointer = false;

  constructor() {
    effect(() => {
      this.updateTooltip(this.options());
    });
    this.bindDismissListeners();
  }

  /**
   * @description Attaches the Escape, pointer and focus listeners that control dismissal.
   * @summary Keyboard focus adds `dcf-tooltip-focus`; pointer presses never do, so a mouse click
   * does not leave the balloon stuck open. Escape hides the balloon while hover or keyboard
   * focus remains; leaving the host clears the dismissal so the balloon can open again. The
   * document keydown listener covers the hover-only and Escape cases. Listeners are detached on
   * destroy.
   * @return {void}
   */
  private bindDismissListeners(): void {
    const element = this.element.nativeElement;
    const onKeydown = (event: KeyboardEvent): void => {
      this.lastInputWasPointer = false;
      if (
        (event.key === 'Escape' || event.key === 'Esc') &&
        this.tooltipElement &&
        (this.pointerInside || this.focusInside)
      ) {
        this.renderer.addClass(element, 'dcf-tooltip-dismissed');
      }
    };
    const onPointerDown = (): void => {
      this.lastInputWasPointer = true;
    };
    const onPointerEnter = (): void => {
      this.pointerInside = true;
      this.clearDismissed();
    };
    const onPointerLeave = (): void => {
      this.pointerInside = false;
      this.clearDismissed();
    };
    const onFocusIn = (): void => {
      if (!this.focusInside) {
        this.clearDismissed();
      }
      this.focusInside = true;
      if (!this.lastInputWasPointer) {
        this.renderer.addClass(element, 'dcf-tooltip-focus');
      }
    };
    const onFocusOut = (event: FocusEvent): void => {
      const next = event.relatedTarget as Node | null;
      if (!next || !element.contains(next)) {
        this.focusInside = false;
        this.clearDismissed();
        this.renderer.removeClass(element, 'dcf-tooltip-focus');
      }
    };
    const listeners = [
      this.renderer.listen(element, 'keydown', onKeydown),
      this.renderer.listen(this.document, 'keydown', onKeydown),
      this.renderer.listen(this.document, 'pointerdown', onPointerDown),
      this.renderer.listen(element, 'mouseenter', onPointerEnter),
      this.renderer.listen(element, 'mouseleave', onPointerLeave),
      this.renderer.listen(element, 'focusin', onFocusIn),
      this.renderer.listen(element, 'focusout', onFocusOut),
    ];
    this.destroyRef.onDestroy(() => {
      for (const unlisten of listeners) {
        unlisten();
      }
      this.cleanup();
    });
  }

  /**
   * @description Clears the Escape dismissal so the balloon can reveal again.
   * @return {void}
   */
  private clearDismissed(): void {
    this.renderer.removeClass(this.element.nativeElement, 'dcf-tooltip-dismissed');
  }

  /**
   * @description Removes directive-owned balloon and restores only the host attributes it wrote.
   * @return {void}
   */
  private cleanup(): void {
    const element = this.element.nativeElement;
    if (this.tooltipElement) {
      if (this.tooltipElement.parentNode === element) {
        this.renderer.removeChild(element, this.tooltipElement);
      }
      this.tooltipElement = null;
    }
    if (this.writtenRole !== null && element.getAttribute('role') === this.writtenRole) {
      this.renderer.removeAttribute(element, 'role');
    }
    if (this.writtenLabel !== null && element.getAttribute('aria-label') === this.writtenLabel) {
      this.renderer.removeAttribute(element, 'aria-label');
    }
    if (this.writtenDescribedBy !== null && element.getAttribute('aria-describedby') === this.writtenDescribedBy) {
      if (this.previousDescribedBy === null) {
        this.renderer.removeAttribute(element, 'aria-describedby');
      } else {
        this.renderer.setAttribute(element, 'aria-describedby', this.previousDescribedBy);
      }
    }
    if (this.addedParentClass) {
      this.renderer.removeClass(element, 'dcf-tooltip-parent');
    }
    this.renderer.removeClass(element, 'dcf-tooltip-focus');
    this.renderer.removeClass(element, 'dcf-tooltip-dismissed');
    this.writtenRole = null;
    this.writtenLabel = null;
    this.writtenDescribedBy = null;
    this.previousDescribedBy = null;
    this.addedParentClass = false;
  }

  /**
   * @description Whether the host already carries semantics the directive must not replace.
   * @summary Keeps authored roles and accessible names (`aria-label`, `aria-labelledby`, `title`).
   * The directive names only a `div`, `span` or `i` whose content it can judge: any other element
   * (native control, table cell, heading, custom element) keeps its own semantics, because a custom
   * element may hold its control in shadow DOM or render it after this check. The same applies to a
   * generic host around an interactive descendant or around a custom element that is not hidden
   * from assistive technology (`aria-hidden="true"`).
   * @param {HTMLElement} element - Host element.
   * @return {boolean} `true` when the host keeps its own role and name.
   */
  private hostKeepsItsSemantics(element: HTMLElement): boolean {
    const role = element.getAttribute('role');
    if (role && role.trim().length > 0) {
      return true;
    }
    for (const attribute of ['aria-label', 'aria-labelledby', 'title']) {
      const value = element.getAttribute(attribute);
      if (value && value.trim().length > 0) {
        return true;
      }
    }
    if (!['DIV', 'SPAN', 'I'].includes(element.tagName)) {
      return true;
    }
    if (element.querySelector('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])') !== null) {
      return true;
    }
    return Array.from(element.querySelectorAll('*')).some(
      (child) => child.tagName.includes('-') && !child.closest('[aria-hidden="true"]')
    );
  }

  /**
   * @description Gives a generic host without semantics a role that allows an accessible name.
   * @summary Writes `role="img"` instead of `role="button"` (a help icon is not an action) and
   * `aria-label` with the sanitized tooltip text. Attributes already present on the host are
   * left untouched, and cleanup removes only values the directive wrote.
   * @param {HTMLElement} element - Host element.
   * @param {string} value - Sanitized tooltip text used as the accessible name.
   * @return {void}
   */
  private applyHostSemantics(element: HTMLElement, value: string): void {
    if (this.hostKeepsItsSemantics(element)) {
      return;
    }
    const role = 'img';
    this.writtenRole = role;
    this.writtenLabel = value;
    this.renderer.setAttribute(element, 'role', role);
    this.renderer.setAttribute(element, 'aria-label', value);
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
    this.cleanup();

    const rawText = options.text == null ? '' : String(options.text);
    if (rawText.trim().length > 0) {
      const value = this.truncatePipe.sanitize(rawText);
      const limit = options.limit ?? 30;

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
        // The balloon is exposed only as the host's description: aria-hidden keeps its text
        // out of a native host's content name while aria-describedby still resolves it.
        this.renderer.setAttribute(tooltip, 'aria-hidden', 'true');

        const announce = options.announce !== false;
        if (announce) {
          this.applyHostSemantics(element, value);
          const previous = element.getAttribute('aria-describedby');
          this.previousDescribedBy = previous && previous.trim().length > 0 ? previous : null;
          this.writtenDescribedBy = this.previousDescribedBy ? `${this.previousDescribedBy} ${tooltipId}` : tooltipId;
          this.renderer.setAttribute(element, 'aria-describedby', this.writtenDescribedBy);
        }

        this.renderer.appendChild(tooltip, this.renderer.createText(value));
        this.renderer.appendChild(element, tooltip);
        this.tooltipElement = tooltip;
        if (!element.classList.contains('dcf-tooltip-parent')) {
          this.renderer.addClass(element, 'dcf-tooltip-parent');
          this.addedParentClass = true;
        }
      }
    }
  }
}
