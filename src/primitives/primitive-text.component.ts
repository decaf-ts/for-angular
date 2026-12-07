/**
 * @module for-angular/primitives/primitive-text.component
 * @description Text primitive for decorated-model rendering.
 * @summary Renders one label/value pair as plain text, strong text or inline
 * code. The element is theme-aware through CSS custom properties so scoped
 * slot themes can restyle it without leaking across isolation boundaries.
 *
 * @link {@link PrimitiveTextComponent}
 */

import { ChangeDetectionStrategy, Component, Input } from "@angular/core";
import type { PrimitiveTone } from "./types";

/**
 * @description Labelled text primitive.
 * @class PrimitiveTextComponent
 * @example
 * <ngx-decaf-primitive-text label="Status" value="Active" tone="success" />
 */
@Component({
  selector: "ngx-decaf-primitive-text",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dcf-primitive-text" [attr.data-tone]="tone">
      @if (label) {
        <span class="dcf-primitive-text__label">{{ label }}</span>
      }
      @if (variant === "code") {
        <code class="dcf-primitive-text__value">{{ value }}</code>
      } @else {
        <span
          class="dcf-primitive-text__value"
          [class.dcf-primitive-text__value--strong]="variant === 'strong'"
          >{{ value }}</span
        >
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .dcf-primitive-text {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
        color: var(--dcf-primitive-text-color, inherit);
        font-size: var(--dcf-primitive-text-size, 0.875rem);
      }
      .dcf-primitive-text__label {
        color: var(--dcf-primitive-label-color, #6b7280);
        font-size: 0.75rem;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .dcf-primitive-text__value {
        color: var(--dcf-primitive-value-color, inherit);
        overflow-wrap: anywhere;
      }
      .dcf-primitive-text__value--strong {
        font-weight: 600;
      }
      .dcf-primitive-text[data-tone="accent"] .dcf-primitive-text__value {
        color: var(--dcf-tone-accent, #2563eb);
      }
      .dcf-primitive-text[data-tone="success"] .dcf-primitive-text__value {
        color: var(--dcf-tone-success, #15803d);
      }
      .dcf-primitive-text[data-tone="warning"] .dcf-primitive-text__value {
        color: var(--dcf-tone-warning, #b45309);
      }
      .dcf-primitive-text[data-tone="danger"] .dcf-primitive-text__value {
        color: var(--dcf-tone-danger, #b91c1c);
      }
      .dcf-primitive-text[data-tone="muted"] .dcf-primitive-text__value {
        color: var(--dcf-tone-muted, #6b7280);
      }
    `,
  ],
})
export class PrimitiveTextComponent {
  /**
   * @description Optional field label.
   * @type {string | undefined}
   */
  @Input() label?: string;

  /**
   * @description Display value.
   * @type {string}
   */
  @Input() value: string = "";

  /**
   * @description Visual tone.
   * @type {PrimitiveTone}
   */
  @Input() tone: PrimitiveTone = "neutral";

  /**
   * @description Rendering style for the value.
   * @type {('text'|'code'|'strong')}
   */
  @Input() variant: "text" | "code" | "strong" = "text";
}
