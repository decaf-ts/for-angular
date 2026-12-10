/**
 * @module for-angular/primitives/primitive-model.component
 * @description Decorated-model renderer built from the UI primitives.
 * @summary Projects a `@uimodel`-decorated model onto the text/badge/surface
 * primitives using the pure {@link projectDecoratedModel} projection, so field
 * visibility, ordering, labels and tags stay at parity with the metadata-driven
 * renderer while the markup is reusable.
 *
 * @link {@link PrimitiveModelComponent}
 */

import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  inject,
} from "@angular/core";
import { TranslateService } from "@ngx-translate/core";
import { Model } from "@decaf-ts/decorator-validation";
import { PrimitiveBadgeComponent } from "./primitive-badge.component";
import { PrimitiveStackComponent } from "./primitive-stack.component";
import { PrimitiveSurfaceComponent } from "./primitive-surface.component";
import { PrimitiveTextComponent } from "./primitive-text.component";
import {
  projectDecoratedModel,
  resolveDecoratedModelHeading,
} from "./field-projection";
import type { PrimitiveField, PrimitiveTone } from "./types";

/**
 * @description Renders a decorated model through the UI primitives.
 * @class PrimitiveModelComponent
 * @example
 * <ngx-decaf-primitive-model [model]="account" />
 */
@Component({
  selector: "ngx-decaf-primitive-model",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PrimitiveBadgeComponent,
    PrimitiveStackComponent,
    PrimitiveSurfaceComponent,
    PrimitiveTextComponent,
  ],
  template: `
    <ngx-decaf-primitive-surface [title]="heading" [subtitle]="subtitle">
      <ngx-decaf-primitive-stack direction="column" gap="0.375rem">
        @for (field of fields; track field.name) {
          @switch (field.kind) {
            @case ("divider") {
              <hr class="dcf-primitive-divider" />
            }
            @case ("badge") {
              <ngx-decaf-primitive-badge
                [label]="field.label"
                [value]="field.value"
                [tone]="field.tone"
              />
            }
            @default {
              <ngx-decaf-primitive-text
                [label]="field.label"
                [value]="field.value"
                [tone]="field.tone"
              />
            }
          }
        } @empty {
          <ngx-decaf-primitive-text [value]="emptyLabel" tone="muted" />
        }
      </ngx-decaf-primitive-stack>
    </ngx-decaf-primitive-surface>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .dcf-primitive-divider {
        width: 100%;
        height: 0;
        margin: 0.25rem 0;
        border: 0;
        border-top: 1px solid var(--dcf-surface-border, #e5e7eb);
      }
    `,
  ],
})
export class PrimitiveModelComponent implements OnChanges {
  /**
   * @description Decorated model instance to project.
   * @type {Model}
   */
  @Input({ required: true }) model!: Model;

  /**
   * @description Optional heading override.
   * @type {string | undefined}
   */
  @Input() title?: string;

  /**
   * @description Optional subtitle override.
   * @type {string | undefined}
   */
  @Input() subtitle?: string;

  /**
   * @description Surface tone.
   * @type {PrimitiveTone}
   */
  @Input() tone: PrimitiveTone = "neutral";

  /**
   * @description Derived, render-ready field list.
   * @type {PrimitiveField[]}
   */
  fields: PrimitiveField[] = [];

  /**
   * @description Resolved surface heading.
   * @type {string}
   */
  heading = "";

  /**
   * @description Resolved empty-state label.
   * @type {string}
   */
  emptyLabel = "";

  private readonly translate = inject(TranslateService, { optional: true });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["model"] || changes["title"]) {
      this.fields = projectDecoratedModel(this.model);
      this.heading = resolveDecoratedModelHeading(this.model, this.title);
      this.emptyLabel = this.resolveEmptyLabel();
    }
  }

  /**
   * @description Resolve the localized empty-state label
   * @summary Uses the host `TranslateService` when available and falls back to
   * the English copy so a host without the translate service still renders text.
   * @returns {string} the resolved label.
   */
  private resolveEmptyLabel(): string {
    const fallback = "No UI properties";
    const translated = this.translate?.instant("primitives.noUiProperties");
    return typeof translated === "string" &&
      translated !== "primitives.noUiProperties" &&
      translated.length > 0
      ? translated
      : fallback;
  }
}
