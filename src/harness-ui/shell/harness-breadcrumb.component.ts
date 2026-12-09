import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from "@angular/core";
import type { HarnessBreadcrumbItem } from "../types";

/**
 * @description Breadcrumb trail rendering a sequence of navigation items.
 * @summary Renders each {@link HarnessBreadcrumbItem} as a link or button and
 * marks the trailing/current item as the current page. Selecting an item emits
 * it through `navigate`; the default browser navigation is prevented so the
 * host controls routing.
 *
 * @example
 * ```html
 * <ngx-decaf-harness-breadcrumb
 *   [items]="trail"
 *   (navigate)="go($event)"
 * />
 * ```
 *
 * @category HarnessUI
 */
@Component({
  selector: "ngx-decaf-harness-breadcrumb",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="harness-breadcrumb" [attr.aria-label]="label()">
      <ol class="harness-breadcrumb__list">
        @for (item of items(); track item.id; let last = $last) {
          <li class="harness-breadcrumb__item">
            @if (!item.current && !last) {
              @if (item.href) {
                <a
                  class="harness-breadcrumb__link"
                  [href]="item.href"
                  (click)="select($event, item)"
                  >{{ item.label }}</a
                >
              } @else {
                <button
                  type="button"
                  class="harness-breadcrumb__link"
                  (click)="select($event, item)"
                >
                  {{ item.label }}
                </button>
              }
            } @else {
              <span class="harness-breadcrumb__current" aria-current="page">{{ item.label }}</span>
            }
            @if (!last) {
              <span class="harness-breadcrumb__separator" aria-hidden="true">/</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
      }
      .harness-breadcrumb__list {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--dcf-alias-space-1, 0.25rem);
        margin: 0;
        padding: 0;
        list-style: none;
        font-size: 0.8125rem;
      }
      .harness-breadcrumb__item {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-1, 0.25rem);
        min-width: 0;
      }
      .harness-breadcrumb__link {
        display: inline-flex;
        align-items: center;
        max-width: 18ch;
        padding: 2px 4px;
        border: none;
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        background: transparent;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font: inherit;
        text-decoration: none;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        cursor: pointer;
      }
      .harness-breadcrumb__link:hover {
        background: var(
          --dcf-alias-surface-interactive-hover,
          color-mix(in srgb, CanvasText 8%, transparent)
        );
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-breadcrumb__link:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-breadcrumb__current {
        max-width: 32ch;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--dcf-alias-text-primary, CanvasText);
        font-weight: 600;
      }
      .harness-breadcrumb__separator {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
      }
    `,
  ],
})
export class HarnessBreadcrumbComponent {
  /** Items rendered in the trail, in display order. */
  readonly items = input<readonly HarnessBreadcrumbItem[]>([]);
  /** Accessible label applied to the breadcrumb navigation landmark. */
  readonly label = input("Breadcrumb");

  /** Emits the item the user selected. */
  readonly navigate = output<HarnessBreadcrumbItem>();

  /**
   * @description Handles selection of a breadcrumb item.
   * @param {Event} event Originating click event.
   * @param {HarnessBreadcrumbItem} item Selected item.
   * @returns {void}
   */
  select(event: Event, item: HarnessBreadcrumbItem): void {
    event.preventDefault();
    this.navigate.emit(item);
  }
}
