/**
 * @module app/shell/dashboard-palette
 * @description Dashboard builder palette of the demo app, declared app-side.
 * @summary Side-effect module: `dashcomponent(...)` registers the palette entries when the module
 * is evaluated (imported by `AppRoutes`), replacing the module-level calls of the retired local
 * `DashboardBuilderPage`. `DASHBOARD_PALETTE` feeds the `dashboard-builder` route providers.
 */
import { dashcomponent } from '@decaf-ts/ui-decorators';
import { DcfCardComponent } from '../lib/components/card/card.component';
import { DcfEmptyStateComponent } from '../lib/components/empty-state/empty-state.component';

dashcomponent('ngx-decaf-card', { label: 'Card', defaultSize: { cols: 2, rows: 1 } })(DcfCardComponent);
dashcomponent('ngx-decaf-empty-state', { label: 'Empty state', defaultSize: { cols: 2, rows: 2 } })(
  DcfEmptyStateComponent
);

/** Components offered by the dashboard builder palette. */
export const DASHBOARD_PALETTE = [DcfCardComponent, DcfEmptyStateComponent];
