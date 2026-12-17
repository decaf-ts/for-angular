/**
 * @module primitives/primitive-badge/primitive-badge.component
 * @description Badge primitive for decorated-model rendering.
 * @summary Renders a compact status/value pill with a tone and an optional
 * label. Badges are the primitive used for `@uielement("badge")`-style
 * decorated fields. Every visual class comes from {@link primitiveBadgeTheme};
 * the host palette follows {@link NgxMediaService}.
 *
 * @link {@link PrimitiveBadgeComponent}
 */

import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, model, untracked } from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IPrimitiveBadgeTheme } from './theme';
import { primitiveBadgeTheme } from './theme';
import type { PrimitiveTone } from '../types';

/**
 * @description Tone-aware badge primitive.
 * @class PrimitiveBadgeComponent
 * @example
 * <ngx-decaf-primitive-badge label="Status" value="Live" tone="success" />
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-primitive-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './primitive-badge.component.html',
  styleUrl: './primitive-badge.component.scss',
})
export class PrimitiveBadgeComponent implements IDecafComponent {
  /** Theme slots of the badge. */
  protected readonly theme: IPrimitiveBadgeTheme = primitiveBadgeTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Optional badge label rendered before the value. */
  readonly label = input<string>();

  /** Badge value; defaults to an empty string. */
  readonly value = input('');

  /** Visual tone; defaults to `neutral`. */
  readonly tone = input<PrimitiveTone>('neutral');

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');

  /** Unique component instance id. */
  readonly uid = input(`dcf-primitive-badge-${generateRandomValue()}`);

  /** Application locale. */
  readonly locale = model('');

  /** Whether the component is refreshing. */
  readonly refreshing = model(false);

  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
}
