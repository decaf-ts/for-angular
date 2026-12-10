/**
 * @module builders/dashboard/builder-dashboard.types
 * @description Type definitions for the GridStack builder dashboard.
 * @summary Flavor-neutral types describing a placed dashboard component (grid
 * footprint + configuration) and the persistable composition document.
 */

import type { DashComponentDefinition } from '@decaf-ts/ui-decorators';

/**
 * @description A single component placed on the dashboard grid.
 * @summary Carries the component tag, its grid footprint (origin + size in
 * grid units) and the configuration props forwarded to the rendered component.
 * @interface DashPlacement
 * @memberOf module:builders/dashboard/builder-dashboard.types
 */
export interface DashPlacement {
  /** Stable unique id (drives set-aside keys and deterministic generated-class property names). */
  id: string;
  /** Component tag resolved for rendering (whitelisted against the palette registry at load). */
  tag: string;
  /** Optional translation label key for the palette/placement header. */
  labelKey?: string;
  /** 1-based grid column at which the component starts. */
  col: number;
  /** 1-based grid row at which the component starts. */
  row: number;
  /** Number of grid columns the component spans. */
  cols: number;
  /** Number of grid rows the component spans. */
  rows: number;
  /** Configuration props forwarded to the rendered component. */
  config: Record<string, unknown>;
}

/**
 * @description A normalized palette entry, resolved from the `@dashcomponent()`
 * registry by the catalog service.
 * @summary Augments the ui-decorators {@link DashComponentDefinition} with the
 * resolved component constructor so the palette can be rendered without the
 * consumer re-resolving metadata.
 * @interface DashPaletteEntry
 * @memberOf module:builders/dashboard/builder-dashboard.types
 */
export type DashPaletteEntry = DashComponentDefinition & {
  /** The `@dashcomponent()` + `@Dynamic()`-decorated constructor. */
  ctor: unknown;
};

/**
 * @description The shape of the persistable dashboard composition document.
 * @summary Produced on create/update and restored on read. Kept deliberately
 * plain so it survives the decaf repository machinery.
 * @interface DashDocument
 * @memberOf module:builders/dashboard/builder-dashboard.types
 */
export interface DashDocument {
  /** Model identity used for persistence. */
  name: string;
  /** Grid dimensions. */
  cols: number;
  rows: number;
  /** Placed components. */
  placements: DashPlacement[];
}
