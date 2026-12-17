/**
 * @module primitives/primitive-surface/primitive-surface.component
 * @description Surface primitive for decorated-model rendering.
 * @summary A bordered/toned container with an optional title and subtitle that
 * projects child primitives. The surface is the outer shell the decorated-model
 * renderer uses, and its `data-tone` attribute gives scoped themes a stable
 * styling hook. Every visual class comes from {@link primitiveSurfaceTheme};
 * the host palette follows {@link NgxMediaService}.
 *
 * @link {@link PrimitiveSurfaceComponent}
 */

import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, model, untracked } from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IPrimitiveSurfaceTheme } from './theme';
import { primitiveSurfaceTheme } from './theme';
import type { PrimitiveTone } from '../types';

/**
 * @description Themed container primitive.
 * @class PrimitiveSurfaceComponent
 * @example
 * <ngx-decaf-primitive-surface title="Account" tone="accent">
 *   <ngx-decaf-primitive-text label="Email" value="ada@example.com" />
 * </ngx-decaf-primitive-surface>
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-primitive-surface',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './primitive-surface.component.html',
  styleUrl: './primitive-surface.component.scss',
})
export class PrimitiveSurfaceComponent implements IDecafComponent {
  /** Theme slots of the surface. */
  protected readonly theme: IPrimitiveSurfaceTheme = primitiveSurfaceTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Optional surface title. */
  readonly title = input<string>();

  /** Optional surface subtitle. */
  readonly subtitle = input<string>();

  /** Visual tone; defaults to `neutral`. */
  readonly tone = input<PrimitiveTone>('neutral');

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');

  /** Unique component instance id. */
  readonly uid = input(`dcf-primitive-surface-${generateRandomValue()}`);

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
