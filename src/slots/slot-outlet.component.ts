/**
 * @module for-angular/slots/slot-outlet.component
 * @description Angular outlet that renders a registered slot into the DOM.
 * @summary Binds the framework-neutral {@link SlotRegistry} to Angular's
 * `ViewContainerRef`: every deduped winner is mounted as a standalone
 * component, receives its `data` bag as inputs, and is stamped with the
 * scope/theme attributes that isolate its styles. The outlet re-renders when
 * the slot ledger changes and unsubscribes cleanly on destroy.
 *
 * @link {@link SlotOutletComponent}
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  Renderer2,
  SimpleChanges,
  Type,
  ViewContainerRef,
  inject,
} from "@angular/core";
import type { SlotEntrySnapshot } from "./contract";
import { SlotRegistry } from "./registry";
import { slotThemeAttributes } from "./theme";
import { SLOT_REGISTRY } from "./tokens";

interface AngularInputDef {
  readonly inputs?: Readonly<Record<string, unknown>>;
}

/**
 * @description Renders the active entries of one slot.
 * @summary Usage: `<ngx-decaf-slot-outlet name="toolbar.actions" />`. Projected
 * content is shown only when the slot has no active entry. Each mounted
 * component is isolated by `data-decaf-slot-scope`/`-theme` attributes.
 * @class SlotOutletComponent
 * @example
 * <ngx-decaf-slot-outlet name="chat.composer.toolbar" theme="dark" />
 */
@Component({
  selector: "ngx-decaf-slot-outlet",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dcf-slot-outlet" [hidden]="hasEntries">
      <ng-content></ng-content>
    </div>
  `,
  styles: [
    `
      :host {
        display: contents;
      }
      .dcf-slot-outlet[hidden] {
        display: none;
      }
    `,
  ],
})
export class SlotOutletComponent implements OnChanges, OnDestroy {
  /**
   * @description Slot key to render.
   * @type {string}
   */
  @Input({ required: true }) name!: string;

  /**
   * @description Optional theme token stamped on every mounted entry.
   * @type {string | undefined}
   */
  @Input() theme?: string;

  /**
   * @description Optional scope override; defaults to each entry's scope.
   * @type {string | undefined}
   */
  @Input() scope?: string;

  private readonly registry: SlotRegistry = inject(SLOT_REGISTRY);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private unsubscribe: (() => void) | undefined;

  /**
   * @description Whether the slot currently renders at least one entry.
   * @type {boolean}
   */
  hasEntries = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["name"]) {
      this.unsubscribe?.();
      this.unsubscribe = this.registry.subscribe(this.name, () => this.render());
    }
    this.render();
  }

  ngOnDestroy(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.viewContainerRef.clear();
  }

  private render(): void {
    if (!this.name) return;
    this.viewContainerRef.clear();
    const entries = this.registry.entriesOfSlot(this.name);
    this.hasEntries = entries.length > 0;
    for (const entry of entries) {
      this.mount(entry);
    }
    this.cdr.markForCheck();
  }

  private mount(entry: SlotEntrySnapshot): void {
    const component = entry.component as Type<unknown> | undefined;
    if (typeof component !== "function") return;
    const ref = this.viewContainerRef.createComponent(component);
    const element = ref.location.nativeElement as HTMLElement | undefined;
    const scope = this.scope ?? entry.scope;
    const theme = this.theme ?? entry.theme;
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
