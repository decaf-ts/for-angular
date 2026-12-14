import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from "@angular/core";
import type { HarnessRailItem } from "../types";

/**
 * @description Primary navigation rail rendering a vertical list of items.
 * @summary Renders each {@link HarnessRailItem} as an accessible button, shows
 * an icon or the label's first letter, and emits the activated item. Disabled
 * items are ignored. The rail switches to a horizontal layout on narrow screens.
 *
 * @example
 * ```html
 * <ngx-decaf-harness-rail
 *   [items]="items"
 *   (itemActivated)="onActivate($event)"
 * />
 * ```
 *
 * @category HarnessUI
 */
@Component({
  selector: "ngx-decaf-harness-rail",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="harness-rail" [attr.aria-label]="label()">
      <ul class="harness-rail__list" role="list">
        @for (item of items(); track item.id) {
          <li class="harness-rail__item">
            <button
              type="button"
              class="harness-rail__button"
              [class.is-active]="item.active"
              [disabled]="item.disabled"
              [attr.aria-current]="item.active ? 'page' : null"
              [attr.aria-label]="item.ariaLabel || item.label"
              (click)="activate(item)"
            >
              <span class="harness-rail__glyph" aria-hidden="true">
                @if (item.icon) {
                  {{ item.icon }}
                } @else {
                  {{ item.label.charAt(0) }}
                }
              </span>
              @if (item.badge !== null && item.badge !== undefined && item.badge !== "") {
                <span class="harness-rail__badge">{{ item.badge }}</span>
              }
            </button>
          </li>
        }
      </ul>
    </nav>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
      }
      .harness-rail {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--dcf-alias-space-1, 0.25rem);
        height: 100%;
        padding: var(--dcf-alias-space-2, 0.5rem) 0;
        background: var(--dcf-alias-surface-rail, Canvas);
        border-right: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
      }
      .harness-rail__list {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--dcf-alias-space-1, 0.25rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-rail__item {
        display: block;
      }
      .harness-rail__button {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        padding: 0;
        border: 1px solid transparent;
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: transparent;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font: inherit;
        cursor: pointer;
        transition:
          background-color 120ms ease,
          color 120ms ease;
      }
      .harness-rail__button:hover:not(:disabled) {
        background: var(
          --dcf-alias-surface-interactive-hover,
          color-mix(in srgb, CanvasText 8%, transparent)
        );
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-rail__button:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-rail__button.is-active {
        background: var(
          --dcf-alias-brand-soft,
          color-mix(in srgb, Highlight 16%, transparent)
        );
        color: var(--dcf-alias-brand-primary, CanvasText);
      }
      .harness-rail__button:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .harness-rail__glyph {
        font-size: 1.125rem;
        line-height: 1;
        text-transform: uppercase;
      }
      .harness-rail__badge {
        position: absolute;
        top: 2px;
        right: 2px;
        min-width: 16px;
        padding: 0 4px;
        border-radius: 999px;
        background: var(--dcf-alias-state-danger, ActiveText);
        color: var(--dcf-alias-text-on-danger, Canvas);
        font-size: 0.625rem;
        font-weight: 600;
        line-height: 16px;
        text-align: center;
      }
      @media (max-width: 768px) {
        .harness-rail {
          flex-direction: row;
          justify-content: space-around;
          padding: 0 var(--dcf-alias-space-2, 0.5rem);
          border-right: none;
        }
        .harness-rail__list {
          flex-direction: row;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .harness-rail__button {
          transition: none;
        }
      }
    `,
  ],
})
export class HarnessRailComponent {
  /** Items rendered in the rail, in display order. */
  readonly items = input<readonly HarnessRailItem[]>([]);
  /** Accessible label applied to the rail navigation landmark. */
  readonly label = input("Primary");

  /** Emits the item the user activated; disabled items are never emitted. */
  readonly itemActivated = output<HarnessRailItem>();

  /**
   * @description Activates an item unless it is disabled.
   * @param {HarnessRailItem} item Item to activate.
   * @returns {void}
   */
  activate(item: HarnessRailItem): void {
    if (item.disabled) {
      return;
    }
    this.itemActivated.emit(item);
  }
}
