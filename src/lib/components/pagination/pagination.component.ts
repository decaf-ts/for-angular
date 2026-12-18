/**
 * @module lib/components/pagination/pagination.component
 * @description Pagination component module.
 * @summary Provides `DcfPaginationComponent` for displaying page navigation controls
 * and emitting pagination events. Use this component to navigate paginated data
 * in lists and other collections.
 *
 * @link {@link DcfPaginationComponent}
 */

/*
 * MIGRATION NOTES (from for-angular pagination.component.ts / html / scss):
 *
 * 1. Upstream `@Input()` properties are signal inputs/models here (repo-wide convention);
 *    `current` is a writable model because `navigate`/`next`/`previous` advance it, and the
 *    inherited `name` input is overridden to default `'PaginationComponent'` so
 *    `getLocale(this.name())` resolves the `component.pagination.*` catalog keys through the
 *    minification-safe anchor instead of the base constructor-name fallback (plan door 1,
 *    2026-09-22).
 * 2. Upstream's `ngOnChanges` recompute (`pages`, `last`, merged `disablePages`) becomes
 *    `computed()` signals over the input signals (plan door 3): input signals are read-only,
 *    so upstream's reassignment of `disablePages` cannot compile; the merged value lives in
 *    the new `isDisabled` signal. Signal reads re-evaluate inside the same change-detection
 *    cycle, which removes the one-tick staleness upstream documented around their `await` in
 *    `ngOnChanges`.
 * 3. Upstream's template gated nav-only mode on `disablePages` (which `recompute()` had
 *    mutated into the merged value); locally that gate is `isDisabled()`. Truncation forced
 *    on while disabled happens inside `getPages` (upstream did it in `recompute()` by
 *    overwriting the `truncatePages` input field).
 * 4. `clickEvent` is redeclared as `output<IPaginationCustomEvent>()`, narrowing the base
 *    `IBaseCustomEvent | unknown` output to the payload contract consumed by the later table
 *    spec (plan door 2).
 * 5. Upstream's `handleClick` overrode the same-named base extension point with its concrete
 *    signature; the same `override` is kept here (L-012). Upstream emitted with an
 *    `as IPaginationCustomEvent` cast and read `this.componentName`; locally the payload
 *    literal satisfies `IPaginationCustomEvent` directly and the component name comes from
 *    `this.name()` falling back to `'PaginationComponent'` (the base has no `componentName`).
 * 6. Upstream's ellipsis dedupe skipped the trailing separator whenever a leading ellipsis
 *    was already present (both carry `index: null`), so `getPages(10, 5)` rendered a single
 *    `...`; the plan's door 1 contract requires both ellipses (`[1, 2, null, 5, null, 9, 10]`
 *    with classes `button` / `separator`), so the dedupe compares the class as well for
 *    `null`-index entries. Numeric dedupe semantics are unchanged.
 * 7. Upstream's template bound `[id]="uid"` on the inner container div; locally the base
 *    directive's host `[attr.id]` binding already carries the uid, so the duplicate inner
 *    binding is dropped to avoid two elements sharing one id (plan door 1).
 */

import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, computed, input, model, output } from '@angular/core';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfBaseDirective } from '../../directives/base/base.directive';
import { Dynamic } from '../../engine/decorators';
import type { IPaginationCustomEvent } from '../../shared/interfaces';
import type { KeyValue } from '../../shared/types';
import { DcfIconComponent } from '../icon/icon.component';
import type { IPaginationTheme } from './theme';
import { paginationTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description A pagination component for navigating through multiple pages of content.
 * @summary This component provides a user interface for paginated content navigation,
 * displaying page numbers and navigation controls. It supports customizable page counts,
 * current page tracking, and emits events when users navigate between pages.
 *
 * The component intelligently handles large numbers of pages by showing a subset of page
 * numbers with ellipses to indicate skipped pages, ensuring the UI remains clean and usable
 * even with many pages.
 *
 * @mermaid
 * sequenceDiagram
 *   participant U as User
 *   participant P as DcfPaginationComponent
 *   participant E as External Component
 *
 *   U->>P: Click page number
 *   P->>P: navigate(page)
 *   P->>P: handleClick(direction, page)
 *   P->>E: Emit clickEvent with IPaginationCustomEvent
 *
 *   U->>P: Click next button
 *   P->>P: next()
 *   P->>P: handleClick('next')
 *   P->>E: Emit clickEvent with IPaginationCustomEvent
 *
 *   U->>P: Click previous button
 *   P->>P: previous()
 *   P->>P: handleClick('previous')
 *   P->>E: Emit clickEvent with IPaginationCustomEvent
 *
 * @example
 * <ngx-decaf-pagination
 *   [totalPages]="10"
 *   [current]="3"
 *   (clickEvent)="handlePageChange($event)">
 * </ngx-decaf-pagination>
 *
 * @extends {DcfBaseDirective}
 * @implements {OnInit}
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-pagination',
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
  standalone: true,
  imports: [CommonModule, TranslatePipe, DcfIconComponent],
})
export class DcfPaginationComponent extends DcfBaseDirective implements OnInit {
  /**
   * @description Template class slots of the pagination component.
   * @summary Carries the theme map consumed by the template (full-width wrapper, resume line,
   * pager row, previous/next nav states and the page-number text span).
   * @type {IPaginationTheme}
   * @memberOf DcfPaginationComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IPaginationTheme>>}
   */
  readonly theme = input<Partial<IPaginationTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IPaginationTheme>}
   */
  protected readonly resolvedTheme = computed<IPaginationTheme>(() => mergeTheme<IPaginationTheme>(paginationTheme, this.theme()));

  /**
   * @description Name identifier for the component instance.
   * @summary Overrides the base input to default to `'PaginationComponent'`, anchoring locale
   * resolution to the `component.pagination.*` catalog keys without relying on the
   * minification-fragile constructor-name fallback.
   * @type {InputSignal<string>}
   * @default 'PaginationComponent'
   * @memberOf DcfPaginationComponent
   */
  override readonly name = input<string>('PaginationComponent');

  /**
   * @description Element focused after each accepted navigation.
   * @summary When bound, `handleClick` focuses `table.nativeElement` so keyboard users keep
   * their place after paging through data rendered elsewhere.
   * @type {InputSignal<ElementRef<HTMLElement> | undefined>}
   * @default undefined
   * @memberOf DcfPaginationComponent
   */
  readonly table = input<ElementRef<HTMLElement> | undefined>(undefined);

  /**
   * @description The total number of pages to display in the pagination component.
   * @summary Specifies the total number of pages available for navigation. This is a required
   * input that determines how many page numbers will be generated and displayed.
   *
   * @type {InputSignal<number>}
   * @required
   * @memberOf DcfPaginationComponent
   */
  readonly totalPages = input.required<number>();

  /**
   * @description The currently active page number.
   * @summary Specifies which page is currently active or selected. This value is used
   * to highlight the current page in the UI and as a reference point for navigation.
   * Writable model: the component advances it on every accepted navigation, and callers may
   * two-way bind it to mirror the position.
   *
   * @type {ModelSignal<number>}
   * @default 1
   * @memberOf DcfPaginationComponent
   */
  readonly current = model<number>(1);

  /**
   * @description Array of page objects for rendering in the template.
   * @summary Contains the processed page data used for rendering the pagination UI.
   * Each object includes an index (page number) and text representation. Recomputed from the
   * `totalPages` and `current` inputs whenever either changes, within the same change-detection
   * cycle.
   *
   * @type {Signal<KeyValue[]>}
   * @memberOf DcfPaginationComponent
   */
  readonly pages = computed<KeyValue[]>(() => this.getPages(this.totalPages(), this.current()));

  /**
   * @description The last page number in the pagination.
   * @summary Stores the number of the last page for boundary checking during navigation.
   * Always equal to `totalPages`, never to the truncated button count.
   *
   * @type {Signal<number>}
   * @memberOf DcfPaginationComponent
   */
  readonly last = computed<number>(() => this.totalPages());

  /**
   * @description Determines whether to truncate the displayed pages in the pagination.
   * @summary If true, the pagination component will display a subset of pages with ellipses to indicate skipped pages. If false, all pages will be displayed.
   *
   * @type {InputSignal<boolean>}
   * @default true
   * @memberOf DcfPaginationComponent
   */
  readonly truncatePages = input<boolean>(true);

  /**
   * @description Controls whether all pages are disabled.
   * @summary When set to true, disables the display and functionality of all pages, effectively hiding pagination
   * and preventing navigation between pages.
   *
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfPaginationComponent
   */
  readonly disablePages = input<boolean>(false);

  /**
   * @description Controls whether the component runs in bookmark (cursor) mode.
   * @summary When set to true, page numbers and the resume line are hidden and forward
   * navigation is gated on `nextBookmark`, for cursor-based fetching where the number of
   * pages is not known upfront.
   *
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfPaginationComponent
   */
  readonly bookMarkPagination = input<boolean>(false);

  /**
   * @description The cursor token gating forward navigation in bookmark mode.
   * @summary A non-empty value (anything other than `'nil'`) allows `next()` to advance;
   * an empty value disables the next control. `'nil'` or an empty value additionally hide
   * the previous control in bookmark mode (cursor pagination never navigates backwards)
   * control, signalling that no cursor was fetched yet.
   *
   * @type {InputSignal<string>}
   * @default ''
   * @memberOf DcfPaginationComponent
   */
  readonly nextBookmark = input<string>('');

  /**
   * @description Effective disabled state merging `bookMarkPagination` and `disablePages`.
   * @summary Replaces upstream's `recompute()` overwrite of the `disablePages` input: input
   * signals are read-only, so the merged value lives here and drives the nav-only rendering,
   * the hidden page numbers and the forced truncation.
   *
   * @type {Signal<boolean>}
   * @memberOf DcfPaginationComponent
   */
  readonly isDisabled = computed<boolean>(() => this.bookMarkPagination() || this.disablePages());

  /**
   * @description Event emitter for pagination navigation events.
   * @summary Emits a custom event when users navigate between pages, either by clicking
   * on page numbers or using the next/previous buttons. The event contains information
   * about the navigation direction and the target page number.
   *
   * @type {OutputEmitterRef<IPaginationCustomEvent>}
   * @memberOf DcfPaginationComponent
   */
  override readonly clickEvent = output<IPaginationCustomEvent>();

  /**
   * @description Resolves the class list applied to the paginator container.
   * @summary Overrides the base getter so the rendered container keeps its `dcf-*` classes
   * while the inherited `baseClassName` and caller-supplied `className` inputs are appended.
   * The template binds `[class]="elementClass"` on the container element, mirroring the
   * container/card pattern of keeping class composition out of host metadata (L-006).
   * @return {string} The classes applied to the paginator container element.
   * @memberOf DcfPaginationComponent
   */
  override get elementClass(): string {
    return `dcf-paginator-container dcf-flex dcf-flex-center ${super.elementClass}`.trim();
  }

  /**
   * @description Initializes the component after Angular sets the input properties.
   * @summary Resolves the locale from the `name` anchor so the translated resume and
   * nav-only labels point at the `component.pagination.*` catalog keys. The page model and
   * boundary values need no setup here: they are `computed()` reads over the input signals.
   *
   * @return {void}
   * @memberOf DcfPaginationComponent
   */
  ngOnInit(): void {
    this.getLocale(this.name());
  }

  /**
   * @description Handles click events on pagination controls.
   * @summary Processes user interactions with the pagination component, updating the
   * current page if specified and emitting an event with navigation details. This method
   * is called when users click on page numbers or navigation buttons.
   *
   * @param {('next' | 'previous')} direction - The direction of navigation
   * @param {number} [page] - Optional page number to navigate to directly
   * @return {void}
   *
   * @mermaid
   * sequenceDiagram
   *   participant U as User
   *   participant P as DcfPaginationComponent
   *   participant E as External Component
   *
   *   U->>P: Click pagination control
   *   P->>P: handleClick(direction, page?)
   *   alt page is provided
   *     P->>P: Update current page
   *   end
   *   P->>E: Emit clickEvent with direction and page
   *
   * @memberOf DcfPaginationComponent
   */
  override async handleClick(direction: 'next' | 'previous', page?: number): Promise<void> {
    if (page) this.current.set(page);
    this.clickEvent.emit({
      name: ComponentEventNames.Click,
      data: {
        direction,
        page: this.current(),
      },
      component: this.name() || 'PaginationComponent',
    });
    const table = this.table();
    if (table?.nativeElement) {
      table.nativeElement.focus();
    }
  }

  /**
   * @description Generates the array of page objects for display.
   * @summary Creates an array of page objects based on the total number of pages and
   * the current page. For small page counts (≤5), all pages are shown. For larger page
   * counts, a subset is shown with ellipses to indicate skipped pages. This ensures
   * the pagination UI remains clean and usable even with many pages. Truncation is forced
   * on while the component is disabled (bookmark or nav-only mode).
   *
   * @param {number} total - The total number of pages
   * @param {number} [current] - The current active page (defaults to this.current())
   * @return {KeyValue[]} Array of page objects with index and text properties
   *
   * @mermaid
   * flowchart TD
   *   A[Start] --> B{total <= 5?}
   *   B -->|Yes| C[Show all pages]
   *   B -->|No| D[Show first page]
   *   D --> E[Show last pages]
   *   E --> F[Add ellipses for skipped pages]
   *   C --> G[Return pages array]
   *   F --> G
   *
   * @memberOf DcfPaginationComponent
   */
  getPages(total: number, current?: number): KeyValue[] {
    if (!current) current = this.current();
    if (!total || Number.isNaN(total)) return [];

    const pages: KeyValue[] = [];
    const truncate = this.isDisabled() || this.truncatePages();

    function getPage(index: number | null, text = '', clazz = 'button'): void {
      // Numeric entries dedupe by index; the leading and trailing ellipses share the null
      // index, so they dedupe by class instead and both survive (see MIGRATION NOTES 6).
      if (pages.some((item) => item['index'] === index && (index !== null || item['class'] === clazz))) return;
      pages.push({
        index,
        text: index != null ? index.toString().padStart(2, '0') : text,
        class: clazz,
      });
    }

    if (!truncate) {
      for (let i = 1; i <= total; i++) getPage(i);
    } else {
      if (total <= 5) {
        for (let i = 1; i <= total; i++) getPage(i);
      } else {
        // Add the first two pages
        getPage(1);
        getPage(2);

        // Add "..." between the blocks
        if (current && current > 3) getPage(null, '...');

        // Add the current page (when it sits in the middle)
        if (current && current > 2 && current < total - 1) getPage(current);

        // Add "..." between the blocks
        if (current && current < total - 2) getPage(null, '...', 'separator');

        // Add the last two pages
        getPage(total - 1);
        getPage(total);
      }
    }

    return pages;
  }

  /**
   * @description Gets the current active page number.
   * @summary Returns the current page number that is active in the pagination component.
   * This method provides a way to access the current page state from outside the component.
   *
   * @return {number} The current page number
   * @memberOf DcfPaginationComponent
   */
  getCurrent(): number {
    return this.current();
  }

  /**
   * @description Navigates to the next page.
   * @summary Increments the current page number if not at the last page and triggers
   * the click event handler with 'next' direction. This method is typically called
   * when the user clicks on the "next" button in the pagination UI. In bookmark mode the
   * bound compared against is `nextBookmark`: any non-empty value allows the advance.
   *
   * @return {void}
   *
   * @mermaid
   * sequenceDiagram
   *   participant U as User
   *   participant P as DcfPaginationComponent
   *
   *   U->>P: Click next button
   *   P->>P: next()
   *   alt page <= max pages
   *     P->>P: Increment current page
   *     P->>P: handleClick('next')
   *   end
   *
   * @memberOf DcfPaginationComponent
   */
  next(): void {
    if (!this.bookMarkPagination()) {
      const page = this.current() + 1;
      // Compare against `last()` (the real total page count), not the truncated
      // button array (`pages()`, which can have as few as 5 entries once truncation kicks
      // in for >5 total pages — comparing against its length was silently blocking forward
      // navigation once `current` grew past that count).
      if (page <= this.last()) {
        this.current.set(page);
        this.handleClick('next');
      }
    } else {
      if (this.nextBookmark()) {
        const page = this.current() + 1;
        this.current.set(page);
        this.handleClick('next');
      }
    }
  }

  /**
   * @description Navigates to the previous page.
   * @summary Decrements the current page number when the target page stays within the
   * `1..last()` bounds and triggers the click event handler with 'previous' direction.
   * This method is typically called when the user clicks on the "previous" button in the
   * pagination UI.
   *
   * @return {void}
   *
   * @mermaid
   * sequenceDiagram
   *   participant U as User
   *   participant P as DcfPaginationComponent
   *
   *   U->>P: Click previous button
   *   P->>P: previous()
   *   alt page within 1..last() bounds
   *     P->>P: Decrement current page
   *     P->>P: handleClick('previous')
   *   end
   *
   * @memberOf DcfPaginationComponent
   */
  previous(): void {
    const page = this.current() - 1;
    if (page > 0 && page <= this.last()) {
      this.current.set(page);
      this.handleClick('previous');
    }
  }

  /**
   * @description Navigates to a specific page number.
   * @summary Updates the current page to the specified page number and triggers
   * the click event handler with the appropriate direction. This method is typically
   * called when the user clicks directly on a page number in the pagination UI.
   *
   * @param {number | null} page - The page number to navigate to
   * @return {void}
   *
   * @mermaid
   * sequenceDiagram
   *   participant U as User
   *   participant P as DcfPaginationComponent
   *
   *   U->>P: Click page number
   *   P->>P: navigate(page)
   *   alt page is not null and different from current
   *     P->>P: Determine direction (next/previous)
   *     P->>P: handleClick(direction, page)
   *   end
   *
   * @memberOf DcfPaginationComponent
   */
  navigate(page: number | null): void {
    if (page !== null && this.current() !== page) this.handleClick(page > this.current() ? 'next' : 'previous', page);
  }
}
