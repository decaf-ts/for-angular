/**
 * @module for-angular/slots/slot-outlet/slot-outlet.component
 * @description Angular outlet that renders a registered slot into the DOM.
 * @summary Binds the framework-neutral {@link SlotRegistry} to Angular's
 * `ViewContainerRef`: every deduped winner is mounted as a standalone
 * component, receives its `data` bag as inputs, and is stamped with the
 * scope/theme attributes that isolate its styles. The outlet re-renders when
 * the slot ledger changes and unsubscribes cleanly on destroy. It is a pure
 * composition surface: the host is `display: contents`, the only authored
 * element is the fallback wrapper, and every visual class comes from
 * {@link slotOutletTheme}.
 *
 * @link {@link SlotOutletComponent}
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Renderer2,
  ViewContainerRef,
  computed,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import type { OnDestroy, Type } from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { SlotEntrySnapshot } from '../contract';
import { SlotRegistry } from '../registry';
import { slotThemeAttributes } from '../theme';
import { SLOT_REGISTRY } from '../tokens';
import type { ISlotOutletTheme } from './theme';
import { slotOutletTheme } from './theme';

interface AngularInputDef {
  readonly inputs?: Readonly<Record<string, unknown>>;
}

/**
 * @description Renders the active entries of one slot.
 * @summary Usage: `<ngx-decaf-slot-outlet name="toolbar.actions" />`. Projected
 * content is shown only when the slot has no active entry. Each mounted
 * component is isolated by `data-decaf-slot-scope`/`-theme` attributes and
 * receives its registration `data` as inputs when it declares them. Every
 * visual class comes from {@link slotOutletTheme} and the host palette follows
 * {@link NgxMediaService}.
 * @class SlotOutletComponent
 * @example
 * <ngx-decaf-slot-outlet name="chat.composer.toolbar" theme="dark" />
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-slot-outlet',
  templateUrl: './slot-outlet.component.html',
  styleUrl: './slot-outlet.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SlotOutletComponent implements IDecafComponent, OnDestroy {
  /** Theme slots of the outlet; the `classes` name keeps `theme` free for the public input. */
  protected readonly classes: ISlotOutletTheme = slotOutletTheme;
  private readonly registry: SlotRegistry = inject(SLOT_REGISTRY);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly renderer = inject(Renderer2);
  private unsubscribe: (() => void) | undefined;
  private subscribedName: string | undefined;

  /**
   * @description Slot key to render.
   * @type {Signal<string>}
   */
  readonly name = input.required<string>();

  /**
   * @description Optional theme token stamped on every mounted entry.
   * @type {Signal<string | undefined>}
   */
  readonly theme = input<string>();

  /**
   * @description Optional scope override; defaults to each entry's scope.
   * @type {Signal<string | undefined>}
   */
  readonly scope = input<string>();

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');

  /** Unique component instance id. */
  readonly uid = input(`dcf-slot-outlet-${generateRandomValue()}`);

  /** Application locale. */
  readonly locale = model('');

  /** Whether the component is refreshing. */
  readonly refreshing = model(false);

  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.classes.root} ${this.className()}`.trim());

  /**
   * @description Whether the slot currently renders at least one entry.
   * @type {boolean}
   */
  hasEntries = false;

  constructor() {
    effect(() => {
      const name = this.name();
      this.theme();
      this.scope();
      if (name !== this.subscribedName) {
        this.unsubscribe?.();
        this.unsubscribe = this.registry.subscribe(name, () => this.render());
        this.subscribedName = name;
      }
      untracked(() => this.render());
    });
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.viewContainerRef.clear();
  }

  private render(): void {
    if (!this.name()) return;
    this.viewContainerRef.clear();
    const entries = this.registry.entriesOfSlot(this.name());
    this.hasEntries = entries.length > 0;
    for (const entry of entries) {
      this.mount(entry);
    }
    this.cdr.markForCheck();
  }

  private mount(entry: SlotEntrySnapshot): void {
    const component = entry.component as Type<unknown> | undefined;
    if (typeof component !== 'function') return;
    const ref = this.viewContainerRef.createComponent(component);
    const element = ref.location.nativeElement as HTMLElement | undefined;
    const scope = this.scope() ?? entry.scope;
    const theme = this.theme() ?? entry.theme;
    const attributes = slotThemeAttributes(scope, theme);
    for (const [attribute, value] of Object.entries(attributes)) {
      if (element) this.renderer.setAttribute(element, attribute, value);
    }
    const inputs = this.inputNamesOf(component);
    for (const [key, value] of Object.entries(entry.data ?? {})) {
      if (inputs === undefined || inputs.has(key)) ref.setInput(key, value);
    }
    ref.changeDetectorRef.detectChanges();
  }

  private inputNamesOf(component: Type<unknown>): Set<string> | undefined {
    const def = (component as unknown as { ɵcmp?: AngularInputDef }).ɵcmp;
    if (!def?.inputs) return undefined;
    return new Set(Object.keys(def.inputs));
  }
}
