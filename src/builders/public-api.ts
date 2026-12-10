/**
 * @module builders/public-api
 * @description Public API for the Builders secondary entry point.
 * @summary Exposes the dashboard builder component, its theme, catalog service and types.
 * Lives in its own entry point so the root bundle does not import `gridstack`.
 */
export * from './dashboard/builder-dashboard.component';
export * from './dashboard/builder-dashboard.theme';
export * from './dashboard/builder-dashboard.types';
export * from './dashboard/dashboard-catalog.service';
