/**
 * @module harness-ui/shell/harness-breadcrumb/harness-breadcrumb.component
 * @description Breadcrumb trail rendering a sequence of navigation items.
 * @summary Renders each {@link HarnessBreadcrumbItem} as a link or button and marks the
 * trailing/current item as the current page. Selecting an item emits it through `navigate`; the
 * default browser navigation is prevented so the host controls routing. Every visual class comes
 * from {@link harnessBreadcrumbTheme} and the host palette follows {@link NgxMediaService}.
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
import type { HarnessBreadcrumbItem } from '../../types';
import type { IHarnessBreadcrumbTheme } from './theme';
import { harnessBreadcrumbTheme } from './theme';

/**
 * @description Breadcrumb trail rendering a sequence of navigation items.
 * @summary Renders each {@link HarnessBreadcrumbItem} as a link or button and
 * marks the trailing/current item as the current page. Selecting an item emits
 * it through `navigate`; the default browser navigation is prevented so the
 * host controls routing. Every visual class comes from {@link harnessBreadcrumbTheme};
 * the host palette follows {@link NgxMediaService}.
 *
 * @example
 * ```html
 * <ngx-decaf-harness-breadcrumb
 *   [items]="trail"
 *   (navigate)="go($event)"
 * />
 * ```
 *
 * @class HarnessBreadcrumbComponent
 * @category HarnessUI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-breadcrumb',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './harness-breadcrumb.component.html',
  styleUrl: './harness-breadcrumb.component.scss',
})
export class HarnessBreadcrumbComponent implements IDecafComponent {
  /** Theme slots of the breadcrumb trail. */
  protected readonly theme: IHarnessBreadcrumbTheme = harnessBreadcrumbTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Items rendered in the trail, in display order. */
  readonly items = input<readonly HarnessBreadcrumbItem[]>([]);
  /** Accessible label applied to the breadcrumb navigation landmark. */
  readonly label = input('Breadcrumb');
  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-breadcrumb-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Emits the item the user selected. */
  readonly navigate = output<HarnessBreadcrumbItem>();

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
   * @description Handles selection of a breadcrumb item.
   * @param {Event} event Originating click event.
   * @param {HarnessBreadcrumbItem} item Selected item.
   * @returns {void}
   */
  select(event: Event, item: HarnessBreadcrumbItem): void {
    event.preventDefault();
    this.navigate.emit(item);
  }
}
