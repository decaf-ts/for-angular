import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  runInInjectionContext,
  viewChild,
} from '@angular/core';
import { DcfBaseDirective } from '../../directives/base/base.directive';
import { DcfOverlayPanelDirective } from '../../directives/overlay-panel/overlay-panel.directive';
import { mergeTheme } from '../../shared/helpers';
import type { IDropdownTheme } from './theme';
import { dropdownTheme } from './theme';

@Component({
  selector: 'ngx-decaf-dropdown',
  standalone: true,
  imports: [DcfOverlayPanelDirective],
  templateUrl: './dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfDropdownComponent extends DcfBaseDirective {
  /** @description Consumer theme override input. */
  override readonly theme = input<Partial<IDropdownTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected override readonly resolvedTheme = computed<IDropdownTheme>(() =>
    mergeTheme<IDropdownTheme>(dropdownTheme, this.theme())
  );

  private static readonly MENU_ITEM_SELECTOR = '[role="menuitem"], [role="menuitemradio"]';
  private readonly hostElement = inject(ElementRef<HTMLElement>);
  private readonly renderInjector = inject(Injector);
  override baseClassName = input<string>('');
  /** @description Resolved classes: explicit `baseClassName` else theme base, plus caller classes. */
  override get elementClass(): string {
    return `${this.baseClassName() || this.resolvedTheme().base} ${this.className()}`.trim();
  }
  isOpen = input(false);
  /**
   * @description Optional DOM id assigned to the rendered `role="menu"` panel.
   * @summary Lets a trigger reference the panel through `aria-controls`; the outside-click
   * handler also uses this id to identify that trigger as this dropdown's own toggle.
   */
  id = input<string | undefined>(undefined);
  ariaLabel = input<string | undefined>(undefined);
  ariaLabelledBy = input<string | undefined>(undefined);
  /**
   * @description Trigger the panel is positioned against.
   * @summary When null, the host's previous element sibling is used, else its parent element.
   */
  anchor = input<HTMLElement | ElementRef<HTMLElement> | null>(null);
  closeEvent = output<void>();

  private dropdownEl = viewChild<ElementRef<HTMLDivElement>>('dropdownRef');
  private focusReturnTarget: HTMLElement | null = null;
  private wasOpen = false;

  constructor() {
    super();
    const destroyRef = inject(DestroyRef);
    effect(() => {
      const open = this.isOpen();
      if (open && !this.wasOpen) {
        this.focusReturnTarget = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        runInInjectionContext(this.renderInjector, () => afterNextRender(() => this.handleFocusFirstEnabledItem()));
      }
      this.wasOpen = open;
    });
    const handler = (event: MouseEvent) => {
      const el = this.dropdownEl();
      const clickedToggle = this.findToggle(event.target);
      const ownToggle = this.focusReturnTarget
        ? this.findToggle(this.focusReturnTarget)
        : this.hostElement.nativeElement.previousElementSibling;
      if (
        this.isOpen() &&
        el &&
        !el.nativeElement.contains(event.target as Node) &&
        (clickedToggle === null || clickedToggle !== ownToggle)
      ) {
        this.handleClose(true);
      }
    };
    const escapeHandler = (event: KeyboardEvent) => {
      if (this.isOpen() && event.key === 'Escape') {
        event.preventDefault();
        this.handleClose(true);
      } else if (this.isOpen() && event.key === 'Tab') {
        this.handleClose(false);
      }
    };
    afterNextRender(() => {
      document.addEventListener('mousedown', handler);
      document.addEventListener('keydown', escapeHandler);
      destroyRef.onDestroy(() => {
        document.removeEventListener('mousedown', handler);
        document.removeEventListener('keydown', escapeHandler);
      });
    });
  }

  /** @description Explicit `anchor`, else the previous element sibling, else the parent element. */
  protected get resolvedAnchor(): HTMLElement | ElementRef<HTMLElement> | null {
    const host: HTMLElement = this.hostElement.nativeElement;
    return this.anchor() ?? (host.previousElementSibling as HTMLElement | null) ?? host.parentElement;
  }

  /** @description Handles menu keyboard navigation and item selection. */
  handleMenuKeydown(event: KeyboardEvent): void {
    const items = this.getEnabledItems();
    if (!items.length) return;
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    let next = current;
    switch (event.key) {
      case 'ArrowDown':
        next = (current + 1 + items.length) % items.length;
        break;
      case 'ArrowUp':
        next = current < 0 ? items.length - 1 : (current - 1 + items.length) % items.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = items.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.setRovingTabindex(items, next);
    items[next].focus();
  }

  /** @description Closes the menu after choosing an enabled menu item. */
  handleMenuClick(event: MouseEvent): void {
    const item = (event.target as HTMLElement).closest<HTMLButtonElement>(DcfDropdownComponent.MENU_ITEM_SELECTOR);
    if (item && !item.disabled) this.handleClose(true);
  }

  private handleFocusFirstEnabledItem(): void {
    const items = this.getEnabledItems();
    if (!items.length) {
      this.dropdownEl()?.nativeElement.focus();
      return;
    }
    this.setRovingTabindex(items, 0);
    items[0].focus();
  }

  private getEnabledItems(): HTMLButtonElement[] {
    return Array.from(
      this.dropdownEl()?.nativeElement.querySelectorAll<HTMLButtonElement>(DcfDropdownComponent.MENU_ITEM_SELECTOR) ??
        []
    ).filter((item) => !item.disabled);
  }

  private setRovingTabindex(items: HTMLButtonElement[], activeIndex: number): void {
    items.forEach((item, index) => item.setAttribute('tabindex', index === activeIndex ? '0' : '-1'));
    this.dropdownEl()
      ?.nativeElement.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:disabled, [role="menuitemradio"]:disabled')
      .forEach((item) => item.setAttribute('tabindex', '-1'));
  }

  /**
   * @description Resolves the toggle element for a click or focus target.
   * @summary Prefers the trigger whose `aria-controls` references this panel's `id`; falls back
   * to the legacy `.dropdown-toggle` class for consumers that have not adopted `aria-controls`.
   */
  private findToggle(target: EventTarget | null): Element | null {
    const element = target instanceof Element ? target : null;
    if (!element) return null;
    const panelId = this.id();
    if (panelId) {
      for (let node: Element | null = element; node; node = node.parentElement) {
        if (this.controlsPanel(node, panelId)) return node;
      }
    }
    return element.closest('.dropdown-toggle');
  }

  private controlsPanel(element: Element, panelId: string): boolean {
    return (element.getAttribute('aria-controls') ?? '').split(/\s+/).filter(Boolean).includes(panelId);
  }

  private handleClose(returnFocus: boolean): void {
    this.closeEvent.emit();
    if (returnFocus) this.focusReturnTarget?.focus();
  }
}
