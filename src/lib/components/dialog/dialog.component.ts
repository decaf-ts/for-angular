/**
 * @module lib/components/dialog/dialog.component
 * @description Shared top-layer dialog frame. See the class JSDoc below.
 * @summary Exposes {@link DcfDialogComponent}, a standalone `ngx-decaf-dialog` frame with a
 * top-layer overlay, focus handling, Escape and Tab order between stacked dialogs, header, body
 * and footer regions, width presets, fullscreen and resize. The caller owns the content and the
 * `open` state.
 */
import { CommonModule, DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  TemplateRef,
  afterEveryRender,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { AfterContentChecked, EmbeddedViewRef, OnInit, Signal, WritableSignal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Dynamic } from '../../engine/decorators';
import { DcfAnimationDirective } from '../../directives/animation/animation.directive';
import { NgxMediaService } from '../../services/media/media.service';
import { AngularEngineKeys } from '../../shared/constants';
import { generateRandomValue, mergeTheme } from '../../shared/helpers';
import type { IDecafComponent } from '../../shared/interfaces';
import { DcfButtonComponent } from '../button/button.component';
import { DcfIconComponent } from '../icon/icon.component';
import type { IDialogLayer } from './dialog-layer-stack';
import { isTopDialogLayer, pushDialogLayer, removeDialogLayer } from './dialog-layer-stack';
import type { IDialogSize } from './dialog-resize';
import { resizeDialog, resizeKeyDelta } from './dialog-resize';
import type { DialogAnimation, DialogSize, IDialogTheme } from './theme';
import { DIALOG_ANIMATIONS, DIALOG_DEFAULT_ANIMATION, dialogTheme } from './theme';

/** Dialog size on screen and the space available for it, in CSS pixels. */
interface IDialogBounds {
  readonly size: IDialogSize;
  readonly max: IDialogSize;
}

/** A resize drag in progress: its pointer, where it started and the sizes measured then. */
interface IResizeDrag {
  readonly pointerId: number;
  readonly x: number;
  readonly y: number;
  readonly start: IDialogSize;
  readonly max: IDialogSize;
}

/** Region that becomes a Tab stop of its own when it scrolls and holds no control. */
const SCROLL_REGION = '[data-dialog-scroll]';
/** Controls the Tab key can reach inside the dialog. */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]';

/**
 * @description Shared dialog frame (`ngx-decaf-dialog`).
 * @summary Frame for any dialog of the library: the caller binds `[(open)]` and projects the default
 * content plus `[dcfDialogTitleIcon]`, `[dcfDialogActions]` and `[dcfDialogFooter]`. A region with no
 * projected content is not rendered. The footer row aligns its items to the end; a `div` projected in
 * `[dcfDialogFooter]` with no class of its own is `contents`, so its buttons are the items of that
 * row, and a class of its own makes it arrange itself.
 * The overlay is a `popover="manual"` element in the top layer, so no ancestor clips it. Opening
 * moves focus to `[data-dialog-autofocus]` or to the dialog; closing returns it. The close button,
 * Escape (unless {@link closeOnEscape} is `false`) and a mask click close the dialog and emit
 * {@link closeEvent}; with {@link closeDisabled} set they leave it open. With several dialogs open
 * only the one opened last reacts to Escape and keeps Tab inside. An `ion-modal` presented meanwhile
 * (the library confirmation) is shown above it and gets Tab and Escape until it is dismissed. The overlay
 * animates through `DcfAnimationDirective` (`medium` speed): the scrim fades and the dialog surface follows the
 * {@link animation} preset. The width follows the {@link size}
 * preset; {@link bodySize} `blank` drops the body padding so content reaches the dialog edges and
 * {@link maxHeight} `inherit` caps the height by the {@link size} preset while `auto` grows up to
 * the screen. The user can maximise the dialog ({@link fullscreenToggle}) and drag it to another size
 * or resize it with the arrow keys ({@link resizable}), and both reset when it closes. Every visual class comes from
 * {@link dialogTheme} through the merged {@link resolvedTheme}; the host palette follows {@link NgxMediaService}.
 * @class DcfDialogComponent
 * @category Components
 * @example
 * ```html
 * <ngx-decaf-dialog [(open)]="open" [title]="'my.title' | translate">
 *   <ngx-decaf-icon dcfDialogTitleIcon name="folder" />
 *   <p>...</p>
 *   <div dcfDialogFooter>...</div>
 * </ngx-decaf-dialog>
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, DcfAnimationDirective, DcfButtonComponent, DcfIconComponent, TranslatePipe],
  templateUrl: './dialog.component.html',
  styleUrl: './dialog.component.scss',
})
export class DcfDialogComponent implements IDecafComponent, OnInit, AfterContentChecked {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IDialogTheme>>();
  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IDialogTheme>(() => mergeTheme<IDialogTheme>(dialogTheme, this.theme()));
  /** @description {@link animation} when it is one of {@link DIALOG_ANIMATIONS}, else the default preset. */
  protected readonly resolvedAnimation = computed<DialogAnimation>(() => {
    const requested = this.animation();
    return DIALOG_ANIMATIONS.includes(requested) ? requested : DIALOG_DEFAULT_ANIMATION;
  });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly mediaService = inject(NgxMediaService);
  private readonly injector = inject(Injector);
  private readonly overlayRef = viewChild<ElementRef<HTMLElement>>('overlay');
  private readonly dialogRef = viewChild<ElementRef<HTMLElement>>('dialog');
  private readonly bodySlot = viewChild<TemplateRef<unknown>>('bodySlot');
  private readonly footerSlot = viewChild<TemplateRef<unknown>>('footerSlot');
  /** Never-attached view per slot, kept only to read which nodes the caller projected. */
  private readonly slotProbes = new Map<Signal<TemplateRef<unknown> | undefined>, EmbeddedViewRef<unknown>>();
  /** This dialog's entry on the layer stack. */
  private readonly layer: IDialogLayer = { returnFocus: null };
  /** Whether the current press started inside the dialog; its click must not close the dialog. */
  private pressedInside = false;
  /** `ion-modal`s presented over this dialog; while there is one, the keyboard is theirs. */
  private readonly foreignModals = new Set<EventTarget>();
  /** The resize drag in progress, or `null`. */
  private drag: IResizeDrag | null = null;

  /** @description Extra classes for the dialog element. */
  readonly className = input('');
  /** @description Unique component instance id. */
  readonly uid = input(`dcf-dialog-${generateRandomValue()}`);
  /** @description Application locale. */
  readonly locale = model('');
  /** @description Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** @description Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** @description Whether the dialog is open; two-way bound by the caller. */
  readonly open = model(false);
  /** @description Dialog title, already translated; also the accessible name of the dialog. */
  readonly title = input('');
  /** @description Text under the title, already translated; empty renders nothing. */
  readonly description = input<string | undefined>(undefined);
  /** @description Extra classes for the title heading. */
  readonly titleClassName = input('');
  /** @description Extra classes for the body region. */
  readonly contentClassName = input('');
  /** @description Whether the default content is rendered alone in the dialog, with no chrome around it. */
  readonly headless = input(false);
  /** @description Width preset of the dialog. */
  readonly size = input<DialogSize>('default');
  /**
   * @description Padding of the body, like the body size of the decaf card: `blank` lets the
   * content reach the dialog edges, with the header and footer keeping their own padding.
   */
  readonly bodySize = input<'default' | 'blank'>('default');
  /**
   * @description How tall the dialog may grow with its content: `inherit` stops at the limit that
   * follows the {@link size} preset (its width × 1.2), `auto` goes on up to the screen.
   * Fullscreen and a resize go past the limit.
   */
  readonly maxHeight = input<'inherit' | 'auto'>('inherit');
  /** @description Whether the header offers the fullscreen toggle. */
  readonly fullscreenToggle = input(false);
  /** @description Whether the user can resize the dialog, by dragging its handle or with the arrow keys on it. */
  readonly resizable = input(false);
  /** @description Whether the page behind the mask is blurred. */
  readonly backdropBlur = input(true);
  /**
   * @description Preset the dialog surface enters and leaves with: `slide-bottom` (rises 10px
   * while fading), `fade` or `scale`. The scrim always fades; unknown values fall back to
   * `slide-bottom`.
   */
  readonly animation = input<DialogAnimation>(DIALOG_DEFAULT_ANIMATION);
  /** @description Shortcut scope written to `data-shortcut-modal`; unset leaves the attribute out. */
  readonly shortcutModal = input<string | undefined>(undefined);
  /** @description Label of the close button, used as given instead of `component.dialog.close`. */
  readonly closeLabel = input<string | undefined>(undefined);
  /**
   * @description Whether Escape closes the dialog. Defaults to `true`; set it to `false` for a dialog that
   * Escape must leave open (the close control and a press on the mask still close it).
   */
  readonly closeOnEscape = input(true);
  /**
   * @description Whether the user may exit the dialog (close button, Escape, mask click). Defaults to `true`;
   * `false` disables the close button and ignores Escape and a mask click, so a caller keeps the
   * dialog open while its action runs. The caller still closes it by setting {@link open} to
   * `false`.
   */
  readonly closeDisabled = input(false);

  /** @description Label of the fullscreen toggle while windowed, used as given instead of `component.dialog.expand`. */
  readonly expandLabel = input<string | undefined>(undefined);
  /** @description Label of the toggle while fullscreen, used as given instead of `component.dialog.collapse`. */
  readonly collapseLabel = input<string | undefined>(undefined);

  /**
   * @description Emitted once when the user closes the dialog (close button, Escape, mask click). Not emitted when
   * the caller sets {@link open} to `false`.
   * @event closeEvent
   */
  readonly closeEvent = output<void>();

  /** @description Whether the dialog fills the viewport. */
  readonly fullscreen = signal(false);
  /** @description Size the user gave the dialog by drag or keyboard, or `null` for the preset. */
  readonly draggedSize = signal<IDialogSize | null>(null);
  /** @description Whether a resize drag is in progress. */
  readonly resizing = signal(false);
  /** @description Whether the resize handle is rendered. */
  readonly canResize = computed(
    () => this.resizable() && !this.headless() && !this.fullscreen() && this.size() !== 'full'
  );
  /** @description Size the user gave the dialog, in effect; `null` wherever the dialog cannot be resized. */
  readonly activeSize = computed(() => (this.canResize() ? this.draggedSize() : null));
  /** @description Last measured size and limits of the dialog; feeds the value of the resize handle. */
  readonly bounds = signal<IDialogBounds>({
    size: this.resolvedTheme().minSize,
    max: this.resolvedTheme().minSize,
  });
  /** @description Size of the dialog now: the one the user gave it, or the measured one. */
  readonly currentSize = computed<IDialogSize>(() => {
    const { size, max } = this.bounds();
    const { width, height } = this.activeSize() ?? size;
    return {
      width: Math.min(width, max.width),
      height: Math.min(height, max.height),
    };
  });
  /** @description {@link currentSize} in whole pixels, as the resize handle announces it. */
  readonly announcedSize = computed<IDialogSize>(() => ({
    width: Math.round(this.currentSize().width),
    height: Math.round(this.currentSize().height),
  }));
  /** @description Smallest width a resize can reach in the available space. */
  readonly minWidth = computed(() => Math.min(this.resolvedTheme().minSize.width, this.bounds().max.width));
  /** @description The one theme class string that sizes the dialog now. */
  readonly sizeClass = computed(() => {
    if (this.fullscreen()) return this.resolvedTheme().fullscreen;
    return this.activeSize() ? this.resolvedTheme().resized : this.resolvedTheme().size[this.size()];
  });
  /** @description The one theme class string that limits the height of the dialog now. */
  readonly heightClass = computed(() =>
    this.maxHeight() === 'auto' || this.fullscreen() || this.activeSize()
      ? this.resolvedTheme().uncapped
      : this.resolvedTheme().heightCap[this.size()]
  );
  /** @description Caller label of the fullscreen toggle in its current state. */
  readonly fullscreenLabel = computed(() => (this.fullscreen() ? this.collapseLabel() : this.expandLabel()));
  /** @description Translation key of the fullscreen toggle in its current state. */
  readonly fullscreenKey = computed(() =>
    this.fullscreen() ? 'component.dialog.collapse' : 'component.dialog.expand'
  );
  /** @description Uid-derived id of the description line. */
  readonly descriptionId = computed(() => `${this.uid()}-description`);
  /** @description Whether the caller projects default content. */
  readonly hasBody = signal(false);
  /** @description Whether the caller projects `[dcfDialogFooter]` content. */
  readonly hasFooter = signal(false);

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
    effect(() => {
      const isOpen = this.open();
      untracked(() => (isOpen ? this.handleOpened() : this.handleClosed()));
    });
    // Without its handle a drag never receives the release (fullscreen by keyboard, a changed input).
    effect(() => {
      if (!this.canResize()) untracked(() => this.endDrag());
      else if (this.open()) afterNextRender(() => this.measure(), { injector: this.injector });
    });
    // Projected content that changes without a check of the caller's view (a nested `@if`).
    afterEveryRender({ read: () => this.readSlots() });
    inject(DestroyRef).onDestroy(() => this.handleClosed());
  }

  /**
   * @description Clear the native `title` attribute a static `title="..."` leaves on the host.
   * @summary Without this the browser shows its tooltip over the whole dialog.
   * @returns {void}
   * @method
   */
  ngOnInit(): void {
    this.host.nativeElement.removeAttribute('title');
  }

  /**
   * @description Refresh the slot presence before the dialog's own view is checked.
   * @returns {void}
   * @method
   */
  ngAfterContentChecked(): void {
    this.readSlots();
  }

  /**
   * @description Update {@link hasBody} and {@link hasFooter} from the projected nodes.
   * @returns {void}
   * @method
   */
  private readSlots(): void {
    this.readSlot(this.bodySlot, this.hasBody);
    this.readSlot(this.footerSlot, this.hasFooter);
  }

  /**
   * @description Tell whether one slot received content.
   * @summary The caller marks a slot with a plain attribute, so there is no directive to query. The
   * root nodes of a view of the slot template are the projected nodes, including the ones a caller
   * `@if` adds or removes later; comments and blank text do not count.
   * @param {Signal<TemplateRef<unknown> | undefined>} slot - query of the slot template.
   * @param {WritableSignal<boolean>} present - signal that receives the result.
   * @returns {void}
   * @method
   */
  private readSlot(slot: Signal<TemplateRef<unknown> | undefined>, present: WritableSignal<boolean>): void {
    const template = slot();
    if (!template) return;
    let probe = this.slotProbes.get(slot);
    if (!probe) {
      probe = template.createEmbeddedView(null);
      this.slotProbes.set(slot, probe);
    }
    present.set(
      probe.rootNodes.some(
        (node: Node) =>
          node.nodeType === Node.ELEMENT_NODE || (node.nodeType === Node.TEXT_NODE && !!node.textContent?.trim())
      )
    );
  }

  /**
   * @description Stack the dialog, show it in the top layer and move focus into it.
   * @summary Runs each time {@link open} becomes `true`.
   * @returns {void}
   * @method
   */
  private handleOpened(): void {
    const active = this.document.activeElement;
    this.layer.returnFocus = active instanceof HTMLElement ? active : null;
    this.pressedInside = false;
    pushDialogLayer(this.layer);
    this.document.addEventListener('keydown', this.handleKeydown);
    this.document.addEventListener('ionModalWillPresent', this.handleForeignPresent);
    this.document.addEventListener('ionModalDidDismiss', this.handleForeignDismiss);
    afterNextRender(
      () => {
        if (!this.open()) return;
        // jsdom has no Popover API: the overlay stays a fixed element there.
        this.overlayRef()?.nativeElement.showPopover?.();
        this.focusInitial();
      },
      { injector: this.injector }
    );
  }

  /**
   * @description Unstack the dialog, reset its size and return focus to the element that had it.
   * @summary The next opening starts windowed and at the preset size. Also runs when an open dialog is destroyed. Safe to call when already closed.
   * @returns {void}
   * @method
   */
  private handleClosed(): void {
    this.document.removeEventListener('keydown', this.handleKeydown);
    this.document.removeEventListener('ionModalWillPresent', this.handleForeignPresent);
    this.document.removeEventListener('ionModalDidDismiss', this.handleForeignDismiss);
    this.foreignModals.clear();
    this.endDrag();
    this.fullscreen.set(false);
    this.draggedSize.set(null);
    const target = removeDialogLayer(this.layer);
    this.layer.returnFocus = null;
    if (target?.isConnected) target.focus();
  }

  /**
   * @description Focus the caller's autofocus target, or the dialog when there is none.
   * @summary `data-dialog-autofocus` may sit on a kit host that is not focusable; its first inner
   * control is focused then.
   * @returns {void}
   * @method
   */
  private focusInitial(): void {
    const dialog = this.dialogRef()?.nativeElement;
    const marked = dialog?.querySelector<HTMLElement>('[data-dialog-autofocus]');
    for (const target of [marked, marked?.querySelector<HTMLElement>(FOCUSABLE), dialog]) {
      target?.focus();
      if (target && this.document.activeElement === target) return;
    }
  }

  /**
   * @description Close the dialog on behalf of the user.
   * @summary Sets {@link open} to `false` and emits {@link closeEvent}; no-op when already closed.
   * @returns {void}
   * @method
   */
  handleClose(): void {
    if (!this.open() || this.closeDisabled()) return;
    this.open.set(false);
    this.closeEvent.emit();
  }

  /**
   * @description Remember where a press started.
   * @param {Event} event - the pointerdown that reached the mask.
   * @returns {void}
   * @method
   */
  handleOverlayPointerdown(event: Event): void {
    this.pressedInside = event.target !== event.currentTarget;
  }

  /**
   * @description Close the dialog when the mask itself is clicked.
   * @summary A press that started inside the dialog and was released over the mask (a text selection
   * or a resize drag) also produces a click on the mask; that one is ignored.
   * @param {Event} event - the click that reached the mask.
   * @returns {void}
   * @method
   */
  handleOverlayClick(event: Event): void {
    const pressedInside = this.pressedInside;
    this.pressedInside = false;
    if (!pressedInside && event.target === event.currentTarget) this.handleClose();
  }

  /**
   * @description Switch between fullscreen and the windowed dialog.
   * @returns {void}
   * @method
   */
  handleToggleFullscreen(): void {
    this.fullscreen.update((fullscreen) => !fullscreen);
  }

  /**
   * @description Measure the dialog and the space available for it.
   * @summary The space is the overlay without its padding. Updates {@link bounds}.
   * @returns {IDialogBounds} The measured size and limits; the previous ones while closed.
   * @method
   */
  measure(): IDialogBounds {
    const dialog = this.dialogRef()?.nativeElement;
    const overlay = this.overlayRef()?.nativeElement;
    if (dialog && overlay) {
      const { width, height } = dialog.getBoundingClientRect();
      const style = getComputedStyle(overlay);
      const space = (outer: number, ...paddings: string[]): number =>
        paddings.reduce((left, value) => left - (parseFloat(value) || 0), outer);
      this.bounds.set({
        size: { width, height },
        max: {
          width: space(overlay.clientWidth, style.paddingLeft, style.paddingRight),
          height: space(overlay.clientHeight, style.paddingTop, style.paddingBottom),
        },
      });
    }
    return this.bounds();
  }

  /**
   * @description Resize the dialog with the arrow keys on its handle.
   * @summary One step per key press, a larger one with Shift, within the limits of the drag. Keys
   * with Alt, Ctrl or Meta belong to the browser; a drag in progress wins over the keyboard.
   * @param {KeyboardEvent} event - the keydown on the handle.
   * @returns {void}
   * @method
   */
  handleResizeKeydown(event: KeyboardEvent): void {
    if (this.drag || event.altKey || event.ctrlKey || event.metaKey) return;
    const { resizeStep, resizeLargeStep, minSize } = this.resolvedTheme();
    const delta = resizeKeyDelta(event.key, event.shiftKey ? resizeLargeStep : resizeStep);
    if (!delta) return;
    event.preventDefault();
    const { max } = this.measure();
    // Not the measured size: a second key press can arrive before the first one is rendered.
    this.draggedSize.set(resizeDialog(this.currentSize(), delta, minSize, max));
  }

  /**
   * @description Start a resize drag.
   * @summary Captures the pointer so the drag goes on outside the handle. Only the primary button
   * starts a drag.
   * @param {PointerEvent} event - the pointerdown on the handle.
   * @returns {void}
   * @method
   */
  handleResizeStart(event: PointerEvent): void {
    if (this.drag || event.button !== 0) return;
    event.preventDefault();
    const { size, max } = this.measure();
    this.drag = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      start: size,
      max,
    };
    this.resizing.set(true);
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  }

  /**
   * @description Resize the dialog while its handle is dragged.
   * @param {PointerEvent} event - the pointermove on the handle.
   * @returns {void}
   * @method
   */
  handleResizeMove(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    this.draggedSize.set(
      resizeDialog(
        drag.start,
        { width: event.clientX - drag.x, height: event.clientY - drag.y },
        this.resolvedTheme().minSize,
        drag.max
      )
    );
  }

  /**
   * @description End the resize drag and keep the size it reached.
   * @param {PointerEvent} event - the pointerup or pointercancel on the handle.
   * @returns {void}
   * @method
   */
  handleResizeEnd(event: PointerEvent): void {
    if (event.pointerId === this.drag?.pointerId) this.endDrag();
  }

  /**
   * @description Forget the drag in progress, keeping the size it reached.
   * @summary Runs on release, on close and whenever {@link canResize} turns `false`.
   * @returns {void}
   * @method
   */
  private endDrag(): void {
    this.drag = null;
    this.resizing.set(false);
  }

  /**
   * @description Show an `ion-modal` above this dialog when it is the topmost one.
   * @summary The overlay is in the browser top layer, which no `z-index` reaches: only another
   * popover shown later paints above it. The inline styles undo the browser's popover box.
   * @param {Event} event - the `ionModalWillPresent` of the dialog.
   * @returns {void}
   * @method
   */
  private readonly handleForeignPresent = (event: Event): void => {
    if (!isTopDialogLayer(this.layer)) return;
    const element = event.target as HTMLElement;
    this.foreignModals.add(element);
    element.setAttribute('popover', 'manual');
    Object.assign(element.style, {
      width: '100%',
      height: '100%',
      maxWidth: 'none',
      maxHeight: 'none',
      margin: '0',
      border: '0',
      padding: '0',
      background: 'transparent',
    });
    element.showPopover?.();
  };

  /**
   * @description Take the keyboard back once an `ion-modal` shown above is gone.
   * @param {Event} event - the `ionModalDidDismiss` of the dialog.
   * @returns {void}
   * @method
   */
  private readonly handleForeignDismiss = (event: Event): void => {
    if (event.target) this.foreignModals.delete(event.target);
  };

  /**
   * @description Handle Escape and Tab while the dialog is the topmost one.
   * @summary Listens on the document so it also works when focus is not inside the dialog. An event
   * already handled by an inner control is left alone; a handled Escape is default-prevented, so the
   * dialog below does not react to the same event.
   * @param {KeyboardEvent} event - the document keydown event.
   * @returns {void}
   * @method
   */
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing) return;
    if (!isTopDialogLayer(this.layer) || this.foreignModals.size) return;
    if (event.key === 'Tab') this.wrapFocus(event);
    if (event.key === 'Escape') {
      if (!this.closeOnEscape() || this.closeDisabled()) return;
      event.preventDefault();
      this.handleClose();
    }
  };

  /**
   * @description Keep Tab focus inside the dialog.
   * @summary Browsers make a scroll region without controls a Tab stop, so a long read-only body
   * counts as one here and stays reachable by keyboard.
   * @param {KeyboardEvent} event - the Tab keydown event.
   * @returns {void}
   * @method
   */
  private wrapFocus(event: KeyboardEvent): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog) return;
    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(`${FOCUSABLE}, ${SCROLL_REGION}`)).filter(
      (element) =>
        element.getClientRects().length > 0 &&
        (element.matches(SCROLL_REGION)
          ? element.scrollHeight > element.clientHeight && !element.querySelector(FOCUSABLE)
          : element.tabIndex >= 0)
    );
    const active = this.document.activeElement;
    const outside = active === dialog || !dialog.contains(active);
    const first = focusable[0] ?? dialog;
    const last = focusable[focusable.length - 1] ?? dialog;
    if (event.shiftKey && (outside || active === first)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !dialog.contains(active) || !focusable.length)) {
      event.preventDefault();
      first.focus();
    }
  }
}
