/**
 * @module lib/components/list/list-item/list-item.component
 * @description List item component module.
 * @summary Provides {@link DcfListItemComponent}, the default item renderer for
 * {@link DcfListComponent}. Renders a single record as an Ionic item with icon, title,
 * description, info and sub-info positions, inline or popover CRUD actions, slide actions on
 * small screens and click/navigation handling. Authored locally against the upstream
 * `ListItemComponent` contract: it consumes the mapped entries produced by the list directive's
 * `mapResults` (positions at the top level, or a parsed `option`), so no behavior of the list
 * pipeline had to change to accommodate it.
 *
 * @link {@link DcfListItemComponent}
 */

import { NgTemplateOutlet } from '@angular/common';
import type { WritableSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  TemplateRef,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { CrudOperations, OperationKeys, PrimaryKeyType } from '@decaf-ts/db-decorators';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import {
  IonContent,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonListHeader,
  IonPopover,
} from '@ionic/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { map } from 'rxjs';
import { Dynamic } from '../../../engine/decorators';
import { formatDate, generateRandomValue, windowEventEmitter } from '../../../shared/helpers';
import type { IListItemCustomEvent } from '../../../shared/interfaces';
import type { KeyValue, MapperLike } from '../../../shared/types';
import { DcfButtonComponent } from '../../button/button.component';
import { DcfIconComponent } from '../../icon/icon.component';
import type { IListItemResolved, IListItemTheme, PopoverElement } from './theme';
import { listItemTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description The default list item renderer for Decaf lists.
 * @summary Receives one mapped entry (or a parsed option) and renders it as an Ionic item with
 * the `title`, `description`, `info` and `subinfo` positions, an optional icon, and the CRUD
 * actions allowed by the `operations` input — inline icon buttons by default, or a popover menu.
 * On screens up to 639px wide, `UPDATE`/`DELETE` actions move to swipe slide options.
 *
 * Clicking the item emits `READ`; with a `route` configured (and neither `emitEvent` nor
 * `isModalChild`) it navigates to `/{route}/{action}/{uid}` instead of emitting. Every action
 * also broadcasts a `ListItemClickEvent` on `window` so a parent {@link DcfListComponent}
 * debounces it into its `clickEvent` regardless of render nesting.
 *
 * Without resolved positions (`title`/`description`) the item renders nothing of its own:
 * the content projected between its tags is rendered bare, and the caller owns the row's
 * chrome, borders and interactions.
 *
 * @example
 * <ngx-decaf-list-item
 *   [item]="mapped"
 *   [model]="record"
 *   [pk]="'id'"
 *   [operations]="['read', 'update', 'delete']"
 *   (clickEvent)="onItemAction($event)">
 * </ngx-decaf-list-item>
 *
 * @class DcfListItemComponent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-list-item',
  templateUrl: './list-item.component.html',
  styleUrl: './list-item.component.scss',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    TranslatePipe,
    DcfIconComponent,
    DcfButtonComponent,
    IonList,
    IonListHeader,
    IonItem,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonLabel,
    IonContent,
    IonPopover,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfListItemComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IListItemTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IListItemTheme>(() => mergeTheme<IListItemTheme>(listItemTheme, this.theme()));

  /**
   * @description The mapped entry rendered by this item.
   * @summary Carries the list positions produced by the list mapper (`uid`, `title`,
   * `description`, `info`, `subinfo`, optional `icon`) alongside the raw record as `model`.
   * @type {InputSignal<KeyValue | undefined>}
   */
  item = input<KeyValue | undefined>(undefined);

  /**
   * @description The raw record backing this item.
   * @summary Source for mapper-driven position resolution; when unset, the `model` carried by
   * the mapped entry is used.
   * @type {InputSignal<KeyValue | undefined>}
   */
  model = input<KeyValue | undefined>(undefined);

  /**
   * @description Primary key field name of the record.
   * @summary Used to resolve the item identifier from the record and carried in emitted events.
   * @type {InputSignal<string>}
   * @default ''
   */
  pk = input<string>('');

  /**
   * @description The CRUD operations allowed on this item.
   * @summary Gates the click-to-read behavior and the rendered action buttons.
   * @type {InputSignal<CrudOperations[]>}
   */
  operations = input<CrudOperations[]>([OperationKeys.READ]);

  /**
   * @description A pre-parsed option to render instead of mapper resolution.
   * @summary When set, its `title` (and `description`, when different) render directly — the
   * shape produced by function mappers. Receives `{ title, description? }`.
   * @type {InputSignal}
   */
  option = input<{ title: string; description?: string } | undefined>(undefined);

  /**
   * @description The icon rendered at the start of the item.
   * @summary Falls back to the `icon` carried by the mapped entry.
   * @type {InputSignal<string>}
   */
  icon = input<string>('');

  /**
   * @description Position of the icon within the item.
   * @type {InputSignal<'start' | 'end'>}
   * @default 'start'
   */
  iconSlot = input<'start' | 'end'>('start');

  /**
   * @description Controls whether the item behaves as a clickable button.
   * @summary Only applies when no operations are configured; with operations, interactivity is
   * driven by the allowed actions.
   * @type {InputSignal<boolean>}
   * @default true
   */
  button = input<boolean>(true);

  /**
   * @description The style of dividing lines around the item.
   * @type {InputSignal<'inset' | 'full' | 'none'>}
   * @default 'full'
   */
  lines = input<'inset' | 'full' | 'none'>('full');

  /**
   * @description Explicit title overriding mapper and mapped-entry resolution.
   * @type {InputSignal<string | undefined>}
   */
  title = input<string | undefined>(undefined);

  /**
   * @description Template projected inside the titled Ionic item.
   * @summary When set with a resolved title, the template replaces the description and information
   * blocks while retaining the list-item chrome.
   */
  readonly content = input<TemplateRef<unknown> | undefined>(undefined);

  /**
   * @description Explicit description overriding mapper and mapped-entry resolution.
   * @type {InputSignal<string | undefined>}
   */
  description = input<string | undefined>(undefined);

  /**
   * @description Explicit main information text overriding mapper resolution.
   * @type {InputSignal<string | undefined>}
   */
  info = input<string | undefined>(undefined);

  /**
   * @description Explicit secondary information text overriding mapper resolution.
   * @type {InputSignal<string | undefined>}
   */
  subinfo = input<string | undefined>(undefined);

  /**
   * @description Mapping from list positions to record fields.
   * @summary When set, each position resolves from the record field it names; falls back to a
   * `mapper` nested inside the mapped entry.
   * @type {InputSignal<MapperLike>}
   */
  mapper = input<MapperLike>({});

  /**
   * @description Forces event emission instead of navigation.
   * @summary When set, every action emits `clickEvent` even with a `route` configured.
   * @type {InputSignal<boolean>}
   * @default false
   */
  emitEvent = input<boolean>(false);

  /**
   * @description Whether this item renders inside a modal.
   * @summary Modal children always emit events instead of navigating.
   * @type {InputSignal<boolean>}
   * @default false
   */
  isModalChild = input<boolean>(false);

  /**
   * @description Route prefix used for action navigation.
   * @summary Builds `/{route}/{action}/{uid}` when navigation applies.
   * @type {InputSignal<string>}
   */
  route = input<string>('');

  /**
   * @description How the CRUD actions render.
   * @summary `inline` renders icon buttons on the item; `popover` renders a dots button opening
   * an action menu.
   * @type {InputSignal<'popover' | 'inline'>}
   * @default 'inline'
   */
  actions = input<'popover' | 'inline'>('inline');

  /**
   * @description Translates the title through the i18n pipe when set.
   * @type {InputSignal<boolean>}
   * @default false
   */
  translatable = input<boolean>(false);

  /**
   * @description Locale root used for translated action labels.
   * @type {InputSignal<string>}
   * @default 'component.list_item'
   */
  locale = input<string>('component.list_item');

  /**
   * @description Additional CSS classes for the host element.
   * @type {InputSignal<string>}
   */
  className = input<string>('');

  /**
   * @description Stable identifier for the item host element.
   * @type {InputSignal<string>}
   */
  uid = input<string>(generateRandomValue(8, true));

  /**
   * @description Emits the action performed on this item.
   * @summary Carries the action, the item identifier as `data` and the primary key field;
   * also broadcast on `window` as `ListItemClickEvent` for parent list debouncing.
   * @type {OutputEmitterRef<IListItemCustomEvent>}
   */
  clickEvent = output<IListItemCustomEvent>();

  /**
   * @description Reference to the item element, passed as event target.
   * @type {Signal<ElementRef<HTMLElement> | undefined>}
   */
  private readonly componentRef = viewChild('component', { read: ElementRef });

  /**
   * @description Reference to the actions popover.
   * @summary Dismissed programmatically after an action runs and receives the triggering event
   * so Ionic anchors the overlay to the action button.
   */
  private readonly actionMenu = viewChild<PopoverElement>('actionMenu');

  /**
   * @description Reference to the actions popover host element.
   * @summary Read as an `ElementRef` because a presented popover is moved to `document.body` by
   * Ionic, outside this component's view: Angular's teardown does not remove it, so the item does.
   * @type {Signal<ElementRef<PopoverElement> | undefined>}
   */
  private readonly actionMenuElement = viewChild('actionMenu', { read: ElementRef<PopoverElement> });

  /**
   * @description Whether the actions popover is open.
   * @type {WritableSignal<boolean>}
   */
  actionMenuOpen: WritableSignal<boolean> = signal(false);

  /**
   * @description Current window width driving the slide-action breakpoint.
   * @type {WritableSignal<number>}
   */
  windowWidth: WritableSignal<number> = signal(0);

  /**
   * @description Router used for action navigation.
   * @type {Router}
   */
  private readonly router: Router = inject(Router);

  /**
   * @description Translation service holding the active language.
   * @type {TranslateService}
   */
  private readonly translateService: TranslateService = inject(TranslateService);

  /**
   * @description Last language announced by a runtime switch.
   * @summary Read by `resolved` so dates are formatted again when the language changes.
   * @type {Signal<string | undefined>}
   */
  private readonly language = toSignal(this.translateService.onLangChange.pipe(map(({ lang }) => lang)));

  /**
   * @description Initializes the responsive window width.
   * @summary Captures the current viewport so the slide-action breakpoint resolves before the
   * first resize event. Also removes the actions popover when the item is destroyed: a presented
   * inline popover is moved to `document.body` by Ionic, so it outlives this component's DOM and
   * its focus trap keeps pulling focus into the orphan overlay (BUG-23-11-2026-07). The dismissal
   * unwinds Ionic's overlay state. Ionic completes a presentation on a deferred animation frame,
   * so `present` is replaced on this dead element before the frame runs. Removal waits one frame
   * for Ionic to resolve the framework delegate used by an in-flight presentation (BUG-24-11-2026-03).
   */
  constructor() {
    this.windowWidth.set(window.innerWidth);
    inject(DestroyRef).onDestroy(() => {
      const popover = this.actionMenu();
      const element = this.actionMenuElement()?.nativeElement;
      if (!popover || !element || !this.actionMenuOpen()) return;
      popover.isOpen = false;
      void popover.dismiss();
      element.present = (): Promise<void> => Promise.resolve();
      requestAnimationFrame(() => element.remove());
    });
  }

  /**
   * @description The resolved display positions for this item.
   * @summary Resolution order: the parsed `option` wins, then each position resolves from its
   * explicit input, then from the mapper over the record (the explicit `mapper` input takes
   * precedence over a `mapper` nested in the mapped entry), then from the mapped entry's own
   * fields. `Date` values read from the record or the entry are formatted for the current
   * `TranslateService` language; other values are only stringified. The identifier resolves from the mapped entry's `uid`, the record's primary-key
   * field or the parsed option's value.
   * @type {ComputedSignal<IListItemResolved>}
   */
  protected readonly resolved = computed<IListItemResolved>(() => {
    const option = this.option();
    const uid = this.resolvedUid();
    if (option?.title) {
      return {
        uid,
        title: option.title,
        description: option.description && option.description !== option.title ? option.description : undefined,
        info: undefined,
        subinfo: undefined,
      };
    }
    const entry = this.item() ?? {};
    const record = (this.model() ?? entry['model'] ?? {}) as KeyValue;
    const mapper = this.firstMapper(this.mapper(), entry['mapper']);
    const language = this.language() ?? this.translateService.getCurrentLang();
    const value = (raw: unknown): string | undefined => {
      if (raw === undefined || raw === null) return undefined;
      // Dates first: model `@date` proxies override `toString`, which throws on an invalid date.
      const text = raw instanceof Date ? `${formatDate(raw, language)}` : `${raw}`;
      return text.length === 0 ? undefined : text;
    };
    const resolve = (position: keyof IListItemResolved, explicit: string | undefined): string | undefined => {
      if (explicit !== undefined) {
        return explicit;
      }
      const mappedField = (mapper as KeyValue | undefined)?.[position];
      if (typeof mappedField === 'string' && mappedField.length) {
        return value(record[mappedField]);
      }
      return value(entry[position]);
    };
    return {
      uid,
      title: resolve('title', this.title()),
      description: resolve('description', this.description()),
      info: resolve('info', this.info()),
      subinfo: resolve('subinfo', this.subinfo()),
    };
  });

  /**
   * @description The icon rendered for this item.
   * @summary The `icon` input wins over the mapped entry's `icon`; the upstream Tabler-webfont
   * `ti-` prefix is stripped so registered Tabler icon names resolve.
   * @type {ComputedSignal<string>}
   */
  protected readonly resolvedIcon = computed<string>(() => {
    const raw = this.icon() || `${(this.item() ?? {})['icon'] ?? ''}`;
    return raw;
    // return raw.replace(/^ti-/, '');
  });

  /**
   * @description Whether swipe slide actions render.
   * @summary True on screens up to 639px wide when `UPDATE` or `DELETE` is allowed — larger
   * screens show the inline/popover actions instead.
   * @type {ComputedSignal<boolean>}
   */
  protected readonly showSlideItems = computed<boolean>(
    () => this.windowWidth() > 0 && this.windowWidth() <= 639 && this.hasMutableOperations()
  );

  /**
   * @description Whether the item renders as a clickable button.
   * @summary Plain-button behavior applies when no operations gate the click.
   * @type {ComputedSignal<boolean>}
   */
  protected readonly clickable = computed<boolean>(
    () => !!this.operations().length && this.operations().includes(OperationKeys.READ)
  );

  /**
   * @description The `READ` operation constant used for row-body navigation.
   * @type {CrudOperations}
   */
  protected readonly operationsRead: CrudOperations = OperationKeys.READ;

  /**
   * @description The `UPDATE` operation constant for template comparisons.
   * @type {CrudOperations}
   */
  protected readonly operationsUpdate: CrudOperations = OperationKeys.UPDATE;

  /**
   * @description The `DELETE` operation constant for template comparisons.
   * @type {CrudOperations}
   */
  protected readonly operationsDelete: CrudOperations = OperationKeys.DELETE;

  /**
   * @description The mutable operations allowed on this item.
   * @summary `UPDATE` and `DELETE` entries present in the `operations` input, in render order.
   * @return {CrudOperations[]} The allowed mutable operations.
   */
  protected get mutableOperations(): CrudOperations[] {
    return [this.operationsUpdate, this.operationsDelete].filter((op) => this.operations().includes(op));
  }

  /**
   * @description Resolves the item identifier.
   * @summary Parsed options resolve from the record's `value` or primary-key field; mapped
   * entries resolve from their `uid` position, then the record's primary-key field, then the
   * generated host id.
   * @return {string | number | undefined} The comparable item identifier.
   */
  resolvedUid(): string | number | undefined {
    const record = (this.model() ?? (this.item() ?? {})['model'] ?? {}) as KeyValue;
    const option = this.option();
    const entry = this.item() ?? {};
    const fromOption = option ? (record['value'] ?? (this.pk() ? record[this.pk()] : undefined)) : undefined;
    const direct = entry['uid'] ?? (this.pk() ? record[this.pk()] : undefined);
    const raw = fromOption ?? direct;
    if (raw === undefined || raw === null || `${raw}`.length === 0) {
      return this.uid();
    }
    return typeof raw === 'object' ? ((raw as KeyValue)['value'] as string | number) : (raw as string | number);
  }

  /**
   * @description Handles a CRUD action performed on this item.
   * @summary Stops propagation, dismisses an open popover, then either emits the action (no
   * route, `emitEvent` set, or modal child) or navigates to `/{route}/{action}/{uid}`. Every
   * emission is also broadcast on `window` as `ListItemClickEvent` so the parent list's debounced
   * pipeline picks it up regardless of render nesting.
   * @param {Event} event - The originating DOM event.
   * @param {CrudOperations} action - The operation requested on the item.
   * @param {HTMLElement} [target] - The element that raised the action.
   * @return {Promise<boolean | void>} Navigation success when navigating; nothing when emitting.
   */
  async handleAction(event: Event, action: CrudOperations, target?: HTMLElement): Promise<boolean | void> {
    event.stopImmediatePropagation();
    if (this.actionMenuOpen()) {
      await this.actionMenu()?.dismiss();
      this.actionMenuOpen.set(false);
    }
    const uid = this.resolvedUid();
    if (!uid) {
      return;
    }
    if (!this.route() || this.emitEvent() || this.isModalChild()) {
      const payload: IListItemCustomEvent = {
        target: target ?? this.componentRef()?.nativeElement,
        action,
        pk: this.pk(),
        data: uid,
        name: ComponentEventNames.Click,
        component: 'ngx-decaf-list-item',
      };
      windowEventEmitter(`ListItem${ComponentEventNames.Click}`, payload);
      this.clickEvent.emit(payload);
      return;
    }
    return this.redirect(action, `${uid}`);
  }

  /**
   * @description Navigates to the action route for this item.
   * @summary Builds `/{route}/{action}/{uid}` and performs the navigation.
   * @param {string} action - The CRUD action navigating.
   * @param {string} [id] - The item identifier; defaults to the resolved host id.
   * @return {Promise<boolean>} Whether navigation completed.
   */
  async redirect(action: string, id?: string): Promise<boolean> {
    return this.router.navigateByUrl(`/${this.route()}/${action}/${id || this.uid()}`);
  }

  /**
   * @description Opens the actions popover.
   * @summary Records the triggering event on the popover and flags it open.
   * @param {Event} event - The originating DOM event.
   * @return {void} Does not return a value.
   */
  presentActionsMenu(event: Event): void {
    event.stopImmediatePropagation();
    const popover = this.actionMenu();
    if (popover) {
      popover.event = event;
    }
    this.actionMenuOpen.set(true);
  }

  /**
   * @description Recomputes the slide-action visibility on window resize.
   * @summary Host listener mirroring the upstream responsive breakpoint.
   * @return {boolean} Whether slide actions are visible after the resize.
   */
  @HostListener('window:resize')
  onWindowResize(): boolean {
    this.windowWidth.set(window.innerWidth);
    return this.showSlideItems();
  }

  /**
   * @description Whether any mutable operation (update or delete) is allowed.
   * @return {boolean} True when `UPDATE` or `DELETE` is present.
   */
  hasMutableOperations(): boolean {
    return this.operations().includes(OperationKeys.UPDATE) || this.operations().includes(OperationKeys.DELETE);
  }

  /**
   * @description Renders the model's primary key value as a fallback identifier.
   * @summary Exposed for templates and tests asserting identifier resolution on plain records.
   * @param {unknown} record - The raw record.
   * @return {PrimaryKeyType} The primary key value, or an empty string when unresolvable.
   */
  primaryKeyOf(record: unknown): PrimaryKeyType {
    const pk = this.pk();
    const value = pk ? (record as KeyValue)?.[pk] : undefined;
    return (value === undefined || value === null ? '' : value) as PrimaryKeyType;
  }

  /**
   * @description Picks the first mapper carrying entries.
   * @summary The explicit `mapper` input wins over a `mapper` nested in the mapped entry;
   * non-object mappers (mapping functions) never resolve positions and are ignored.
   * @param {MapperLike} primary - The explicit mapper input.
   * @param {unknown} [nested] - A mapper nested in the mapped entry.
   * @return {KeyValue | undefined} The mapper object to resolve positions with.
   */
  private firstMapper(primary: MapperLike, nested?: unknown): KeyValue | undefined {
    const hasEntries = (candidate: unknown): candidate is KeyValue =>
      !!candidate && typeof candidate === 'object' && Object.keys(candidate).length > 0;
    if (hasEntries(primary)) {
      return primary;
    }
    return hasEntries(nested) ? nested : undefined;
  }
}
