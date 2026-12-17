/**
 * @module primitives/primitive-stack/primitive-stack.component
 * @description Layout stack primitive for decorated-model rendering.
 * @summary A thin flexbox wrapper with row/column direction, gap and alignment
 * inputs. Layout primitives keep the decorated-model renderer free of ad-hoc
 * style objects and let scoped themes override spacing via CSS custom
 * properties. Every visual class comes from {@link primitiveStackTheme}; the
 * caller-sized layout values stay inline style bindings, and the host palette
 * follows {@link NgxMediaService}.
 *
 * @link {@link PrimitiveStackComponent}
 */

import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, model, untracked } from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IPrimitiveStackTheme } from './theme';
import { primitiveStackTheme } from './theme';

/**
 * @description Directional flex stack primitive.
 * @class PrimitiveStackComponent
 * @example
 * <ngx-decaf-primitive-stack direction="column" gap="0.5rem">
 *   <ngx-decaf-primitive-text label="Name" value="Ada" />
 * </ngx-decaf-primitive-stack>
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-primitive-stack',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './primitive-stack.component.html',
  styleUrl: './primitive-stack.component.scss',
})
export class PrimitiveStackComponent implements IDecafComponent {
  /** Theme slots of the stack. */
  protected readonly theme: IPrimitiveStackTheme = primitiveStackTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Flex direction; defaults to `column`. */
  readonly direction = input<'row' | 'column'>('column');

  /** CSS gap between children; defaults to `0.375rem`. */
  readonly gap = input('0.375rem');

  /** Cross-axis alignment; defaults to `stretch`. */
  readonly align = input('stretch');

  /** Main-axis justification; defaults to `flex-start`. */
  readonly justify = input('flex-start');

  /** Whether children may wrap; defaults to `false`. */
  readonly wrap = input(false);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');

  /** Unique component instance id. */
  readonly uid = input(`dcf-primitive-stack-${generateRandomValue()}`);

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
