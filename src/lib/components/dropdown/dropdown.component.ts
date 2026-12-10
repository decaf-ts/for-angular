import {
  ChangeDetectionStrategy,
  Component,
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

@Component({
  selector: 'ngx-decaf-dropdown',
  standalone: true,
  imports: [],
  templateUrl: './dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfDropdownComponent extends DcfBaseDirective {
  private readonly hostElement = inject(ElementRef<HTMLElement>);
  private readonly renderInjector = inject(Injector);
  override baseClassName = input<string>(
    'absolute z-40 right-0 mt-2 rounded-xl border border-gray-200 bg-white shadow-theme-lg overflow-hidden dark:border-gray-700 dark:bg-gray-800'
  );
  isOpen = input(false);
  ariaLabel = input<string | undefined>(undefined);
  ariaLabelledBy = input<string | undefined>(undefined);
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
      const clickedToggle = (event.target as Element).closest('.dropdown-toggle');
      const ownToggle = this.focusReturnTarget
        ? this.focusReturnTarget.closest('.dropdown-toggle')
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
    const item = (event.target as HTMLElement).closest<HTMLButtonElement>('[role="menuitem"]');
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
      this.dropdownEl()?.nativeElement.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []
    ).filter((item) => !item.disabled);
  }

  private setRovingTabindex(items: HTMLButtonElement[], activeIndex: number): void {
    items.forEach((item, index) => item.setAttribute('tabindex', index === activeIndex ? '0' : '-1'));
    this.dropdownEl()
      ?.nativeElement.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:disabled')
      .forEach((item) => item.setAttribute('tabindex', '-1'));
  }

  private handleClose(returnFocus: boolean): void {
    this.closeEvent.emit();
    if (returnFocus) this.focusReturnTarget?.focus();
  }
}
