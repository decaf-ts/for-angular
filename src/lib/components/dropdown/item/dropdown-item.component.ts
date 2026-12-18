import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, output, OutputEmitterRef } from '@angular/core';
import { Router } from '@angular/router';
import { IDecafComponent } from '../../../shared/interfaces';
import { mergeTheme } from '../../../shared/helpers';
import type { IDropdownItemTheme } from './theme';
import { dropdownItemTheme } from './theme';

/**
 * @module lib/components/dropdown/item/dropdown-item
 * @description Dropdown item component module.
 * @summary Provides {@link DcfDropdownItemComponent}, the row entry projected inside
 * {@link DcfDropdownComponent}. Renders a single always-present button so `<ng-content>`
 * reliably projects the caller content (a conditional `@if`/`@else` around the slot drops
 * the projection); a `route` navigates programmatically instead of emitting.
 */
@Component({
  selector: 'ngx-decaf-dropdown-item',
  templateUrl: './dropdown-item.component.html',
  imports: [CommonModule],
})
export class DcfDropdownItemComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IDropdownItemTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IDropdownItemTheme>(() => mergeTheme<IDropdownItemTheme>(dropdownItemTheme, this.theme()));

  readonly route = input<string>('');
  readonly disabled = input(false);

  /**
   * @description Optional accessible name for the item button.
   * @summary Rendered as `aria-label` on the item button; required for icon-only items so they
   * can be announced. When omitted the projected content supplies the name.
   */
  readonly ariaLabel = input<string | undefined>(undefined);

  /**
   * @description Optional checked state that turns the item into a menu radio item.
   * @summary When set to a boolean, the item renders `role="menuitemradio"` and exposes
   * `aria-checked`; when undefined, it keeps the plain `role="menuitem"` without `aria-checked`.
   */
  readonly checked = input<boolean | undefined>(undefined);

  readonly className = input<string>('');

  /**
   * @description Output event emitted when the component is clicked without a route.
   * @summary Publishes click payloads after the shared click subject applies its debounce window.
   * @type {OutputEmitterRef<Event>}
   */
  clickEvent: OutputEmitterRef<Event> = output<Event>();

  baseClassName = input('');

  /**
   * @description Router used for route-item navigation.
   * @summary Route items navigate imperatively: the single projected button cannot carry
   * `routerLink` (an anchor would drop the content projection the same way `@if` does).
   * @type {Router}
   */
  private readonly router: Router = inject(Router);

  /**
   * @description Resolved composite CSS classes for the host element.
   * @summary Combines the configured base and additional class names into the trimmed class string used for styling.
   * @return {string} Composite CSS class string.
   */
  get elementClass(): string {
    return `${this.baseClassName() || this.resolvedTheme().base} ${this.className()}`.trim();
  }

  /**
   * @description Handles the item click.
   * @summary Navigates when a `route` is configured; otherwise emits the click payload.
   * @param {Event} event - The originating DOM event.
   * @return {void} Does not return a value.
   */
  handleClick(event: Event): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }
    const route = this.route();
    if (route?.length) {
      void this.router.navigateByUrl(route);
      return;
    }
    event.preventDefault();
    this.clickEvent.emit(event);
  }
}
