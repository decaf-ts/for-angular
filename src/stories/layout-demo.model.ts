/**
 * @module stories/layout-demo-model
 * @description Decorated layout showcase model for the Layout stories.
 * @summary Mirrors the app's `DashboardLayout` (`src/app/layouts/DashboardLayout.ts`) with cards
 * instead of child models: every property is a `@uielement` card positioned by `@uilayoutprop`,
 * so the story exercises the real decoration-driven loading path — `@uilayout` declares the
 * `ngx-decaf-layout` shell (3 columns, 3 titled rows) and `NgxRenderingEngine.getDecorators()`
 * turns each property into a child definition consumed by the layout grid. All placement values
 * follow the `@decaf-ts/ui-decorators` contracts: `UILayoutCol` (`number | 'half' | 'full' |
 * 'auto' | 'expand'`) for columns and 1-based rows.
 */
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilayout, uilayoutprop } from '@decaf-ts/ui-decorators';

/**
 * @description Card-only layout showcase resolved through the rendering engine.
 * @summary Row 1 spans all three columns; row 2 splits into three equal cards; row 3 splits into
 * a wide card plus a narrow one. Card titles and descriptions are carried by the `@uielement`
 * props — no child models are involved.
 */
@uilayout('ngx-decaf-layout', 3, ['Overview', 'Key metrics', 'Details'])
@model()
export class LayoutCardsShowcase extends Model {
  /**
   * @description Full-width card on the first row.
   * @summary `@uilayoutprop('full', 1)` — spans all three declared columns.
   */
  @uielement('ngx-decaf-card', {
    title: 'Full-width card',
    description: "@uielement('ngx-decaf-card') · @uilayoutprop('full', 1)",
  })
  @uilayoutprop('full', 1)
  overview!: string;

  /**
   * @description First metric card on the second row.
   * @summary `@uilayoutprop(1, 2)` — one of the three columns.
   */
  @uielement('ngx-decaf-card', {
    title: 'Metric one',
    description: "@uielement('ngx-decaf-card') · @uilayoutprop(1, 2)",
  })
  @uilayoutprop(1, 2)
  metricOne!: string;

  /**
   * @description Second metric card on the second row.
   * @summary `@uilayoutprop(1, 2)` — one of the three columns.
   */
  @uielement('ngx-decaf-card', {
    title: 'Metric two',
    description: "@uielement('ngx-decaf-card') · @uilayoutprop(1, 2)",
  })
  @uilayoutprop(1, 2)
  metricTwo!: string;

  /**
   * @description Third metric card on the second row.
   * @summary `@uilayoutprop(1, 2)` — one of the three columns.
   */
  @uielement('ngx-decaf-card', {
    title: 'Metric three',
    description: "@uielement('ngx-decaf-card') · @uilayoutprop(1, 2)",
  })
  @uilayoutprop(1, 2)
  metricThree!: string;

  /**
   * @description Wide details card on the third row.
   * @summary `@uilayoutprop(2, 3)` — two of the three columns.
   */
  @uielement('ngx-decaf-card', {
    title: 'Wide details',
    description: "@uielement('ngx-decaf-card') · @uilayoutprop(2, 3)",
  })
  @uilayoutprop(2, 3)
  details!: string;

  /**
   * @description Narrow side card on the third row.
   * @summary `@uilayoutprop(1, 3)` — the remaining column.
   */
  @uielement('ngx-decaf-card', {
    title: 'Side card',
    description: "@uielement('ngx-decaf-card') · @uilayoutprop(1, 3)",
  })
  @uilayoutprop(1, 3)
  side!: string;

  constructor(args: ModelArg<LayoutCardsShowcase> = {}) {
    super(args);
  }
}
