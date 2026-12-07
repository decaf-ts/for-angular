/**
 * @module for-angular/primitives/primitive-badge.component
 * @description Badge primitive for decorated-model rendering.
 * @summary Renders a compact status/value pill with a tone and an optional
 * label. Badges are the primitive used for `@uielement("badge")`-style
 * decorated fields.
 *
 * @link {@link PrimitiveBadgeComponent}
 */

import { ChangeDetectionStrategy, Component, Input } from "@angular/core";
import type { PrimitiveTone } from "./types";

/**
 * @description Tone-aware badge primitive.
 * @class PrimitiveBadgeComponent
 * @example
 * <ngx-decaf-primitive-badge label="Status" value="Live" tone="success" />
 */
@Component({
  selector: "ngx-decaf-primitive-badge",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="dcf-primitive-badge" [attr.data-tone]="tone">
      @if (label) {
        <span class="dcf-primitive-badge__label">{{ label }}</span>
      }
      <span class="dcf-primitive-badge__value">{{ value }}</span>
    </span>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
      }
      .dcf-primitive-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        padding: 0.125rem 0.5rem;
        border-radius: 999px;
        background: var(--dcf-badge-bg, #f3f4f6);
        color: var(--dcf-badge-color, #374151);
        font-size: 0.75rem;
        font-weight: 600;
        line-height: 1.4;
        white-space: nowrap;
      }
      .dcf-primitive-badge__label {
        font-weight: 500;
        opacity: 0.75;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .dcf-primitive-badge[data-tone="accent"] {
        background: var(--dcf-tone-accent-bg, #dbeafe);
        color: var(--dcf-tone-accent, #1d4ed8);
      }
      .dcf-primitive-badge[data-tone="success"] {
        background: var(--dcf-tone-success-bg, #dcfce7);
        color: var(--dcf-tone-success, #15803d);
      }
      .dcf-primitive-badge[data-tone="warning"] {
        background: var(--dcf-tone-warning-bg, #fef3c7);
        color: var(--dcf-tone-warning, #b45309);
      }
      .dcf-primitive-badge[data-tone="danger"] {
        background: var(--dcf-tone-danger-bg, #fee2e2);
        color: var(--dcf-tone-danger, #b91c1c);
      }
      .dcf-primitive-badge[data-tone="muted"] {
        background: var(--dcf-tone-muted-bg, #f3f4f6);
        color: var(--dcf-tone-muted, #6b7280);
      }
    `,
  ],
})
export class PrimitiveBadgeComponent {
  /**
   * @description Optional badge label.
   * @type {string | undefined}
   */
  @Input() label?: string;

  /**
   * @description Badge value.
   * @type {string}
   */
  @Input() value: string = "";

  /**
   * @description Visual tone.
   * @type {PrimitiveTone}
   */
  @Input() tone: PrimitiveTone = "neutral";
}
