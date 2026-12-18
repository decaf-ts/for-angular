/**
 * @module lib/components/layout/layout.component
 * @description Thin layout orchestrator for renderer definitions.
 * @summary Groups renderer child definitions into responsive rows and delegates each child to
 * the shared dynamic renderer.
 */
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, OnInit } from '@angular/core';
import { Primitives } from '@decaf-ts/decorator-validation';
import { LayoutGridGaps, UIKeys } from '@decaf-ts/ui-decorators';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfParentComponentDirective } from '../../directives/parent-component/parent-component.directive';
import { Dynamic } from '../../engine/decorators';
import { isDefinitionVisibilityHidden, resolveDefinitionVisibility } from '../../shared/helpers';
import type { KeyValue, LayoutGridGap } from '../../shared/types';
import { DcfCardComponent } from '../card/card.component';
import { DcfListItemComponent } from '../list/list-item/list-item.component';
import { DcfRendererComponent } from '../renderer/renderer.component';
import { DcfColComponent } from './col/col.component';
import { DcfGridComponent } from './grid/grid.component';
import { resolveFlexWidth, resolveGridWidth } from './layout.helpers';
import { mergeTheme } from '../../shared/helpers';
import type { ILayoutTheme } from './theme';
import { layoutTheme } from './theme';

/**
 * @description Responsive row orchestrator for metadata-driven child renderers.
 * @summary Groups layout children by their configured row, resolves responsive grid or flex
 * widths, and forwards renderer events through its parent-component directive contract.
 * @class DcfLayoutComponent
 * @extends DcfParentComponentDirective
 * @example
 * ```html
 * <ngx-decaf-layout [children]="fields" [grid]="true" [maxColsLength]="6" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-layout',
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
  imports: [
    NgTemplateOutlet,
    TranslatePipe,
    DcfRendererComponent,
    DcfListItemComponent,
    DcfGridComponent,
    CommonModule,
    DcfColComponent,
  ],
  providers: [DcfCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfLayoutComponent extends DcfParentComponentDirective implements OnInit {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<ILayoutTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<ILayoutTheme>(() => mergeTheme<ILayoutTheme>(layoutTheme, this.theme()));

  /** @description Gap preset or custom value applied between layout columns. */
  readonly gap = input<LayoutGridGap | string>(LayoutGridGaps.collapse);
  /** @description Whether children are arranged using the grid layout. */
  readonly grid = input(true);
  /** @description Whether children use flex-based width calculation. */
  readonly flexMode = input(false);
  /** @description Maximum number of columns allowed in a rendered row. */
  readonly maxColsLength = input(6);

  /** @description Whether children are allowed to wrap within their row. */
  readonly wrapItems = input<boolean>(false);

  /** @description Extra row classes handed to the grid host.
   * @summary Upstream has no flex component: a flex row is the same `dcf-grid` row plus the
   * `dcf-flex-mode` marker, and flex mode only changes how column widths are computed.
   * @return {string} The caller class name plus the flex-mode marker when active.
   */
  protected readonly rowClassName = computed(() =>
    [this.className(), this.flexMode() && this.resolvedTheme().flexMode].filter(Boolean).join(' ')
  );

  /** @description Computed row definitions with child widths and visibility resolved. */
  readonly computedRows = computed<KeyValue[]>(() => this.buildRows());

  /** @description Initializes child tracking and event forwarding inherited from the parent directive.
   * @return {Promise<void>} Resolves after inherited initialization completes.
   */
  async ngOnInit(): Promise<void> {
    await this.initialize();
  }

  /** @description Resolves the declared column count used as the grid width denominator.
   * @summary Upstream `buildCols`: a boolean `cols` declares flex with a single column, a number
   * is the count itself and an array keeps its length.
   * @return {number} Declared column count, minimum one.
   */
  private declaredColsLength(): number {
    const cols = this.cols();
    if (typeof cols === Primitives.BOOLEAN) return 1;
    if (typeof cols === Primitives.NUMBER) return Math.max(1, Number(cols));
    return Array.isArray(cols) && cols.length ? cols.length : 1;
  }

  /** @description Reads a child's one-based layout row, defaulting to the first row.
   * @summary A child ordered last without an explicit row is placed on the layout's last row.
   * @param {KeyValue} child - Child definition carrying `props.row`.
   * @param {number} [lastRow=1] - Last row after flex growth or the declared row count.
   * @return {number} A positive, finite row number.
   */
  private childRow(child: KeyValue, lastRow = 1): number {
    const props = (child['props'] as KeyValue | undefined) ?? {};
    if (props['row'] == null && props['order'] === UIKeys.LAST) return lastRow;
    const row = Number(props['row'] ?? 1);
    return Number.isFinite(row) && row > 0 ? row : 1;
  }

  /** @description Grows a single declared row in flex mode from the children's row props.
   * @summary Upstream `buildRows`: when `flexMode` is on and only one row is declared, children
   * placed on later rows extend the row list instead of being clamped into the first row. An
   * unordered-row `order: last` child does not grow the layout by itself; it uses the final row.
   * @param {KeyValue[]} rowDefs - Declared row definitions.
   * @param {KeyValue[]} children - Child definitions carrying `props.row`.
   * @return {KeyValue[]} Row definitions covering every declared child row.
   */
  private growFlexRows(rowDefs: KeyValue[], children: KeyValue[]): KeyValue[] {
    if (!this.flexMode() || rowDefs.length !== 1) return rowDefs;
    const maxRow = children.reduce((max, child) => {
      const props = (child['props'] as KeyValue | undefined) ?? {};
      return props['row'] == null && props['order'] === UIKeys.LAST ? max : Math.max(max, this.childRow(child));
    }, rowDefs.length);
    return [...rowDefs, ...Array.from({ length: maxRow - rowDefs.length }, () => ({ title: '' }))];
  }

  /** @description Converts the configured row input into normalized row definitions.
   * @return {KeyValue[]} Normalized rows carrying a title value.
   */
  private rowDefinitions(): KeyValue[] {
    const rows = this.rows();
    if (typeof rows === Primitives.NUMBER) return Array.from({ length: Number(rows) }, () => ({ title: '' }));
    if (Array.isArray(rows)) return rows.map((row) => (typeof row === 'string' ? { title: row } : row));
    return [{ title: '' }];
  }

  /** @description Builds visible layout rows from the configured child definitions.
   * @summary Mirrors the upstream `buildRows` + `getRowColsLength` pipeline: children group by
   * their one-based row (clamped into the last declared row, unless flex mode grew the rows),
   * a child without `props.col` falls back to the declared column count, the grid denominator is
   * the declared column count (children count only when equal, capped by `maxColsLength`), and
   * flex denominators are the row weight. Rows without visible children are omitted.
   * @return {KeyValue[]} Row data consumed by the component template.
   */
  private buildRows(): KeyValue[] {
    const inheritedHidden = this.visibility()?.hidden === true || isDefinitionVisibilityHidden(this.props());
    const inheritedIncludeHidden =
      this.includeHidden() ||
      this.session()?.globals?.['includeHidden'] === true ||
      this.props()?.['includeHidden'] === true;
    const visibleEntries = ((this.children() ?? []) as KeyValue[])
      .map((child) => ({
        child,
        visibility: resolveDefinitionVisibility(child, {
          inheritedHidden,
          inheritedIncludeHidden,
        }),
      }))
      .filter(({ visibility }) => !visibility.shouldSkip)
      .map(({ child, visibility }) => {
        if (!visibility.shouldRenderHidden && !visibility.includeHidden) return { child, visibility };
        const props = (child['props'] ?? {}) as KeyValue;
        const needsHidden = visibility.shouldRenderHidden && !isDefinitionVisibilityHidden(props);
        const needsInclude = visibility.includeHidden && props['includeHidden'] !== true;
        if (!needsHidden && !needsInclude) return { child, visibility };
        return {
          child: {
            ...child,
            props: {
              ...props,
              ...(visibility.shouldRenderHidden ? { visibility: { hidden: true } } : {}),
              ...(visibility.includeHidden ? { includeHidden: true } : {}),
            },
          },
          visibility,
        };
      });
    const children = visibleEntries.map((entry) => entry.child);
    const visibilityMap = new Map(visibleEntries.map((entry) => [entry.child, entry.visibility]));
    const rowDefs = this.growFlexRows(this.rowDefinitions(), children);
    const colsLength = this.declaredColsLength();
    const maxColsLength = this.maxColsLength();
    return rowDefs
      .map((row, rowIndex) => {
        const maxRow = rowDefs.length;
        const rowChildren = children.filter((child) => Math.min(this.childRow(child, maxRow), maxRow) === rowIndex + 1);
        // Upstream assigns `child.col = props.col ?? declared cols length ?? 1` before mapping.
        const normalized = rowChildren.map((child) => {
          const props = (child['props'] ?? {}) as KeyValue;
          return { child, col: props['col'] ?? colsLength };
        });
        // Upstream getRowColsLength: children count capped by maxColsLength; when it differs
        // from the declared count the declared count is the denominator — except in flex mode,
        // where the row weight decides: multi-row sums numeric columns (others count 1); a single
        // row sums numeric columns, `full` as 0 and any other string literally (JS `+`, as upstream).
        let denominator: number | string = Math.min(normalized.length, maxColsLength);
        if (denominator !== colsLength) {
          denominator = colsLength;
          if (this.flexMode()) {
            denominator = normalized.reduce<number | string>((total, entry) => {
              const weight =
                typeof entry.col === Primitives.NUMBER
                  ? entry.col
                  : rowDefs.length > 1
                    ? 1
                    : entry.col === 'full'
                      ? 0
                      : entry.col;
              return (total as number) + weight;
            }, 0);
          }
        }
        return {
          title: row['title'] ?? '',
          cols: normalized.map((entry) => {
            const visibility = visibilityMap.get(entry.child);
            return {
              definition: entry.child,
              width: this.flexMode()
                ? resolveFlexWidth(entry.col, denominator, rowIndex, maxColsLength)
                : resolveGridWidth(entry.col, denominator),
              hidden: Boolean(visibility?.shouldRenderHidden),
            };
          }),
        };
      })
      .filter((row) => (row['cols'] as KeyValue[]).length > 0);
  }

  /**
   * @description Determines whether a layout child is hidden from its resolved `props.visibility.hidden`.
   * @param {KeyValue} child - Layout child definition.
   * @return {boolean} `true` when `child.props.visibility.hidden === true`.
   */
  isHidden(child: KeyValue): boolean {
    return isDefinitionVisibilityHidden(child?.['props'] as Record<string, unknown> | undefined);
  }

  /** @description Forwards a child renderer event through the layout's output.
   * @param {unknown} event - Event emitted by a dynamically rendered child.
   * @return {Promise<void>} Resolves after the event is emitted.
   */
  override async handleEvent(event: unknown): Promise<void> {
    this.listenEvent.emit(event);
  }

  /** @description Produces a stable tracking key for a layout child.
   * @param {number} index - Child position in the rendered collection.
   * @param {KeyValue | string | number} item - Child value being tracked.
   * @return {string | number} Child `id` when present, otherwise its position.
   */
  override trackItemFn(index: number, item: KeyValue | string | number): string | number {
    return typeof item === 'object' && item !== null && 'id' in item ? String(item['id']) : index;
  }
}
