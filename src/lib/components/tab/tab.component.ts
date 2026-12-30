/**
 * @module lib/components/tab
 * @description Accessible standalone tab component.
 * @summary Combines the upstream Flowbite tab, list, button and content directives into one
 * item-driven component with keyboard navigation, optional click-handler delegation and Decaf theme tokens.
 */

import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { TranslatePipe } from '@ngx-translate/core';
import { Dynamic } from '../../engine/decorators';
import { NgxMediaService } from '../../services/media/media.service';
import { AngularEngineKeys } from '../../shared/constants';
import { generateRandomValue } from '../../shared/helpers';
import type { IDecafComponent } from '../../shared/interfaces';
import { DcfIconComponent } from '../icon/icon.component';
import type { ITabItem, ITabPanelContext, ITabTheme, TabMode, TabPosition } from './theme';
import { tabTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Accessible item-driven tab widget.
 * @summary Renders linked tab and panel elements, supports projected panel templates, and follows
 * the WAI-ARIA tabs keyboard interaction pattern. Clicks select an enabled tab and emit `tabChangeEvent`;
 * when supplied, `handler(index, item)` runs afterward.
 * @class DcfTabComponent
 * @example
 * ```html
 * <ngx-decaf-tab [items]="tabs" [(activeIndex)]="active" position="top" mode="default">
 *   <ng-template dcfTabPanel let-item let-index="index">{{ item.title }} panel {{ index }}</ng-template>
 * </ngx-decaf-tab>
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-tab',
  standalone: true,
  imports: [CommonModule, TranslatePipe, DcfIconComponent],
  templateUrl: './tab.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfTabComponent implements IDecafComponent {
  /**
   * @description Additional classes appended to the tab component root.
   * @summary Extends the generated layout classes without replacing the tab theme.
   */
  readonly className = input('');

  /**
   * @description Unique identifier prefix for tab and panel relationships.
   * @summary Defaults to a generated numeric identifier and can be supplied by callers for stable markup.
   */
  readonly uid = input<string>(generateRandomValue(8, true));

  /**
   * @description Tab entries rendered in the tab list.
   * @summary Each title is a translation key; optional icon, value, URL and disabled state travel with its item.
   */
  readonly items = input<ITabItem[]>([]);

  /**
   * @description Selected tab index exposed as a two-way model.
   * @summary Changes when a different enabled tab is activated.
   */
  readonly activeIndex = model(0);

  /**
   * @description Placement of the tab list relative to its panel.
   * @summary `top` uses horizontal navigation; `left` uses vertical navigation.
   */
  readonly position = input<TabPosition>('top');

  /**
   * @description Visual treatment applied to the tab list and buttons.
   * @summary Selects the `default`, `toggle` or `button` theme classes.
   */
  readonly mode = input<TabMode>('default');

  /**
   * @description Optional callback invoked when a tab is clicked.
   * @summary Receives the clicked tab's index and item after selection and `tabChangeEvent` emission.
   */
  readonly handler = input<UIFunctionLike>();

  /**
   * @description Optional accessible name for the tab list.
   * @summary Resolved as a translation key like tab titles; raw text is kept. When omitted, the
   * tab list renders without an `aria-label` attribute.
   */
  readonly ariaLabel = input<string | undefined>(undefined);

  /**
   * @description Emits when an enabled tab becomes selected.
   * @summary Carries the activated index and its original item exactly once per selection change.
   */
  readonly tabChangeEvent = output<{ index: number; item: ITabItem }>();

  protected readonly panelTemplate = contentChild<TemplateRef<ITabPanelContext>>(TemplateRef);
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ITabTheme>>}
   */
  readonly theme = input<Partial<ITabTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ITabTheme>}
   */
  protected readonly resolvedTheme = computed<ITabTheme>(() => mergeTheme<ITabTheme>(tabTheme, this.theme()));
  private readonly mediaService = inject(NgxMediaService);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  protected readonly selectedIndex = computed(() => {
    const items = this.items();
    const active = this.activeIndex();
    if (!Number.isInteger(active) || active < 0 || active >= items.length) return -1;
    return items[active]?.disabled !== true ? active : items.findIndex((item) => item.disabled !== true);
  });
  private readonly focusedIndex = signal(-1);
  private readonly rovingIndex = computed(() => {
    const items = this.items();
    const focused = this.focusedIndex();
    if (focused >= 0 && focused < items.length && items[focused].disabled !== true) return focused;
    const selected = this.selectedIndex();
    return selected >= 0 ? selected : items.findIndex((item) => item.disabled !== true);
  });

  /**
   * @description Synchronizes the roving tab stop and dark-palette class.
   * @summary Keeps focus and theme updates reactive without changing selection during arrow navigation.
   */
  constructor() {
    effect(() => this.focusedIndex.set(this.selectedIndex()));
    effect(() => {
      const isDark = this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Resolved classes for the component root.
   * @summary Combines the current position theme slot with caller-supplied classes.
   * @return {string} Composite root class string.
   */
  get elementClass(): string {
    return `${this.resolvedTheme().root(this.position())} ${this.className()}`.trim();
  }

  /**
   * @description Returns the unique id for a tab.
   * @param {number} index - Position of the tab in `items`.
   * @return {string} Id associated with the tab button.
   */
  tabId(index: number): string {
    return `${this.uid()}-tab-${index}`;
  }

  /**
   * @description Returns the unique id for a panel.
   * @param {number} index - Position of the panel in `items`.
   * @return {string} Id associated with the tab panel.
   */
  panelId(index: number): string {
    return `${this.uid()}-panel-${index}`;
  }

  /**
   * @description Returns the roving tab stop.
   * @summary Defaults to the focused tab, else the selected tab, else the first enabled tab when
   * nothing is selected, so the tab list keeps one tab stop.
   * @param {number} index - Position of the tab in `items`.
   * @return {number} `0` for the roving tab stop, otherwise `-1`.
   */
  tabIndex(index: number): number {
    return index === this.rovingIndex() ? 0 : -1;
  }

  /**
   * @description Keeps the roving tab stop aligned with focus.
   * @param {number} index - Position of the focused tab in `items`.
   * @return {void} Does not return a value.
   */
  handleFocus(index: number): void {
    this.focusedIndex.set(index);
  }

  /**
   * @description Resolves tab classes from the current mode and item state.
   * @param {ITabItem} item - Tab whose state determines its classes.
   * @param {number} index - Position of the tab in `items`.
   * @return {string} Theme classes for the tab.
   */
  tabClasses(item: ITabItem, index: number): string {
    const state = item.disabled
      ? this.resolvedTheme().disabled
      : index === this.selectedIndex()
        ? this.resolvedTheme().active(this.position(), this.mode())
        : this.resolvedTheme().inactive(this.position(), this.mode());
    return `${this.resolvedTheme().tab(this.position(), this.mode())} ${state}`;
  }

  /**
   * @description Handles a tab click.
   * @summary selects the enabled tab unless it is already selected, then emits `tabChangeEvent` once.
   * Calls the optional handler with the clicked index and item;
   * @param {number} index - Position of the clicked tab in `items`.
   * @return {void} Does not return a value.
   */
  handleClick(index: number): void {
    const item = this.items()[index];
    if (!item || item.disabled || index === this.selectedIndex()) return;
    this.focusedIndex.set(index);
    this.activeIndex.set(index);
    this.tabChangeEvent.emit({ index, item });

    if (this.handler()) {
      const handler = this.handler() as UIFunctionLike;
      return handler(index, item);
    }
  }

  /**
   * @description Implements keyboard navigation across enabled tabs.
   * @summary Arrow keys wrap and skip disabled tabs; Home/End move to boundaries; Enter/Space activate.
   * @param {KeyboardEvent} event - Keyboard event from the focused tab.
   * @param {number} currentIndex - Position of the tab receiving the event.
   * @return {void} Does not return a value.
   */
  handleKeydown(event: KeyboardEvent, currentIndex: number): void {
    const items = this.items();
    const forwardKey = this.position() === 'left' ? 'ArrowDown' : 'ArrowRight';
    const backwardKey = this.position() === 'left' ? 'ArrowUp' : 'ArrowLeft';
    let targetIndex = -1;
    if (event.key === forwardKey || event.key === backwardKey) {
      const direction = event.key === forwardKey ? 1 : -1;
      for (let offset = 1; offset <= items.length; offset += 1) {
        const candidate = (currentIndex + direction * offset + items.length) % items.length;
        if (items[candidate]?.disabled !== true) {
          targetIndex = candidate;
          break;
        }
      }
    } else if (event.key === 'Home') {
      targetIndex = items.findIndex((item) => item.disabled !== true);
    } else if (event.key === 'End') {
      for (let index = items.length - 1; index >= 0; index -= 1) {
        if (items[index]?.disabled !== true) {
          targetIndex = index;
          break;
        }
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.handleClick(currentIndex);
      return;
    }
    if (targetIndex < 0) return;
    event.preventDefault();
    this.focusedIndex.set(targetIndex);
    const tabs = this.elementRef.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLButtonElement>;
    tabs[targetIndex]?.focus();
  }
}
