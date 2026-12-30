/**
 * @module lib/components/context-menu/context-menu.component
 * @description Context menu library component.
 * @summary Exposes {@link DcfContextMenuComponent}, a standalone `ngx-decaf-context-menu` menu that
 * opens at a right click on its projected area (right click, Shift+F10, ContextMenu key or touch
 * long press), or at a caller-given `point`, `anchor` or `open` state. Rows are data
 * ({@link IContextMenuItem}) and may change while the menu is open; a submenu opens in a second box
 * beside its row with the first still open, and the row drawing may be projected through an
 * optional `#row` template. The first box reuses `ngx-decaf-dropdown` (top layer, flip, clamp) and
 * the submenu boxes reuse the same fixed placement as the popover top layer.
 */
import { CommonModule } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  TemplateRef,
  untracked,
  type Signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Dynamic } from '../../engine/decorators';
import { NgxMediaService } from '../../services/media/media.service';
import { AngularEngineKeys } from '../../shared/constants';
import { generateRandomValue, mergeTheme } from '../../shared/helpers';
import type { IDecafComponent } from '../../shared/interfaces';
import { DcfDropdownComponent } from '../dropdown/dropdown.component';
import { DcfIconComponent } from '../icon/icon.component';
import type {
  ContextMenuPlacement,
  IContextMenuItem,
  IContextMenuPoint,
  IContextMenuRowContext,
  IContextMenuRowState,
  IContextMenuTheme,
} from './theme';
import { CONTEXT_MENU_NATIVE_ATTRIBUTE, contextMenuTheme } from './theme';

/** How long the pointer may cross other rows on its way to an open box, in milliseconds. */
const LEAVE_MS = 250;

/** Space kept to the edges of the window, in pixels. */
const EDGE = 4;

/** How long a touch must stay pressed on the area to open the menu, in milliseconds. */
const LONG_PRESS_MS = 500;

/** How far a touch may move before the long press is cancelled, in pixels. */
const LONG_PRESS_TOLERANCE = 8;

/**
 * @description Where a context menu opens from a keyboard event.
 * @summary The pointer of a `contextmenu` event, or the target element (`left + 8`, bottom) for
 * Shift+F10 and the ContextMenu key.
 * @param {MouseEvent | KeyboardEvent} event - event the menu belongs to.
 * @return {IContextMenuPoint | null} the point, or `null` for any other key.
 * @function contextMenuPoint
 * @memberOf module:lib/components/context-menu/context-menu.component
 */
export function contextMenuPoint(event: MouseEvent | KeyboardEvent): IContextMenuPoint | null {
  if (!('key' in event)) return { x: event.clientX, y: event.clientY };
  if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return null;
  const source = (event.target instanceof HTMLElement ? event.target : event.currentTarget) as HTMLElement | null;
  if (!source) return null;
  const rect = source.getBoundingClientRect();
  return { x: rect.left + 8, y: rect.bottom };
}

/**
 * @description Context menu with data-driven rows (`ngx-decaf-context-menu`).
 * @summary Opens on a right click on its projected area, on Shift+F10 or the ContextMenu key over
 * the focused element, and on a touch long press; without an area the caller opens it through
 * `open`, `point` or `anchor`. Rows may change while open. A row with `children` opens a box beside
 * it while the first box stays; search turns the first box into a filter field over a listbox;
 * shortcut keys, danger rows, dividers, a secondary row action and an optional projected row
 * template (`<ng-template #row let-item let-state="state">`) are supported.
 * @class DcfContextMenuComponent
 * @implements {IDecafComponent}
 * @example
 * ```html
 * <ngx-decaf-context-menu [items]="items()" (selectEvent)="run($event)">
 *   <div>Right click here</div>
 * </ngx-decaf-context-menu>
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-context-menu',
  standalone: true,
  imports: [CommonModule, DcfDropdownComponent, DcfIconComponent, TranslatePipe],
  templateUrl: './context-menu.component.html',
  styleUrl: './context-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfContextMenuComponent implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  /** @description Overrides of the class map, one level deep. */
  readonly theme = input<Partial<IContextMenuTheme>>();
  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IContextMenuTheme>(() =>
    mergeTheme<IContextMenuTheme>(contextMenuTheme, this.theme())
  );

  /**
   * @description Whether the menu is shown; the caller closes it on `closeEvent`.
   * @summary With a projected area the component opens and closes itself; this input stays the
   * caller-controlled path (a button).
   * @type {InputSignal<boolean>}
   * @default false
   */
  readonly open = input(false);
  /** @description Rows of the menu; the list may change while the menu is open. */
  readonly items = input.required<readonly IContextMenuItem[]>();
  /** @description Translation key of the name of the menu; also the placeholder of the search field when given. */
  readonly label = input<string>('');
  /** @description Values of the translation of `label` (and of the search placeholder). */
  readonly labelParams = input<Readonly<Record<string, string>> | undefined>(undefined);
  /** @description Opens here (right click). */
  readonly point = input<IContextMenuPoint | null>(null);
  /** @description Opens under this trigger when there is no `point`. */
  readonly anchor = input<HTMLElement | null>(null);
  /**
   * @description Preferred side of the first box: `"top"` opens above the trigger, and the library
   * dropdown flips it below when there is no room. Ignored with `point` and `beside`.
   */
  readonly placement = input<ContextMenuPlacement>('bottom');
  /**
   * @description The first box opens beside `anchor`, as the box of a row with `children` does, for
   * a row of another panel. It takes no focus when it opens (the pointer may open it): the caller
   * moves it for the keys.
   */
  readonly beside = input(false);
  /**
   * @description A field on top filters the rows; the menu is then a combobox over a listbox. The
   * box caps at 20rem and only the rows scroll under the fixed field. The checked row starts as the
   * pointed row, in view.
   */
  readonly searchable = input(false);
  /** @description Disables the area handling: a right click opens the browser menu instead and the menu never opens by itself. */
  readonly disabled = input(false);
  /** @description Classes of the caller, on the first box. */
  readonly className = input('');
  /** @description Id of the first box: what the trigger names in `aria-controls`. */
  readonly uid = input(`dcf-context-menu-${generateRandomValue()}`);
  /** @description Fields of `IDecafComponent`; the menu reads neither. */
  readonly locale = model('');
  /** @description Fields of `IDecafComponent`; the menu reads neither. */
  readonly refreshing = model(false);
  /** @description Whether the host takes the dark palette class. */
  readonly enableDarkMode = input(true);

  /** @description The row chosen; the menu asks to close first. */
  readonly selectEvent = output<IContextMenuItem>();
  /** @description The second action of a row; the menu stays open. */
  readonly actionEvent = output<IContextMenuItem>();
  /** @description The menu asks to close. */
  readonly closeEvent = output<void>();

  /** Whether the projected area opened the menu. */
  private readonly areaOpen = signal(false);
  /** Point of the right click or touch long press that opened the menu. */
  private readonly areaPoint = signal<IContextMenuPoint | null>(null);
  /** Ids of the rows whose box is open, one a level. */
  private readonly path = signal<readonly string[]>([]);
  /** Text of the search field. */
  protected readonly query = signal('');
  /** Row the search field points at. */
  protected readonly active = signal(0);
  /** Element focus returns to on close. */
  private returnTo: HTMLElement | null = null;
  /** Pending hover-leave timer of the submenu boxes. */
  private leaving: ReturnType<typeof setTimeout> | undefined;
  /** Pending long-press timer of the touch handling. */
  private longPressTimer: ReturnType<typeof setTimeout> | undefined;
  /** Point where the pending long press started. */
  private longPressPoint: IContextMenuPoint | null = null;
  /** Pending deferred focus move. */
  private focusTimer: ReturnType<typeof setTimeout> | undefined;
  /** Set on destroy so deferred callbacks do nothing. */
  private destroyed = false;
  /** Box last shown in the popover top layer (beside mode). */
  private shown: HTMLElement | null = null;

  /** Projected row template (`#row`): receives the item and its state. */
  protected readonly rowTemplate = contentChild('row', { read: TemplateRef }) as unknown as Signal<
    TemplateRef<IContextMenuRowContext> | undefined
  >;
  /** Search field element. */
  private readonly searchField = viewChild<ElementRef<HTMLInputElement>>('search');
  /** Submenu box elements. */
  private readonly boxes = viewChildren<ElementRef<HTMLElement>>('submenu');
  /** First box element in beside mode. */
  private readonly sideBox = viewChild<ElementRef<HTMLElement>>('side');

  /** Whether the menu is shown: caller-owned `open` or opened by the projected area. */
  protected readonly isOpen = computed<boolean>(() => this.open() || this.areaOpen());

  /** Point the menu opens at: the area point, else the caller `point`. */
  private readonly effectivePoint = computed<IContextMenuPoint | null>(() => this.areaPoint() ?? this.point());

  /** Translation key of the accessible name of the menu. */
  protected readonly menuLabel = computed<string>(() => this.label() || 'component.context_menu.label');

  /** Translation key of the search placeholder. */
  protected readonly searchPlaceholder = computed<string>(() => this.label() || 'component.context_menu.search');

  /** One entry while open, a new one for each place: the box is then built again there. */
  protected readonly places = computed(() => {
    if (!this.isOpen()) return [];
    const point = this.effectivePoint();
    const rect = point
      ? { left: point.x, top: untracked(() => this.fitTop(point.y)), width: 0, height: 0 }
      : (this.anchor()?.getBoundingClientRect() ?? { left: 0, top: 0, width: 0, height: 0 });
    // A `fixed` marker inside an ancestor with a transform (or layout containment) is placed
    // against that ancestor, not the window, and a scaled ancestor scales the marker too: convert
    // the viewport rect into the containing block's own coordinates so the marker lands on the
    // trigger at any canvas zoom and pan.
    const origin = this.fixedOrigin();
    const left = (rect.left - origin.x) / origin.scaleX;
    const top = (rect.top - origin.y) / origin.scaleY;
    const width = rect.width / origin.scaleX;
    const height = rect.height / origin.scaleY;
    return [
      {
        key: `${left}:${top}:${width}:${height}`,
        style: {
          left: `${left}px`,
          top: `${top}px`,
          width: `${width}px`,
          height: `${height}px`,
        },
        // A trigger on the right half shares its right edge with the box.
        side: !point && rect.left + rect.width / 2 > window.innerWidth / 2 ? 'right-0' : 'left-0',
      },
    ];
  });

  /** Classes of the first box: the side asked for, or under the trigger when opened at a point. */
  protected readonly panelClass = computed(() =>
    this.placement() === 'top' && !this.effectivePoint() ? this.resolvedTheme().panelTop : this.resolvedTheme().panel
  );

  /** Rows of the first box, filtered by the search field. */
  protected readonly rows = computed(() => {
    const query = this.query().trim().toLowerCase();
    if (!query) return this.items();
    return this.items().filter((item) => this.labelOf(item).toLowerCase().includes(query));
  });

  /** Boxes open beside the first one. */
  protected readonly submenus = computed(() => {
    const boxes: { parent: IContextMenuItem; items: readonly IContextMenuItem[]; level: number }[] = [];
    let list = this.items();
    for (const [index, id] of this.path().entries()) {
      const parent = list.find((item) => item.id === id);
      if (!parent?.children) break;
      list = parent.children;
      boxes.push({ parent, items: list, level: index + 1 });
    }
    return boxes;
  });

  /**
   * Where a `fixed` element lands here and how an ancestor transform scales it: the origin of the
   * containing block, the scale applied to fixed descendants (1 without a transformed or contained
   * ancestor), and the containing block's own size in layout pixels. The probe lives inside
   * `root`: the component host for the first box, the box itself when it is placed, so a box in
   * the top layer measures the viewport it is positioned against.
   * @param {HTMLElement} root - Element whose containing block is measured.
   * @return {{ x: number; y: number; scaleX: number; scaleY: number; width: number; height: number }} Origin in viewport pixels, the scale factors and the containing block size in layout pixels.
   */
  private fixedOrigin(
    root: HTMLElement = this.host.nativeElement
  ): { x: number; y: number; scaleX: number; scaleY: number; width: number; height: number } {
    const probe = root.ownerDocument.createElement('span');
    probe.style.cssText =
      'position:fixed;left:0;top:0;width:0;height:0;margin:0;padding:0;border:0;visibility:hidden;pointer-events:none;';
    root.appendChild(probe);
    const zero = probe.getBoundingClientRect();
    probe.style.left = '1000px';
    probe.style.top = '1000px';
    const unit = probe.getBoundingClientRect();
    const scaleX = Math.abs(unit.left - zero.left) / 1000 || 1;
    const scaleY = Math.abs(unit.top - zero.top) / 1000 || 1;
    // Stretching the fixed probe to its insets resolves to the containing block: its viewport
    // size divided by the scale is the block's size in layout pixels.
    probe.style.left = '0px';
    probe.style.top = '0px';
    probe.style.right = '0px';
    probe.style.bottom = '0px';
    probe.style.width = 'auto';
    probe.style.height = 'auto';
    const block = probe.getBoundingClientRect();
    probe.remove();
    return {
      x: zero.left,
      y: zero.top,
      scaleX,
      scaleY,
      width: block.width > 0 ? block.width / scaleX : window.innerWidth,
      height: block.height > 0 ? block.height / scaleY : window.innerHeight,
    };
  }

  constructor() {
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
    effect(() => {
      if (this.places().length) untracked(() => this.handleOpened());
    });
    afterRenderEffect(() => {
      const side = this.sideBox()?.nativeElement;
      const anchor = this.anchor();
      // The rows change its size.
      this.rows();
      if (side && anchor) {
        // The top layer: no panel around it clips or moves it.
        if (this.shown !== side) (this.shown = side).showPopover?.();
        this.place(side, anchor);
      }
      const submenus = this.submenus();
      this.boxes().forEach((box, index) => {
        const submenu = submenus[index];
        if (!submenu) return;
        const row = this.buttons(submenu.level - 1).find((button) => button.dataset['row'] === submenu.parent.id);
        if (row?.parentElement) this.place(box.nativeElement, row.parentElement);
      });
      // The dropdown of the library is always `role="menu"`; a list with search is not one.
      if (this.searchable() && this.places().length) {
        const panel = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[role="menu"]')).find(
          (element) => element.id === this.uid()
        );
        panel?.setAttribute('role', 'dialog');
      }
    });
    // The dropdown of the library closes on a click outside; a box beside an anchor has none.
    const outside = (event: Event) => {
      const target = event.target as Node;
      if (!this.beside() || !this.isOpen()) return;
      if (!this.host.nativeElement.contains(target) && !this.anchor()?.contains(target)) this.close();
    };
    afterNextRender(() => {
      document.addEventListener('pointerdown', outside, true);
      this.destroyRef.onDestroy(() => document.removeEventListener('pointerdown', outside, true));
    });
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      clearTimeout(this.leaving);
      clearTimeout(this.focusTimer);
      this.clearLongPress();
    });
  }

  /**
   * @description Handles a `contextmenu` event inside the projected area.
   * @summary Suppresses the browser menu and opens the menu at the pointer, unless the menu is
   * disabled or the target opts out through {@link CONTEXT_MENU_NATIVE_ATTRIBUTE}. A nested context
   * menu owns the event: the innermost area wins.
   * @param {MouseEvent} event - The contextmenu event.
   * @return {void}
   */
  protected handleAreaContextmenu(event: MouseEvent): void {
    if (!this.owns(event.target)) return;
    if (this.disabled() || this.isNativeContextMenu(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    this.openAt({ x: event.clientX, y: event.clientY });
  }

  /**
   * @description Opens the menu on Shift+F10 or the ContextMenu key inside the projected area.
   * @param {KeyboardEvent} event - The keydown event.
   * @return {void}
   */
  protected handleAreaKeydown(event: KeyboardEvent): void {
    if (!this.owns(event.target) || this.disabled()) return;
    const point = contextMenuPoint(event);
    if (!point || event.defaultPrevented || this.isNativeContextMenu(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    this.openAt(point);
  }

  /**
   * @description Starts the touch long press on the projected area.
   * @param {PointerEvent} event - The pointerdown event.
   * @return {void}
   */
  protected handleAreaPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'touch' || !this.owns(event.target)) return;
    if (this.disabled() || this.isNativeContextMenu(event.target)) return;
    this.clearLongPress();
    const point = { x: event.clientX, y: event.clientY };
    this.longPressPoint = point;
    this.longPressTimer = setTimeout(() => {
      this.longPressTimer = undefined;
      this.longPressPoint = null;
      if (!this.destroyed && !this.disabled()) this.openAt(point);
    }, LONG_PRESS_MS);
  }

  /**
   * @description Cancels the touch long press when the finger lifts.
   * @return {void}
   */
  protected handleAreaPointerUp(): void {
    this.clearLongPress();
  }

  /**
   * @description Cancels the touch long press when the pointer is cancelled.
   * @return {void}
   */
  protected handleAreaPointerCancel(): void {
    this.clearLongPress();
  }

  /**
   * @description Cancels the touch long press when the finger moves away from where it landed.
   * @param {PointerEvent} event - The pointermove event.
   * @return {void}
   */
  protected handleAreaPointerMove(event: PointerEvent): void {
    if (!this.longPressTimer || !this.longPressPoint) return;
    const distance = Math.hypot(event.clientX - this.longPressPoint.x, event.clientY - this.longPressPoint.y);
    if (distance > LONG_PRESS_TOLERANCE) this.clearLongPress();
  }

  /**
   * @description Cancels the pending touch long press.
   * @return {void}
   */
  private clearLongPress(): void {
    clearTimeout(this.longPressTimer);
    this.longPressTimer = undefined;
    this.longPressPoint = null;
  }

  /**
   * @description Whether the event target belongs to this area and not to a nested context menu.
   * @param {EventTarget | null} target - The event target.
   * @return {boolean} True when this component owns the event.
   */
  private owns(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    const nested = target.closest('ngx-decaf-context-menu');
    return !nested || nested === this.host.nativeElement;
  }

  /**
   * @description Whether the target asks to keep the browser context menu.
   * @param {EventTarget | null} target - The event target.
   * @return {boolean} True when the target or an ancestor carries the opt-out attribute.
   */
  private isNativeContextMenu(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    return target.closest(`[${CONTEXT_MENU_NATIVE_ATTRIBUTE}]`) !== null;
  }

  /**
   * @description Opens the area menu at a point.
   * @param {IContextMenuPoint} point - Where to open.
   * @return {void}
   */
  private openAt(point: IContextMenuPoint): void {
    this.areaOpen.set(true);
    this.areaPoint.set(point);
  }

  /**
   * @description Translated or literal label of a row.
   * @param {IContextMenuItem} item - The row.
   * @return {string} The label shown to the user.
   */
  private labelOf(item: IContextMenuItem): string {
    return item.literal ? item.label : this.translate.instant(item.label);
  }

  /**
   * @description Closes the menu and asks the caller to close it.
   * @return {void}
   */
  protected handleClose(): void {
    this.close();
  }

  /**
   * @description Whether a row's box is open.
   * @param {IContextMenuItem} item - The row.
   * @param {number} level - Depth of the box that holds the row.
   * @return {boolean} True when the row is the open one of its level.
   */
  protected isOpenBox(item: IContextMenuItem, level: number): boolean {
    return this.path()[level] === item.id;
  }

  /**
   * @description Whether an icon value is an image address instead of a Tabler icon name.
   * @param {string} icon - The icon value.
   * @return {boolean} True for an image address.
   */
  protected isImage(icon: string): boolean {
    return /^(data:|blob:|https?:|\/)/.test(icon);
  }

  /**
   * @description Whether any row of a list carries a second action (keeps the action column aligned).
   * @param {readonly IContextMenuItem[]} items - The rows of one box.
   * @return {boolean} True when any row has an action.
   */
  protected hasAction(items: readonly IContextMenuItem[]): boolean {
    return items.some((item) => !!item.action);
  }

  /**
   * @description ARIA role of a row: a listbox option, a radio choice, a checkbox choice or an action.
   * @param {IContextMenuItem} item - The row.
   * @param {number} level - Depth of the box that holds the row.
   * @return {string} The role.
   */
  protected rowRole(item: IContextMenuItem, level: number): string {
    if (this.searchable() && level === 0) return 'option';
    if (item.checked === undefined) return 'menuitem';
    return item.radio ? 'menuitemradio' : 'menuitemcheckbox';
  }

  /**
   * @description Whether a row is the current one (the row pointed by the search field).
   * @param {number} index - Index in the filtered list.
   * @param {boolean} listed - Whether the row is an option of the searchable listbox.
   * @return {boolean} True for the pointed row.
   */
  protected isActiveRow(index: number, listed: boolean): boolean {
    return listed && this.active() === index;
  }

  /**
   * @description Template context of a row, handed to the projected `#row` template.
   * @param {IContextMenuItem} item - The row.
   * @param {number} level - Depth of the box that holds the row.
   * @param {boolean} listed - Whether the row is a listbox option.
   * @param {number} index - Index in the filtered list.
   * @return {IContextMenuRowContext} The template context.
   */
  protected rowContext(item: IContextMenuItem, level: number, listed: boolean, index: number): IContextMenuRowContext {
    const state: IContextMenuRowState = {
      active: this.isActiveRow(index, listed) || this.isOpenBox(item, level),
      disabled: !!item.disabled,
      checked: item.checked,
      hasChildren: !!item.children,
      level,
    };
    return { $implicit: item, state };
  }

  /**
   * @description Chooses a row or opens its submenu box.
   * @param {IContextMenuItem} item - The row.
   * @param {number} level - Depth of the box that holds the row.
   * @param {Event} event - The click event.
   * @return {void}
   */
  protected handleSelect(item: IContextMenuItem, level: number, event: Event): void {
    // The dropdown of the library closes on a click that reaches it.
    event.stopPropagation();
    if (item.disabled) return;
    if (item.children) {
      // A click made by a key has no `detail`: the keys then go to the new box.
      this.openBox(item, level, (event as MouseEvent).detail === 0);
      return;
    }
    this.close();
    this.selectEvent.emit(item);
  }

  /**
   * @description Runs the second action of a row; the menu stays open.
   * @param {IContextMenuItem} item - The row.
   * @param {Event} event - The click event.
   * @return {void}
   */
  protected handleAction(item: IContextMenuItem, event: Event): void {
    event.stopPropagation();
    this.actionEvent.emit(item);
  }

  /**
   * @description Pointer on a row: opens its box and schedules closing the boxes of the other rows.
   * @param {IContextMenuItem} item - The row.
   * @param {number} level - Depth of the box that holds the row.
   * @param {PointerEvent} event - The pointerenter event.
   * @return {void}
   */
  protected handleHover(item: IContextMenuItem, level: number, event: PointerEvent): void {
    // A touch chooses by its click.
    if (event.pointerType === 'touch') return;
    clearTimeout(this.leaving);
    const next = [...this.path().slice(0, level), ...(item.children && !item.disabled ? [item.id] : [])];
    if (this.path().length <= level) this.path.set(next);
    else this.leaving = setTimeout(() => this.path.set(next), LEAVE_MS);
  }

  /**
   * @description Pointer reached a box: what it crossed on the way closes nothing.
   * @return {void}
   */
  protected handleBoxEnter(): void {
    clearTimeout(this.leaving);
  }

  /**
   * @description Keyboard navigation inside one box.
   * @param {KeyboardEvent} event - The keydown event.
   * @param {IContextMenuItem} item - The row the focus is on.
   * @param {number} level - Depth of the box that holds the row.
   * @return {void}
   */
  protected handleKeydown(event: KeyboardEvent, item: IContextMenuItem, level: number): void {
    const onAction = (event.target as HTMLElement).hasAttribute('data-context-menu-action');
    const rows = this.buttons(level);
    const index = rows.findIndex((row) => row.dataset['row'] === item.id);
    switch (event.key) {
      case 'ArrowDown':
        rows[(index + 1) % rows.length]?.focus();
        break;
      case 'ArrowUp':
        rows[(index - 1 + rows.length) % rows.length]?.focus();
        break;
      case 'Home':
        rows[0]?.focus();
        break;
      case 'End':
        rows[rows.length - 1]?.focus();
        break;
      case 'ArrowRight':
        if (item.children && !onAction) this.openBox(item, level, true);
        else
          (event.target as HTMLElement).parentElement
            ?.querySelector<HTMLElement>('[data-context-menu-action]')
            ?.focus();
        break;
      case 'ArrowLeft':
        if (onAction) rows[index]?.focus();
        else if (level > 0) this.closeBox(level);
        else if (this.beside()) this.close();
        break;
      case 'Escape':
        if (level > 0) this.closeBox(level);
        else this.close();
        break;
      case 'Enter':
      case ' ':
        // The click of the button does it; nothing behind the menu reads the key.
        event.stopPropagation();
        return;
      default:
        this.handleLetterKey(event, level);
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  /**
   * @description Runs the enabled row of this level whose key is the letter pressed: a click on it,
   * with no Ctrl, Alt or Meta. A searchable menu leaves the letter to its field.
   * @param {KeyboardEvent} event - The keydown event.
   * @param {number} level - Depth of the box that holds the focused row.
   * @return {void}
   */
  private handleLetterKey(event: KeyboardEvent, level: number): void {
    if (this.searchable() || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key.length !== 1 || !/^[a-zA-Z]$/.test(event.key)) return;
    const key = event.key.toLowerCase();
    const item = this.levelItems(level).find(
      (candidate) => !candidate.disabled && candidate.key?.toLowerCase() === key
    );
    if (!item) return;
    event.preventDefault();
    event.stopPropagation();
    this.handleSelect(item, level, event);
  }

  /**
   * @description Rows of one level: the first box, or the open box of that level.
   * @param {number} level - Depth of the box.
   * @return {readonly IContextMenuItem[]} The rows of that level.
   */
  private levelItems(level: number): readonly IContextMenuItem[] {
    if (level === 0) return this.items();
    return this.submenus().find((box) => box.level === level)?.items ?? [];
  }

  /**
   * @description Filters the rows as the search field changes.
   * @param {Event} event - The input event.
   * @return {void}
   */
  protected handleSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.active.set(0);
    this.path.set([]);
  }

  /**
   * @description Keys of the search field: the focus stays in it and the pointed row moves.
   * @param {KeyboardEvent} event - The keydown event.
   * @return {void}
   */
  protected handleSearchKeydown(event: KeyboardEvent): void {
    const rows = this.rows();
    const item = rows[this.active()];
    const field = event.target as HTMLInputElement;
    switch (event.key) {
      case 'ArrowDown':
        this.active.set(rows.length ? (this.active() + 1) % rows.length : 0);
        break;
      case 'ArrowUp':
        this.active.set(rows.length ? (this.active() - 1 + rows.length) % rows.length : 0);
        break;
      case 'Home':
        this.active.set(0);
        break;
      case 'End':
        this.active.set(Math.max(rows.length - 1, 0));
        break;
      case 'ArrowRight':
        // The caret moves until it is at the end of the text.
        if (!item?.children || field.selectionStart !== field.value.length) return;
        this.openBox(item, 0, true);
        break;
      case 'Enter':
        if (item && !item.disabled) {
          if (item.children) this.openBox(item, 0, true);
          else {
            this.close();
            this.selectEvent.emit(item);
          }
        }
        break;
      case 'Escape':
        this.close();
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    // The focus stays in the field: the list follows the pointed row by hand.
    this.scrollActiveIntoView();
  }

  /** @description Keeps the row the field points at inside the scrolling list. */
  private scrollActiveIntoView(): void {
    Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[data-context-menu-option]'))
      .find((option) => option.id === `${this.uid()}-option-${this.active()}`)
      ?.scrollIntoView?.({ block: 'nearest' });
  }

  /**
   * @description The dropdown of the library only goes above or below a point, and scrolls what does
   * not fit there: the point moves up so the whole menu shows.
   * @param {number} y - Requested top, in CSS pixels.
   * @return {number} The top inside the window, in CSS pixels.
   */
  private fitTop(y: number): number {
    // ponytail: the height is estimated from the rows (their classes), measure the box if rows
    // ever change height.
    const items = this.items();
    const height =
      items.length * 34 + items.filter((item) => item.separatorBefore).length * 11 + (this.searchable() ? 36 : 0) + 20;
    return Math.max(EDGE, Math.min(y, window.innerHeight - height));
  }

  /**
   * @description Runs once each time the menu opens: resets the boxes and search, remembers where
   * the focus returns to and moves the focus into the menu.
   * @return {void}
   */
  private handleOpened(): void {
    this.path.set([]);
    this.query.set('');
    // A searchable selector opens on the row it marks, so that row is in view.
    const checked = this.searchable() ? this.items().findIndex((item) => item.checked) : -1;
    this.active.set(checked >= 0 ? checked : 0);
    const anchor = this.anchor();
    this.returnTo = anchor
      ? (anchor.querySelector<HTMLElement>('button') ?? anchor)
      : document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    if (this.beside()) return;
    // After the dropdown gave the focus to what it could find.
    this.scheduleFocus(() => {
      (this.searchField()?.nativeElement ?? this.buttons(0)[0])?.focus();
      this.scrollActiveIntoView();
    });
  }

  /**
   * @description Schedules a focus move for after the box is in the DOM, cancelling the previous one.
   * @param {Function} action - Move to run.
   * @return {void}
   */
  private scheduleFocus(action: () => void): void {
    clearTimeout(this.focusTimer);
    this.focusTimer = setTimeout(() => {
      this.focusTimer = undefined;
      if (!this.destroyed) action();
    });
  }

  /**
   * @description Closes the menu, returns the focus and asks the caller to close it.
   * @return {void}
   */
  private close(): void {
    clearTimeout(this.leaving);
    this.returnTo?.focus();
    this.areaOpen.set(false);
    this.areaPoint.set(null);
    this.closeEvent.emit();
  }

  /**
   * @description Opens the box of a row.
   * @param {IContextMenuItem} item - The row.
   * @param {number} level - Depth of the box that holds the row.
   * @param {boolean} focus - Whether to move the focus into the new box.
   * @return {void}
   */
  private openBox(item: IContextMenuItem, level: number, focus: boolean): void {
    clearTimeout(this.leaving);
    this.path.set([...this.path().slice(0, level), item.id]);
    if (focus) this.scheduleFocus(() => this.buttons(level + 1)[0]?.focus());
  }

  /**
   * @description Closes the box of a level and gives the focus back to its row.
   * @param {number} level - Depth of the box to close.
   * @return {void}
   */
  private closeBox(level: number): void {
    const parent = this.path()[level - 1];
    this.path.set(this.path().slice(0, level - 1));
    const row = this.buttons(level - 1).find((button) => button.dataset['row'] === parent);
    // Under a search field the focus never left it.
    (level === 1 && this.searchable() ? this.searchField()?.nativeElement : row)?.focus();
  }

  /**
   * @description Enabled row buttons of one level.
   * @param {number} level - Depth of the box.
   * @return {HTMLButtonElement[]} The buttons in document order.
   */
  private buttons(level: number): HTMLButtonElement[] {
    return Array.from(
      this.host.nativeElement.querySelectorAll<HTMLButtonElement>(`button[data-level="${level}"]:not(:disabled)`)
    );
  }

  /**
   * @description Places a submenu box beside its row: on the right, else on the left; with room for
   * neither (a narrow screen) the box goes under the row, over the first menu, so the row that
   * opened it stays in sight. The row rect is converted through the box's containing block origin
   * and scale and the edges are clamped to that containing block, so the box lands beside its row
   * inside a transformed or contained ancestor (a zoomed or panned canvas).
   * @param {HTMLElement} box - The box to place.
   * @param {HTMLElement} row - The row element.
   * @return {void}
   */
  private place(box: HTMLElement, row: HTMLElement): void {
    const rect = row.getBoundingClientRect();
    const origin = this.fixedOrigin(box);
    const left = (rect.left - origin.x) / origin.scaleX;
    const right = (rect.right - origin.x) / origin.scaleX;
    const top = (rect.top - origin.y) / origin.scaleY;
    const bottom = (rect.bottom - origin.y) / origin.scaleY;
    const { offsetWidth: width, offsetHeight: height } = box;
    // The padding and border of a box, so the two do not overlap.
    const gap = 8;
    const after = right + gap;
    const before = left - gap - width;
    const beside = after + width <= origin.width - EDGE || before >= EDGE;
    const x = after + width <= origin.width - EDGE ? after : before >= EDGE ? before : left + 16;
    let y = beside ? top - 6 : bottom + 2;
    if (!beside && y + height > origin.height - EDGE) y = top - 2 - height;
    box.style.left = `${Math.max(EDGE, Math.min(x, origin.width - width - EDGE))}px`;
    box.style.top = `${Math.max(EDGE, Math.min(y, origin.height - height - EDGE))}px`;
  }
}
