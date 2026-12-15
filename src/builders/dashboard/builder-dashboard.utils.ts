/**
 * @module builders/dashboard/builder-dashboard.utils
 * @description Pure helpers of the GridStack builder dashboard.
 * @summary GridStack addresses cells zero-based while the persisted {@link DashDocument} uses
 * one-based columns/rows; these helpers keep both representations in one place so the component
 * stays free of index arithmetic. Also carries the persistence (serialize) and READ (model
 * building) conversions so the folder is self-contained.
 */
import { Model, ModelBuilder } from '@decaf-ts/decorator-validation';
import { uielement, uilayout, uilayoutprop, uimodel } from '@decaf-ts/ui-decorators';
import type { GridStackWidget } from 'gridstack';
import type { DashDocument, DashPlacement } from './builder-dashboard.types';

/**
 * @description Converts a one-based placement into a GridStack widget definition.
 * @summary GridStack addresses cells zero-based. No `content` is forwarded: the default
 * `GridStack.renderCB` rewrites the item content text whenever it considers the label changed,
 * which would wipe the decorated card; the tile markup is owned by the component instead.
 *
 * @function placementToNode
 * @memberOf module:builders/dashboard/builder-dashboard.utils
 * @param {DashPlacement} placement - Persisted placement (columns/rows start at 1).
 * @return {GridStackWidget} GridStack widget definition (x/y start at 0).
 */
export function placementToNode(placement: DashPlacement): GridStackWidget {
  return {
    id: placement.id,
    x: placement.col - 1,
    y: placement.row - 1,
    w: placement.cols,
    h: placement.rows,
  };
}

/**
 * @description Converts GridStack node payloads back into one-based persisted placements.
 * @summary GridStack only owns the geometry: identity (tag, label, config) is merged from the
 * previous snapshot by node id, so saving never loses widget metadata when the grid reorders,
 * resizes or moves nodes. Nodes without an id are skipped — the only such node is the external
 * palette clone mid-drop, which fires `added`/`change` BEFORE the `dropped` handler brands it;
 * fabricating a placement for it would phantom-occupy a tag (and falsely reject a first drop
 * as a duplicate). Every engine-owned tile is branded with a string id before it counts.
 *
 * @function gridNodesToPlacements
 * @memberOf module:builders/dashboard/builder-dashboard.utils
 * @param {Array} nodes - GridStack node payloads (zero-based).
 * @param {DashPlacement[]} previous - Latest known placements providing identity per id.
 * @return {DashPlacement[]} One-based placements ready to persist.
 */
export function gridNodesToPlacements(
  nodes: { id?: unknown; x?: unknown; y?: unknown; w?: unknown; h?: unknown }[],
  previous: DashPlacement[]
): DashPlacement[] {
  return nodes
    .filter((node) => typeof node.id === 'string' && !!node.id)
    .map((node) => {
      const id = node.id as string;
      const known = previous.find((placement) => placement.id === id);
      return {
        id,
        tag: known?.tag ?? '',
        labelKey: known?.labelKey ?? '',
        col: Number(node.x ?? 0) + 1,
        row: Number(node.y ?? 0) + 1,
        cols: Number(node.w ?? 1),
        rows: Number(node.h ?? 1),
        config: { ...(known?.config ?? {}) },
      };
    });
}

/**
 * @description Serializes placements into a plain persistable composition.
 * @summary Strips runtime-only state and returns a JSON-safe {@link DashDocument}
 * that survives the decaf repository machinery (AC-9).
 *
 * @function serializeDocument
 * @memberOf module:builders/dashboard/builder-dashboard.utils
 * @param {string} name - Model identity.
 * @param {number} cols - Grid column count.
 * @param {number} rows - Grid row count.
 * @param {DashPlacement[]} placements - One-based placements.
 * @return {DashDocument} The persistable composition.
 */
export function serializeDocument(name: string, cols: number, rows: number, placements: DashPlacement[]): DashDocument {
  return {
    name,
    cols,
    rows,
    placements: placements.map((p) => ({
      id: p.id,
      tag: p.tag,
      labelKey: p.labelKey,
      col: p.col,
      row: p.row,
      cols: p.cols,
      rows: p.rows,
      config: { ...p.config },
    })),
  };
}

/**
 * @description Builds the Decaf model that renders the saved composition on READ.
 * @summary Decorates the model with `uilayout('ngx-decaf-layout')` and every
 * placement as a `uielement` positioned through `uilayoutprop`, so the standard
 * Decaf renderer draws the saved layout without dashboard-specific components.
 *
 * @function buildDashboardModel
 * @memberOf module:builders/dashboard/builder-dashboard.utils
 * @param {string} name - Model identity.
 * @param {number} cols - Grid column count.
 * @param {number} rows - Grid row count.
 * @param {DashPlacement[]} placements - One-based placements to render.
 * @return {Model} The instantiated view model.
 */
export function buildDashboardModel(name: string, cols: number, rows: number, placements: DashPlacement[]): Model {
  const builder = ModelBuilder.builder<Model & Record<string, unknown>>();
  builder.setName(name);
  // The engine's model-source selection is @uimodel-only (decoration-first contract): without
  // the declaration renderRequest throws for this model and the view renders empty. The layout
  // decorator alone supplies the grid props but is not a component declaration.
  builder.decorateClass(uimodel('ngx-decaf-layout', {}));
  builder.decorateClass(uilayout('ngx-decaf-layout', cols, rows, {}));

  for (const placement of placements) {
    const propName = placement.id;
    const elementProps: Record<string, unknown> = {
      ...placement.config,
      labelKey: placement.labelKey,
      row: placement.row,
      col: placement.col,
    };
    const attr = builder.string(propName as never);
    attr.decorate(uielement(placement.tag, elementProps) as never, uilayoutprop(placement.col, placement.row) as never);
  }

  const ViewModel = builder.build();
  return new ViewModel();
}
