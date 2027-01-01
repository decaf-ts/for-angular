/**
 * @module lib/components/modal/modal.component
 * @description Modal component for displaying dynamic content in a modal dialog.
 * @summary Exposes {@link DcfModalComponent}, extending {@link DcfParentComponentDirective} with an
 * Ionic overlay (`ion-modal`) that renders dynamic content through the unified renderer, plus the
 * presentation helpers `getNgxModalComponent`, `getNgxModalCrudComponent`, `presentNgxLightBoxModal`,
 * `presentNgxInlineModal`, `getNgxInlineModal` and `getNgxSelectOptionsModal` used by callers and
 * later feature specs.
 */

/*
 * MIGRATION NOTES — decisions taken while porting from `for-angular`, to revisit as the port advances.
 *
 * 1. Upstream `@Input()` properties are signal inputs/models here (repo-wide convention), so the
 *    presentation helpers stage caller props in a plain `KeyValue` record before engine hydration
 *    instead of mutating `Partial<ModalComponent>` fields: upstream read `props.globals` and wrote
 *    `props.operation` as plain properties, locally those are signals on the directive chain.
 * 2. `prepare()` no longer appends `dcf-modal-expand` to `className`: `className` is a read-only
 *    `InputSignal` on `DcfBaseDirective`, so the class is bound in the template instead (the
 *    upstream `this.className = `${this.className} dcf-modal-expand`` mutation would not survive).
 * 3. `handleEvent`'s renderer emissions carry the child event spread over `{ component, name }`
 *    (see `DcfRendererComponent.attachSink`), so the upstream `CustomEvent` shape arrives as a
 *    plain object here; the `instanceof Event` guard is kept for real DOM events and the `data`
 *    routing reads the spread payload.
 */

import { NgClass } from '@angular/common';
import type { AfterViewChecked, EffectRef } from '@angular/core';
import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  EnvironmentInjector,
  inject,
  input,
  isDevMode,
  model,
  OnInit,
  output,
  runInInjectionContext,
  untracked,
  viewChild,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, UIFunctionLike, uihandlers } from '@decaf-ts/ui-decorators';
import { IonModal, ModalOptions } from '@ionic/angular';
import type { Color } from '@ionic/core';
import { modalController, OverlayEventDetail } from '@ionic/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfFormDirective } from '../../directives/form/form.directive';
import { DcfParentComponentDirective } from '../../directives/parent-component/parent-component.directive';
import { Dynamic } from '../../engine/decorators';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { ActionRoles, DefaultModalOptions, ListComponentsTypes } from '../../shared/constants';
import { removeFocusTrap } from '../../shared/helpers';
import type { IBaseCustomEvent } from '../../shared/interfaces';
import type { CrudEvent, KeyValue, SelectOption } from '../../shared/types';
import { DcfButtonComponent } from '../button/button.component';
import { DcfCrudFormComponent } from '../crud-form/crud-form.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfListComponent } from '../list/list.component';
import { DcfRendererComponent } from '../renderer/renderer.component';
import { DcfSpinnerComponent } from '../spinner/spinner.component';
import type { IModalTheme, ModalOverlayElement } from './theme';
import { modalTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * Child component events that are notifications, never a dismissal request: field interaction
 * events and the wizard's per-page navigation event. The modal routes them by name first, so a
 * payload carrying `data` cannot confirm it.
 */
const MODAL_NON_DISMISS_EVENTS: readonly string[] = [
  'focusEvent',
  'blurEvent',
  'inputEvent',
  'changeEvent',
  'clickEvent',
  'codeChangeEvent',
  'pageEvent',
];

/**
 * @description A reusable modal component that wraps Ionic's IonModal functionality.
 * @summary Provides a flexible modal dialog implementation with support for custom content, positioning, fullscreen mode, and lightbox mode. Extends DcfParentComponentDirective to inherit common component functionality.
 *
 * @extends {DcfParentComponentDirective}
 * @implements {OnInit}
 *
 * @example
 * ```typescript
 * // Basic usage in template
 * <ngx-decaf-modal
 *   [isOpen]="showModal"
 *   [title]="'Confirmation'"
 *   [inlineContent]="'Are you sure?'"
 *   (willDismissEvent)="handleDismiss($event)">
 * </ngx-decaf-modal>
 *
 * // Programmatic usage
 * const modal = await modalComponent.create({ title: 'Settings' });
 * ```
 *
 * @remarks
 * - The modal supports inline content that can be positioned at the top or bottom
 * - Fullscreen and lightbox modes are available for different display needs
 * - Only `string` inline content is sanitized (by Angular); `HTMLElement` content is images-only and rebuilt inert (handlers dropped, non-image content dropped with a dev warning); `SafeHtml` is NOT sanitized (developer-trusted)
 * - Modal dismissal can be handled through cancel or confirm actions
 * - Global configuration can be passed through the globals input
 *
 * @public
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-modal',
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.scss',
  standalone: true,
  imports: [
    NgClass,
    DcfSpinnerComponent,
    IonModal,
    TranslatePipe,
    DcfButtonComponent,
    DcfIconComponent,
    DcfRendererComponent,
  ],
})
export class DcfModalComponent extends DcfParentComponentDirective implements OnInit, AfterViewChecked {
  /**
   * @description Template class slots of the modal component.
   * @summary Carries the theme map consumed by the template (overlay host, Flowbite-style panel
   * with its header row and scrollable body, header action buttons, content body, loading-state
   * container and inline content wrappers).
   * @type {IModalTheme}
   * @memberOf DcfModalComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IModalTheme>>}
   */
  readonly theme = input<Partial<IModalTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IModalTheme>}
   */
  protected readonly resolvedTheme = computed<IModalTheme>(() => mergeTheme<IModalTheme>(modalTheme, this.theme()));

  /**
   * @description Reference to the rendered Ionic modal instance.
   * @summary Captures the underlying `IonModal` so the component can control presentation and dismissal.
   * @type {Signal<IonModal | undefined>}
   * @private
   */
  readonly modal = viewChild('component', { read: IonModal });

  /**
   * @description Reference to the rendered Ionic modal host element.
   * @summary Read as an `ElementRef` because a presented modal is moved to `document.body` by
   * Ionic, outside this component's view: the teardown on destroy removes it from there.
   * @type {Signal<ElementRef<ModalOverlayElement> | undefined>}
   * @private
   */
  readonly modalElement = viewChild('component', { read: ElementRef<ModalOverlayElement> });

  private pendingDismiss?: OverlayEventDetail;

  /**
   * @description Registers the overlay teardown of the modal.
   * @summary A presented inline modal is moved to `document.body` by Ionic and outlives this
   * component: its focus trap would keep pulling focus into the orphan overlay. When the modal is
   * destroyed while still open, the overlay is dismissed and removed. Ionic completes a
   * presentation on a deferred animation frame and that call re-attaches a removed overlay, so
   * `present` is replaced on the dead element before the frame runs. The removal waits one
   * animation frame as well: a presentation that is still starting resolves its framework
   * delegate on that frame and fails with an unhandled rejection when the element is detached
   * earlier (BUG-24-11-2026-01).
   */
  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => {
      const modal = this.modal();
      const element = this.modalElement()?.nativeElement;
      if (!modal || !element || !this.isOpen()) return;
      modal.isOpen = false;
      void modal.dismiss();
      element.present = (): Promise<void> => Promise.resolve();
      requestAnimationFrame(() => element.remove());
    });
  }

  /**
   * @description Determines whether the modal is open.
   * @summary Controls the visibility of the modal dialog. When set to true, the modal is displayed.
   * @type {ModelSignal<boolean>}
   * @default false
   */
  readonly isOpen = model<boolean>(false);

  /**
   * @description Tag identifier for the modal.
   * @summary Provides the selector of a component to render inside the modal through the renderer.
   * @type {string | undefined}
   */
  readonly tag = input<string | undefined>();

  /**
   * @description Options for configuring the modal.
   * @summary Allows customization of modal behavior and appearance through the ModalOptions interface.
   * @type {ModelSignal<Partial<ModalOptions> | undefined>}
   */
  readonly options = model<Partial<ModalOptions> | undefined>();

  /**
   * @description Resolves the effective Ionic modal options.
   * @summary Merges {@link DefaultModalOptions} under the caller's `options`; without this merge
   * template-based usage (`<ngx-decaf-modal>` without `prepare()`) writes `undefined` into the
   * `canDismiss`/`backdropDismiss` element props, overriding the Ionic defaults and silently
   * blocking every dismissal (close button, cancel and backdrop).
   * @type {Partial<ModalOptions>}
   */
  get resolvedOptions(): Partial<ModalOptions> {
    return Object.assign({}, DefaultModalOptions, this.options());
  }

  /**
   * @description Global key-value pairs for modal configuration.
   * @summary Stores global settings that can be accessed within the modal instance.
   * @type {ModelSignal<KeyValue | undefined>}
   */
  readonly globals = model<KeyValue | undefined>();

  /**
   * @description Host element where rebuilt inline images are mounted when `inlineContent` is an `HTMLElement`.
   * @summary Resolved via `viewChild` from the top or bottom inline-content container.
   * @type {Signal<ElementRef<HTMLElement> | undefined>}
   * @private
   */
  readonly inlineContentHost = viewChild<ElementRef<HTMLElement>>('inlineContentHost');

  /** Whether the images-only element content was already attached (or dropped) for the current element. */
  private inlineElementAttached = false;

  /** Tracks the last element instance attached so swapping `inlineContent` re-runs extraction. */
  private lastAttachedInlineElement?: HTMLElement;

  /**
   * @description Inline content to be displayed in the modal.
   * @summary Specifies the string, HTMLElement, or SafeHtml content to be rendered inside the modal.
   * `string` is sanitized by Angular (images, structure and safe links render; scripts and
   * handlers are stripped). `HTMLElement` is an **images-only** channel: every `img`/`svg`/`canvas`
   * found in the element is rebuilt as a fresh, inert `<img>` (handlers and styles from the source
   * node are dropped) and non-image content fails closed with a dev warning — safe for untrusted
   * data by construction. `SafeHtml` is rendered as-is and is NOT sanitized: developer-trusted,
   * never build it from untrusted data.
   * @type {ModelSignal<string | HTMLElement | SafeHtml | undefined>}
   */
  readonly inlineContent = model<string | HTMLElement | SafeHtml | undefined>();

  /**
   * @description Whether the inline content is an `HTMLElement` routed through the images-only channel.
   * @summary Element content no longer attaches live or passes through `outerHTML`: every
   * `img`/`svg`/`canvas` is rebuilt as a fresh, inert `<img>` via {@link DcfModalComponent.extractRenderableImages}.
   */
  get inlineContentIsElement(): boolean {
    return typeof HTMLElement !== 'undefined' && this.inlineContent() instanceof HTMLElement;
  }

  /**
   * @description Position of the inline content within the modal.
   * @summary Determines whether the inline content is displayed at the top or bottom of the modal.
   * @type {'top' | 'bottom'}
   * @default 'bottom'
   */
  readonly inlineContentPosition = input<'top' | 'bottom'>('bottom');

  /**
   * @description Enables fullscreen mode for the modal.
   * @summary When set to true, the modal occupies the entire screen.
   * @type {boolean}
   * @default false
   */
  readonly fullscreen = input<boolean>(false);

  /**
   * @description Enables expandable mode for the modal.
   * @summary When set to true, the modal can be expanded.
   * @type {boolean}
   * @default false
   */
  readonly expandable = input<boolean>(false);

  /**
   * @description Enables lightbox mode for the modal.
   * @summary When set to true, the modal is displayed as a lightbox.
   * @type {boolean}
   * @default false
   */
  readonly lightBox = input<boolean>(false);

  /**
   * @description Enables blank mode for the modal.
   * @summary When set to true, the modal renders only its content over the backdrop: the panel has
   * no background, border, shadow, rounding, height cap or padding, the body has no background, and
   * the floating header (with the close button) stays inside the viewport. `fullscreen` still
   * decides the size. Intended for lightbox-style content, e.g. a picture over the dark backdrop.
   * @type {boolean}
   * @default false
   */
  readonly blank = input<boolean>(false);

  /**
   * @description Controls the transparency of the modal header.
   * @summary When set to true, the header row floats above the panel edge with chip-styled
   * title and action buttons (the lightbox/transparent-header pattern). The floating close
   * button applies to every variant that receives this flag (including the confirm helpers);
   * only the body spacing compensation is conditional on a floating title.
   * @type {boolean}
   * @default false
   */
  readonly headerTransparent = input<boolean>(false);

  /**
   * @description Sets the background color of the modal header.
   * @summary Controls the Ionic color used for the modal header background.
   * @type {Color}
   * @default 'transparent'
   */
  readonly headerBackground = input<Color>('transparent');

  /**
   * @description Background color of the solid lightbox header bar.
   * @summary Resolves the `headerBackground` color name into an Ionic palette CSS variable so
   * the lightbox top bar (which carries the action buttons) keeps the legacy colored look.
   * Transparent when the component is not in lightbox mode (the standard panel header renders).
   *
   * @type {ComputedSignal<string>}
   * @memberOf DcfModalComponent
   */
  protected readonly lightboxHeaderBackground = computed<string>(() =>
    this.lightBox() && !this.blank() ? `var(--ion-color-${this.headerBackground()})` : 'transparent'
  );

  /**
   * @description Controls the visibility of the modal header.
   * @summary When set to true, the modal header is displayed; when false, it is hidden.
   * @type {boolean}
   * @default true
   */
  readonly showHeader = input<boolean>(true);

  /**
   * @description Controls the visibility of the modal close button.
   * @summary When true, the close (X) button renders in the header; when false, it is omitted.
   * @type {boolean}
   * @default true
   */
  readonly showCloseButton = input<boolean>(true);

  /**
   * @description Event emitted when the modal is about to be dismissed.
   * @summary Emits an OverlayEventDetail object containing details about the dismiss event.
   * @type {OutputEmitterRef<OverlayEventDetail>}
   */
  readonly willDismissEvent = output<OverlayEventDetail>();

  /**
   * @description Sanitizer instance for bypassing security and sanitizing HTML content.
   * @summary Used to sanitize dynamic HTML content, ensuring it is safe to render in the DOM.
   * @type {DomSanitizer}
   */
  domSanitizer: DomSanitizer = inject(DomSanitizer);

  /**
   * @description Indicates whether the modal content is expanded.
   * @summary When set to true, the modal displays in an expanded state; when false, it is collapsed or in its default size.
   * @type {boolean}
   */
  expanded: boolean = false;

  /**
   * @description Teardown handle for the browser popstate listener effect.
   * @summary Guarantees `create()` registers the popstate effect at most once per instance, so
   * repeated `create()` calls never stack duplicate cancel listeners.
   * @type {EffectRef | undefined}
   * @private
   */
  private popStateEffect?: EffectRef;

  /**
   * @description Defines the color used for icons within the modal.
   * @summary Controls the Ionic color of icons rendered in the modal (for example, in the header or action buttons).
   * @type {Color}
   */
  iconColor: Color = 'dark';

  /**
   * @description Name identifier for the component instance.
   * @summary Overrides the inherited name with the modal locale anchor, resolving locale
   * `component.modal` so the `component.modal.confirm.*` catalog keys resolve unchanged.
   * @type {InputSignal<string>}
   */
  override readonly name = input<string>('ModalComponent');

  /**
   * @description Lifecycle hook that initializes the modal component.
   * @summary Sets up the modal controller and normalizes inline content if provided.
   *
   * @returns {Promise<void>} - A promise that resolves when initialization is complete.
   */
  async ngOnInit(): Promise<void> {
    // SafeHtml still bypasses Angular's sanitizer via [innerHTML]: developer-trusted only.
    if (
      isDevMode() &&
      this.inlineContent() &&
      typeof this.inlineContent() !== 'string' &&
      !this.inlineContentIsElement
    ) {
      console.warn(
        '[ngx-decaf-modal] inlineContent is SafeHtml and bypasses Angular sanitization (developer-trusted only). Never build it from untrusted data.'
      );
    }
    // Apply the modal locale anchor only when a subclass or consumer has not declared a locale.
    if (!untracked(() => this.locale())) this.getLocale(this.name());
    await this.initialize();
    this.parseInlineContent();
  }

  /**
   * @description Mounts rebuilt inert images once the inline host container exists in the view.
   * @returns {void}
   */
  ngAfterViewChecked(): void {
    this.attachInlineElementContent();
  }

  /**
   * @description Attaches element inline content into the rendered host.
   * @summary **Images-only, execution-proof channel.** Every image found in the
   * element (`img`, `svg`, `canvas`, including inside wrappers) is rebuilt as a
   * fresh `<img>` carrying only `src`/`alt`/`width`/`height` — event handlers,
   * styles and any other attributes from the source node are dropped, so
   * nothing hostile can survive the handoff. SVG keeps vector quality via a
   * `data:image/svg+xml` source (SVG rendered inside `<img>` is script-inert
   * and cannot load external resources, per the browser image sandbox). Any
   * non-image content fails closed: it is dropped with a dev-mode warning —
   * text/HTML inline content belongs on the sanitized string path.
   * Idempotent: runs after every view check but attaches (or warns) only once per element.
   */
  private attachInlineElementContent(): void {
    if (!this.inlineContentIsElement) {
      this.inlineElementAttached = false;
      this.lastAttachedInlineElement = undefined;
      return;
    }
    const element = this.inlineContent() as HTMLElement;
    if (this.inlineElementAttached && this.lastAttachedInlineElement === element) return;
    const host = this.inlineContentHost()?.nativeElement;
    if (!host) return;
    const images = DcfModalComponent.extractRenderableImages(element);
    this.inlineElementAttached = true;
    this.lastAttachedInlineElement = element;
    host.replaceChildren();
    if (!images.length) {
      if (isDevMode()) {
        console.warn(
          '[ngx-decaf-modal] HTMLElement inlineContent contained no renderable image and was dropped (images-only element path; use the string inlineContent path for text/HTML).'
        );
      }
      return;
    }
    for (const img of images) host.appendChild(img);
  }

  /**
   * @description Rebuilds all image content of an element as fresh, inert `<img>` nodes.
   * @summary Accepts an `img`/`svg`/`canvas` element directly or extracts such nodes
   * from a wrapper. `img` sources are copied by DOM property (never re-parsed as
   * markup); SVG is serialized to a `data:image/svg+xml` source and canvas is
   * rasterized to a PNG data URL. Only `src`, `alt`, `width` and `height` carry
   * over — inline handlers and styles from the source node never do, so the
   * returned nodes are execution-proof regardless of where the element came from.
   * Nodes that cannot be converted (e.g. a tainted canvas) are skipped.
   *
   * @param {HTMLElement} element - The element content passed to the modal.
   * @return {HTMLImageElement[]} Fresh image nodes, in document order; empty when
   * the element contains no renderable image.
   */
  static extractRenderableImages(element: HTMLElement): HTMLImageElement[] {
    const tag = (el: Element): string => el.tagName.toLowerCase();
    const isImageTag = (el: Element): boolean => ['img', 'svg', 'canvas'].includes(tag(el));
    const candidates: Element[] = isImageTag(element)
      ? [element]
      : Array.from(element.querySelectorAll('img, svg, canvas'));

    const out: HTMLImageElement[] = [];
    for (const el of candidates) {
      const img = document.createElement('img');
      try {
        if (tag(el) === 'img') {
          img.src = (el as HTMLImageElement).src;
          img.alt = el.getAttribute('alt') ?? '';
        } else if (tag(el) === 'svg') {
          const serialized = new XMLSerializer().serializeToString(el);
          img.src = `data:image/svg+xml;base64,${DcfModalComponent.encodeBase64Utf8(serialized)}`;
          img.alt = 'inline svg content';
        } else {
          img.src = (el as HTMLCanvasElement).toDataURL('image/png');
          img.alt = 'inline canvas content';
        }
      } catch {
        continue;
      }
      const width = Number(el.getAttribute('width'));
      const height = Number(el.getAttribute('height'));
      if (width > 0) img.width = width;
      if (height > 0) img.height = height;
      out.push(img);
    }
    return out;
  }

  /**
   * @description Base64-encodes a string as UTF-8.
   * @summary `btoa` alone throws on non-Latin1 characters; this encodes through
   * UTF-8 bytes first so serialized SVG (which may carry any Unicode text)
   * survives intact.
   *
   * @param {string} value - The string to encode.
   * @return {string} The base64 representation of the UTF-8 encoded string.
   */
  private static encodeBase64Utf8(value: string): string {
    const bytes = new TextEncoder().encode(value);
    let binary = '';
    bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
    return btoa(binary);
  }

  /**
   * @description Initializes the modal with the provided options.
   * @summary Merges default options with user-provided options and sets global configuration.
   *
   * @param {KeyValue} [options={}] - Additional options for modal initialization.
   * @returns {Promise<void>} - A promise that resolves when initialization is complete.
   */
  async prepare(options: KeyValue = {}): Promise<void> {
    this.options.set(Object.assign({}, DefaultModalOptions, this.options(), options));
    this.globals.set(Object.assign({}, this.globals() || {}, { isModalChild: true }));
    let handlers = this.globals()?.['handlers'] || this.handlers();

    // binding custom handlers to the model
    if (Object.keys(handlers).length) {
      handlers = typeof this.handlers() === 'function' ? { confirm: handlers } : handlers;
      const currentModel = this.model();
      if (currentModel) uihandlers(handlers as Record<string, UIFunctionLike>)(currentModel.constructor);
    }
    const globals = this.globals();
    if (globals?.['props']) {
      globals['props'] = Object.assign({}, globals['props'], { isModalChild: true });
    }
    if (!this.model() && globals?.['model']) this.model.set(globals['model']);

    if (['primary', 'secondary', 'tertiary', 'danger', 'medium', 'dark'].includes(this.headerBackground()))
      this.iconColor = 'light';
    // over the transparent header or the lightbox bar the backdrop is dark: icons need a light contrast color
    if (this.headerTransparent() || this.lightBox() || this.blank()) this.iconColor = 'light';
  }

  /**
   * @description Normalizes inline modal content for safe rendering.
   * @summary Superseded: `string` content is sanitized by Angular's `[innerHTML]` binding;
   * `HTMLElement` content is rebuilt images-only by `attachInlineElementContent` (fresh inert
   * `<img>`, non-image content fails closed); `SafeHtml` remains developer-trusted and is never
   * sanitized — never build it from untrusted data.
   *
   * @returns {void} - Does not return a value.
   * @deprecated
   */
  parseInlineContent(): void {
    // HTMLElement content no longer attaches live or via outerHTML: attachInlineElementContent
    // rebuilds every img/svg/canvas as a fresh inert <img>.
  }

  /**
   * @description Creates and presents the modal.
   * @summary Initializes the modal with the provided properties and displays it.
   *
   * @param {KeyValue} [props={}] - Properties to initialize the modal.
   * @returns {Promise<DcfModalComponent>} - A promise that resolves with the modal instance.
   */
  async create(props: KeyValue = {}): Promise<DcfModalComponent> {
    await this.prepare(props);
    await this.present();
    const modal = this as DcfModalComponent;
    if (!this.popStateEffect) {
      this.popStateEffect = runInInjectionContext(this.injector, () =>
        effect(async () => {
          const event = this.popStateSignal();
          if (event) {
            await modal.cancel();
          }
        })
      );
    }
    return modal;
  }

  /**
   * @description Presents the modal.
   * @summary Sets the modal's visibility to true and triggers change detection.
   *
   * @returns {Promise<void>} - A promise that resolves when the modal is presented.
   */
  async present(): Promise<void> {
    removeFocusTrap();
    this.parseInlineContent();
    this.isOpen.set(true);
    this.changeDetectorRef.detectChanges();
  }

  /**
   * @description Synchronizes the component view without presenting the modal.
   * @summary Runs one change detection pass so template queries (`modal`) resolve for
   * prepare-only helper flows that must never call `present()` themselves.
   *
   * @returns {void} - Does not return a value.
   */
  syncView(): void {
    this.changeDetectorRef.detectChanges();
  }

  /**
   * @description Handles custom events for the modal.
   * @summary Stops event propagation and triggers confirm or cancel actions based on event data.
   *
   * @param {CustomEvent} event - The custom event to handle, carrying the {@link IBaseCustomEvent} payload fields.
   * @returns {Promise<void>} - A promise that resolves when the event is handled.
   */
  override async handleEvent(event: CustomEvent & IBaseCustomEvent): Promise<void> {
    if (event instanceof Event) {
      event.stopImmediatePropagation();
    }
    // Child notification events are routed by event name first: a MODAL_NON_DISMISS_EVENTS
    // emission is never a dismissal, even when its payload happens to carry a `data` key (the
    // wizard's pageEvent carries the page data and is not a confirm). Any other event confirms
    // when it carries data (the pin's `{ name, data: code }` complete emission) and cancels
    // otherwise.
    if (MODAL_NON_DISMISS_EVENTS.includes((event as KeyValue)?.['name'] as string)) return;
    if ((event as KeyValue)?.['data']) return this.confirm(event);
    await this.cancel();
  }

  /**
   * @description Handles the modal dismiss event.
   * @summary This method is triggered when the modal is about to be dismissed. It resets `isOpen`
   * so two-way bound callers can reopen the modal, and emits the `willDismissEvent` with the event
   * details.
   *
   * @param {CustomEvent<OverlayEventDetail>} event - The dismiss event containing overlay details.
   * @returns {Promise<OverlayEventDetail>} - A promise that resolves with the overlay event details.
   */
  async handleWillDismiss(event: CustomEvent<OverlayEventDetail>): Promise<OverlayEventDetail> {
    const { detail } = event;
    this.isOpen.set(false);
    const pendingDismiss = this.pendingDismiss;
    this.pendingDismiss = undefined;
    if (detail?.role === undefined && pendingDismiss) {
      this.willDismissEvent.emit({ data: pendingDismiss.data, role: pendingDismiss.role });
      return detail;
    }
    this.willDismissEvent.emit((detail?.data || event) as OverlayEventDetail);
    return detail;
  }

  /**
   * @description Handles the modal dismissal completion event.
   * @summary Tears the engine-created host component down after the overlay finished dismissing,
   * so repeated helper calls do not leak host elements, detached views or popstate listeners.
   * Instances not created through the engine host path (template or view container) are ignored.
   *
   * @returns {void} - Does not return a value.
   */
  handleDidDismiss(): void {
    NgxRenderingEngine.destroyHostComponent(this);
  }

  /**
   * @description Toggles the expanded state of the modal content.
   * @summary This method switches the modal between expanded and collapsed views and triggers change detection.
   *
   * @returns {void} - Does not return a value.
   */
  handleExpandToggle(): void {
    this.expanded = !this.expanded;
    this.changeDetectorRef.detectChanges();
  }

  /**
   * @description Cancels the modal and dismisses it with a cancel action.
   * @summary Dismisses the modal with the cancel role. The shared controller handles instances
   * without a modal element; `handleWillDismiss` resets `isOpen` and emits the dismissal event.
   *
   * @returns {Promise<void>} - A promise that resolves when the modal is dismissed.
   */
  async cancel(): Promise<void> {
    const modalElement = this.modal();
    const dismissed = await (modalElement ?? modalController).dismiss(undefined, ActionRoles.cancel);
    if (dismissed === false && modalElement && this.isOpen()) {
      this.pendingDismiss = { data: undefined, role: ActionRoles.cancel };
      this.isOpen.set(false);
      this.changeDetectorRef.detectChanges();
    }
  }

  /**
   * @description Confirms the modal and dismisses it with a confirm action.
   * @summary Dismisses the modal with the confirm role and optional event data. The shared
   * controller handles instances without a modal element; `handleWillDismiss` resets `isOpen`.
   *
   * @param {IBaseCustomEvent} [event] - The custom event containing data to pass during confirmation.
   * @returns {Promise<void>} - A promise that resolves when the modal is dismissed.
   */
  async confirm(event?: IBaseCustomEvent): Promise<void> {
    const data = event?.data || undefined;
    const modalElement = this.modal();
    const dismissed = await (modalElement ?? modalController).dismiss(data, ActionRoles.confirm);
    if (dismissed === false && modalElement && this.isOpen()) {
      this.pendingDismiss = { data, role: ActionRoles.confirm };
      this.isOpen.set(false);
      this.changeDetectorRef.detectChanges();
    }
  }
}

/**
 * @description Retrieves a modal component instance.
 * @summary Creates and initializes a modal component with the provided properties and options.
 *
 * @param {Partial<DcfModalComponent>}- Properties to initialize the modal component.
 * @param {Partial<ModalOptions>} [modalProps={}] - Additional modal options.
 * @param {EnvironmentInjector} [injector] - Optional environment injector for dependency injection.
 * @returns {Promise<IonModal>} - A promise that resolves with the modal instance.
 */
export async function getNgxModalComponent(
  props: KeyValue = {},
  modalProps: Partial<ModalOptions> = {},
  injector?: EnvironmentInjector
): Promise<IonModal> {
  const inputs = { ...props } as KeyValue;
  const globals = (inputs['globals'] || {}) as KeyValue;
  if (!globals['operation']) inputs['globals'] = { ...globals, operation: OperationKeys.CREATE };
  const component = NgxRenderingEngine.createComponent(
    DcfModalComponent,
    inputs,
    injector || undefined
  ) as DcfModalComponent;
  await component.create(modalProps as KeyValue);
  return component.modal() as IonModal;
}

/**
 * @description Retrieves a modal component instance rendering a CRUD form for a model.
 * @summary Creates and initializes a modal component with the provided model, binding a generic
 * submit handler to the model class when no custom handlers are supplied.
 *
 * @param {Partial<M>} model - The model to render inside the modal.
 * @param {Partial<DcfModalComponent>} [props={}] - Properties to initialize the modal component.
 * @param {Partial<DcfCrudFormComponent>} [formProps={}] - Properties applied to the rendered form.
 * @param {Partial<ModalOptions>} [modalProps={}] - Additional modal options.
 * @param {EnvironmentInjector} [injector] - Optional environment injector for dependency injection.
 * @returns {Promise<IonModal>} - A promise that resolves with the modal instance.
 */
export async function getNgxModalCrudComponent<M extends Model>(
  model: Partial<M>,
  props: KeyValue = {},
  formProps: Partial<DcfCrudFormComponent> = {},
  modalProps: Partial<ModalOptions> = {},
  injector?: EnvironmentInjector
): Promise<IonModal> {
  const inputs = { ...props } as KeyValue;
  if (!inputs || !inputs['operation']) {
    inputs['operation'] = OperationKeys.CREATE;
  }
  const { handlers } = inputs;
  // if has not custom handlers passed, create a generic confirm handler for crud operations and bind it to the model using uihandlers decorator
  if (Model.isModel(model) && !handlers) {
    uihandlers({
      [ComponentEventNames.Submit]: (event: CrudEvent<M>, data: M, instance: DcfFormDirective): void => {
        instance.listenEvent.emit(event);
      },
    })(model.constructor);
  }
  const component = NgxRenderingEngine.createComponent(
    DcfModalComponent,
    {
      model,
      globals: formProps as KeyValue,
      props: inputs,
    },
    injector || undefined
  ) as DcfModalComponent;
  await component.create(modalProps as KeyValue);
  return component.modal() as IonModal;
}

/**
 * @description Presents a lightbox modal with inline content.
 * @summary Displays a modal in lightbox mode with the specified content and properties.
 *
 * @param {string | HTMLElement | SafeHtml} inlineContent - The content to display in the lightbox modal.
 * @param {Partial<DcfModalComponent>} [props={}] - Properties to initialize the modal component.
 * @param {EnvironmentInjector} [injector] - Optional environment injector for dependency injection.
 * @returns {Promise<void>} - A promise that resolves when the modal is presented.
 */
export async function presentNgxLightBoxModal(
  inlineContent: string | HTMLElement | SafeHtml,
  props: KeyValue = {},
  injector?: EnvironmentInjector
): Promise<void> {
  return (
    await getNgxModalComponent(
      { ...props, inlineContent, lightBox: true } as unknown as Partial<DcfModalComponent>,
      {},
      injector || undefined
    )
  ).present();
}

/**
 * @description Presents modal with inline content.
 * @summary Prepares the modal through {@link getNgxInlineModal} and then presents it, so the
 * presentation is awaited instead of left fire-and-forget.
 * `string` content is sanitized by Angular. `HTMLElement` content is images-only: every
 * img/svg/canvas is rebuilt as a fresh inert `<img>` (handlers dropped; non-image content fails
 * closed with a dev warning), so it is safe for untrusted data. `SafeHtml` is NOT sanitized:
 * developer-trusted — never build it from untrusted data.
 *
 * @param {string | HTMLElement | SafeHtml} inlineContent - The content to display in the modal.
 * @param {Partial<DcfModalComponent>} [props={}] - Properties to initialize the modal component.
 * @param {EnvironmentInjector} [injector] - Optional environment injector for dependency injection.
 * @returns {Promise<void>} - A promise that resolves when the modal is presented.
 */
export async function presentNgxInlineModal(
  inlineContent: string | HTMLElement | SafeHtml,
  props: KeyValue = {},
  injector?: EnvironmentInjector
): Promise<void> {
  const modal = await getNgxInlineModal(inlineContent, props, injector);
  await modal.present();
}

/**
 * @description get modal with inline content instance.
 * @summary Get modal component instance for show inline content. The modal is prepared but never
 * presented: callers decide when to call `present()` on the returned `IonModal` (as
 * {@link presentNgxInlineModal} does). Empty content falls back to an empty `<div></div>` so the
 * body never sits on the loading spinner.
 *
 * @param {string | HTMLElement | SafeHtml} inlineContent - The content to display in the lightbox modal.
 * @param {Partial<DcfModalComponent>} [props={}] - Properties to initialize the modal component.
 * @param {EnvironmentInjector} [injector] - Optional environment injector for dependency injection.
 * @returns {Promise<IonModal>} - A promise that resolves with the prepared, not presented, modal instance.
 */
export async function getNgxInlineModal(
  inlineContent: string | HTMLElement | SafeHtml,
  props: Partial<DcfModalComponent> = {},
  injector?: EnvironmentInjector
): Promise<IonModal> {
  const inputs = {
    ...props,
    inlineContent: inlineContent || '<div></div>',
    className: `${props?.['className'] ?? ''} dcf-modal`,
  } as KeyValue;
  const globals = (inputs['globals'] || {}) as KeyValue;
  if (!globals['operation']) inputs['globals'] = { ...globals, operation: OperationKeys.CREATE };
  const component = NgxRenderingEngine.createComponent(DcfModalComponent, inputs, injector) as DcfModalComponent;
  await component.prepare();
  component.syncView();
  return component.modal() as IonModal;
}

/**
 * @description Retrieves a modal for selecting options.
 * @summary Creates and initializes a modal component for displaying a list of selectable options.
 *
 * @param {string} title - The title displayed in the modal header.
 * @param {SelectOption[] | Model | string} options - The list of options, a model instance or a registered model name to display in the modal.
 * @param {Partial<DcfListComponent<Model>>} [globals={}] - Globals applied to the rendered list.
 * @param {string} [uid] - Optional unique identifier appended to the modal class list.
 * @param {EnvironmentInjector} [injector] - Optional environment injector for dependency injection.
 * @returns {Promise<IonModal>} - A promise that resolves with the modal instance.
 */
export async function getNgxSelectOptionsModal(
  title: string,
  options: SelectOption[] | Model | string,
  globals: Partial<DcfListComponent<Model>> = {},
  uid?: string,
  injector?: EnvironmentInjector
): Promise<IonModal> {
  const globalProps = { ...globals } as KeyValue;
  if (Array.isArray(options)) {
    globalProps['data'] = options;
  } else {
    globalProps['model'] = options;
  }
  const props = {
    tag: 'ngx-decaf-list',
    title,
    globals: {
      data: [],
      showSearchbar: true,
      item: { tag: true, emitEvent: true, pk: globalProps?.['pk'] },
      pk: 'value',
      mapper: { title: 'text', uid: 'value' },
      ...globalProps,
      empty: { showButton: false },
      limit: 25,
      type: ListComponentsTypes.INFINITE,
      isModalChild: true,
    } as KeyValue,
    className: `dcf-modal dcf-modal-select-interface ${uid ? `dcf-modal-${uid.toLowerCase()}` : ''}`,
  };
  const component = NgxRenderingEngine.createComponent(
    DcfModalComponent,
    props as KeyValue,
    injector || undefined
  ) as DcfModalComponent;
  await component.create();
  const modal = component.modal() as IonModal;
  const childComponent = component.viewComponent()?.nativeElement;
  if (childComponent) {
    const searchbar = childComponent.querySelector('ngx-decaf-searchbar input') as HTMLInputElement;
    if (searchbar) {
      searchbar.focus();
    }
  }
  return modal;
}
