/**
 * @module for-angular/primitives/primitive-surface.component
 * @description Surface primitive for decorated-model rendering.
 * @summary A bordered/toned container with an optional title and subtitle that
 * projects child primitives. The surface is the outer shell the decorated-model
 * renderer uses, and its `data-tone` attribute gives scoped themes a stable
 * styling hook.
 *
 * @link {@link PrimitiveSurfaceComponent}
 */

import { ChangeDetectionStrategy, Component, Input } from "@angular/core";
import type { PrimitiveTone } from "./types";

/**
 * @description Themed container primitive.
 * @class PrimitiveSurfaceComponent
 * @example
 * <ngx-decaf-primitive-surface title="Account" tone="accent">
 *   <ngx-decaf-primitive-text label="Email" value="ada@example.com" />
 * </ngx-decaf-primitive-surface>
 */
@Component({
  selector: "ngx-decaf-primitive-surface",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="dcf-primitive-surface" [attr.data-tone]="tone">
      @if (title || subtitle) {
        <header class="dcf-primitive-surface__header">
          @if (title) {
            <h3 class="dcf-primitive-surface__title">{{ title }}</h3>
          }
          @if (subtitle) {
            <p class="dcf-primitive-surface__subtitle">{{ subtitle }}</p>
          }
        </header>
      }
      <div class="dcf-primitive-surface__body">
        <ng-content></ng-content>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .dcf-primitive-surface {
        display: block;
        padding: var(--dcf-surface-padding, 0.75rem 0.875rem);
        border: 1px solid var(--dcf-surface-border, #e5e7eb);
        border-radius: var(--dcf-surface-radius, 0.75rem);
        background: var(--dcf-surface-bg, #ffffff);
        color: var(--dcf-surface-color, #111827);
      }
      .dcf-primitive-surface[data-tone="accent"] {
        border-color: var(--dcf-tone-accent-border, #bfdbfe);
        background: var(--dcf-tone-accent-surface, #f8fbff);
      }
      .dcf-primitive-surface[data-tone="muted"] {
        background: var(--dcf-tone-muted-surface, #f9fafb);
      }
      .dcf-primitive-surface__header {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
        margin-bottom: 0.5rem;
      }
      .dcf-primitive-surface__title {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 600;
      }
      .dcf-primitive-surface__subtitle {
        margin: 0;
        color: var(--dcf-tone-muted, #6b7280);
        font-size: 0.8rem;
      }
    `,
  ],
})
export class PrimitiveSurfaceComponent {
  /**
   * @description Optional surface title.
   * @type {string | undefined}
   */
  @Input() title?: string;

  /**
   * @description Optional surface subtitle.
   * @type {string | undefined}
   */
  @Input() subtitle?: string;

  /**
   * @description Visual tone.
   * @type {PrimitiveTone}
   */
  @Input() tone: PrimitiveTone = "neutral";
}
