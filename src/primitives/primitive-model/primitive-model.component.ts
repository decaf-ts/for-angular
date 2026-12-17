/**
 * @module primitives/primitive-model/primitive-model.component
 * @description Decorated-model renderer built from the UI primitives.
 * @summary Projects a `@uimodel`-decorated model onto the text/badge/surface
 * primitives using the pure {@link projectDecoratedModel} projection, so field
 * visibility, ordering, labels and tags stay at parity with the metadata-driven
 * renderer while the markup is reusable. Every visual class comes from
 * {@link primitiveModelTheme} and the sibling primitives; the host palette
 * follows {@link NgxMediaService}.
 *
 * @link {@link PrimitiveModelComponent}
 */

import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, model, untracked } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Model } from '@decaf-ts/decorator-validation';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { PrimitiveBadgeComponent } from './../primitive-badge/primitive-badge.component';
import { PrimitiveStackComponent } from './../primitive-stack/primitive-stack.component';
import { PrimitiveSurfaceComponent } from './../primitive-surface/primitive-surface.component';
import { PrimitiveTextComponent } from './../primitive-text/primitive-text.component';
import { projectDecoratedModel, resolveDecoratedModelHeading } from './../field-projection';
import type { IPrimitiveModelTheme } from './theme';
import { primitiveModelTheme } from './theme';
import type { PrimitiveTone } from './../types';

/**
 * @description Renders a decorated model through the UI primitives.
 * @class PrimitiveModelComponent
 * @example
 * <ngx-decaf-primitive-model [model]="account" />
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-primitive-model',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PrimitiveBadgeComponent, PrimitiveStackComponent, PrimitiveSurfaceComponent, PrimitiveTextComponent],
  templateUrl: './primitive-model.component.html',
  styleUrl: './primitive-model.component.scss',
})
export class PrimitiveModelComponent implements IDecafComponent {
  /** Theme slots of the model renderer. */
  protected readonly theme: IPrimitiveModelTheme = primitiveModelTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly translate = inject(TranslateService, { optional: true });

  /** Decorated model instance to project. */
  readonly model = input.required<Model>();

  /** Optional heading override; wins over the `@uimodel` title. */
  readonly title = input<string>();

  /** Optional subtitle override. */
  readonly subtitle = input<string>();

  /** Surface tone; defaults to `neutral`. */
  readonly tone = input<PrimitiveTone>('neutral');

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');

  /** Unique component instance id. */
  readonly uid = input(`dcf-primitive-model-${generateRandomValue()}`);

  /** Application locale. */
  readonly locale = model('');

  /** Whether the component is refreshing. */
  readonly refreshing = model(false);

  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Derived, render-ready field list; recomputed from the current model. */
  readonly fields = computed(() => projectDecoratedModel(this.model()));

  /** Resolved surface heading: explicit title, then `@uimodel` title, then the class name. */
  readonly heading = computed(() => resolveDecoratedModelHeading(this.model(), this.title()));

  /** Resolved empty-state label. */
  readonly emptyLabel = computed(() => this.resolveEmptyLabel());

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Resolve the localized empty-state label
   * @summary Uses the host `TranslateService` when available and falls back to
   * the English copy so a host without the translate service still renders text.
   * @returns {string} the resolved label.
   */
  private resolveEmptyLabel(): string {
    const fallback = 'No UI properties';
    const translated = this.translate?.instant('primitives.noUiProperties');
    return typeof translated === 'string' && translated !== 'primitives.noUiProperties' && translated.length > 0
      ? translated
      : fallback;
  }
}
