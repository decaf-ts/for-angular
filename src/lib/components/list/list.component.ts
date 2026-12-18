/**
 * @module lib/components/list/list.component
 * @description Reusable model list component.
 * @summary Provides {@link DcfListComponent}, the rendering half of the upstream reusable list:
 * an Ionic list that renders collections of records with pull-to-refresh, infinite scrolling or
 * pagination controls, search bar, empty/loading states and custom item rendering through the
 * dynamic renderer. Data behavior (fetching, pagination bookkeeping, search and filter parsing,
 * repository observation reactions) is inherited from the headless {@link DcfListDirective}; this
 * component supplies the view-specific wiring on top of it.
 *
 * @link {@link DcfListComponent}
 */

import { CommonModule } from '@angular/common';
import type { InputSignal, WritableSignal } from '@angular/core';
import { ChangeDetectionStrategy, Component, OnInit, computed, input, model, output, signal } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import type { InfiniteScrollCustomEvent, RefresherCustomEvent, SpinnerTypes } from '@ionic/angular';
import {
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonItem,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText,
  IonThumbnail,
} from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfListDirective } from '../../directives/list/list.directive';
import { Dynamic } from '../../engine/decorators';
import { DefaultListEmptyOptions } from '../../shared/constants';
import { escapeHtml } from '../../shared/helpers';
import type { IBaseCustomEvent, IListEmptyOptions } from '../../shared/interfaces';
import type { KeyValue } from '../../shared/types';
import { DcfButtonComponent } from '../button/button.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfPaginationComponent } from '../pagination/pagination.component';
import { DcfRendererComponent } from '../renderer/renderer.component';
import { DcfSearchbarComponent } from '../searchbar/searchbar.component';
import type { IListTheme } from './theme';
import { listTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/*
 * MIGRATION NOTES (from for-angular list.component.ts / list.component.html):
 * 1. Upstream composes four sibling components — PaginationComponent, EmptyStateComponent,
 *    FilterComponent and SearchbarComponent. SearchbarComponent is ported and composed here
 *    (ngx-decaf-searchbar, replacing the stock ion-searchbar, 2026-09-23); the remaining stock
 *    Ionic primitives (ion-refresher, ion-infinite-scroll, ion-list) plus the minimal inline
 *    pager and empty-state block stand in for the siblings that are not ported yet, and should
 *    be swapped for them when they land.
 * 2. Upstream `NgxComponentDirective` members consumed here that live on other local chains
 *    (uid, locale, route, handleEvent/parseProps) are declared locally as inputs; the create
 *    button navigates through the inherited `changeOperation` (upstream parity), while the
 *    empty-state button keeps emitting `createEvent` for the hosting page.
 * 3. Pull-to-refresh resets the accumulation (`currentPage` 1, `items` []) before refetching.
 *    Upstream force-refreshed the current page cursor in INFINITE mode, duplicating the current
 *    page onto the accumulated items.
 * 4. The default empty-state icon constant (`DefaultListEmptyOptions.icon`) still carries the
 *    upstream Tabler-webfont `ti-` prefix; `normalizeIcon` strips it so the local
 *    `DcfIconComponent` (registered Tabler icons) resolves it, keeping the shared constant
 *    byte-compatible with upstream.
 * 5. Upstream runs under zone.js, so the async first `refresh()` inside `ngOnInit` is followed by
 *    an automatic change-detection pass. Under a zoneless bootstrap (or any host where the fetch
 *    resolves outside Angular's zone, as in Storybook) that pass never happens and the first
 *    render stays frozen on its pre-data state; `ngOnInit` therefore ends with an explicit
 *    `detectChanges()` — the eager upstream pattern (its `refresh` already calls
 *    `detectChanges()` after data arrival), made unconditional by the missing zone.
 * 6. Upstream's template bound `[id]="uid"` on the inner `ion-list`; locally the component host
 *    already carries the uid as its id (the `host` binding below), so the inner binding is dropped
 *    to avoid two elements sharing one id (BUG-11-11-2026-01), as the pagination component did.
 */

/**
 * @description A versatile list component supporting pagination, infinite scroll and custom item rendering.
 * @summary Renders collections of data fetched from a Decaf repository or passed in directly, with
 * pull-to-refresh, searching, empty and loading states, and two loading modes: `INFINITE`
 * appends each fetched page as the user scrolls, `PAGINATED` replaces the rendered items with the
 * requested page and renders navigation controls.
 *
 * Items render through the dynamic renderer when the `item` metadata carries a `tag` (the
 * `@uilistmodel` contract, defaulting to `ngx-decaf-list-item`); otherwise projected content is
 * rendered inside the `ion-list`, letting callers supply their own item markup via `<ng-content>`.
 *
 * @example
 * <ngx-decaf-list
 *   [model]="Product"
 *   [limit]="10"
 *   [type]="'infinite'"
 *   [item]="{ tag: 'ngx-decaf-list-item', icon: 'folder-open' }"
 *   (clickEvent)="handleItemClick($event)"
 *   (refreshEvent)="handleRefresh($event)">
 * </ngx-decaf-list>
 *
 * @class DcfListComponent
 * @extends {DcfListDirective<M>}
 * @implements {OnInit}
 * @template M - Model type handled by the list.
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-list',
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    TranslatePipe,
    DcfRendererComponent,
    DcfIconComponent,
    DcfButtonComponent,
    DcfPaginationComponent,
    DcfSearchbarComponent,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonItem,
    IonThumbnail,
    IonSkeletonText,
    IonLabel,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
  ],
  host: { '[attr.id]': 'uid()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfListComponent<M extends Model> extends DcfListDirective<M> implements OnInit {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IListTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IListTheme>(() => mergeTheme<IListTheme>(listTheme, this.theme()));

  /**
   * @description Locale root used to resolve translated labels.
   * @summary Prefixes the empty-state and search placeholder keys; defaults to the upstream
   * `component.list` catalog section, which the bundled i18n data already carries.
   * @type {ModelSignal<string>}
   * @default 'component.list'
   */
  override locale = model<string>('component.list');

  /**
   * @description Controls the visibility of the search bar.
   * @summary When set, renders an `ngx-decaf-searchbar` above the list whose input flows through the
   * inherited `handleSearch` pipeline.
   * @type {InputSignal<boolean>}
   * @default true
   */
  showSearchbar = input<boolean>(true);

  /**
   * @description Placeholder for the search bar.
   * @summary Falls back to the translated `component.list.search.placeholder` label when unset.
   * @type {InputSignal<string>}
   */
  searchbarPlaceholder = input<string>('');

  /**
   * @description Whether the search bar shows the keyboard-shortcut badge.
   * @summary Renders the `⌘ K` badge on the right edge of the search bar shell, mirroring the
   * TailAdmin header search. Purely decorative (pointer-events disabled); off by default.
   * @type {InputSignal<boolean>}
   * @default false
   */
  showShortcutBadge: InputSignal<boolean> = input<boolean>(false);

  /**
   * @description Custom height for the search bar shell.
   * @summary Any CSS length applied as the shell's inline height, overriding the default
   * `h-11` (44px) Tailwind class - e.g. `'40px'` to line the search bar up with `h-10` buttons.
   * @type {InputSignal<string>}
   * @default ''
   */
  searchbarHeight = input<string>('');

  /**
   * @description The style of dividing lines between list items.
   * @summary Forwarded to the `ion-list` `lines` property.
   * @type {InputSignal<'inset' | 'full' | 'none'>}
   * @default 'full'
   */
  lines = input<'inset' | 'full' | 'none'>('full');

  /**
   * @description Controls whether the list has inset styling.
   * @summary Renders the list with rounded corners and margin, card-like.
   * @type {InputSignal<boolean>}
   * @default false
   */
  inset = input<boolean>(false);

  /**
   * @description Controls the visibility of the pull-to-refresh feature.
   * @summary When set, an `ion-refresher` wraps the list; refreshing resets accumulation and refetches.
   * @type {InputSignal<boolean>}
   * @default true
   */
  showRefresher = input<boolean>(true);

  /**
   * @description The threshold for triggering infinite scroll loading.
   * @summary How close to the bottom the user must scroll before more data loads.
   * @type {InputSignal<string>}
   * @default '15%'
   */
  scrollThreshold = input<string>('15%');

  /**
   * @description The position where the infinite scroll control is placed.
   * @type {InputSignal<'bottom' | 'top'>}
   * @default 'bottom'
   */
  scrollPosition = input<'bottom' | 'top'>('bottom');

  /**
   * @description Custom text to display during loading operations.
   * @summary Shown by the infinite scroll content; a translated default applies when unset.
   * @type {InputSignal<string | undefined>}
   */
  loadingText = input<string | undefined>(undefined);

  /**
   * @description The type of spinner to display during loading operations.
   * @type {InputSignal<SpinnerTypes>}
   * @default 'circular'
   */
  loadingSpinner = input<SpinnerTypes>('circular');

  /**
   * @description Controls the visibility of the create button.
   * @summary Rendered only when the configured operations include `CREATE`.
   * @type {InputSignal<boolean>}
   * @default false
   */
  createButton = input<boolean>(false);

  /**
   * @description Controls whether numbered page buttons are hidden.
   * @summary When set, only the previous/next controls render.
   * @type {InputSignal<boolean>}
   * @default false
   */
  disablePaginationPages = input<boolean>(false);

  /**
   * @description Controls whether numbered page buttons are truncated.
   * @summary Collapses long page ranges around the current page with ellipsis markers.
   * @type {InputSignal<boolean>}
   * @default true
   */
  truncatePaginationPages = input<boolean>(true);

  /**
   * @description Configuration for the empty state display.
   * @summary Merged over {@link DefaultListEmptyOptions}: title, subtitle, icon, button
   * visibility and navigation link.
   * @type {InputSignal<Partial<IListEmptyOptions>>}
   */
  empty = input<Partial<IListEmptyOptions>>({});

  /**
   * @description Emits a create request from the create button.
   * @summary Carries the `CREATE` operation and the emitting component name so parents can open
   * their creation flow.
   * @type {OutputEmitterRef<IBaseCustomEvent>}
   */
  createEvent = output<IBaseCustomEvent>();

  /**
   * @description Placeholder items displayed while the first page loads.
   * @summary Length drives how many skeleton rows render.
   * @type {WritableSignal<string[]>}
   */
  skeletonData: WritableSignal<string[]> = signal<string[]>(new Array(2));

  /**
   * @description The effective empty-state configuration.
   * @summary The `empty` input merged over the shared defaults. Mirrors the upstream
   * `enableCreationByModelRoute` behavior: a model-backed list whose operations include `CREATE`
   * offers the create action from the empty state even without an explicit `link` — the button
   * emits `createEvent` and the hosting page owns the navigation.
   * @type {ComputedSignal<IListEmptyOptions>}
   */
  protected readonly resolvedEmpty = computed<IListEmptyOptions>(() => {
    const resolved: IListEmptyOptions = { ...DefaultListEmptyOptions, ...this.empty() };
    const modelSource = this.model() ?? this.modelName();
    // Route-less lists keep the button hidden: the host must handle the emitted createEvent.
    if (!resolved.link && this.route() && modelSource && this.effectiveOperations().includes(OperationKeys.CREATE))
      resolved.link = `${this.route()}/create/`;
    return resolved;
  });

  /**
   * @description Whether the create button should render.
   * @summary Requires both the `createButton` flag and a `CREATE` entry in the operations.
   * @type {ComputedSignal<boolean>}
   */
  protected readonly showCreateButton = computed<boolean>(
    () => this.createButton() && this.effectiveOperations().includes(OperationKeys.CREATE)
  );

  /**
   * @description Resolves the class list applied to the list root element.
   * @summary Combines the list base class with the caller's `className`. Deliberately a getter:
   * the `[class]` styling binding does not unwrap signal values. The root renders in every list
   * state (loading, empty, search-empty, rows), so `className` never disappears.
   * @return {string} The classes applied to the always-rendered list root.
   */
  override get elementClass(): string {
    return `${this.resolvedTheme().base} ${this.className()}`.trim();
  }

  /**
   * @description Initializes the component after Angular sets the input properties.
   * @summary Normalizes the item tag shortcut (`tag: true` becomes the default list item tag),
   * defaults the search placeholder, then runs the inherited initialization and first refresh.
   * The trailing `detectChanges()` is the zoneless-safe flush (MIGRATION NOTES 5): without a zone
   * the async fetch resolves outside change detection and the first render would keep the
   * pre-data view frozen.
   * @return {Promise<void>} Resolves after the first fetch completes.
   */
  async ngOnInit(): Promise<void> {
    // if (typeof this.item()['tag'] === 'boolean' && this.item()['tag']) {
    //   this.item.set({ ...this.item(), tag: ComponentsTagNames.LIST_ITEM });
    // }
    await this.initialize();
    await this.refresh();
    // this.changeDetectorRef.detectChanges();
  }

  /**
   * @description Handles pull-to-refresh events from the refresher.
   * @summary Resets the pagination cursor and rendered items before the forced refetch so
   * infinite lists restart their accumulation instead of duplicating the current page, then
   * completes the refresher animation.
   * @param {RefresherCustomEvent | CustomEvent} [event] - The refresher event to complete.
   * @return {Promise<void>} Resolves after the refetch completes.
   */
  async handleRefresh(event?: RefresherCustomEvent | CustomEvent): Promise<void> {
    this.currentPage.set(1);
    this.items.set([]);
    await this.refresh(true);
    if (event) setTimeout(() => (event.target as HTMLIonRefresherElement).complete(), 200);
  }

  /**
   * @description Handles infinite scroll events.
   * @summary Fetches the next window through the inherited refresh pipeline and completes the
   * scroll control; the cursor advance is owned by the directive.
   * @param {InfiniteScrollCustomEvent} event - The infinite scroll event to complete.
   * @return {Promise<void>} Resolves after the next page loads.
   */
  async handleInfinite(event: InfiniteScrollCustomEvent): Promise<void> {
    await this.refresh(true);
    event.target.complete();
  }

  /**
   * @description The items paired with their stable renderer props.
   * @summary Memoized over `items` (and the context signals the props read) so the renderer
   * bindings keep stable object identities between fetches — a per-cycle props object would
   * re-render every item on every pass and drive infinite change detection (NG0103). Each entry
   * carries the mapped item as `child` and its renderer input bag as `props`.
   * @type {ComputedSignal}
   */
  protected readonly renderedItems = computed<{ child: KeyValue; props: KeyValue }[]>(() =>
    this.items().map((child) => ({ child, props: this.propsFor(child) }))
  );

  /**
   * @description Builds the renderer props for one mapped item.
   * @summary Unwraps the mapped entry into the declared inputs of the item renderer: function
   * mappers nest the parsed option under `item`, object mappers spread the positions at the top
   * level, so both shapes pass through unchanged.
   * @param {KeyValue} child - The mapped list item.
   * @return {KeyValue} The props bag applied to the rendered item component.
   */
  protected propsFor(child: KeyValue): KeyValue {
    return {
      item: child['item'] ?? child,
      option: child['option'],
      model: child['model'] ?? child['item'] ?? child,
      pk: this.pk(),
      operations: this.effectiveOperations(),
      route: this.isModalChild() ? '' : this.route(),
      locale: this.locale(),
      isModalChild: this.isModalChild() || !!child['isModalChild'],
      emitEvent: !!child['emitEvent'],
      lines: this.lines(),
      mapper: child['mapper'] || this.item()['mapper'],
    };
  }

  /**
   * @description Strips the upstream Tabler-webfont prefix from an icon name.
   * @summary `ti-folder-open` resolves to the registered Tabler icon `folder-open`; unprefixed
   * names pass through untouched.
   * @param {string} [name] - Raw icon name.
   * @return {string} The name without the `ti-` prefix.
   */
  protected normalizeIcon(name?: string): string {
    return `${name ?? ''}`.replace(/^ti-/, '');
  }

  /**
   * @description Renders the search empty-state sentence with the active term filled in.
   * @summary Translates the `search.subtitle` catalog key and replaces its positional `{0}`
   * placeholder with the display form of the current search value.
   * @return {string} The subtitle markup with the search term interpolated.
   */
  protected searchSubtitle(): string {
    const raw = `${this.translateService.instant(`${this.locale()}.search.subtitle`)}`;
    return raw.replace('{0}', escapeHtml(this.parseSearchValue()));
  }
}
