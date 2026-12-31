/**
 * @module lib/directives/tooltip
 * @description Standalone directive that renders a top-layer tooltip bubble while hovered or keyboard focused.
 * @summary Exposes {@link DcfTooltipDirective}, a standalone directive that processes tooltip
 * configuration or text strings, optionally truncates visible content, and builds a `.dcf-tooltip`
 * bubble inside the host only while it is shown (pointer inside or keyboard focus inside, not
 * dismissed). The bubble is lifted to the top layer through the shared overlay-panel helper. Host
 * semantics are only written when the host has none of its own, and cleanup removes only
 * attributes the directive wrote.
 */
import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  AfterRenderRef,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  Renderer2,
  untracked,
} from '@angular/core';
import { DcfTruncatePipe } from '../../pipes/truncate/truncate.pipe';
import { ITooltipConfig } from '../../shared/interfaces';
import type { TooltipColor } from '../../shared/types';
import { openOverlayPanel } from '../overlay-panel/overlay-panel.helpers';
import { tooltipTheme } from './config';

/**
 * @description Standalone attribute directive that appends a `.dcf-tooltip` help balloon.
 * @summary Processes a string or {@link ITooltipConfig} input, renders the balloon when the
 * sanitized text is longer than `limit`, and keeps the host's own role, name and native semantics
 * intact. A `div`, `span` or `i` without a role or name, whose content the directive can judge,
 * receives a naming role (`role="img"`) plus `aria-label`. A host with no text or label of its
 * own (icon elements included) is named after render, even when the text is too short for a
 * balloon: icon-only native controls, unlabelled form controls, icon-only `ion-button`, other
 * nameless `ion-*` elements and a wrapper around an unnamed control get `aria-label` without a
 * role change, while an icon-only `ngx-decaf-button` and a wrapper around an unnamed control get
 * `role="group"`. Every other host (table cells, named controls and hosts with their own name) is
 * only described through `aria-describedby`. `announce: false` leaves the host untouched and
 * marks the balloon `aria-hidden="true"`.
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
   * @description Injector used to schedule the after-render naming from inside the effect.
   */
  private readonly injector = inject(Injector);

  /**
   * @description Naming scheduled for after the next render, if one is pending.
   */
  private pendingName: AfterRenderRef | null = null;

  /**
   * @description Module-wide counter backing rendered tooltip ids.
   * @summary Guarantees every rendered bubble carries a unique `aria-describedby` target.
   */
  private static tooltipSequence = 0;

  /**
   * @description Balloon span currently owned by this directive (present only while shown).
   */
  private tooltipElement: HTMLElement | null = null;

  /**
   * @description Cleanup returned by the top-layer positioning helper for the shown bubble.
   */
  private tooltipCleanup: (() => void) | null = null;

  /**
   * @description Bubble data stored by the last options update; `null` when the text does not qualify.
   * @summary `text` is the sanitized balloon text, `placement` the preferred side (`over` maps to
   * `top`), `color` the theme fill and `announce` whether the host description is written.
   */
  private pendingBubble: { text: string; placement: 'top' | 'bottom'; color: TooltipColor; announce: boolean } | null =
    null;

  /**
   * @description Whether Escape dismissed the bubble until the pointer and focus leave.
   */
  private dismissed = false;

  /**
   * @description Whether keyboard focus (not pointer-press focus) is inside the host.
   */
  private keyboardFocusInside = false;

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
   * @description Attaches the Escape, pointer and focus listeners that control the bubble.
   * @summary Keyboard focus (not pointer-press focus) and pointer hover each drive `sync()`; Escape
   * dismisses the bubble until the pointer and focus leave; a pointer press never counts as
   * keyboard focus. The document keydown listener covers the hover-only and Escape cases.
   * Listeners are detached on destroy.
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
        this.dismissed = true;
        this.sync();
      }
    };
    const onPointerDown = (): void => {
      this.lastInputWasPointer = true;
    };
    const onPointerEnter = (): void => {
      this.pointerInside = true;
      this.sync();
    };
    const onPointerLeave = (): void => {
      this.pointerInside = false;
      if (!this.keyboardFocusInside) {
        this.clearDismissed();
      }
      this.sync();
    };
    const onFocusIn = (): void => {
      if (!this.focusInside) {
        this.clearDismissed();
      }
      this.focusInside = true;
      if (!this.lastInputWasPointer) {
        this.keyboardFocusInside = true;
      }
      this.sync();
    };
    const onFocusOut = (event: FocusEvent): void => {
      const next = event.relatedTarget as Node | null;
      if (!next || !element.contains(next)) {
        this.focusInside = false;
        this.keyboardFocusInside = false;
        if (!this.pointerInside) {
          this.clearDismissed();
        }
        this.sync();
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
    this.dismissed = false;
  }

  /**
   * @description Reconciles the DOM bubble with the current visibility condition.
   * @summary Shown = the stored text qualifies, the pointer or keyboard focus is inside, and the
   * bubble was not dismissed. Builds the span and writes `aria-describedby` when it becomes shown;
   * runs the positioning cleanup, removes the span and restores `aria-describedby` when hidden.
   * @return {void}
   */
  private sync(): void {
    const qualifies = this.pendingBubble !== null;
    const shown = qualifies && (this.pointerInside || this.keyboardFocusInside) && !this.dismissed;
    if (shown && !this.tooltipElement) {
      this.showBubble();
    } else if (!shown && this.tooltipElement) {
      this.removeBubble();
    }
  }

  /**
   * @description Builds the bubble span for the stored options and lifts it to the top layer.
   * @return {void}
   */
  private showBubble(): void {
    const bubble = this.pendingBubble;
    if (!bubble || this.tooltipElement) {
      return;
    }
    const element = this.element.nativeElement;
    const tooltip = this.renderer.createElement('span');
    this.renderer.addClass(tooltip, 'dcf-tooltip');
    this.renderer.addClass(tooltip, `dcf-tooltip-${bubble.placement}`);
    for (const cls of tooltipTheme.base.split(' ').filter(Boolean)) {
      this.renderer.addClass(tooltip, cls);
    }
    for (const cls of tooltipTheme.color[bubble.color].split(' ').filter(Boolean)) {
      this.renderer.addClass(tooltip, cls);
    }
    const tooltipId = `dcf-tooltip-${DcfTooltipDirective.tooltipSequence++}`;
    this.renderer.setAttribute(tooltip, 'id', tooltipId);
    // The balloon is exposed only as the host's description: aria-hidden keeps its text
    // out of a native host's content name while aria-describedby still resolves it.
    this.renderer.setAttribute(tooltip, 'aria-hidden', 'true');
    if (bubble.announce) {
      const previous = element.getAttribute('aria-describedby');
      this.previousDescribedBy = previous && previous.trim().length > 0 ? previous : null;
      this.writtenDescribedBy = this.previousDescribedBy ? `${this.previousDescribedBy} ${tooltipId}` : tooltipId;
      this.renderer.setAttribute(element, 'aria-describedby', this.writtenDescribedBy);
    }
    this.renderer.appendChild(tooltip, this.renderer.createText(bubble.text));
    this.renderer.appendChild(element, tooltip);
    this.tooltipElement = tooltip;
    this.tooltipCleanup = openOverlayPanel(tooltip, element, {
      align: 'center',
      placement: bubble.placement,
      matchWidth: false,
      gap: 0,
      inheritColor: false,
      constrain: false,
      onPlace: (side, left, anchorRect) => {
        tooltip.classList.remove('dcf-tooltip-top', 'dcf-tooltip-bottom');
        tooltip.classList.add(`dcf-tooltip-${side}`);
        const anchorCentre = anchorRect.left + anchorRect.width / 2;
        tooltip.style.setProperty('--dcf-tooltip-arrow', `${anchorCentre - left}px`);
      },
    });
  }

  /**
   * @description Removes the shown bubble, its listeners and the host description it wrote.
   * @return {void}
   */
  private removeBubble(): void {
    const element = this.element.nativeElement;
    this.tooltipCleanup?.();
    this.tooltipCleanup = null;
    if (this.tooltipElement) {
      if (this.tooltipElement.parentNode === element) {
        this.renderer.removeChild(element, this.tooltipElement);
      }
      this.tooltipElement = null;
    }
    if (this.writtenDescribedBy !== null && element.getAttribute('aria-describedby') === this.writtenDescribedBy) {
      if (this.previousDescribedBy === null) {
        this.renderer.removeAttribute(element, 'aria-describedby');
      } else {
        this.renderer.setAttribute(element, 'aria-describedby', this.previousDescribedBy);
      }
    }
    this.writtenDescribedBy = null;
    this.previousDescribedBy = null;
  }

  /**
   * @description Removes directive-owned balloon and restores only the host attributes it wrote.
   * @return {void}
   */
  private cleanup(): void {
    const element = this.element.nativeElement;
    this.pendingName?.destroy();
    this.pendingName = null;
    this.removeBubble();
    this.pendingBubble = null;
    if (this.writtenRole !== null && element.getAttribute('role') === this.writtenRole) {
      this.renderer.removeAttribute(element, 'role');
    }
    if (this.writtenLabel !== null && element.getAttribute('aria-label') === this.writtenLabel) {
      this.renderer.removeAttribute(element, 'aria-label');
    }
    if (this.addedParentClass) {
      this.renderer.removeClass(element, 'dcf-tooltip-parent');
    }
    this.writtenRole = null;
    this.writtenLabel = null;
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
   * @description Whether a form control already has an accessible name from a label or value.
   * @summary Checks a wrapping `<label>`, a `<label for>` bound to the control id and the
   * `value` of button-like inputs. Explicit ARIA names, `title` and `placeholder` are checked
   * by the caller.
   * @param {HTMLElement} element - Form control to inspect.
   * @return {boolean} `true` when a label or value names the control.
   */
  private formControlHasName(element: HTMLElement): boolean {
    if (element.tagName === 'INPUT') {
      const type = (element.getAttribute('type') ?? 'text').toLowerCase();
      if (
        ['submit', 'button', 'reset'].includes(type) &&
        (element.getAttribute('value') ?? '').trim().length > 0
      ) {
        return true;
      }
      if (type === 'image' && (element.getAttribute('alt') ?? '').trim().length > 0) {
        return true;
      }
    }
    const label = element.closest('label');
    if (label && (label.textContent ?? '').trim().length > 0) {
      return true;
    }
    const id = element.getAttribute('id');
    if (!id) {
      return false;
    }
    const root = element.getRootNode() as ParentNode;
    if (typeof root.querySelectorAll !== 'function') {
      return false;
    }
    return Array.from(root.querySelectorAll('label[for]')).some(
      (candidate) => candidate.getAttribute('for') === id && (candidate.textContent ?? '').trim().length > 0
    );
  }

  /**
   * @description Whether an inner control already exposes an accessible name.
   * @summary Reads explicit attributes, associated labels, content text and named labelled
   * descendants. Used to leave wrappers alone when every control they hold is already named.
   * @param {Element} control - Control element to inspect.
   * @return {boolean} `true` when the control is named by content, attribute or associated label.
   */
  private controlHasName(control: Element): boolean {
    for (const attribute of ['aria-label', 'aria-labelledby', 'title']) {
      if ((control.getAttribute(attribute) ?? '').trim().length > 0) {
        return true;
      }
    }
    if (control.tagName === 'IMG' && (control.getAttribute('alt') ?? '').trim().length > 0) {
      return true;
    }
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(control.tagName)) {
      if ((control.getAttribute('placeholder') ?? '').trim().length > 0) {
        return true;
      }
      return this.formControlHasName(control as HTMLElement);
    }
    if ((control.textContent ?? '').trim().length > 0) {
      return true;
    }
    return (
      control.querySelector('[aria-label], [aria-labelledby], [title], img[alt]:not([alt=""]), svg title') !== null
    );
  }

  /**
   * @description Names a host that has no text and no label of its own.
   * @summary Runs after render, when child templates, bound text and third party custom elements
   * exist. Icon-only native `button` and `a`, unlabelled form controls, icon-only `ion-button`,
   * other nameless `ion-*` elements and a wrapper around an unnamed control get `aria-label`;
   * native controls and `ion-*` elements never receive a role from the directive. An icon-only
   * `ngx-decaf-button` and a wrapper around an unnamed control get `role="group"` so their
   * content stays exposed; `role="img"` is used for text-level hosts and icons. An authored role
   * is kept and only gets `aria-label`; so do headings and other native elements. Hosts that
   * already have a name, table cells, `alt=""` images and roles `none`, `presentation` or
   * `generic` are left untouched.
   * @param {HTMLElement} element - Host element.
   * @param {string} value - Sanitized tooltip text used as the accessible name.
   * @return {void}
   */
  private nameNamelessHost(element: HTMLElement, value: string): void {
    const tag = element.tagName;
    const isIcon = tag === 'ION-ICON' || tag === 'NGX-DECAF-ICON';
    const isIonic = tag.startsWith('ION-') && !isIcon;
    const isFormControl = /^(INPUT|SELECT|TEXTAREA)$/.test(tag);
    const isNativeControl = /^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(tag);
    const role = element.getAttribute('role')?.trim();
    if (
      ['TD', 'TH', 'SUMMARY'].includes(tag) ||
      ['none', 'presentation', 'generic'].includes(role ?? '') ||
      ['aria-label', 'aria-labelledby', 'title', 'alt'].some((name) => element.hasAttribute(name)) ||
      ((isFormControl || tag.startsWith('ION-')) && (element.getAttribute('placeholder') ?? '').trim().length > 0) ||
      (tag.startsWith('ION-') && (element.getAttribute('label') ?? '').trim().length > 0)
    ) {
      return;
    }
    const content = element.cloneNode(true) as HTMLElement;
    content.querySelectorAll('.dcf-tooltip, [aria-hidden="true"]').forEach((node) => node.remove());
    const labelled = '[aria-label], [aria-labelledby], [title], img[alt]:not([alt=""]), svg title';
    if (!isFormControl && (content.textContent?.trim() || content.querySelector(labelled))) {
      return;
    }
    if (isFormControl && this.formControlHasName(element)) {
      return;
    }
    if (isNativeControl || isIonic) {
      this.writtenLabel = value;
      this.renderer.setAttribute(element, 'aria-label', value);
      return;
    }
    const interactive = Array.from(
      element.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter((node) => !node.closest('.dcf-tooltip') && !node.closest('[aria-hidden="true"]'));
    const controls = interactive.filter((node) => /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(node.tagName));
    if (!isIcon) {
      if (controls.length > 0 && controls.every((control) => this.controlHasName(control))) {
        return;
      }
      if (controls.length === 0 && interactive.length > 0) {
        return;
      }
    }
    const holdsControl = interactive.length > 0;
    const opaque =
      holdsControl ||
      (tag.includes('-') && !isIcon) ||
      Array.from(content.querySelectorAll('*')).some(
        (child) => child.tagName.includes('-') && !/^(ION|NGX-DECAF)-ICON$/.test(child.tagName)
      );
    if (!role) {
      if (opaque) {
        this.writtenRole = 'group';
      } else if (isIcon || /^(DIV|SPAN|I|P|ABBR|B|EM|STRONG|SMALL|SUB|SUP)$/.test(tag)) {
        this.writtenRole = 'img';
      }
      if (this.writtenRole) {
        this.renderer.setAttribute(element, 'role', this.writtenRole);
      }
    }
    this.writtenLabel = value;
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

        const announce = options.announce !== false;
        this.pendingBubble = {
          text: value,
          placement: options.position === 'bottom' ? 'bottom' : 'top',
          color,
          announce,
        };
        if (announce) {
          this.applyHostSemantics(element, value);
        }
        if (!element.classList.contains('dcf-tooltip-parent')) {
          this.renderer.addClass(element, 'dcf-tooltip-parent');
          this.addedParentClass = true;
        }
      }

      if (options.announce !== false && this.writtenLabel === null) {
        this.pendingName = untracked(() =>
          afterNextRender(() => this.nameNamelessHost(element, value), { injector: this.injector })
        );
      }
    }
    this.sync();
  }
}
