/**
 * @module harness-ui/shell/harness-rail/harness-rail.component
 * @description Primary navigation rail rendering a vertical list of items.
 * @summary Renders each {@link HarnessRailItem} as an accessible button, shows an icon or the
 * label's first letter, and emits the activated item. Disabled items are ignored. The rail
 * switches to a horizontal layout on narrow screens. Every visual class comes from
 * {@link harnessRailTheme} and the host palette follows {@link NgxMediaService}.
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
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { HarnessRailItem } from '../../types';
import type { IHarnessRailTheme } from './theme';
import { harnessRailTheme } from './theme';

/**
 * @description Primary navigation rail rendering a vertical list of items.
 * @summary Renders each {@link HarnessRailItem} as an accessible button, shows
 * an icon or the label's first letter, and emits the activated item. Disabled
 * items are ignored. The rail switches to a horizontal layout on narrow screens.
 * Every visual class comes from {@link harnessRailTheme}; the host palette
 * follows {@link NgxMediaService}.
 *
 * @example
 * ```html
 * <ngx-decaf-harness-rail
 *   [items]="items"
 *   (itemActivated)="onActivate($event)"
 * />
 * ```
 *
 * @class HarnessRailComponent
 * @category HarnessUI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-rail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './harness-rail.component.html',
  styleUrl: './harness-rail.component.scss',
})
export class HarnessRailComponent implements IDecafComponent {
  /** Theme slots of the navigation rail. */
  protected readonly theme: IHarnessRailTheme = harnessRailTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Items rendered in the rail, in display order. */
  readonly items = input<readonly HarnessRailItem[]>([]);
  /** Accessible label applied to the rail navigation landmark. */
  readonly label = input('Primary');
  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-rail-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Emits the item the user activated; disabled items are never emitted. */
  readonly itemActivated = output<HarnessRailItem>();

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
   * @description Activates an item unless it is disabled.
   * @param {HarnessRailItem} item Item to activate.
   * @returns {void}
   */
  activate(item: HarnessRailItem): void {
    if (item.disabled) {
      return;
    }
    this.itemActivated.emit(item);
  }
}
