/**
 * @module lib/directives/overlay-panel/overlay-panel.directive
 * @description Lifts a trigger-anchored panel into the browser top layer.
 * @summary Defines the `[dcfOverlayPanel]` attribute directive, which uses the native Popover API
 * (`popover="manual"`) so ancestor `overflow`, `z-index` and transforms cannot clip the panel.
 */
import { afterRenderEffect, DestroyRef, Directive, ElementRef, inject, input, untracked } from '@angular/core';
import type { OverlayAlign, OverlayPlacement } from './overlay-panel.helpers';
import { openOverlayPanel } from './overlay-panel.helpers';

export type { OverlayAlign, OverlayPlacement };

/**
 * @description Shows the host in the top layer, fixed-positioned against an anchor element.
 * @summary The host stays where Angular put it (bindings, projection, inherited palette classes and
 * focus order are unchanged). Without the Popover API the directive does nothing and the host's own
 * CSS positioning applies. Light dismiss stays with the owner of the panel.
 * @class DcfOverlayPanelDirective
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- selector fixed by the design (input-named attribute)
  selector: '[dcfOverlayPanel]',
  standalone: true,
})
export class DcfOverlayPanelDirective {
  /** @description Open state of the panel. */
  readonly dcfOverlayPanel = input.required<boolean>();
  /** @description Trigger the panel is positioned against. */
  readonly overlayAnchor = input.required<HTMLElement | ElementRef<HTMLElement> | null>();
  /** @description Horizontal edge shared with the anchor. */
  readonly overlayAlign = input<OverlayAlign>('start');
  /** @description Preferred side; flips when the panel does not fit and the other side has more room. */
  readonly overlayPlacement = input<OverlayPlacement>('bottom');
  /** @description Makes the panel at least as wide as the anchor. */
  readonly overlayMatchWidth = input(true);
  /** @description Distance in px between anchor and panel. */
  readonly overlayGap = input(4);

  private readonly panel: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private cleanup: (() => void) | null = null;

  constructor() {
    // `write` phase: runs before plain `afterNextRender` callbacks, so the owner can focus into the panel.
    afterRenderEffect({
      write: () => {
        const open = this.dcfOverlayPanel();
        const anchor = this.overlayAnchor();
        untracked(() => {
          this.close();
          const element = anchor instanceof ElementRef ? anchor.nativeElement : anchor;
          if (open && element) this.open(element);
        });
      },
    });
    inject(DestroyRef).onDestroy(() => this.close());
  }

  private open(anchor: HTMLElement): void {
    this.cleanup = openOverlayPanel(this.panel, anchor, {
      align: this.overlayAlign(),
      placement: this.overlayPlacement(),
      matchWidth: this.overlayMatchWidth(),
      gap: this.overlayGap(),
    });
  }

  private close(): void {
    this.cleanup?.();
    this.cleanup = null;
  }
}
