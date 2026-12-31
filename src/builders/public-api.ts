/**
 * @module builders/public-api
 * @description Public API for the Builders secondary entry point.
 * @summary Exposes the dashboard builder component, its theme, catalog service and types, and the
 * model builder component with its theme and the types of its inputs, outputs and state.
 * Lives in its own entry point so the root bundle does not import `gridstack`; because the entry
 * is one bundle, a consumer of the model builder installs `gridstack` too.
 */
export * from './dashboard/builder-dashboard.component';
export * from './dashboard/theme';
export * from './dashboard/builder-dashboard.types';
export * from './dashboard/dashboard-catalog.service';
export * from './model/model-builder.component';
export { ModelBuilderBlacklist, modelBuilderTheme } from './model/theme';
export type {
  ComponentTag,
  IModelBuilderTheme,
  InnerModelErrors,
  LayoutCol,
  ModelBuilderBlacklistKey,
  ModelConfig,
  OrderValue,
  PropType,
  PropertyConfig,
  UIElementConfig,
  UILayoutConfig,
  UiChildConfig,
  ValidatorConfig,
} from './model/theme';
