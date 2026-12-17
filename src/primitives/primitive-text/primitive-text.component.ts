/**
 * @module primitives/primitive-text/primitive-text.component
 * @description Text primitive for decorated-model rendering.
 * @summary Renders one label/value pair as plain text, strong text or inline
 * code. Every visual class comes from {@link primitiveTextTheme}; the host
 * palette follows {@link NgxMediaService}.
 *
 * @link {@link PrimitiveTextComponent}
 */

import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, model, untracked } from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IPrimitiveTextTheme, PrimitiveTextVariant } from './theme';
import { primitiveTextTheme } from './theme';
import type { PrimitiveTone } from '../types';

/**
 * @description Labelled text primitive.
 * @class PrimitiveTextComponent
 * @example
 * <ngx-decaf-primitive-text label="Status" value="Active" tone="success" />
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-primitive-text',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './primitive-text.component.html',
  styleUrl: './primitive-text.component.scss',
})
export class PrimitiveTextComponent implements IDecafComponent {
  /** Theme slots of the text primitive. */
  protected readonly theme: IPrimitiveTextTheme = primitiveTextTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Optional field label; rendered only while it is a non-empty string. */
  readonly label = input<string>();

  /** Display value; defaults to an empty string. */
  readonly value = input('');

  /** Visual tone; defaults to `neutral`. */
  readonly tone = input<PrimitiveTone>('neutral');

  /** Rendering style for the value; defaults to `text`. */
  readonly variant = input<PrimitiveTextVariant>('text');

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');

  /** Unique component instance id. */
  readonly uid = input(`dcf-primitive-text-${generateRandomValue()}`);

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
