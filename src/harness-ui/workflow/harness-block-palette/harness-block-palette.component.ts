/**
 * @module harness-ui/workflow/harness-block-palette/harness-block-palette.component
 * @description Block palette of the harness workflow editor (`ngx-decaf-harness-block-palette`).
 * @summary Renders {@link BLOCK_PALETTE} through the external template and the
 * `harnessBlockPaletteTheme` slots, grouped by block class, and emits the chosen block kind.
 */
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { BLOCK_PALETTE, type BlockKind } from '../../api/types';
import type { IHarnessBlockPaletteTheme } from './theme';
import { harnessBlockPaletteTheme } from './theme';

/**
 * @description Block palette (`ngx-decaf-harness-block-palette`).
 * @summary Renders {@link BLOCK_PALETTE} grouped by block class and emits {@link HarnessBlockPalette.add} with the chosen {@link BlockKind}.
 *
 * Each entry shows a `+` affordance, the localized block label, its
 * description, and its block-class tag. Every visual class comes from
 * {@link harnessBlockPaletteTheme}, the host palette follows {@link NgxMediaService},
 * and the component registers through `@Dynamic()`. The `block-palette` and
 * `block-palette-item-<kind>` data-testids are the verification contract.
 *
 * @class HarnessBlockPalette
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-block-palette',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  templateUrl: './harness-block-palette.component.html',
  styleUrl: './harness-block-palette.component.scss',
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessBlockPalette
export class HarnessBlockPalette implements IDecafComponent {
  /** Theme slots of the block palette. */
  protected readonly theme: IHarnessBlockPaletteTheme = harnessBlockPaletteTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-block-palette-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Palette entries (kind, label key, description key, and block class). */
  readonly palette = BLOCK_PALETTE;
  /** Emits the chosen block kind when a palette item is activated. */
  readonly add = output<BlockKind>();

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
